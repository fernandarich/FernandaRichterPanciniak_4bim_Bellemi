(() => {
  const API = `http://${location.hostname || 'localhost'}:3000/api`;
  const produtosEl = document.getElementById('listaProdutos');
  const historicoEl = document.getElementById('historico');
  const mensagemEl = document.getElementById('mensagem');
  const buscarEl = document.getElementById('pesquisa');
  const filtroEl = document.getElementById('filtro');
  let produtos = [];

  function celula(linha, valor, tag = 'td') {
    const item = document.createElement(tag);
    item.textContent = valor == null || valor === '' ? '—' : String(valor);
    linha.append(item);
    return item;
  }
  function mostrarMensagem(texto, erro = false) {
    mensagemEl.textContent = texto;
    mensagemEl.hidden = !texto;
    mensagemEl.classList.toggle('erro', erro);
  }
  async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(url, { credentials: 'include', cache: 'no-store', ...opcoes });
    const dados = await resposta.json().catch(() => null);
    if (resposta.status === 401) {
      location.replace(new URL('../../Login/login.html', location.href).href);
      throw new Error('Sua sessão expirou. Entre novamente.');
    }
    if (resposta.status === 403) {
      location.replace(new URL('../../Cliente/Menu/menu.html', location.href).href);
      throw new Error('Apenas administradores podem acessar o estoque.');
    }
    if (!resposta.ok) throw new Error(dados?.erro || 'Não foi possível concluir a operação.');
    return dados;
  }
  function popularSelects() {
    for (const id of ['produtoEntrada', 'produtoSaida']) {
      const select = document.getElementById(id);
      select.replaceChildren(new Option('Selecione um produto', ''));
      produtos.forEach(produto => select.add(new Option(`#${produto.id} · ${produto.nome} (${produto.estoque} un.)`, produto.id)));
    }
  }
  function renderizarProdutos() {
    const termo = buscarEl.value.trim().toLocaleLowerCase('pt-BR');
    const filtro = filtroEl.value;
    const filtrados = produtos.filter(p => {
      const coincide = `${p.nome} ${p.id} ${p.categoria}`.toLocaleLowerCase('pt-BR').includes(termo);
      return coincide && (filtro === 'todos' || (filtro === 'baixo' && p.estoque > 0 && p.estoque <= 5) || (filtro === 'zerado' && p.estoque === 0));
    });
    if (!filtrados.length) {
      const linha = document.createElement('tr'); celula(linha, 'Nenhum produto encontrado.').colSpan = 5; produtosEl.replaceChildren(linha); return;
    }
    produtosEl.replaceChildren(...filtrados.map(p => {
      const linha = document.createElement('tr');
      celula(linha, `#${p.id}`); celula(linha, p.nome); celula(linha, p.categoria); celula(linha, `${p.estoque} un.`);
      const status = celula(linha, p.estoque === 0 ? 'Sem estoque' : p.estoque <= 5 ? 'Estoque baixo' : 'Disponível');
      status.className = `situacao${p.estoque === 0 ? ' zerado' : p.estoque <= 5 ? ' baixo' : ''}`;
      return linha;
    }));
  }
  function dataBR(valor) {
    const data = new Date(valor);
    return Number.isNaN(data.getTime()) ? '—' : data.toLocaleString('pt-BR');
  }
  function renderizarHistorico(movimentos) {
    if (!movimentos.length) { const linha = document.createElement('tr'); celula(linha, 'Ainda não há movimentações registradas.').colSpan = 6; historicoEl.replaceChildren(linha); return; }
    historicoEl.replaceChildren(...movimentos.map(m => {
      const linha = document.createElement('tr');
      celula(linha, m.produto); celula(linha, m.tipo === 'entrada' ? 'Entrada' : 'Saída'); celula(linha, `${m.quantidade} un.`); celula(linha, dataBR(m.data)); celula(linha, m.responsavel); celula(linha, m.observacao);
      return linha;
    }));
  }
  async function carregar() {
    try {
      const sessao = await requisicao(`${API}/sessao`);
      if (sessao.usuario?.perfil !== 'admin') {
        location.replace(new URL('../../Cliente/Menu/menu.html', location.href).href); return;
      }
      const [lista, movimentos] = await Promise.all([
        requisicao(`${API}/admin/estoque`), requisicao(`${API}/admin/estoque/movimentacoes`)
      ]);
      produtos = lista;
      document.getElementById('totalProdutos').textContent = produtos.length.toLocaleString('pt-BR');
      document.getElementById('estoqueBaixo').textContent = produtos.filter(p => p.estoque > 0 && p.estoque <= 5).length.toLocaleString('pt-BR');
      document.getElementById('semEstoque').textContent = produtos.filter(p => p.estoque === 0).length.toLocaleString('pt-BR');
      popularSelects(); renderizarProdutos(); renderizarHistorico(movimentos); mostrarMensagem('');
    } catch (erro) { mostrarMensagem(erro.message, true); }
  }
  async function registrar(evento, tipo) {
    evento.preventDefault();
    const entrada = tipo === 'entrada';
    const formulario = evento.currentTarget;
    const produtoId = formulario.querySelector('select').value;
    const quantidade = Number(formulario.querySelector('input').value);
    const observacao = formulario.querySelector('textarea').value;
    const botao = formulario.querySelector('button');
    botao.disabled = true;
    try {
      const resultado = await requisicao(`${API}/admin/estoque/movimentacoes`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ produtoId, quantidade, observacao, tipo })
      });
      formulario.reset(); await carregar(); mostrarMensagem(`${resultado.mensagem} Estoque atualizado para ${resultado.estoque} unidade(s).`);
    } catch (erro) { mostrarMensagem(erro.message, true); }
    finally { botao.disabled = false; }
  }
  document.getElementById('formEntrada').addEventListener('submit', e => registrar(e, 'entrada'));
  document.getElementById('formSaida').addEventListener('submit', e => registrar(e, 'saida'));
  document.getElementById('atualizar').addEventListener('click', carregar);
  buscarEl.addEventListener('input', renderizarProdutos); filtroEl.addEventListener('change', renderizarProdutos);
  carregar();
})();
