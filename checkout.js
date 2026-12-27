/* Checkout: resumo da sacola, endereço pelo CEP e Pix.
   Usa o catálogo, a sacola, as contas, o WhatsApp da loja e emReais() do script.js, os campos do campos.js
   e o gerador do qrcode.js. */
const loja = {
  chavePix: "pix@joaoviktor.com.br",
  // Exigidos pelo padrão do Pix, sem acento: nome até 25 letras e cidade até 15.
  // O banco do cliente mostra o nome real do dono da chave.
  nomePix: "VIKTORS",
  cidadePix: "BRASIL",

  // TODO: valores do frete. "padrao" vale para todo o Brasil; "estados" tem prioridade (ex.: { SP: 15, RJ: 20 }).
  // Sem valor, o frete aparece como "A combinar" e não entra no Pix.
  frete: { padrao: null, estados: {} },
};

/* Código Pix Copia e Cola (BR Code, padrão do Banco Central) */
const gerarCodigoPix = ({ chave, nome, cidade, valor, pedido }) => {
  const campo = (id, texto) => id + String(texto.length).padStart(2, "0") + texto;
  const semVerificador =
    campo("00", "01") +
    campo("26", campo("00", "br.gov.bcb.pix") + campo("01", chave)) +
    campo("52", "0000") +
    campo("53", "986") +
    campo("54", valor.toFixed(2)) +
    campo("58", "BR") +
    campo("59", nome) +
    campo("60", cidade) +
    campo("62", campo("05", pedido)) +
    "6304";

  // CRC-16/CCITT-FALSE
  let crc = 0xffff;
  for (const letra of semVerificador) {
    crc ^= letra.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
  }
  return semVerificador + crc.toString(16).toUpperCase().padStart(4, "0");
};

(() => {
  const pagina = document.querySelector(".compra");
  const $ = (seletor) => pagina.querySelector(seletor);
  const form = $(".compra__form");
  const campos = form.elements;

  /* Resumo */
  const itens = () => sacola.ler().filter((i) => Object.hasOwn(catalogo, i.id) && i.quantidade > 0);
  const valores = () => {
    const uf = campos.estado.value;
    const subtotal = itens().reduce((soma, i) => soma + catalogo[i.id].preco * i.quantidade, 0);
    const frete = uf ? (loja.frete.estados[uf] ?? loja.frete.padrao) : null;
    return { uf, subtotal, frete, total: subtotal + (frete ?? 0) };
  };
  const nomeDaCor = (i) => cores[i.cor]?.nome ?? i.cor;

  const mostrarValores = () => {
    const { uf, subtotal, frete, total } = valores();
    const escrever = (nome, texto) => ($(`[data-valor="${nome}"]`).textContent = texto);
    const semFrete = frete === null;
    escrever("subtotal", emReais(subtotal));
    escrever("frete", semFrete ? (uf ? "A combinar" : "A calcular") : frete ? emReais(frete) : "Grátis");
    escrever("total", emReais(total) + (semFrete && subtotal ? " + frete" : ""));
    $(".compra__nota").textContent = !semFrete
      ? ""
      : uf
        ? "O Pix cobre só as peças. O frete é combinado à parte."
        : "Informe o CEP para calcular o frete.";
  };

  const mostrarResumo = () => {
    const lista = itens();
    $(".compra__itens").replaceChildren(
      ...lista.map((i) => {
        const peca = catalogo[i.id];
        const li = document.createElement("li");
        li.innerHTML = `<img alt="" width="540" height="720"><div><strong></strong><span></span><span></span><b></b></div>`;
        li.querySelector("img").src = `imagens/card-${i.id}.webp`;
        li.querySelector("strong").textContent = peca.nome;
        const [detalhe, quantidade] = li.querySelectorAll("span");
        detalhe.textContent = `${nomeDaCor(i)} · ${i.tamanho}`;
        quantidade.textContent = `Quantidade: ${i.quantidade}`;
        if (i.foto) {
          const extra = document.createElement("span");
          extra.textContent = "Personalizada com foto";
          quantidade.after(extra);
        }
        li.querySelector("b").textContent = emReais(peca.preco * i.quantidade);
        return li;
      }),
    );
    $(".compra__vazia").hidden = lista.length > 0;
    $(".compra__form .compra__gerar").disabled = !lista.length;
    mostrarValores();
  };

  const tudoCerto = ligarCampos(form);
  ligarCep(form, mostrarValores);
  campos.estado.addEventListener("change", mostrarValores);

  /* CPF do pagador */
  const mesmoCpf = campos["mesmo-cpf"];
  const repetirCpf = () => {
    campos["cpf-pagador"].readOnly = mesmoCpf.checked;
    if (!mesmoCpf.checked) return;
    campos["cpf-pagador"].value = campos.cpf.value;
    marcarErro(campos["cpf-pagador"], "");
  };
  mesmoCpf.addEventListener("change", repetirCpf);
  campos.cpf.addEventListener("input", repetirCpf);

  /* Quem já tem conta não digita tudo de novo */
  const preencherComConta = () => {
    const conta = contas.aberta();
    $(".compra__conta").hidden = Boolean(conta);
    if (!conta) return;
    const dados = { ...conta.enderecos[0], ...conta, cpf: mascaras.cpf(conta.cpf) };
    ["nome", "sobrenome", "cpf", "whatsapp", "email", "cep", "endereco", "numero", "complemento", "bairro", "cidade", "estado"].forEach((nome) => {
      if (!campos[nome].value) campos[nome].value = dados[nome] ?? "";
    });
  };

  /* Pix */
  const pago = $(".compra__pago");
  const chavePedido = "viktors-pedido";
  const chaveCorrigir = "viktors-corrigir";
  let pedidoAtual = null;
  let codigoPix = "";

  const novoNumero = () => {
    const hoje = new Date();
    const data = [hoje.getFullYear() % 100, hoje.getMonth() + 1, hoje.getDate()].map((n) => String(n).padStart(2, "0")).join("");
    const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const sorteio = crypto.getRandomValues(new Uint8Array(5));
    return `VK${data}${[...sorteio].map((n) => letras[n % letras.length]).join("")}`;
  };

  const escreverMensagem = (numero, { frete, total }) => {
    const v = (nome) => campos[nome].value.trim();
    const lista = itens();
    return [
      `*Pedido ${numero}*`,
      ...lista.map((i) => `${i.quantidade}x ${catalogo[i.id].nome}, ${nomeDaCor(i)}, tamanho ${i.tamanho}${i.foto ? " (personalizada, vou enviar a foto aqui)" : ""}`),
      `Total no Pix: ${emReais(total)}${frete === null ? " (frete a combinar)" : ` (frete: ${emReais(frete)})`}`,
      "",
      `${v("nome")} ${v("sobrenome")}`,
      `CPF: ${v("cpf")}`,
      `CPF do pagador: ${v("cpf-pagador")}`,
      `WhatsApp: ${v("whatsapp")}`,
      `E-mail: ${v("email")}`,
      "",
      `${v("endereco")}, ${v("numero")}${v("complemento") ? `, ${v("complemento")}` : ""}`,
      `${v("bairro")}, ${v("cidade")} - ${v("estado")}`,
      `CEP: ${v("cep")}`,
    ].join("\n");
  };

  const mostrarPix = (pedido, focar) => {
    pedidoAtual = pedido;
    codigoPix = gerarCodigoPix({
      chave: loja.chavePix,
      nome: loja.nomePix,
      cidade: loja.cidadePix,
      valor: pedido.total,
      pedido: pedido.numero,
    });
    const qr = qrcode(0, "M");
    qr.addData(codigoPix);
    qr.make();
    $(".compra__qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
    $("#pix-codigo").value = codigoPix;
    $('[data-pix="numero"]').textContent = pedido.numero;
    $('[data-pix="valor"]').textContent = emReais(pedido.total);
    $('[data-pix="chave"]').textContent = loja.chavePix;
    $(".compra__pix-frete").hidden = !pedido.freteACombinar;
    $(".compra__aviso").textContent = "";
    const naConta = contas.aberta()?.pedidos.some((p) => p.numero === pedido.numero);
    $(".compra__acompanhar").hidden = !naConta;
    $(".compra__acompanhar").href = `conta.html#pedido-${pedido.numero}`;

    if (atendimento.whatsapp) {
      const enviar = $(".compra__enviar");
      enviar.href = `https://wa.me/55${numeros(atendimento.whatsapp)}?text=${encodeURIComponent(pedido.mensagem)}`;
      enviar.hidden = false;
      $(".compra__passo-final").textContent = pedido.temFoto
        ? "Toque em “Já paguei” e envie na conversa o comprovante e a foto da estampa."
        : "Toque em “Já paguei” e envie o comprovante na conversa.";
    }

    form.hidden = true;
    pago.hidden = false;
    if (focar) {
      window.scrollTo(0, 0);
      $("#pix-titulo").focus({ preventScroll: true });
    }
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!itens().length) return mostrarResumo();
    if (!tudoCerto()) {
      $(".compra__nota").textContent = "Confira os campos marcados em vermelho.";
      return;
    }

    const conta = valores();
    const v = (nome) => campos[nome].value.trim();
    let numero = null;
    try {
      numero = sessionStorage.getItem(chaveCorrigir); // pedido corrigido mantém o número
      sessionStorage.removeItem(chaveCorrigir);
    } catch {}
    numero ||= novoNumero();
    const pedido = {
      numero,
      data: new Date().toISOString(),
      itens: itens().map((i) => ({ ...i, preco: catalogo[i.id].preco })),
      entrega: Object.fromEntries(["cep", "endereco", "numero", "complemento", "bairro", "cidade", "estado"].map((nome) => [nome, v(nome)])),
      subtotal: conta.subtotal,
      frete: conta.frete,
      total: conta.total,
      freteACombinar: conta.frete === null,
      temFoto: itens().some((i) => i.foto),
      mensagem: escreverMensagem(numero, conta),
      sacola: JSON.stringify(sacola.ler()),
    };
    // No celular a página pode recarregar enquanto o cliente está no app do banco
    try {
      sessionStorage.setItem(chavePedido, JSON.stringify(pedido));
    } catch {}
    // Compra finalizada: o pedido vai para a conta (criada aqui, se for a primeira) e a sacola esvazia
    const cliente = { nome: v("nome"), sobrenome: v("sobrenome"), cpf: numeros(v("cpf")), whatsapp: v("whatsapp"), email: v("email") };
    if (contas.registrar(cliente, pedido)) sacola.gravar([]);
    mostrarPix(pedido, true);
  });

  /* Copiar */
  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = texto;
      area.style.cssText = "position:fixed;top:0;opacity:0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  };
  pagina.querySelectorAll("[data-copiar]").forEach((botao) => {
    const rotulo = botao.textContent;
    let volta;
    botao.addEventListener("click", async () => {
      const codigo = botao.dataset.copiar === "codigo";
      const ok = await copiar(codigo ? codigoPix : loja.chavePix);
      botao.focus();
      botao.textContent = ok ? "Copiado" : "Não foi possível copiar";
      $(".compra__aviso").textContent = ok ? (codigo ? "Código Pix copiado." : "Chave Pix copiada.") : "Selecione o texto e copie.";
      clearTimeout(volta);
      volta = setTimeout(() => (botao.textContent = rotulo), 1800);
    });
  });
  $("#pix-codigo").addEventListener("focus", (e) => e.target.select());

  $(".compra__enviar").addEventListener("click", () => {
    // Pedido entregue à conversa: não dá mais para corrigir por aqui
    try {
      if (pedidoAtual.sacola === JSON.stringify(sacola.ler())) sacola.gravar([]);
      sessionStorage.removeItem(chavePedido);
    } catch {}
    $(".compra__corrigir").hidden = true;
  });
  $(".compra__corrigir").addEventListener("click", () => {
    try {
      sessionStorage.removeItem(chavePedido);
      sessionStorage.setItem(chaveCorrigir, pedidoAtual.numero);
    } catch {}
    if (!sacola.ler().length) sacola.gravar(JSON.parse(pedidoAtual.sacola));
    pago.hidden = true;
    form.hidden = false;
    mostrarResumo();
    window.scrollTo(0, 0);
    campos.nome.focus({ preventScroll: true });
  });

  preencherComConta();
  mostrarResumo();
  window.addEventListener("pageshow", () => {
    repetirCpf();
    mostrarResumo();
  });
  // Vindo de Minha conta para pagar um pedido (?pedido=número)
  const procurado = new URLSearchParams(location.search).get("pedido");
  const daConta = procurado && contas.aberta()?.pedidos.find((p) => p.numero === procurado);
  if (daConta) {
    mostrarPix(daConta, false);
    $(".compra__corrigir").hidden = true;
    return;
  }
  try {
    const salvo = JSON.parse(sessionStorage.getItem(chavePedido));
    if (salvo && ["[]", salvo.sacola].includes(JSON.stringify(sacola.ler()))) mostrarPix(salvo, false);
  } catch {}
})();
