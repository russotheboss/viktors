/* Conta de exemplo: deixa Minha conta aberta com um cliente inventado, para ver a página pronta.
   Só funciona no computador de quem está montando o site (arquivo aberto direto ou localhost) e
   só quando não há uma conta de verdade aberta. Nada fica salvo: ao recarregar, volta ao começo.
   Para tirar: apague este arquivo e a linha dele no conta.html. */
(() => {
  if (!["", "localhost", "127.0.0.1"].includes(location.hostname)) return;

  const casa = { cep: "01310-100", endereco: "Avenida Paulista", numero: "1000", complemento: "Apto 42", bairro: "Bela Vista", cidade: "São Paulo", estado: "SP" };
  const trabalho = { cep: "20040-002", endereco: "Avenida Rio Branco", numero: "156", complemento: "", bairro: "Centro", cidade: "Rio de Janeiro", estado: "RJ" };
  const peca = (id, cor, tamanho, quantidade = 1, foto) => ({ id, nome: catalogo[id].nome, cor, tamanho, quantidade, preco: catalogo[id].preco, foto });
  const pedido = (numero, data, situacao, itens, entrega = casa) => {
    const subtotal = itens.reduce((soma, i) => soma + i.preco * i.quantidade, 0);
    return { numero, data: `${data}T15:00:00.000Z`, situacao, itens, entrega, subtotal, frete: null, freteACombinar: true, total: subtotal };
  };

  const exemplo = {
    nome: "Lucas",
    sobrenome: "Exemplo",
    cpf: "11144477735",
    whatsapp: "(11) 90000-0000",
    email: "lucas@exemplo.com",
    enderecos: [casa, trabalho],
    pedidos: [
      pedido("VK261222EXEM4", "2026-12-22", "em trânsito", [peca("no-risk", "preto", "M"), peca("kuromi", "off-white", "G", 1, "exemplo")]),
      pedido("VK261130EXEM3", "2026-11-30", "entregue", [peca("sabotage", "chumbo", "G")]),
      pedido("VK261112EXEM2", "2026-11-12", "cancelado", [peca("garfield", "off-white", "M")], trabalho),
      pedido("VK261018EXEM1", "2026-10-18", "entregue", [peca("snoop-dogg", "preto", "M", 2)]),
    ],
  };

  const { aberta, mudar, sair } = contas;
  let saiu = false;
  const usando = () => !saiu && !aberta.call(contas);
  contas.aberta = () => (usando() ? exemplo : aberta.call(contas));
  contas.mudar = (dados) => (usando() ? Boolean(Object.assign(exemplo, dados)) : mudar.call(contas, dados));
  contas.sair = () => {
    saiu = true;
    sair.call(contas);
  };
})();
