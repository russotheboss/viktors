/* Campo de e-mail do rodapé: cada letra digitada surge com um pequeno salto.
   O campo real continua recebendo o texto; as letras animadas são uma camada
   visual por cima. Sem JavaScript, ou com "reduzir movimento" ligado no
   aparelho, o campo funciona normalmente, sem o efeito. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".rodape__campo").forEach((campo) => {
    const input = campo.querySelector("input");
    const camada = document.createElement("span");
    const texto = document.createElement("span");
    camada.className = "rodape__letras";
    camada.setAttribute("aria-hidden", "true");
    camada.append(texto);
    campo.append(camada);

    let atual = [];

    const alinhar = () => {
      texto.style.transform = `translateX(${-input.scrollLeft}px)`;
    };

    const atualizar = (animar) => {
      const novo = Array.from(input.value);

      // Domínio com acento: o navegador devolve um texto diferente do que mostra
      campo.classList.toggle("rodape__campo--animado", !input.value.includes("xn--"));

      // Descobre só o trecho que mudou, para não reanimar o que já estava lá
      let inicio = 0;
      while (inicio < atual.length && inicio < novo.length && atual[inicio] === novo[inicio]) inicio++;
      let fim = 0;
      while (
        fim < atual.length - inicio &&
        fim < novo.length - inicio &&
        atual[atual.length - 1 - fim] === novo[novo.length - 1 - fim]
      ) fim++;

      for (let i = atual.length - fim - 1; i >= inicio; i--) texto.children[i].remove();

      const seguinte = texto.children[inicio] || null;
      novo.slice(inicio, novo.length - fim).forEach((letra, i) => {
        const span = document.createElement("span");
        span.textContent = letra;
        if (animar) {
          span.className = "rodape__letra";
          span.style.animationDelay = `${Math.min(i * 18, 260)}ms`; // texto colado entra em onda
        }
        texto.insertBefore(span, seguinte);
      });

      atual = novo;
      alinhar();
      requestAnimationFrame(alinhar);
    };

    // E-mail não tem espaço
    input.addEventListener("beforeinput", (e) => {
      if (e.data && !e.data.trim()) e.preventDefault();
    });
    input.addEventListener("input", (e) => {
      if (e.inputType === "insertFromPaste" || e.inputType === "insertFromDrop") input.value = input.value.trim();
      atualizar(true);
    });
    input.addEventListener("change", () => atualizar(false));
    input.addEventListener("scroll", alinhar);
    input.addEventListener("blur", () => requestAnimationFrame(alinhar));
    input.form.addEventListener("reset", () => setTimeout(() => atualizar(false)));
    window.addEventListener("pageshow", () => atualizar(false));

    atualizar(false);
  });
})();

/* Catálogo: para incluir uma peça, copie um bloco e troque os dados.
   As fotos ficam em imagens/foto-<id>-<vista>.webp (e a menor, com -p no fim). */
const cores = {
  preto: { nome: "Preto", feminino: "preta", tom: "#0b0b0c" },
  "off-white": { nome: "Off-white", feminino: "off-white", tom: "#ece8de" },
  cinza: { nome: "Cinza", feminino: "cinza", tom: "#8e8f92" },
  chumbo: { nome: "Cinza", feminino: "cinza", tom: "#434447" },
};

const descricaoPadrao =
  "Modelagem ampla, tecido encorpado e estampa marcante nas costas. Estilo urbano, atitude em cada detalhe.";

const descricaoPersonalizada = (personagem) =>
  `Estampa personalizada nas costas, com o rosto da sua namorada e a ${personagem}. O rosto que aparece na foto do produto é só um exemplo.`;

/* "corDaFoto" é a cor que aparece nas fotos; "vistas" são as fotos que existem;
   "personalizada" pede a foto do cliente antes de pôr na sacola */
const catalogo = {
  "no-risk": {
    nome: "No Risk No Gain",
    titulo: ["No Risk", "No Gain"],
    preco: 147,
    corDaFoto: "preto",
    cores: ["preto", "off-white", "cinza"],
    vistas: ["costas", "lateral", "frente"],
    descricao: descricaoPadrao,
  },
  garfield: {
    nome: "Garfield",
    titulo: ["Garfield"],
    preco: 147,
    corDaFoto: "off-white",
    cores: ["off-white"],
    vistas: ["costas"],
    descricao: descricaoPadrao,
  },
  "homem-aranha": {
    nome: "Homem-Aranha",
    titulo: ["Homem-", "Aranha"],
    preco: 147,
    corDaFoto: "preto",
    cores: ["preto"],
    vistas: ["costas"],
    descricao: descricaoPadrao,
  },
  "snoop-dogg": {
    nome: "Snoop Dogg",
    titulo: ["Snoop", "Dogg"],
    preco: 147,
    corDaFoto: "preto",
    cores: ["preto"],
    vistas: ["costas"],
    descricao: descricaoPadrao,
  },
  sabotage: {
    nome: "Sabotage",
    titulo: ["Sabotage"],
    preco: 147,
    corDaFoto: "chumbo",
    cores: ["chumbo"],
    vistas: ["costas"],
    descricao: descricaoPadrao,
  },
  bart: {
    nome: "Bart",
    titulo: ["Bart"],
    preco: 147,
    corDaFoto: "chumbo",
    cores: ["chumbo"],
    vistas: ["costas"],
    descricao: descricaoPadrao,
  },
  "harry-potter": {
    nome: "Harry Potter",
    titulo: ["Harry", "Potter"],
    preco: 147,
    corDaFoto: "preto",
    cores: ["preto"],
    vistas: ["costas"],
    descricao: descricaoPadrao,
  },
  "my-melody": {
    nome: "My Melody",
    titulo: ["My", "Melody"],
    preco: 147,
    corDaFoto: "off-white",
    cores: ["off-white"],
    vistas: ["costas"],
    descricao: descricaoPersonalizada("My Melody"),
    personalizada: true,
  },
  kuromi: {
    nome: "Kuromi",
    titulo: ["Kuromi"],
    preco: 147,
    corDaFoto: "off-white",
    cores: ["off-white"],
    vistas: ["costas"],
    descricao: descricaoPersonalizada("Kuromi"),
    personalizada: true,
  },
  lisa: {
    nome: "Lisa",
    titulo: ["Lisa"],
    preco: 147,
    corDaFoto: "preto",
    cores: ["preto"],
    vistas: ["costas", "frente"],
    descricao: "Modelagem ampla e tecido encorpado. Estilo urbano, atitude em cada detalhe.",
  },
};

const emReais = (valor) => `R$ ${valor.toFixed(2).replace(".", ",")}`;

/* Sacola: guarda as peças no navegador e mostra a quantidade no topo.
   TODO: a página do carrinho ainda não lê esta lista. */
const sacola = {
  chave: "viktors-sacola",

  ler() {
    try {
      const itens = JSON.parse(localStorage.getItem(this.chave));
      return Array.isArray(itens) ? itens : [];
    } catch {
      return [];
    }
  },

  adicionar(peca) {
    const itens = this.ler();
    const igual = itens.find((i) => ["id", "tamanho", "cor", "foto"].every((dado) => i[dado] === peca[dado]));
    if (igual) igual.quantidade++;
    else itens.push({ ...peca, quantidade: 1 });
    try {
      localStorage.setItem(this.chave, JSON.stringify(itens));
    } catch {
      return false;
    }
    this.mostrar();
    return true;
  },

  mostrar() {
    const total = this.ler().reduce((soma, i) => soma + i.quantidade, 0);
    const link = document.querySelector(".topo__sacola");
    const selo = link.querySelector(".topo__qtd");
    selo.hidden = total === 0;
    selo.textContent = total > 99 ? "99+" : total;
    link.setAttribute("aria-label", total ? `Sacola, ${total} ${total === 1 ? "item" : "itens"}` : "Sacola");
  },
};

sacola.mostrar();
window.addEventListener("pageshow", () => sacola.mostrar());

/* Fotos dos clientes: ficam no navegador de quem compra, e a peça na sacola leva o código em "foto".
   TODO: ao finalizar o pedido, enviar a foto para a loja (precisa de servidor). */
const fotosClientes = {
  abrir() {
    this.banco ??= new Promise((ok, falha) => {
      const pedido = indexedDB.open("viktors", 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore("fotos");
      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => falha(pedido.error);
    });
    return this.banco;
  },

  async usar(modo, acao) {
    const banco = await this.abrir();
    return new Promise((ok, falha) => {
      const transacao = banco.transaction("fotos", modo);
      const pedido = acao(transacao.objectStore("fotos"));
      transacao.oncomplete = () => ok(pedido.result);
      transacao.onerror = transacao.onabort = () => falha(transacao.error);
    });
  },

  naSacola: (codigo) => sacola.ler().some((i) => i.foto === codigo),
  ler(codigo) {
    return this.usar("readonly", (fotos) => fotos.get(codigo));
  },
  guardar(codigo, arquivo) {
    return this.usar("readwrite", (fotos) => fotos.put(arquivo, codigo));
  },
  async apagar(codigo) {
    if (!this.naSacola(codigo)) await this.usar("readwrite", (fotos) => fotos.delete(codigo));
  },

  // Apaga as fotos que ninguém pôs na sacola em 7 dias (o código começa pela data)
  async limpar() {
    const limite = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const codigos = await this.usar("readonly", (fotos) => fotos.getAllKeys());
    await Promise.all(codigos.filter((codigo) => parseInt(codigo) < limite).map((codigo) => this.apagar(codigo)));
  },
};

/* Menu do celular */
(() => {
  const botao = document.querySelector(".topo__abrir");
  const menu = document.querySelector(".topo__menu");
  const abrir = (sim) => {
    menu.classList.toggle("topo__menu--aberto", sim);
    botao.setAttribute("aria-expanded", sim);
  };

  botao.addEventListener("click", () => abrir(botao.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => e.target.closest("a") && abrir(false));
  document.addEventListener("click", (e) => !e.target.closest(".topo") && abrir(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && botao.getAttribute("aria-expanded") === "true") {
      abrir(false);
      botao.focus();
    }
  });
})();

/* Primeira seção: troca de produto, tamanho e botão Adicionar */
(() => {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const $ = (seletor) => hero.querySelector(seletor);
  const textos = $(".hero__textos");
  const titulo = $(".hero__titulo");
  const tamanhos = $(".hero__tamanhos");
  const legenda = tamanhos.querySelector("legend");
  const rotulo = $(".hero__rotulo");
  const aviso = $(".hero__aviso");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  let trocaTexto;
  let voltaRotulo;

  const produto = () => $('input[name="produto"]:checked');
  const preco = (input) => `R$ ${Number(input.dataset.preco).toFixed(2).replace(".", ",")}`;

  const mostrarRotulo = () => {
    clearTimeout(voltaRotulo);
    rotulo.innerHTML = `<strong>Adicionar</strong> · <span class="hero__preco">${preco(produto())}</span>`;
  };

  const limparErro = () => {
    tamanhos.classList.remove("hero__tamanhos--erro");
    legenda.textContent = "Tamanho";
  };

  const mostrarProduto = (animar) => {
    const p = produto();
    hero.querySelectorAll(".hero__banner").forEach((b) => {
      b.classList.toggle("hero__banner--ativo", b.dataset.produto === p.value);
    });
    $(".hero__detalhes").href = p.dataset.link;
    mostrarRotulo();

    const escrever = () => {
      const linhas = p.dataset.titulo.split("|");
      titulo.replaceChildren(...linhas.flatMap((linha, i) => (i ? [document.createElement("br"), linha] : [linha])));
      titulo.classList.toggle("hero__titulo--longo", linhas.some((linha) => linha.length > 7));
      textos.classList.remove("hero__textos--trocando");
    };
    clearTimeout(trocaTexto);
    if (!animar || semMovimento.matches) return escrever();
    textos.classList.add("hero__textos--trocando");
    trocaTexto = setTimeout(escrever, 180);
  };

  hero.querySelectorAll('input[name="produto"]').forEach((input) => {
    input.addEventListener("change", () => {
      mostrarProduto(true);
      // No celular a foto fica acima dos cards: volta até ela
      if (hero.getBoundingClientRect().top < -80) {
        hero.scrollIntoView({ behavior: semMovimento.matches ? "auto" : "smooth" });
      }
    });
  });

  tamanhos.addEventListener("change", limparErro);

  $(".hero__compra").addEventListener("submit", (e) => {
    e.preventDefault();
    const p = produto();
    const tamanho = $('input[name="tamanho"]:checked');

    if (!tamanho) {
      tamanhos.classList.add("hero__tamanhos--erro");
      legenda.textContent = "Escolha um tamanho";
      aviso.textContent = "Escolha um tamanho antes de adicionar.";
      tamanhos.querySelector("input").focus();
      return;
    }

    const ok = sacola.adicionar({
      id: p.value,
      nome: p.dataset.nome,
      cor: catalogo[p.value].corDaFoto,
      tamanho: tamanho.value,
      preco: Number(p.dataset.preco),
    });
    clearTimeout(voltaRotulo);
    rotulo.innerHTML = ok ? "<strong>Adicionado à sacola</strong>" : "<strong>Não foi possível adicionar</strong>";
    aviso.textContent = ok ? `${p.dataset.nome}, tamanho ${tamanho.value}, adicionado à sacola.` : "Não foi possível adicionar.";
    voltaRotulo = setTimeout(mostrarRotulo, 1800);
  });

  // O navegador pode lembrar a última escolha ao voltar para a página
  mostrarProduto(false);
  window.addEventListener("pageshow", () => mostrarProduto(false));
})();

/* Página do produto: produto.html?p=<id do catálogo> */
(() => {
  const pagina = document.querySelector(".pagina-produto");
  if (!pagina) return;

  const $ = (seletor) => pagina.querySelector(seletor);
  const pedido = new URLSearchParams(location.search).get("p");
  const id = Object.hasOwn(catalogo, pedido ?? "") ? pedido : "no-risk";
  const peca = catalogo[id];
  const campo = (nome) => $(`[data-campo="${nome}"]`);
  const maiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

  // O HTML já vem com a No Risk; as outras peças são montadas aqui
  if (id !== "no-risk") {
    document.title = `${peca.nome} - VIKTORS`;
    campo("nome").textContent = peca.nome;
    campo("titulo").innerHTML = peca.titulo.join("<br>");
    campo("titulo").classList.toggle("produto__titulo--longo", peca.titulo.some((linha) => linha.length > 7));
    campo("descricao").textContent = peca.descricao;
    campo("preco").textContent = emReais(peca.preco);

    const modeloFoto = $(".produto__foto");
    $(".produto__fotos").replaceChildren(
      ...peca.vistas.map((vista, i) => {
        const foto = modeloFoto.cloneNode(true);
        const img = foto.querySelector("img");
        const arquivo = `imagens/foto-${id}-${vista}`;
        foto.id = `foto-${i + 1}`;
        img.srcset = `${arquivo}-p.webp 540w, ${arquivo}.webp 1086w`;
        img.src = `${arquivo}.webp`;
        img.alt = `Camiseta ${peca.nome}, ${vista}`;
        foto.querySelector("figcaption").innerHTML = `<span>0${i + 1}</span> ${maiuscula(vista)}`;
        return foto;
      }),
    );
    $(".produto__vistas ol").innerHTML = peca.vistas
      .map((vista, i) => `<li><a href="#foto-${i + 1}"><span>0${i + 1}</span> ${maiuscula(vista)}</a></li>`)
      .join("");
    $(".produto__pontos").innerHTML = "<span></span>".repeat(peca.vistas.length);
    $(".produto__vistas").hidden = $(".produto__pontos").hidden = peca.vistas.length < 2;

    $(".produto__cores-lista").innerHTML = peca.cores
      .map(
        (cor) => `<label><input type="radio" name="cor" value="${cor}"${cor === peca.corDaFoto ? " checked" : ""}>
          <span class="produto__amostra" style="--cor: ${cores[cor].tom}"></span>
          <span class="produto__cor-nome">${cores[cor].nome}</span></label>`,
      )
      .join("");

    // Põe a No Risk no lugar da peça aberta (ou do último card)
    const card = ($(`.combina__favorito[data-id="${id}"]`) ?? $(".combina__card:last-child")).closest("li");
    card.querySelector("a").href = "produto.html?p=no-risk";
    card.querySelector("img").src = "imagens/foto-no-risk-costas-p.webp";
    card.querySelector("strong").textContent = catalogo["no-risk"].nome;
    card.querySelector(".combina__preco").textContent = emReais(catalogo["no-risk"].preco);
    const favorito = card.querySelector("button");
    favorito.dataset.id = "no-risk";
    favorito.setAttribute("aria-label", `Favoritar ${catalogo["no-risk"].nome}`);
    card.parentElement.prepend(card);
  }

  /* Cor */
  const corEscolhida = () => $('input[name="cor"]:checked').value;
  const mostrarCor = () => {
    const cor = corEscolhida();
    campo("cor").textContent = cores[cor].nome;
    campo("sub").textContent = `Camiseta oversized ${cores[cor].feminino}`;
    $(".produto__nota").textContent =
      cor === peca.corDaFoto ? "" : `As fotos mostram a peça na cor ${cores[peca.corDaFoto].feminino}.`;
  };
  $(".produto__cores").addEventListener("change", mostrarCor);
  mostrarCor();
  window.addEventListener("pageshow", mostrarCor);

  const foto = peca.personalizada ? prepararFoto() : null;

  /* Peças personalizadas: escolha da estampa e foto do cliente */
  function prepararFoto() {
    const chave = "viktors-foto";
    const area = $(".produto__personalizar");
    const envio = $(".produto__envio");
    const entrada = $("#foto-cliente");
    const miniatura = $(".produto__miniatura");
    const icone = miniatura.innerHTML;
    const [nome, detalhe] = $(".produto__envio-texto").children;
    const convite = [nome.textContent, detalhe.textContent];
    const remover = $(".produto__remover");
    const estado = $(".produto__estado");
    let codigo = null;
    let tentativa = 0;

    const modelos = $(".produto__modelos");
    modelos.hidden = area.hidden = false;
    modelos.querySelectorAll("a").forEach((link) => {
      if (link.dataset.id === id) link.setAttribute("aria-current", "page");
      // Trocar de estampa não perde o tamanho escolhido
      link.addEventListener("click", () => {
        link.href = `produto.html?p=${link.dataset.id}&t=${$('input[name="tamanho"]:checked').value}`;
      });
    });
    const tamanho = new URLSearchParams(location.search).get("t");
    pagina.querySelectorAll('input[name="tamanho"]').forEach((opcao) => {
      if (opcao.value === tamanho) opcao.checked = true;
    });

    // sessionStorage: a mesma foto continua ao trocar entre My Melody e Kuromi
    const lembrar = (novo) => {
      codigo = novo;
      try {
        if (novo) sessionStorage.setItem(chave, novo);
        else sessionStorage.removeItem(chave);
      } catch {}
    };
    const avisar = (texto, erro = false) => {
      area.classList.toggle("produto__personalizar--erro", erro);
      estado.textContent = texto;
    };
    const mostrarFoto = (imagem) => {
      const antiga = miniatura.querySelector("img");
      if (antiga) URL.revokeObjectURL(antiga.src);
      if (imagem) miniatura.replaceChildren(imagem);
      else miniatura.innerHTML = icone;
      [nome.textContent, detalhe.textContent] = imagem ? ["Foto escolhida", "Trocar foto"] : convite;
      envio.classList.toggle("produto__envio--pronta", Boolean(imagem));
      remover.hidden = !imagem;
    };
    const abrirImagem = async (arquivo) => {
      const imagem = new Image();
      imagem.alt = "";
      imagem.src = URL.createObjectURL(arquivo);
      try {
        await imagem.decode();
      } catch (erro) {
        URL.revokeObjectURL(imagem.src);
        throw erro;
      }
      return imagem;
    };

    const receber = async (arquivo) => {
      const vez = ++tentativa;
      if (arquivo.size > 20 * 1024 * 1024) return avisar("Essa foto passa de 20 MB. Escolha uma menor.", true);
      avisar("Carregando a foto…");

      let imagem;
      try {
        if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.type)) throw new Error("formato");
        imagem = await abrirImagem(arquivo);
      } catch {
        if (vez === tentativa) avisar("Não conseguimos abrir esse arquivo. Envie uma foto em JPG, PNG ou WebP.", true);
        return;
      }

      const novo = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      try {
        await fotosClientes.guardar(novo, arquivo);
      } catch {
        URL.revokeObjectURL(imagem.src);
        if (vez === tentativa) avisar("O navegador não deixou guardar a foto. Saia da janela anônima ou tente em outro navegador.", true);
        return;
      }
      if (vez !== tentativa) {
        URL.revokeObjectURL(imagem.src);
        return fotosClientes.apagar(novo).catch(() => {});
      }

      if (codigo) fotosClientes.apagar(codigo).catch(() => {});
      lembrar(novo);
      mostrarFoto(imagem);
      const pequena = Math.min(imagem.naturalWidth, imagem.naturalHeight) < 800;
      avisar(pequena ? "Essa foto é pequena e a estampa pode perder qualidade. Se tiver uma maior, prefira ela." : "");
    };

    entrada.addEventListener("change", () => {
      const [arquivo] = entrada.files;
      entrada.value = "";
      if (arquivo) receber(arquivo);
    });
    remover.addEventListener("click", () => {
      tentativa++;
      if (codigo) fotosClientes.apagar(codigo).catch(() => {});
      lembrar(null);
      mostrarFoto(null);
      avisar("");
      entrada.focus();
    });

    ["dragenter", "dragover"].forEach((evento) =>
      envio.addEventListener(evento, (e) => {
        e.preventDefault();
        envio.classList.add("produto__envio--arrastando");
      }),
    );
    ["dragleave", "drop"].forEach((evento) =>
      envio.addEventListener(evento, () => envio.classList.remove("produto__envio--arrastando")),
    );
    envio.addEventListener("drop", (e) => {
      e.preventDefault();
      if (e.dataTransfer.files[0]) receber(e.dataTransfer.files[0]);
    });

    (async () => {
      let salvo;
      try {
        salvo = sessionStorage.getItem(chave);
      } catch {}
      if (salvo) {
        const arquivo = await fotosClientes.ler(salvo);
        const imagem = arquivo && (await abrirImagem(arquivo));
        if (imagem && !tentativa) {
          lembrar(salvo);
          mostrarFoto(imagem);
        }
      }
      await fotosClientes.limpar();
    })().catch(() => {});

    return {
      codigo: () => codigo,
      pedir() {
        avisar("Envie a foto dela para continuar.", true);
        entrada.focus({ preventScroll: true });
        area.scrollIntoView({ behavior: semMovimento.matches ? "auto" : "smooth", block: "nearest" });
      },
    };
  }

  /* Adicionar à sacola */
  const rotulo = $(".produto__rotulo");
  let volta;
  $(".produto__form").addEventListener("submit", (e) => {
    e.preventDefault();
    const tamanho = $('input[name="tamanho"]:checked').value;
    const cor = corEscolhida();
    if (foto && !foto.codigo()) return foto.pedir();
    const ok = sacola.adicionar({ id, nome: peca.nome, cor, tamanho, preco: peca.preco, foto: foto?.codigo() });
    rotulo.textContent = ok ? "Adicionado" : "Não foi possível";
    $(".produto__aviso").textContent = ok
      ? `${peca.nome}, ${cores[cor].nome.toLowerCase()}, tamanho ${tamanho}, adicionado à sacola.`
      : "Não foi possível adicionar.";
    clearTimeout(volta);
    volta = setTimeout(() => (rotulo.textContent = "Adicionar à sacola"), 1800);
  });

  /* Frete. TODO: ligar a uma transportadora (Correios, Melhor Envio etc.) */
  const cep = $("#cep");
  const resposta = $(".produto__frete-resposta");
  cep.addEventListener("input", () => {
    const n = cep.value.replace(/\D/g, "").slice(0, 8);
    cep.value = n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
    resposta.textContent = "";
  });
  $(".produto__frete").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!/^\d{5}-\d{3}$/.test(cep.value)) {
      resposta.textContent = "Digite um CEP com 8 números.";
      cep.focus();
      return;
    }
    resposta.innerHTML = 'O cálculo automático ainda não está disponível. <a href="contato.html">Fale com a gente</a> para saber o frete.';
  });

  /* Fotos: marca a que está à vista */
  const trilho = $(".produto__fotos");
  const fotos = [...pagina.querySelectorAll(".produto__foto")];
  const links = [...pagina.querySelectorAll(".produto__vistas a")];
  const pontos = [...pagina.querySelectorAll(".produto__pontos span")];
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  let agendado = false;

  const marcar = () => {
    agendado = false;
    const deLado = trilho.scrollWidth > trilho.clientWidth + 1;
    const distancia = (foto) => {
      const b = foto.getBoundingClientRect();
      return deLado
        ? Math.abs(b.left - trilho.getBoundingClientRect().left)
        : Math.abs((b.top + b.bottom) / 2 - (innerHeight + 60) / 2);
    };
    const atual = fotos.reduce((perto, foto, i) => (distancia(foto) < distancia(fotos[perto]) ? i : perto), 0);
    [links, pontos].forEach((lista) => lista.forEach((el, i) => el.classList.toggle("ativo", i === atual)));
    links.forEach((el, i) => (i === atual ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current")));
  };
  const agendar = () => {
    if (!agendado) requestAnimationFrame(marcar);
    agendado = true;
  };
  window.addEventListener("scroll", agendar, { passive: true });
  window.addEventListener("resize", agendar);
  trilho.addEventListener("scroll", agendar, { passive: true });
  marcar();

  links.forEach((link, i) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      fotos[i].scrollIntoView({ behavior: semMovimento.matches ? "auto" : "smooth", block: "start" });
    });
  });

  /* Laterais mais altas que a tela rolam até o fim antes de fixar */
  const medir = new ResizeObserver((lista) => {
    lista.forEach(({ target }) => target.style.setProperty("--altura", `${target.offsetHeight}px`));
  });
  medir.observe($(".produto__info"));
  medir.observe($(".produto__compra"));
})();

/* Favoritos: corações da coleção e do "Combina com" */
(() => {
  const chave = "viktors-favoritos";
  const botoes = document.querySelectorAll(".colecao__favorito, .combina__favorito");
  const ler = () => {
    try {
      const lista = JSON.parse(localStorage.getItem(chave));
      return Array.isArray(lista) ? lista : [];
    } catch {
      return [];
    }
  };
  const mostrar = () => {
    const lista = ler();
    botoes.forEach((botao) => botao.setAttribute("aria-pressed", lista.includes(botao.dataset.id)));
  };

  botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
      const marcado = botao.getAttribute("aria-pressed") !== "true";
      const lista = ler().filter((item) => item !== botao.dataset.id);
      if (marcado) lista.push(botao.dataset.id);
      try {
        localStorage.setItem(chave, JSON.stringify(lista));
      } catch {}
      botao.setAttribute("aria-pressed", marcado);
    });
  });
  mostrar();
  window.addEventListener("pageshow", mostrar);
})();

/* Nova coleção: adicionar à sacola direto do card */
(() => {
  const colecao = document.querySelector(".colecao");
  if (!colecao) return;
  const aviso = colecao.querySelector(".colecao__aviso");

  colecao.querySelectorAll(".colecao__adicionar").forEach((painel) => {
    const { id } = painel.closest(".colecao__card").dataset;
    const peca = catalogo[id];
    if (peca.personalizada) return; // precisa da foto: o card leva à página da peça
    const texto = painel.querySelector("p");
    const convite = texto.textContent;
    let volta;

    painel.addEventListener("click", (e) => {
      const botao = e.target.closest("button");
      if (!botao) return;
      const ok = sacola.adicionar({
        id,
        nome: peca.nome,
        cor: peca.corDaFoto,
        tamanho: botao.value,
        preco: peca.preco,
      });
      texto.textContent = ok ? `Adicionado · tamanho ${botao.value}` : "Não foi possível adicionar";
      aviso.textContent = ok ? `${peca.nome}, tamanho ${botao.value}, adicionado à sacola.` : texto.textContent;
      clearTimeout(volta);
      volta = setTimeout(() => (texto.textContent = convite), 1800);
    });
  });
})();
