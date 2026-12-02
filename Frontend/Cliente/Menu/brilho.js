(() => {
  const API_URL = `http://${location.hostname || 'localhost'}:3000`;
  const dialog = document.getElementById('jogoBrilho');
  const openButton = document.getElementById('abrirBrilho');
  const closeButton = document.getElementById('fecharBrilho');
  const startButton = document.getElementById('iniciarBrilho');
  const target = document.getElementById('brilhoAlvo');
  const field = document.getElementById('brilhoCampo');
  const pointsLabel = document.getElementById('brilhoPontos');
  const timeLabel = document.getElementById('brilhoTempo');
  const result = document.getElementById('brilhoResultado');
  const instruction = document.getElementById('jogoInstrucao');
  const copyButton = document.getElementById('copiarBrilho');
  const loginLink = document.getElementById('entrarParaJogar');
  const prizeMessage = document.getElementById('mensagemPremio');
  const prizeCaption = document.getElementById('legendaPremio');
  const couponLine = document.getElementById('linhaCupom');
  const couponCode = document.getElementById('codigoCupomPremio');
  let points = 0;
  let seconds = 15;
  let timer = null;
  let itemTimeout = null;
  let playing = false;
  let lastType = 'bomb';
  let codigoCupomSorteado = '';

  function reset() {
    clearInterval(timer);
    clearTimeout(itemTimeout);
    playing = false;
    points = 0;
    seconds = 15;
    pointsLabel.textContent = points;
    timeLabel.textContent = seconds;
    field.hidden = false;
    result.hidden = true;
    couponLine.hidden = true;
    couponCode.textContent = '';
    prizeMessage.textContent = 'Sorteando seu cupom surpresa...';
    prizeCaption.textContent = 'Um cupom ativo será escolhido para você.';
    codigoCupomSorteado = '';
    copyButton.disabled = true;
    copyButton.textContent = 'Copiar';
    loginLink.hidden = true;
    startButton.disabled = false;
    target.hidden = false;
    target.textContent = '✦';
    target.classList.remove('alvo-bomba');
    target.setAttribute('aria-label', 'Pegar estrelinha');
    lastType = 'bomb';
    instruction.textContent = 'Pegue 5 brilhos, mas cuidado com as bombinhas!';
    startButton.hidden = false;
    startButton.textContent = 'Começar';
  }

  function finish(won) {
    clearInterval(timer);
    clearTimeout(itemTimeout);
    playing = false;
    target.hidden = true;
    if (won) {
      field.hidden = true;
      result.hidden = false;
      startButton.hidden = true;
      instruction.textContent = 'Um brilho a mais no seu dia ✨';
      sortearCupom();
    } else {
      instruction.textContent = 'Quase! Tente mais uma vez.';
      startButton.hidden = false;
    }
  }

  async function sortearCupom() {
    prizeMessage.textContent = 'Sorteando seu cupom surpresa...';
    try {
      const response = await fetch(`${API_URL}/api/pedidos/jogo/premio`, {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store'
      });
      const dados = await response.json().catch(() => null);
      if (response.status === 401) {
        prizeMessage.textContent = 'Entre novamente para receber seu cupom.';
        loginLink.hidden = false;
        return;
      }
      if (!response.ok) throw new Error(dados?.erro || 'Não foi possível sortear um cupom.');
      if (!dados || typeof dados.codigo !== 'string' ||
          !Number.isFinite(Number(dados.percentual)) || Number(dados.percentual) <= 0) {
        throw new Error('O cupom sorteado não é válido.');
      }
      codigoCupomSorteado = dados.codigo;
      couponCode.textContent = dados.codigo;
      couponLine.hidden = false;
      prizeMessage.textContent = `Seu mimo Bellemi é ${Number(dados.percentual).toLocaleString('pt-BR')}% de desconto!`;
      prizeCaption.textContent = 'Cupom ativo sorteado para você.';
      copyButton.disabled = false;
    } catch (error) {
      console.error('Não foi possível sortear um cupom para o jogo:', error);
      prizeMessage.textContent = 'Não foi possível sortear seu cupom agora.';
      prizeCaption.textContent = 'Tente novamente mais tarde.';
    }
  }

  function moveTarget() {
    const padding = 30;
    const maxX = Math.max(padding, field.clientWidth - target.offsetWidth - padding);
    const maxY = Math.max(padding, field.clientHeight - target.offsetHeight - padding);
    target.style.left = `${padding + Math.random() * (maxX - padding)}px`;
    target.style.top = `${padding + Math.random() * (maxY - padding)}px`;
    target.style.transform = 'none';
  }

  function showNextItem() {
    const isBomb = lastType !== 'bomb' && Math.random() < 0.35;
    lastType = isBomb ? 'bomb' : 'star';
    target.textContent = isBomb ? '💣' : '✦';
    target.classList.toggle('alvo-bomba', isBomb);
    target.setAttribute('aria-label', isBomb ? 'Bombinha: perde um brilho' : 'Pegar estrelinha');
    moveTarget();
    clearTimeout(itemTimeout);
    if (isBomb) {
      instruction.textContent = 'Cuidado! A bombinha some rapidinho…';
      itemTimeout = setTimeout(showStar, 1000);
    }
  }

  function showStar(message = 'A bombinha passou! Pegue o brilho.') {
    if (!playing) return;
    clearTimeout(itemTimeout);
    lastType = 'star';
    target.textContent = '✦';
    target.classList.remove('alvo-bomba');
    target.setAttribute('aria-label', 'Pegar estrelinha');
    instruction.textContent = message;
    moveTarget();
  }

  function formatarEspera(milissegundos) {
    let minutos = Math.ceil(milissegundos / 60000);
    const dias = Math.floor(minutos / 1440);
    minutos %= 1440;
    const horas = Math.floor(minutos / 60);
    minutos %= 60;
    const partes = [];
    if (dias) partes.push(`${dias} ${dias === 1 ? 'dia' : 'dias'}`);
    if (horas) partes.push(`${horas} ${horas === 1 ? 'hora' : 'horas'}`);
    if (minutos || !partes.length) partes.push(`${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`);
    return partes.join(' e ');
  }

  async function start() {
    reset();
    startButton.disabled = true;
    startButton.textContent = 'Verificando...';
    instruction.textContent = 'Conferindo se sua partida está disponível...';
    try {
      const response = await fetch(`${API_URL}/api/pedidos/jogo/iniciar`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store'
      });
      const dados = await response.json().catch(() => null);
      if (response.status === 401) {
        instruction.textContent = 'Entre na sua conta de cliente para jogar.';
        loginLink.hidden = false;
        startButton.hidden = true;
        return;
      }
      if (response.status === 429) {
        instruction.textContent = `Você já jogou! Volte em ${formatarEspera(Number(dados?.tempoRestanteMs) || 0)}.`;
        startButton.hidden = true;
        return;
      }
      if (!response.ok) throw new Error(dados?.erro || 'Não foi possível iniciar o jogo.');
      playing = true;
      startButton.hidden = true;
      moveTarget();
      timer = setInterval(() => {
        seconds -= 1;
        timeLabel.textContent = seconds;
        if (seconds <= 0) finish(false);
      }, 1000);
    } catch (error) {
      instruction.textContent = error instanceof TypeError
        ? 'Não consegui acessar o servidor. Tente novamente.'
        : error.message;
      startButton.hidden = false;
      startButton.textContent = 'Tentar de novo';
    } finally {
      startButton.disabled = false;
    }
  }

  openButton.addEventListener('click', () => {
    reset();
    dialog.showModal();
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  startButton.addEventListener('click', start);
  target.addEventListener('click', () => {
    if (!playing) return;
    const hitBomb = target.classList.contains('alvo-bomba');
    points = hitBomb ? Math.max(0, points - 1) : points + 1;
    pointsLabel.textContent = points;
    if (points >= 5) {
      finish(true);
    } else if (hitBomb) {
      showStar('Ops, a bombinha levou um brilho!');
    } else {
      instruction.textContent = 'Boa! Fique de olho no próximo item…';
      showNextItem();
    }
  });
  copyButton.addEventListener('click', async () => {
    if (!codigoCupomSorteado) return;
    try {
      await navigator.clipboard.writeText(codigoCupomSorteado);
      copyButton.textContent = 'Copiado!';
    } catch {
      copyButton.textContent = 'Copie o código';
    }
  });
  dialog.addEventListener('close', () => {
    clearInterval(timer);
    clearTimeout(itemTimeout);
    playing = false;
  });
})();
