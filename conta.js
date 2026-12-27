/* Minha conta: visão geral, pedidos, endereços e dados.
   As contas ficam em "contas" (script.js) e são criadas ao finalizar a compra (checkout.js).
   O andamento de cada pedido vem do arquivo status-pedidos.js. */
(() => {
  const pagina = document.querySelector(".conta");
  const $ = (seletor) => pagina.querySelector(seletor);
  const seguro = (texto) => {
    const caixa = document.createElement("i");
    caixa.textContent = texto ?? "";
    return caixa.innerHTML.replaceAll('"', "&quot;");
  };
  const data = (iso) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const icone = (tamanho, desenho, traco = 2) =>
    `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${desenho}"/></svg>`;
  const seta = icone(24, "M3 12h18M14 5l7 7-7 7");
  const certo = icone(20, "m5 12.5 4.5 4.5L19 7.5", 3);

  /* Andamento */
  const etapas = ["Pedido realizado", "Pagamento aprovado", "Em trânsito", "Entregue"];
  const situacoes = {
    aguardando: { nome: "Aguardando pagamento", etapa: 0 },
    pago: { nome: "Pagamento aprovado", etapa: 1 },
    "em transito": { nome: "Em trânsito", etapa: 2, classe: "transito" },
    entregue: { nome: "Entregue", etapa: 3 },
    cancelado: { nome: "Cancelado", etapa: null },
  };
  const situacaoDe = (pedido) => {
    // Aceita "Em trânsito", "em transito" etc.
    const escrita = String(window.statusPedidos?.[pedido.numero] ?? pedido.situacao ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
    const chave = Object.hasOwn(situacoes, escrita) ? escrita : "aguardando";
    return { chave, ...situacoes[chave] };
  };
  // O número no fim do endereço evita que o navegador mostre um andamento antigo
  const andamento = new Promise((pronto) => {
    const arquivo = document.createElement("script");
    arquivo.src = `status-pedidos.js?${Date.now()}`;
    arquivo.onload = arquivo.onerror = pronto;
    document.head.append(arquivo);
  });

  /* Pedaços da tela */
  const selo = ({ chave, nome, classe = chave }) => `<span class="conta__selo conta__selo--${classe}">${nome}</span>`;
  const topoDoPedido = (pedido, situacao) => `
    <div class="conta__pedido-topo">
      <h4>Pedido #${seguro(pedido.numero)}</h4>
      ${selo(situacao)}
      <time datetime="${seguro(pedido.data)}">${data(pedido.data)}</time>
    </div>`;
  const linhaDoTempo = ({ etapa }) =>
    etapa === null
      ? ""
      : `<ol class="conta__etapas">${etapas
          .map((nome, i) => {
            const feita = i <= etapa;
            return `<li${feita ? ' class="conta__feita"' : ""}${i === etapa ? ' aria-current="step"' : ""}><span class="conta__bolinha">${feita ? certo : ""}</span><span>${nome}</span></li>`;
          })
          .join("")}</ol>`;
  const pecaDoPedido = (i, extra = "") => `
    <div class="conta__peca">
      <img src="imagens/foto-${seguro(i.id)}-costas-p.webp" alt="" width="540" height="720">
      <div class="conta__peca-dados">
        <strong>${seguro(i.nome)}</strong>
        <span>${seguro(cores[i.cor]?.nome ?? i.cor)} · ${seguro(i.tamanho)} · ${i.quantidade} ${i.quantidade === 1 ? "unidade" : "unidades"}</span>
        ${i.foto ? "<span>Personalizada com foto</span>" : ""}
        <b>${emReais(i.preco * i.quantidade)}</b>
        ${extra}
      </div>
    </div>`;
  const tabela = (pedidos) => `
    <table class="conta__tabela conta__quadro">
      <thead><tr><th scope="col">Pedido</th><th scope="col">Data</th><th scope="col">Status</th><th scope="col">Total</th><th scope="col">Detalhes</th></tr></thead>
      <tbody>${pedidos
        .map(
          (p) => `<tr>
            <th scope="row">#${seguro(p.numero)}</th>
            <td>${data(p.data)}</td>
            <td>${selo(situacaoDe(p))}</td>
            <td>${emReais(p.total)}</td>
            <td><a href="#pedido-${seguro(p.numero)}" aria-label="Detalhes do pedido ${seguro(p.numero)}">Detalhes ${seta}</a></td>
          </tr>`,
        )
        .join("")}</tbody>
    </table>`;
  const enderecoEmLinhas = (e) => `
    <p>${seguro(e.endereco)}, ${seguro(e.numero)}${e.complemento ? `, ${seguro(e.complemento)}` : ""}</p>
    <p>${seguro(e.bairro)}, ${seguro(e.cidade)} - ${seguro(e.estado)}</p>
    <p>CEP ${seguro(e.cep)}</p>`;

  /* Telas */
  const telas = {
    "visao-geral"({ nome, pedidos }) {
      $(".conta__ola").textContent = `Olá, ${nome.split(/\s+/)[0]}!`;
      const [ultimo] = pedidos;
      const situacao = situacaoDe(ultimo);
      const outras = ultimo.itens.length - 1;
      $(".conta__ultimo").innerHTML = `
        <div class="conta__pedido conta__quadro">
          ${topoDoPedido(ultimo, situacao)}
          ${linhaDoTempo(situacao)}
          <div class="conta__resumo">
            ${pecaDoPedido(ultimo.itens[0], outras ? `<span>e mais ${outras} ${outras === 1 ? "peça" : "peças"} neste pedido</span>` : "")}
            <div class="conta__metodo"><span>Método:</span> <b>Pix</b></div>
            <a class="conta__botao conta__botao--claro" href="#pedido-${seguro(ultimo.numero)}">Ver detalhes do pedido ${seta}</a>
          </div>
        </div>`;
      $(".conta__recentes").innerHTML = tabela(pedidos.slice(0, 3));
    },

    pedidos({ pedidos }) {
      $(".conta__lista").innerHTML = tabela(pedidos);
    },

    pedido({ pedidos }, numero) {
      const pedido = pedidos.find((p) => p.numero === numero);
      if (!pedido) {
        $(".conta__detalhe").innerHTML = '<p class="conta__quadro conta__vazio">Não encontramos este pedido na sua conta.</p>';
        return;
      }
      const situacao = situacaoDe(pedido);
      const frete = pedido.freteACombinar ? "A combinar" : pedido.frete ? emReais(pedido.frete) : "Grátis";
      $(".conta__detalhe").innerHTML = `
        <div class="conta__pedido conta__quadro">
          ${topoDoPedido(pedido, situacao)}
          ${linhaDoTempo(situacao)}
          ${
            situacao.chave === "aguardando"
              ? `<div class="conta__pagar"><p>Já pagou? A confirmação aparece aqui depois que a loja conferir o Pix.</p><a class="conta__botao" href="checkout.html?pedido=${encodeURIComponent(numero)}">Pagar com Pix</a></div>`
              : ""
          }
          ${pedido.itens.map((i) => pecaDoPedido(i)).join("")}
          <div class="conta__fim">
            <div><h4>Entrega</h4>${enderecoEmLinhas(pedido.entrega)}</div>
            <div><h4>Pagamento por Pix</h4>
              <dl>
                <div><dt>Subtotal</dt><dd>${emReais(pedido.subtotal)}</dd></div>
                <div><dt>Frete</dt><dd>${frete}</dd></div>
                <div><dt>Total</dt><dd>${emReais(pedido.total)}</dd></div>
              </dl>
            </div>
          </div>
        </div>`;
    },

    enderecos({ enderecos }) {
      fecharEndereco();
      $(".conta__enderecos").innerHTML = enderecos
        .map(
          (e, i) => `<li class="conta__quadro" data-indice="${i}">
            ${i === 0 ? '<span class="conta__selo">Principal</span>' : ""}
            ${enderecoEmLinhas(e)}
            <div class="conta__acoes">
              <button class="conta__link" type="button" data-acao="editar">Editar</button>
              ${i ? '<button class="conta__link" type="button" data-acao="principal">Usar como principal</button>' : ""}
              ${enderecos.length > 1 ? '<button class="conta__link" type="button" data-acao="remover">Remover</button>' : ""}
            </div>
          </li>`,
        )
        .join("");
    },

    dados(conta) {
      ["nome", "sobrenome", "email", "whatsapp"].forEach((nome) => {
        formDados.elements[nome].value = conta[nome];
        marcarErro(formDados.elements[nome], "");
      });
      formDados.elements.cpf.value = mascaras.cpf(conta.cpf);
    },
  };

  const mostrar = (focar) => {
    const conta = contas.aberta();
    $(".conta__entrar").hidden = Boolean(conta);
    $(".conta__colunas").hidden = !conta;
    if (!conta) {
      if (focar) $("#entrar-titulo").focus({ preventScroll: true });
      return;
    }

    const [, numero] = location.hash.match(/^#pedido-(.+)$/) ?? [];
    const pedida = numero ? "pedido" : location.hash.slice(1);
    const nome = Object.hasOwn(telas, pedida) && (pedida !== "pedido" || numero) ? pedida : "visao-geral";
    telas[nome](conta, numero && decodeURIComponent(numero));
    pagina.querySelectorAll("[data-vista]").forEach((vista) => (vista.hidden = vista.dataset.vista !== nome));
    pagina.querySelectorAll(".conta__menu a").forEach((link) => {
      const atual = link.hash === `#${nome === "pedido" ? "pedidos" : nome}`;
      if (!atual) return link.removeAttribute("aria-current");
      link.setAttribute("aria-current", "page");
      // No celular o menu passa de lado: deixa o item atual à vista
      const faixa = link.closest("ul");
      faixa.scrollLeft = link.offsetLeft - (faixa.clientWidth - link.offsetWidth) / 2;
    });
    if (focar) {
      window.scrollTo(0, 0);
      $(`[data-vista="${nome}"] h2`).focus({ preventScroll: true });
    }
  };

  let sumir;
  const avisar = (texto) => {
    const aviso = $(".conta__aviso");
    aviso.textContent = texto;
    clearTimeout(sumir);
    sumir = setTimeout(() => (aviso.textContent = ""), 3500);
  };
  const salvar = (dados, texto) => {
    const ok = contas.mudar(dados);
    avisar(ok ? texto : "Não foi possível salvar. Tente de novo.");
    return ok;
  };

  /* Entrar e sair */
  const formEntrar = $(".conta__entrar form");
  const entradaCerta = ligarCampos(formEntrar);
  formEntrar.addEventListener("submit", (e) => {
    e.preventDefault();
    const erro = $(".conta__erro");
    erro.textContent = "";
    if (!entradaCerta()) return;
    if (!contas.entrar(formEntrar.elements.email.value, formEntrar.elements.cpf.value)) {
      erro.textContent = "Não encontramos uma conta com este e-mail e CPF neste aparelho. Confira os dados da sua compra.";
      return;
    }
    formEntrar.reset();
    mostrar(true);
  });
  $(".conta__sair").addEventListener("click", () => {
    contas.sair();
    history.replaceState(null, "", location.pathname);
    mostrar(true);
    window.scrollTo(0, 0);
  });

  /* Endereços */
  const formEndereco = $(".conta__form-endereco");
  const enderecoCerto = ligarCampos(formEndereco);
  let editando = null; // posição na lista, ou null para um endereço novo
  ligarCep(formEndereco);

  const abrirEndereco = (indice) => {
    editando = indice;
    formEndereco.reset();
    [...formEndereco.elements].forEach((campo) => campo.name && marcarErro(campo, ""));
    if (indice !== null) {
      Object.entries(contas.aberta().enderecos[indice]).forEach(([nome, valor]) => (formEndereco.elements[nome].value = valor));
    }
    const titulo = formEndereco.querySelector("h3");
    titulo.textContent = indice === null ? "Novo endereço" : "Editar endereço";
    formEndereco.hidden = false;
    $(".conta__novo").hidden = true;
    titulo.focus({ preventScroll: true });
    formEndereco.scrollIntoView({ block: "nearest" });
  };
  function fecharEndereco() {
    formEndereco.hidden = true;
    $(".conta__novo").hidden = false;
  }

  $(".conta__novo").addEventListener("click", () => abrirEndereco(null));
  $(".conta__cancelar").addEventListener("click", () => {
    fecharEndereco();
    $(".conta__novo").focus();
  });
  $(".conta__enderecos").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-acao]");
    const conta = botao && contas.aberta();
    if (!conta) return;
    const indice = Number(botao.closest("li").dataset.indice);
    if (botao.dataset.acao === "editar") return abrirEndereco(indice);
    const lista = [...conta.enderecos];
    const [escolhido] = lista.splice(indice, 1);
    if (botao.dataset.acao === "principal") lista.unshift(escolhido);
    salvar({ enderecos: lista }, botao.dataset.acao === "principal" ? "Endereço principal alterado." : "Endereço removido.");
    mostrar(true);
  });
  formEndereco.addEventListener("submit", (e) => {
    e.preventDefault();
    const conta = contas.aberta();
    if (!conta) return mostrar(true);
    if (!enderecoCerto()) return;
    const novo = Object.fromEntries([...new FormData(formEndereco)].map(([nome, valor]) => [nome, valor.trim()]));
    const lista = [...conta.enderecos];
    if (editando === null) lista.push(novo);
    else lista[editando] = novo;
    if (salvar({ enderecos: lista }, "Endereço salvo.")) mostrar(true);
  });

  /* Dados da conta */
  const formDados = $(".conta__form-dados");
  const dadosCertos = ligarCampos(formDados);
  formDados.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!contas.aberta()) return mostrar(true);
    if (!dadosCertos()) return;
    const novos = Object.fromEntries(["nome", "sobrenome", "email", "whatsapp"].map((nome) => [nome, formDados.elements[nome].value.trim()]));
    salvar(novos, "Dados salvos.");
  });

  andamento.then(() => {
    mostrar(false);
    window.addEventListener("hashchange", () => mostrar(true));
    // Voltou para a página ou mudou algo em outra aba
    window.addEventListener("pageshow", (e) => e.persisted && mostrar(false));
    window.addEventListener("storage", (e) => [contas.chave, contas.chaveAberta].includes(e.key) && mostrar(false));
  });
})();
