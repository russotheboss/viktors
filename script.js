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

/* TODO: contatos da loja, usados na página de contato e para receber os pedidos do checkout.
   whatsapp: só números com DDD (ex.: "11999998888"). Vazio, o botão do checkout não aparece. */
const atendimento = {
  whatsapp: "",
  email: "",
};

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
   "personalizada" pede a foto do cliente antes de pôr na sacola;
   "categoria" é o grupo na loja: jaquetas, moletom, regatas, bermudas, calcas ou acessorios. Sem ela, a peça é uma camisa. */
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
  lisa: {
    nome: "Lisa",
    titulo: ["Lisa"],
    preco: 147,
    corDaFoto: "preto",
    cores: ["preto"],
    vistas: ["costas", "frente"],
    descricao: "Modelagem ampla e tecido encorpado. Estilo urbano, atitude em cada detalhe.",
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
};

const numeros = (texto) => texto.replace(/\D/g, "");
const emReais = (valor) => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* Sacola: guarda as peças no navegador e mostra a quantidade no topo.
   A lista aparece na sacola lateral (mais abaixo) e no checkout. */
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

  // Mesma peça, tamanho, cor e foto contam como um item só
  codigo: (peca) => [peca.id, peca.tamanho, peca.cor, peca.foto ?? ""].join("|"),

  gravar(itens) {
    try {
      localStorage.setItem(this.chave, JSON.stringify(itens));
    } catch {
      return false;
    }
    this.mostrar();
    return true;
  },

  adicionar(peca) {
    const itens = this.ler();
    const igual = itens.find((i) => this.codigo(i) === this.codigo(peca));
    if (igual) igual.quantidade++;
    else itens.push({ ...peca, quantidade: 1 });
    const ok = this.gravar(itens);
    if (ok) this.abrir?.();
    return ok;
  },

  // Quantidade 0 tira a peça da sacola
  mudar(codigo, quantidade) {
    const itens = this.ler().map((i) => (this.codigo(i) === codigo ? { ...i, quantidade } : i));
    return this.gravar(itens.filter((i) => i.quantidade > 0));
  },

  mostrar() {
    document.dispatchEvent(new CustomEvent("sacola"));
    const total = this.ler().reduce((soma, i) => soma + i.quantidade, 0);
    const link = document.querySelector(".topo__sacola");
    if (!link) return; // o topo do checkout não tem sacola
    const selo = link.querySelector(".topo__qtd");
    selo.hidden = total === 0;
    selo.textContent = total > 99 ? "99+" : total;
    link.setAttribute("aria-label", total ? `Sacola, ${total} ${total === 1 ? "item" : "itens"}` : "Sacola");
  },
};

sacola.mostrar();
window.addEventListener("pageshow", () => sacola.mostrar());
window.addEventListener("storage", (e) => e.key === sacola.chave && sacola.mostrar());

/* Contas: nascem quando o cliente finaliza a primeira compra (checkout.js) e guardam
   os dados, os endereços e os pedidos. O cliente entra com o e-mail e o CPF da compra.
   TODO: hoje as contas ficam só no navegador de quem comprou. Para abrir em outro aparelho
   e proteger os dados com senha ou código, ligar estas funções a um servidor. */
const contas = {
  chave: "viktors-contas",
  chaveAberta: "viktors-conta",

  ler() {
    try {
      const lista = JSON.parse(localStorage.getItem(this.chave));
      return Array.isArray(lista) ? lista : [];
    } catch {
      return [];
    }
  },

  gravar(lista) {
    try {
      localStorage.setItem(this.chave, JSON.stringify(lista));
      return true;
    } catch {
      return false;
    }
  },

  // A conta em que o cliente está agora, ou null
  aberta() {
    try {
      const cpf = localStorage.getItem(this.chaveAberta);
      return this.ler().find((c) => c.cpf === cpf) ?? null;
    } catch {
      return null;
    }
  },

  abrir(cpf) {
    try {
      localStorage.setItem(this.chaveAberta, cpf);
      return true;
    } catch {
      return false;
    }
  },

  entrar(email, cpf) {
    const conta = this.ler().find((c) => c.cpf === numeros(cpf) && c.email.toLowerCase() === email.trim().toLowerCase());
    return Boolean(conta) && this.abrir(conta.cpf);
  },

  sair() {
    try {
      localStorage.removeItem(this.chaveAberta);
    } catch {}
  },

  // Troca dados da conta aberta, ex.: mudar({ nome: "Ana" })
  mudar(dados) {
    const cpf = this.aberta()?.cpf;
    return Boolean(cpf) && this.gravar(this.ler().map((c) => (c.cpf === cpf ? { ...c, ...dados } : c)));
  },

  mesmoEndereco: (a, b) =>
    ["cep", "endereco", "numero", "complemento"].every((campo) => a[campo].toLowerCase() === b[campo].toLowerCase()),

  /* Põe o pedido na conta do CPF, criando a conta se for a primeira compra, e entra nela.
     Pedido corrigido mantém o número e substitui o anterior, mesmo que o CPF tenha mudado. */
  registrar(cliente, pedido) {
    const lista = this.ler()
      .map((c) => ({ ...c, pedidos: c.pedidos.filter((p) => p.numero !== pedido.numero) }))
      .filter((c) => c.pedidos.length || !this.temPedido(c.cpf, pedido.numero));
    let conta = lista.find((c) => c.cpf === cliente.cpf);
    if (!conta) lista.push((conta = { enderecos: [], pedidos: [] }));
    Object.assign(conta, cliente);
    if (!conta.enderecos.some((e) => this.mesmoEndereco(e, pedido.entrega))) conta.enderecos.push(pedido.entrega);
    conta.pedidos.unshift(pedido);
    return this.gravar(lista) && this.abrir(cliente.cpf);
  },

  temPedido(cpf, numero) {
    return this.ler().some((c) => c.cpf === cpf && c.pedidos.some((p) => p.numero === numero));
  },
};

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

  emUso: (codigo) =>
    [sacola.ler(), ...contas.ler().flatMap((c) => c.pedidos.map((p) => p.itens))].flat().some((i) => i.foto === codigo),
  ler(codigo) {
    return this.usar("readonly", (fotos) => fotos.get(codigo));
  },
  guardar(codigo, arquivo) {
    return this.usar("readwrite", (fotos) => fotos.put(arquivo, codigo));
  },
  async apagar(codigo) {
    if (!this.emUso(codigo)) await this.usar("readwrite", (fotos) => fotos.delete(codigo));
  },

  // Apaga as fotos que em 7 dias não foram para a sacola nem para um pedido (o código começa pela data)
  async limpar() {
    const limite = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const codigos = await this.usar("readonly", (fotos) => fotos.getAllKeys());
    await Promise.all(codigos.filter((codigo) => parseInt(codigo) < limite).map((codigo) => this.apagar(codigo)));
  },
};

/* Sacola lateral: abre pelo ícone do topo e ao adicionar uma peça */
(() => {
  const link = document.querySelector(".topo__sacola");
  if (!link) return;

  const gaveta = document.createElement("dialog");
  gaveta.className = "gaveta";
  gaveta.setAttribute("aria-labelledby", "gaveta-titulo");
  gaveta.innerHTML = `
    <div class="gaveta__painel">
      <header class="gaveta__topo">
        <h2 id="gaveta-titulo">Sua sacola <span class="gaveta__qtd"></span></h2>
        <button class="gaveta__fechar" type="button" aria-label="Fechar sacola">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>
        </button>
      </header>
      <ul class="gaveta__itens"></ul>
      <div class="gaveta__vazia">
        <p>Sua sacola está vazia.</p>
        <a class="gaveta__finalizar" href="loja.html">Ver os produtos</a>
      </div>
      <footer class="gaveta__fim">
        <p class="gaveta__subtotal" role="status"><span>Subtotal</span> <strong></strong></p>
        <p class="gaveta__frete">Frete não incluído.</p>
        <a class="gaveta__finalizar" href="checkout.html">Finalizar compra
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h18M14 5l7 7-7 7"/></svg>
        </a>
        <button class="gaveta__continuar" type="button">Continuar comprando</button>
      </footer>
    </div>`;
  document.body.append(gaveta);

  const $ = (seletor) => gaveta.querySelector(seletor);
  const lista = $(".gaveta__itens");
  let fotosAbertas = [];

  // Miniatura da foto que o cliente enviou nas peças personalizadas
  const mostrarFoto = async (li, codigo) => {
    try {
      const arquivo = await fotosClientes.ler(codigo);
      if (!arquivo || !li.isConnected) return;
      const img = new Image();
      img.alt = "Foto enviada";
      img.src = URL.createObjectURL(arquivo);
      fotosAbertas.push(img.src);
      li.querySelector(".gaveta__foto").prepend(img);
    } catch {}
  };

  const desenhar = () => {
    const itens = sacola.ler().filter((i) => Object.hasOwn(catalogo, i.id) && i.quantidade > 0);
    fotosAbertas.forEach((endereco) => URL.revokeObjectURL(endereco));
    fotosAbertas = [];

    lista.replaceChildren(
      ...itens.map((i) => {
        const peca = catalogo[i.id];
        const li = document.createElement("li");
        li.dataset.codigo = sacola.codigo(i);
        li.innerHTML = `
          <a class="gaveta__imagem" tabindex="-1" aria-hidden="true"><img alt="" width="540" height="720"></a>
          <div class="gaveta__dados">
            <a class="gaveta__nome"></a>
            <span class="gaveta__detalhe"></span>
            ${i.foto ? '<span class="gaveta__foto">Personalizada com foto</span>' : ""}
            <div class="gaveta__linha">
              <div class="gaveta__passos" role="group">
                <button type="button" data-acao="menos">−</button>
                <span></span>
                <button type="button" data-acao="mais">+</button>
              </div>
              <strong></strong>
            </div>
            <button class="gaveta__remover" type="button" data-acao="remover">Remover</button>
          </div>`;
        const detalhe = `${cores[i.cor]?.nome ?? i.cor} · ${i.tamanho}`;
        const endereco = `produto.html?p=${i.id}&cor=${encodeURIComponent(i.cor)}`;
        li.querySelectorAll("a").forEach((a) => (a.href = endereco));
        li.querySelector("img").src = `imagens/card-${i.id}.webp`;
        li.querySelector(".gaveta__nome").textContent = peca.nome;
        li.querySelector(".gaveta__detalhe").textContent = detalhe;
        li.querySelector(".gaveta__passos").setAttribute("aria-label", `Quantidade de ${peca.nome}, ${detalhe}`);
        li.querySelector(".gaveta__passos span").textContent = i.quantidade;
        li.querySelector(".gaveta__linha strong").textContent = emReais(peca.preco * i.quantidade);
        const [menos, mais, remover] = li.querySelectorAll("button");
        menos.setAttribute("aria-label", "Diminuir quantidade");
        mais.setAttribute("aria-label", "Aumentar quantidade");
        remover.setAttribute("aria-label", `Remover ${peca.nome}, ${detalhe}`);
        menos.disabled = i.quantidade === 1;
        mais.disabled = i.quantidade >= 99;
        return li;
      }),
    );
    itens.forEach((i, n) => i.foto && mostrarFoto(lista.children[n], i.foto));

    const total = itens.reduce((soma, i) => soma + i.quantidade, 0);
    $(".gaveta__qtd").textContent = total ? `(${total})` : "";
    $(".gaveta__subtotal strong").textContent = emReais(itens.reduce((soma, i) => soma + catalogo[i.id].preco * i.quantidade, 0));
    gaveta.classList.toggle("gaveta--vazia", !itens.length);
  };

  lista.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-acao]");
    if (!botao) return;
    const { codigo } = botao.closest("li").dataset;
    const { acao } = botao.dataset;
    const item = sacola.ler().find((i) => sacola.codigo(i) === codigo);
    if (!item) return desenhar();
    sacola.mudar(codigo, { menos: Math.max(item.quantidade - 1, 1), mais: item.quantidade + 1, remover: 0 }[acao]);

    if (acao === "remover") {
      $(".gaveta__fechar").focus();
      // A foto também sai do navegador, a não ser que ainda esteja escolhida na página da peça
      let escolhida = null;
      try {
        escolhida = sessionStorage.getItem("viktors-foto");
      } catch {}
      if (item.foto && item.foto !== escolhida) fotosClientes.apagar(item.foto).catch(() => {});
      return;
    }
    // A lista foi refeita: devolve o foco ao botão usado
    const linha = [...lista.children].find((li) => li.dataset.codigo === codigo);
    const usado = linha?.querySelector(`[data-acao="${acao}"]`);
    (usado?.disabled ? linha.querySelector('[data-acao="mais"]') : usado)?.focus();
  });

  sacola.abrir = () => {
    if (gaveta.open) return;
    const raiz = document.documentElement;
    raiz.style.setProperty("--barra", `${innerWidth - raiz.clientWidth}px`);
    gaveta.showModal();
  };
  link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    sacola.abrir();
  });
  $(".gaveta__fechar").addEventListener("click", () => gaveta.close());
  $(".gaveta__continuar").addEventListener("click", () => gaveta.close());
  // Clique fora do painel
  gaveta.addEventListener("click", (e) => e.target === gaveta && gaveta.close());
  window.addEventListener("pagehide", () => gaveta.close());

  document.addEventListener("sacola", desenhar);
  desenhar();
})();

/* Menu do celular */
(() => {
  const botao = document.querySelector(".topo__abrir");
  const menu = document.querySelector(".topo__menu");
  if (!botao) return; // o topo do checkout não tem menu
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

  /* Cor: a loja pode abrir a peça já na cor filtrada (&cor=) */
  const corPedida = new URLSearchParams(location.search).get("cor");
  pagina.querySelectorAll('input[name="cor"]').forEach((opcao) => {
    if (opcao.value === corPedida) opcao.checked = true;
  });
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

/* Favoritos: corações da coleção, da loja e do "Combina com" */
const favoritos = (() => {
  const chave = "viktors-favoritos";
  const seletor = ".colecao__favorito, .combina__favorito";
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
    document.querySelectorAll(seletor).forEach((botao) => {
      botao.setAttribute("aria-pressed", lista.includes(botao.dataset.id));
    });
  };

  document.addEventListener("click", (e) => {
    const botao = e.target.closest(seletor);
    if (!botao) return;
    const marcado = botao.getAttribute("aria-pressed") !== "true";
    const lista = ler().filter((item) => item !== botao.dataset.id);
    if (marcado) lista.push(botao.dataset.id);
    try {
      localStorage.setItem(chave, JSON.stringify(lista));
    } catch {}
    botao.setAttribute("aria-pressed", marcado);
  });
  mostrar();
  window.addEventListener("pageshow", mostrar);
  return { mostrar };
})();

/* Nova coleção e loja: adicionar à sacola direto do card.
   As personalizadas não têm esses botões: precisam da foto, na página da peça. */
(() => {
  const colecao = document.querySelector(".colecao");
  if (!colecao) return;
  const aviso = colecao.querySelector(".colecao__aviso");
  const convite = "Adicionar · escolha o tamanho";
  const voltas = new WeakMap();

  colecao.addEventListener("click", (e) => {
    const botao = e.target.closest(".colecao__adicionar button");
    if (!botao) return;
    const texto = botao.parentElement.querySelector("p");
    const { id, cor } = botao.closest(".colecao__card").dataset;
    const peca = catalogo[id];
    const ok = sacola.adicionar({
      id,
      nome: peca.nome,
      cor: cor ?? peca.corDaFoto,
      tamanho: botao.value,
      preco: peca.preco,
    });
    texto.textContent = ok ? `Adicionado · tamanho ${botao.value}` : "Não foi possível adicionar";
    aviso.textContent = ok ? `${peca.nome}, tamanho ${botao.value}, adicionado à sacola.` : texto.textContent;
    clearTimeout(voltas.get(texto));
    voltas.set(texto, setTimeout(() => (texto.textContent = convite), 1800));
  });
})();
