/* Página da loja: filtros, ordenação e páginas.
   Os produtos vêm do catálogo do script.js: peça nova lá aparece aqui sozinha. */
(() => {
  const loja = document.querySelector(".loja");
  const $ = (seletor) => loja.querySelector(seletor);
  const form = $(".loja__filtros");
  const lista = $(".loja__lista");
  const paginas = $(".loja__paginas");
  const seletores = [...loja.querySelectorAll(".loja__barra select")];
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  const pecas = Object.entries(catalogo).map(([id, peca]) => ({ id, tamanhos: ["P", "M", "G"], categoria: "camisas", ...peca }));
  // As categorias do rodapé e do menu: loja.html?categoria=jaquetas
  const categorias = { jaquetas: "Jaquetas", moletom: "Moletom", regatas: "Regatas", camisas: "Camisas", bermudas: "Bermudas", calcas: "Calças", acessorios: "Acessórios" };
  const teto = Math.ceil(Math.max(...pecas.map((p) => p.preco)) / 100) * 100;
  // Tons com o mesmo nome (os dois cinzas) contam como uma cor só no filtro
  const nomesDeCor = [...new Set(Object.keys(cores).filter((c) => pecas.some((p) => p.cores.includes(c))).map((c) => cores[c].nome))];
  const tamanhos = [...new Set(pecas.flatMap((p) => p.tamanhos))];
  const padrao = { categoria: "", min: 0, max: teto, cor: [], tamanho: [], ordem: "relevancia", linha: "5", por: "10", pagina: 1 };

  $(".loja__cores").innerHTML = nomesDeCor
    .map((nome) => {
      const { tom } = Object.values(cores).find((c) => c.nome === nome);
      return `<label><input type="checkbox" name="cor" value="${nome}"><span class="loja__amostra" style="--cor: ${tom}"></span>${nome}</label>`;
    })
    .join("");
  $(".loja__tamanhos").innerHTML = tamanhos
    .map((t) => `<label><input type="checkbox" name="tamanho" value="${t}"><span>${t}</span></label>`)
    .join("");

  /* O que está escolhido fica no endereço: voltar da peça ou enviar o link mantém os filtros */
  const lerEndereco = () => {
    const busca = new URLSearchParams(location.search);
    const numero = (nome) => {
      const n = parseInt(busca.get(nome), 10);
      return Number.isNaN(n) ? padrao[nome] : Math.min(Math.max(n, 0), teto);
    };
    const opcao = (nome) => {
      const valores = [...seletores.find((s) => s.name === nome).options].map((o) => o.value);
      return valores.includes(busca.get(nome)) ? busca.get(nome) : padrao[nome];
    };
    const [min, max] = [numero("min"), numero("max")].sort((a, b) => a - b);
    return {
      categoria: Object.hasOwn(categorias, busca.get("categoria") ?? "") ? busca.get("categoria") : "",
      min,
      max,
      cor: busca.getAll("cor").filter((c) => nomesDeCor.includes(c)),
      tamanho: busca.getAll("tamanho").filter((t) => tamanhos.includes(t)),
      ordem: opcao("ordem"),
      linha: opcao("linha"),
      por: opcao("por"),
      pagina: Math.max(parseInt(busca.get("pagina"), 10) || 1, 1),
    };
  };
  const escreverEndereco = () => {
    const busca = new URLSearchParams();
    Object.entries(estado).forEach(([nome, valor]) => {
      if (Array.isArray(valor)) valor.forEach((v) => busca.append(nome, v));
      else if (valor !== padrao[nome]) busca.set(nome, valor);
    });
    try {
      history.replaceState(null, "", `${location.pathname}${busca.size ? `?${busca}` : ""}`);
    } catch {}
  };

  let estado = lerEndereco();

  /* Categoria: troca o título e, se ainda não houver peças, mostra só o aviso */
  if (estado.categoria) {
    const nome = categorias[estado.categoria];
    const aqui = $(".loja__aqui");
    aqui.insertAdjacentHTML("beforebegin", '<a href="loja.html">Loja</a> / ');
    aqui.textContent = $(".loja__titulo").textContent = nome;
    document.title = `${nome} - VIKTORS`;
    // Categoria que tem item próprio no menu: a marca de página atual sai de "Loja" e vai para ela
    const noMenu = document.querySelector(`.topo__menu a[href$="categoria=${estado.categoria}"]`);
    if (noMenu) {
      document.querySelector(".topo__menu [aria-current]")?.removeAttribute("aria-current");
      noMenu.setAttribute("aria-current", "page");
    }
    if (!pecas.some((p) => p.categoria === estado.categoria)) {
      [form, $(".loja__abrir"), $(".loja__barra"), $(".loja__rodape"), lista].forEach((parte) => (parte.hidden = true));
      $(".loja__sem-produtos").hidden = false;
      return;
    }
  }

  /* Cards */
  const coracao = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5C5.5 16 2.5 12.6 2.5 8.8A5 5 0 0 1 12 6.7A5 5 0 0 1 21.5 8.8C21.5 12.6 18.5 16 12 20.5Z"/></svg>`;
  const card = (p) => {
    // Filtrou por uma cor que não é a da foto: o card avisa e já leva essa cor
    const daCor = p.cores.filter((c) => estado.cor.includes(cores[c].nome));
    const cor = !daCor.length || daCor.includes(p.corDaFoto) ? p.corDaFoto : daCor[0];
    const outra = cor !== p.corDaFoto;
    const link = `produto.html?p=${p.id}${outra ? `&cor=${cor}` : ""}`;
    const tipo = outra ? `Disponível em ${cores[cor].nome.toLowerCase()}` : p.personalizada ? "Personalizada" : "Camiseta oversized";
    const painel = p.personalizada
      ? `<a class="colecao__personalizar" href="${link}" aria-label="Personalizar ${p.nome} com foto">Personalizar com foto</a>`
      : `<p>Adicionar · escolha o tamanho</p>${p.tamanhos
          .map((t) => `<button type="button" value="${t}" aria-label="Adicionar ${p.nome}, tamanho ${t}">${t}</button>`)
          .join("")}`;
    return `<li class="colecao__card" data-id="${p.id}" data-cor="${cor}">
      <div class="colecao__foto">
        <a href="${link}" tabindex="-1" aria-hidden="true"><img src="imagens/card-${p.id}.webp" alt="" width="540" height="720"></a>
        <button class="colecao__favorito" type="button" data-id="${p.id}" aria-pressed="false" aria-label="Favoritar ${p.nome}">${coracao}</button>
        <div class="colecao__adicionar">${painel}</div>
      </div>
      <a class="colecao__nome" href="${link}"><strong>${p.nome}</strong> <small>${tipo}</small> <span>${emReais(p.preco)}</span></a>
    </li>`;
  };

  const ordens = {
    relevancia: () => 0,
    menor: (a, b) => a.preco - b.preco,
    maior: (a, b) => b.preco - a.preco,
    nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
  };
  const contar = (n) => `${n} ${n === 1 ? "produto" : "produtos"}`;

  const mostrar = () => {
    const achados = pecas
      .filter(
        (p) =>
          (!estado.categoria || p.categoria === estado.categoria) &&
          p.preco >= estado.min &&
          p.preco <= estado.max &&
          (!estado.cor.length || p.cores.some((c) => estado.cor.includes(cores[c].nome))) &&
          (!estado.tamanho.length || p.tamanhos.some((t) => estado.tamanho.includes(t))),
      )
      .sort(ordens[estado.ordem]);
    const por = Number(estado.por);
    const total = Math.max(Math.ceil(achados.length / por), 1);
    estado.pagina = Math.min(estado.pagina, total);
    const inicio = (estado.pagina - 1) * por;
    const visiveis = achados.slice(inicio, inicio + por);

    lista.style.setProperty("--por-linha", estado.linha);
    lista.innerHTML = visiveis.map(card).join("");
    favoritos.mostrar();
    lista.hidden = $(".loja__rodape").hidden = !achados.length;
    $(".loja__vazia").hidden = achados.length > 0;
    $(".loja__total").textContent = contar(achados.length);
    $(".loja__mostrando").textContent = `Mostrando ${inicio + 1}–${inicio + visiveis.length} de ${contar(achados.length)}`;

    const seta = (d) => `<svg width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const { pagina } = estado;
    paginas.innerHTML =
      `<button type="button" value="${pagina - 1}" aria-label="Página anterior"${pagina === 1 ? " disabled" : ""}>${seta("m7 1.5-5.5 5.5L7 12.5")}</button>` +
      Array.from(
        { length: total },
        (_, i) => `<button type="button" value="${i + 1}" aria-label="Página ${i + 1}"${i + 1 === pagina ? ' aria-current="page"' : ""}>${i + 1}</button>`,
      ).join("") +
      `<button type="button" value="${pagina + 1}" aria-label="Próxima página"${pagina === total ? " disabled" : ""}>${seta("m1.5 1.5 5.5 5.5L1.5 12.5")}</button>`;

    const ativos = estado.cor.length + estado.tamanho.length + (estado.min > 0 || estado.max < teto ? 1 : 0);
    $(".loja__ativos").textContent = ativos ? `(${ativos})` : "";
    escreverEndereco();
  };

  /* Preço: as bolinhas e as caixas mostram sempre o mesmo valor */
  const campos = form.elements;
  const faixa = { min: campos["faixa-min"], max: campos["faixa-max"] };
  const mostrarPreco = (min, max) => {
    faixa.min.value = min;
    faixa.max.value = max;
    campos.min.value = `R$ ${min}`;
    campos.max.value = `R$ ${max}`;
    const trilho = $(".loja__faixa");
    trilho.style.setProperty("--de", min / teto);
    trilho.style.setProperty("--ate", max / teto);
    // Com as duas bolinhas juntas no fim, a do mínimo precisa ficar por cima
    faixa.min.style.zIndex = min > teto / 2 ? 2 : "";
  };
  faixa.min.max = faixa.max.max = teto;
  faixa.min.addEventListener("input", () => mostrarPreco(Math.min(faixa.min.value, faixa.max.value), Number(faixa.max.value)));
  faixa.max.addEventListener("input", () => mostrarPreco(Number(faixa.min.value), Math.max(faixa.min.value, faixa.max.value)));
  const lerCaixa = (nome) => {
    // "R$ 99,90" vale 99; vazio volta ao limite
    const n = parseInt(campos[nome].value.replace(/[^\d,]/g, ""), 10);
    return Number.isNaN(n) ? padrao[nome] : Math.min(n, teto);
  };
  const lerCaixas = () => mostrarPreco(...[lerCaixa("min"), lerCaixa("max")].sort((a, b) => a - b));
  ["min", "max"].forEach((nome) => {
    campos[nome].addEventListener("change", lerCaixas);
    campos[nome].addEventListener("focus", () => campos[nome].select());
  });

  /* Filtros */
  const caixas = [...form.querySelectorAll('input[type="checkbox"]')];
  const preencher = () => {
    mostrarPreco(estado.min, estado.max);
    caixas.forEach((c) => (c.checked = estado[c.name].includes(c.value)));
    seletores.forEach((s) => (s.value = estado[s.name]));
  };
  const abrir = $(".loja__abrir");
  const abrirFiltros = (sim) => {
    form.classList.toggle("loja__filtros--aberto", sim);
    abrir.setAttribute("aria-expanded", sim);
  };
  abrir.addEventListener("click", () => abrirFiltros(abrir.getAttribute("aria-expanded") !== "true"));

  const irParaLista = () => {
    const topo = $(".loja__conteudo").getBoundingClientRect().top;
    if (topo < 60) window.scrollBy({ top: topo - 76, behavior: semMovimento.matches ? "auto" : "smooth" });
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    lerCaixas();
    const marcados = (nome) => caixas.filter((c) => c.name === nome && c.checked).map((c) => c.value);
    estado = {
      ...estado,
      min: Number(faixa.min.value),
      max: Number(faixa.max.value),
      cor: marcados("cor"),
      tamanho: marcados("tamanho"),
      pagina: 1,
    };
    abrirFiltros(false);
    mostrar();
    irParaLista();
  });
  loja.querySelectorAll(".loja__limpar").forEach((botao) => {
    botao.addEventListener("click", () => {
      estado = { ...estado, min: 0, max: teto, cor: [], tamanho: [], pagina: 1 };
      preencher();
      mostrar();
    });
  });
  seletores.forEach((s) => {
    s.addEventListener("change", () => {
      estado = { ...estado, [s.name]: s.value, pagina: 1 };
      mostrar();
    });
  });
  paginas.addEventListener("click", (e) => {
    const botao = e.target.closest("button");
    if (!botao) return;
    estado.pagina = Number(botao.value);
    mostrar();
    paginas.querySelector("[aria-current]").focus({ preventScroll: true });
    irParaLista();
  });

  preencher();
  mostrar();
  window.addEventListener("pageshow", preencher);
})();
