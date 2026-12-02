(function () {
  const API_URL = `http://${location.hostname || 'localhost'}:3000`;
  const form = document.getElementById('formLogin');
  const formTrocaSenha = document.getElementById('formTrocaSenha');
  const mensagem = document.getElementById('mensagem');
  const botao = form.querySelector('button[type="submit"]');
  const escolhaPerfil = document.getElementById('escolhaPerfil');
  const recuperacao = document.getElementById('recuperacaoSenha');
  const formSolicitarCodigo = document.getElementById('formSolicitarCodigo');
  const formRedefinirSenha = document.getElementById('formRedefinirSenha');
  const linkEsqueciSenha = document.getElementById('linkEsqueciSenha');
  const linkCadastro = document.getElementById('linkCadastro');
  const tituloLogin = document.querySelector('.cabecalho-login h1');
  const descricaoLogin = document.querySelector('.cabecalho-login > p');
  const tituloOriginal = tituloLogin.textContent;
  const descricaoOriginal = descricaoLogin.textContent;
  const destinosCliente = {
    pagamento: '../Cliente/Pagamento/pagamento.html',
    pedidos: '../Cliente/Pedidos/pedidos.html'
  };
  const destinoSolicitado = new URLSearchParams(location.search).get('proxima');
  const proxima = Object.hasOwn(destinosCliente, destinoSolicitado) ? destinoSolicitado : '';
  if (proxima) linkCadastro.href += `?proxima=${encodeURIComponent(proxima)}`;

  linkEsqueciSenha.addEventListener('click', () => {
    form.hidden = true;
    escolhaPerfil.hidden = true;
    recuperacao.hidden = false;
    linkCadastro.hidden = true;
    tituloLogin.textContent = 'Recuperar senha';
    descricaoLogin.textContent = 'Confirme seu e-mail para criar uma nova senha.';
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
    document.getElementById('emailRecuperacao').value = form.elements.email.value;
    document.getElementById('emailRecuperacao').focus();
  });

  document.getElementById('voltarLogin').addEventListener('click', () => {
    recuperacao.hidden = true;
    form.hidden = false;
    escolhaPerfil.hidden = true;
    linkCadastro.hidden = false;
    tituloLogin.textContent = tituloOriginal;
    descricaoLogin.textContent = descricaoOriginal;
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
  });

  formSolicitarCodigo.addEventListener('submit', async event => {
    event.preventDefault();
    const botaoCodigo = formSolicitarCodigo.querySelector('button[type="submit"]');
    botaoCodigo.disabled = true;
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
    try {
      const resposta = await fetch(`${API_URL}/api/senha/solicitar-codigo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formSolicitarCodigo.elements.email.value })
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível enviar o código.');
      mensagem.textContent = dados.mensagem;
      formRedefinirSenha.hidden = false;
      document.getElementById('codigoRecuperacao').focus();
    } catch (erro) {
      mensagem.textContent = erro.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : erro.message;
      mensagem.classList.add('erro');
    } finally {
      botaoCodigo.disabled = false;
    }
  });

  formRedefinirSenha.addEventListener('submit', async event => {
    event.preventDefault();
    const senha = formRedefinirSenha.elements.senha.value;
    if (senha !== formRedefinirSenha.elements.confirmacao.value) {
      mensagem.textContent = 'As senhas não são iguais.';
      mensagem.classList.add('erro');
      return;
    }
    const botaoTrocar = formRedefinirSenha.querySelector('button[type="submit"]');
    botaoTrocar.disabled = true;
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
    try {
      const resposta = await fetch(`${API_URL}/api/senha/redefinir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formSolicitarCodigo.elements.email.value,
          codigo: formRedefinirSenha.elements.codigo.value,
          senha
        })
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível trocar a senha.');
      const email = formSolicitarCodigo.elements.email.value;
      document.getElementById('voltarLogin').click();
      form.elements.email.value = email;
      form.elements.senha.focus();
      mensagem.textContent = dados.mensagem;
    } catch (erro) {
      mensagem.textContent = erro.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : erro.message;
      mensagem.classList.add('erro');
    } finally {
      botaoTrocar.disabled = false;
    }
  });

  function irParaPerfil(usuario) {
    if (usuario.trocaSenhaObrigatoria) {
      form.hidden = true;
      escolhaPerfil.hidden = true;
      formTrocaSenha.hidden = false;
      document.querySelector('.links').hidden = true;
      document.querySelector('.cabecalho-login h1').textContent = 'Crie uma nova senha';
      document.querySelector('.cabecalho-login p').textContent = 'Para proteger sua conta, troque a senha inicial antes de continuar.';
      mensagem.textContent = '';
      mensagem.classList.remove('erro');
      return;
    }
    if (usuario.perfil === 'admin') {
      location.replace(new URL('../Admin/Menu/menu.html', location.href).href);
    } else if (usuario.perfil === 'cliente') {
      const destino = proxima
        ? destinosCliente[proxima]
        : '../Cliente/Menu/menu.html';
      location.replace(new URL(destino, location.href).href);
    }
  }

  function mostrarEscolhaPerfil(perfisDisponiveis = []) {
    form.hidden = true;
    escolhaPerfil.hidden = false;
    document.querySelector('.links').hidden = true;
    const titulo = document.querySelector('.cabecalho-login h1');
    const descricao = document.querySelector('.cabecalho-login p');
    titulo.textContent = 'Como deseja entrar?';
    descricao.textContent = 'Escolha a área que quer acessar agora.';
    escolhaPerfil.querySelectorAll('[data-perfil]').forEach(botaoPerfil => {
      botaoPerfil.hidden = !perfisDisponiveis.includes(botaoPerfil.dataset.perfil);
    });
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
  }

  async function selecionarPerfil(perfil, botaoPerfil) {
    botaoPerfil.disabled = true;
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
    try {
      const resposta = await fetch(`${API_URL}/api/selecionar-perfil`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ perfil })
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível escolher essa área.');
      irParaPerfil(dados.usuario);
    } catch (erro) {
      mensagem.textContent = erro.message;
      mensagem.classList.add('erro');
      botaoPerfil.disabled = false;
    }
  }

  escolhaPerfil.addEventListener('click', event => {
    const botaoPerfil = event.target.closest('[data-perfil]');
    if (botaoPerfil && !botaoPerfil.hidden) {
      selecionarPerfil(botaoPerfil.dataset.perfil, botaoPerfil);
    }
  });

  formTrocaSenha.addEventListener('submit', async event => {
    event.preventDefault();
    const novaSenha = formTrocaSenha.elements.novaSenha.value;
    const confirmarSenha = formTrocaSenha.elements.confirmarSenha.value;
    if (novaSenha !== confirmarSenha) {
      mensagem.textContent = 'As senhas não são iguais.';
      mensagem.classList.add('erro');
      return;
    }
    const botaoTroca = formTrocaSenha.querySelector('button[type="submit"]');
    botaoTroca.disabled = true;
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
    try {
      const resposta = await fetch(`${API_URL}/api/trocar-senha-inicial`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha: novaSenha })
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível alterar a senha.');
      mensagem.textContent = dados.mensagem;
      irParaPerfil(dados.usuario);
    } catch (erro) {
      mensagem.textContent = erro.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : erro.message;
      mensagem.classList.add('erro');
    } finally {
      botaoTroca.disabled = false;
    }
  });

  async function validarSessaoAtual() {
    try {
      const resposta = await fetch(`${API_URL}/api/sessao`, {
        credentials: 'include'
      });
      if (!resposta.ok) return;
      const dados = await resposta.json();
      if (dados.escolherPerfil) {
        mostrarEscolhaPerfil(dados.perfisDisponiveis);
        return;
      }
      irParaPerfil(dados.usuario);
    } catch (erro) {
      console.error('Erro ao validar sessão:', erro);
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    mensagem.textContent = '';
    mensagem.classList.remove('erro');
    botao.disabled = true;

    try {
      const resposta = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.elements.email.value,
          senha: form.elements.senha.value
        })
      });
      const dados = await resposta.json();

      if (resposta.status === 404 && dados.codigo === 'NAO_CADASTRADO') {
        const destino = new URL('../Cliente/Cadastro/cadastro.html', location.href);
        if (proxima) destino.searchParams.set('proxima', proxima);
        location.href = destino.href;
        return;
      }
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível fazer login.');

      if (dados.escolherPerfil) {
        mostrarEscolhaPerfil(dados.perfisDisponiveis);
        return;
      }
      irParaPerfil(dados.usuario);
    } catch (erro) {
      console.error('Erro ao fazer login:', erro);
      mensagem.textContent = erro.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : erro.message;
      mensagem.classList.add('erro');
    } finally {
      botao.disabled = false;
    }
  });

  validarSessaoAtual();
})();
