/* Contato: canais de atendimento e formulário.
   O WhatsApp e o e-mail da loja ficam em "atendimento", no script.js. */
(() => {
  const pagina = document.querySelector(".contato");
  const $ = (seletor) => pagina.querySelector(seletor);
  const zap = numeros(atendimento.whatsapp);
  const linkZap = (texto) => `https://wa.me/55${zap}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
  const linkEmail = (assunto, texto) =>
    `mailto:${atendimento.email}${assunto ? `?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(texto)}` : ""}`;

  /* Canais: enquanto o contato não estiver preenchido, o botão avisa em vez de abrir um link quebrado */
  const canais = { whatsapp: zap && linkZap(), email: atendimento.email && linkEmail() };
  Object.entries(canais).forEach(([nome, endereco]) => {
    const canal = $(`[data-canal="${nome}"]`);
    if (endereco) {
      canal.href = endereco;
      if (nome === "whatsapp") canal.target = "_blank";
      return;
    }
    canal.addEventListener("click", (e) => {
      e.preventDefault();
      $(".contato__canal-aviso").textContent = "Este canal ainda não está disponível.";
    });
  });

  /* Dúvidas: um link para uma pergunta já a mostra aberta */
  const abrirDuvida = () => {
    const alvo = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (alvo?.matches?.("details")) alvo.open = true;
  };
  window.addEventListener("hashchange", abrirDuvida);
  abrirDuvida();

  /* Formulário: sem servidor, a mensagem sai pelo WhatsApp do cliente (ou pelo e-mail dele) */
  const form = $(".contato__form");
  const campos = form.elements;
  const aviso = $(".contato__aviso");
  const tudoCerto = ligarCampos(form);

  const conta = contas.aberta();
  if (conta) {
    ["nome", "sobrenome", "email", "whatsapp"].forEach((nome) => {
      if (!campos[nome].value) campos[nome].value = conta[nome];
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    aviso.textContent = "";
    if (!tudoCerto()) return;
    const v = (nome) => campos[nome].value.trim();
    const texto = [v("mensagem"), "", `${v("nome")} ${v("sobrenome")}`, `E-mail: ${v("email")}`, `WhatsApp: ${v("whatsapp")}`].join("\n");

    if (zap) {
      const endereco = linkZap(`*${v("assunto")}*\n${texto}`);
      const aba = window.open(endereco, "_blank");
      if (aba) aba.opener = null;
      else location.href = endereco; // o navegador bloqueou a aba nova
      aviso.textContent = "Abrimos o WhatsApp com a sua mensagem. Falta só tocar em enviar.";
    } else if (atendimento.email) {
      location.href = linkEmail(v("assunto"), texto);
      aviso.textContent = "Abrimos o seu e-mail com a mensagem. Falta só enviar.";
    } else {
      aviso.textContent = "O envio de mensagens ainda não está disponível. Sua mensagem não foi enviada.";
    }
  });
})();
