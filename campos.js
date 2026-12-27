/* Campos de formulário usados no checkout e na página Minha conta:
   máscaras, validação e endereço pelo CEP. */
const mascaras = {
  cpf: (n) => n.slice(0, 11).replace(/(\d{3})(?=\d)/g, "$1.").replace(/\.(\d{1,2})$/, (fim, d) => (n.length > 9 ? `-${d}` : fim)),
  whatsapp: (n) => {
    const t = (n.length > 11 && n.startsWith("55") ? n.slice(2) : n).slice(0, 11);
    if (t.length < 3) return t;
    const meio = t.length > 10 ? 7 : 6;
    return `(${t.slice(0, 2)}) ${t.slice(2, meio)}${t.length > meio ? `-${t.slice(meio)}` : ""}`;
  },
  cep: (n) => (n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5, 8)}` : n),
};
mascaras["cpf-pagador"] = mascaras.cpf;

const cpfValido = (texto) => {
  const n = numeros(texto);
  if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false;
  return [9, 10].every((tamanho) => {
    const soma = [...n.slice(0, tamanho)].reduce((total, d, i) => total + d * (tamanho + 1 - i), 0);
    return ((soma * 10) % 11) % 10 === Number(n[tamanho]);
  });
};
const regras = {
  cpf: (v) => cpfValido(v) || "Confira o CPF.",
  "cpf-pagador": (v) => cpfValido(v) || "Confira o CPF.",
  whatsapp: (v) => /^[1-9]{2}\d{8,9}$/.test(numeros(v)) || "Digite o número com DDD.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Confira o e-mail.",
  cep: (v) => numeros(v).length === 8 || "Digite os 8 números do CEP.",
};

const marcarErro = (campo, texto) => {
  const caixa = campo.closest(".compra__campo");
  let erro = caixa.querySelector(".compra__erro");
  if (!erro) {
    if (!texto) return;
    erro = document.createElement("p");
    erro.className = "compra__erro";
    erro.id = `erro-${campo.id}`;
    caixa.append(erro);
    campo.setAttribute("aria-describedby", erro.id);
  }
  erro.textContent = texto;
  campo.setAttribute("aria-invalid", Boolean(texto));
};

const conferirCampo = (campo) => {
  const valor = campo.value.trim();
  const resultado = !valor
    ? campo.tagName === "SELECT"
      ? "Selecione uma opção."
      : "Preencha este campo."
    : (regras[campo.name]?.(valor) ?? true);
  marcarErro(campo, resultado === true ? "" : resultado);
  return resultado === true;
};

/* Liga as máscaras e a validação. Devolve uma função que confere tudo:
   leva ao primeiro campo com erro e responde se o formulário está certo. */
const ligarCampos = (form) => {
  Object.entries(mascaras).forEach(([nome, mascara]) => {
    const input = form.elements[nome];
    if (!input || input.readOnly) return;
    input.addEventListener("input", () => {
      // Mantém o cursor no lugar ao corrigir um número no meio
      const antes = numeros(input.value.slice(0, input.selectionStart)).length;
      const noFim = input.selectionStart === input.value.length;
      input.value = mascara(numeros(input.value));
      if (noFim) return;
      let posicao = 0;
      for (let vistos = 0; vistos < antes && posicao < input.value.length; posicao++) {
        if (/\d/.test(input.value[posicao])) vistos++;
      }
      input.setSelectionRange(posicao, posicao);
    });
  });

  const obrigatorios = [...form.querySelectorAll("[required]")];
  obrigatorios.forEach((campo) => {
    campo.addEventListener("blur", () => campo.value.trim() && conferirCampo(campo));
    campo.addEventListener("input", () => campo.getAttribute("aria-invalid") === "true" && conferirCampo(campo));
  });

  return () => {
    const errados = obrigatorios.filter((campo) => !conferirCampo(campo));
    errados[0]?.focus({ preventScroll: true });
    errados[0]?.scrollIntoView({ block: "center" });
    return !errados.length;
  };
};

/* Endereço pelo CEP (ViaCEP: serviço gratuito, recebe só o CEP) */
const ligarCep = (form, aoPreencher = () => {}) => {
  const campos = form.elements;
  const buscar = form.querySelector(".compra__buscar");
  const aviso = form.querySelector(".compra__cep-aviso");
  let ultimaBusca = "";

  const buscarCep = async () => {
    if (!conferirCampo(campos.cep)) return campos.cep.focus();
    const cep = numeros(campos.cep.value);
    ultimaBusca = cep;
    buscar.disabled = true;
    aviso.textContent = "Buscando o endereço…";
    let dados = null;
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(8000) });
      if (resposta.ok) dados = await resposta.json();
    } catch {}
    if (ultimaBusca !== cep) return; // o CEP mudou enquanto buscava
    buscar.disabled = false;
    if (!dados) {
      aviso.textContent = "Não deu para buscar agora. Preencha o endereço abaixo.";
      return;
    }
    if (dados.erro) {
      aviso.textContent = "CEP não encontrado. Confira o número ou preencha o endereço abaixo.";
      return;
    }
    aviso.textContent = "";
    const achados = { endereco: dados.logradouro, bairro: dados.bairro, cidade: dados.localidade, estado: dados.uf };
    Object.entries(achados).forEach(([nome, valor]) => {
      campos[nome].value = valor ?? "";
      if (valor) marcarErro(campos[nome], "");
    });
    aoPreencher();
    if ([campos.cep, buscar, document.body].includes(document.activeElement)) {
      campos[dados.logradouro ? "numero" : "endereco"].focus();
    }
  };

  // Esquece a busca em andamento quando o formulário é preenchido ou limpo por fora
  form.addEventListener("reset", () => {
    ultimaBusca = "";
    buscar.disabled = false;
    aviso.textContent = "";
  });
  buscar.addEventListener("click", buscarCep);
  campos.cep.addEventListener("input", () => {
    const cep = numeros(campos.cep.value);
    if (cep === ultimaBusca) return;
    ultimaBusca = "";
    buscar.disabled = false;
    aviso.textContent = "";
    if (cep.length === 8) buscarCep();
  });
  campos.cep.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    buscarCep();
  });
};
