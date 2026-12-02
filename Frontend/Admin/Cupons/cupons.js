(() => {
  const API = `http://${location.hostname || 'localhost'}:3000/api`;
  const form = document.getElementById('formCupom');
  const message = document.getElementById('mensagem');
  const list = document.getElementById('listaCupons');
  const save = document.getElementById('salvar');
  const hoje = () => {
    const data = new Date();
    return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
  };

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.hidden = !text;
    message.classList.toggle('erro', isError);
  }

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      credentials: 'include', cache: 'no-store', ...options
    });
    const data = await response.json().catch(() => null);
    if (response.status === 401) {
      location.replace(new URL('../../Login/login.html', location.href).href);
      throw new Error('Sua sessão expirou. Entre novamente.');
    }
    if (response.status === 403) {
      location.replace(new URL('../../Cliente/Menu/menu.html', location.href).href);
      throw new Error('Somente administradores podem acessar esta página.');
    }
    if (!response.ok) throw new Error(data?.erro || 'Não foi possível concluir a operação.');
    return data;
  }

  function formatDate(value) {
    if (!value) return 'Sem vencimento';
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('pt-BR');
  }

  function renderCoupons(coupons) {
    if (!coupons.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 5;
      cell.textContent = 'Nenhum cupom cadastrado.';
      row.append(cell);
      list.replaceChildren(row);
      return;
    }

    list.replaceChildren(...coupons.map(coupon => {
      const row = document.createElement('tr');
      const code = document.createElement('td');
      const codeTag = document.createElement('code');
      codeTag.textContent = coupon.codigo;
      code.append(codeTag);
      const discount = document.createElement('td');
      discount.textContent = `${Number(coupon.percentual_desconto).toLocaleString('pt-BR')}%`;
      const validity = document.createElement('td');
      validity.textContent = `${formatDate(coupon.data_inicio)} até ${formatDate(coupon.data_fim)}`;
      const statusCell = document.createElement('td');
      const status = document.createElement('span');
      status.className = `situacao ${coupon.situacao.toLocaleLowerCase('pt-BR')}`;
      status.textContent = coupon.situacao;
      statusCell.append(status);
      const actionCell = document.createElement('td');
      const action = document.createElement('button');
      action.type = 'button';
      action.className = `acao-cupom${coupon.ativo ? '' : ' ativar'}`;
      action.dataset.id = coupon.id;
      action.dataset.ativo = String(!coupon.ativo);
      action.textContent = coupon.ativo ? 'Desativar' : 'Ativar';
      actionCell.append(action);
      row.append(code, discount, validity, statusCell, actionCell);
      return row;
    }));
  }

  async function loadCoupons() {
    list.replaceChildren();
    const loading = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'Carregando cupons...';
    loading.append(cell);
    list.append(loading);
    try {
      const coupons = await request('/admin/cupons');
      if (!Array.isArray(coupons)) throw new Error('A lista de cupons retornada é inválida.');
      renderCoupons(coupons);
    } catch (error) {
      showMessage(error instanceof TypeError ? 'Não consegui acessar o servidor.' : error.message, true);
      list.replaceChildren();
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    save.disabled = true;
    showMessage('Cadastrando cupom...');
    try {
      const coupon = await request('/admin/cupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo: document.getElementById('codigo').value.trim(),
          percentual: Number(document.getElementById('percentual').value),
          dataInicio: document.getElementById('dataInicio').value,
          dataFim: document.getElementById('dataFim').value || null,
          ativo: document.getElementById('ativo').checked
        })
      });
      form.reset();
      document.getElementById('dataInicio').value = hoje();
      document.getElementById('ativo').checked = true;
      await loadCoupons();
      showMessage(`Cupom ${coupon.codigo} cadastrado com sucesso!`);
    } catch (error) {
      showMessage(error instanceof TypeError ? 'Não consegui acessar o servidor.' : error.message, true);
    } finally {
      save.disabled = false;
    }
  });

  list.addEventListener('click', async event => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    button.disabled = true;
    try {
      await request(`/admin/cupons/${encodeURIComponent(button.dataset.id)}/ativo`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ativo: button.dataset.ativo === 'true' })
      });
      showMessage('Situação do cupom atualizada.');
      await loadCoupons();
    } catch (error) {
      showMessage(error instanceof TypeError ? 'Não consegui acessar o servidor.' : error.message, true);
      button.disabled = false;
    }
  });

  document.getElementById('atualizar').addEventListener('click', loadCoupons);
  document.getElementById('codigo').addEventListener('input', event => {
    event.target.value = event.target.value.toUpperCase();
  });
  document.getElementById('dataInicio').value = hoje();
  loadCoupons();
})();
