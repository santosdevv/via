document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. MENU MOBILE
  // ==========================================
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });
  }

  // ==========================================
  // 2. FILTRO DE CHAMADOS (CHIPS + PESQUISA)
  // ==========================================
  const chips = document.querySelectorAll('.chip');
  const searchInput = document.getElementById('searchInput');

  function aplicarFiltros() {
    const activeChip = document.querySelector('.chip.active');
    const categoriaAtiva = activeChip ? activeChip.dataset.filter : 'todos';
    const termoBusca = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const chamados = document.querySelectorAll('.chamado');

    chamados.forEach(card => {
      const categoriaCard = card.dataset.cat;
      const textoCard = card.textContent.toLowerCase();

      const bateCategoria = (categoriaAtiva === 'todos' || categoriaCard === categoriaAtiva);
      const bateTexto = (termoBusca === '' || textoCard.includes(termoBusca));

      card.style.display = (bateCategoria && bateTexto) ? '' : 'none';
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      aplicarFiltros();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', aplicarFiltros);
  }

  // ==========================================
  // 3. MODAL: LOGIN E REDIRECIONAMENTO PARA ADMIN.HTML
  // ==========================================
  const btnEntrar = document.getElementById('btnEntrar');
  const modalLogin = document.getElementById('modalLogin');
  const closeLogin = document.getElementById('closeLogin');
  const formLogin = document.getElementById('formLogin');
  const loginError = document.getElementById('loginError');

  if (btnEntrar && modalLogin) {
    btnEntrar.addEventListener('click', (e) => {
      e.preventDefault();
      modalLogin.classList.add('active');
      if (loginError) loginError.style.display = 'none';
    });
  }

  if (closeLogin) {
    closeLogin.addEventListener('click', () => modalLogin.classList.remove('active'));
  }

  if (modalLogin) {
    modalLogin.addEventListener('click', (e) => {
      if (e.target === modalLogin) modalLogin.classList.remove('active');
    });
  }

  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();

      const user = document.getElementById('inputUsuario').value.trim();
      const pass = document.getElementById('inputSenha').value.trim();

      // Credenciais ADM de Teste
      if (user === 'admin' && pass === 'admin123') {
        sessionStorage.setItem('via_admin_logged', 'true');
        sessionStorage.setItem('via_admin_user', user);

        // Redireciona para a dashboard administrativa
        window.location.href = 'admin.html';
      } else {
        if (loginError) loginError.style.display = 'block';
      }
    });
  }

  // Verificar se usuário já está logado para atualizar botão topbar
  const topbarAuthArea = document.getElementById('topbarAuthArea');
  if (sessionStorage.getItem('via_admin_logged') === 'true' && topbarAuthArea) {
    topbarAuthArea.innerHTML = `
      <a href="admin.html" style="color:var(--amber); font-weight:bold;">Acessar Painel ADM</a>
      <a href="#" id="btnTopLogout" style="color:#FF6B6B;">Sair</a>
    `;

    document.getElementById('btnTopLogout').addEventListener('click', (e) => {
      e.preventDefault();
      sessionStorage.clear();
      window.location.reload();
    });
  }

  // ==========================================
  // 4. MODAL DETALHES DO CHAMADO ("VER CHAMADO")
  // ==========================================
  const modalDetalhes = document.getElementById('modalDetalhes');
  const closeDetalhesBtn = document.getElementById('closeDetalhes');
  const formComentario = document.getElementById('formComentario');

  function abrirDetalhesChamado(cardElement) {
    if (!modalDetalhes) return;

    const empresa = cardElement.querySelector('.empresa')?.textContent || 'Empresa';
    const protocolo = cardElement.querySelector('.protocolo')?.textContent || '#00000-A';
    const titulo = cardElement.querySelector('h3')?.textContent || 'Sem título';
    const descricao = cardElement.querySelector('p')?.textContent || '';
    const statusElement = cardElement.querySelector('.status');
    const tagsHTML = cardElement.querySelector('.chamado-tags')?.innerHTML || '';

    document.getElementById('detalheTitulo').textContent = titulo;
    document.getElementById('detalheEmpresa').textContent = empresa;
    document.getElementById('detalheProtocolo').textContent = protocolo;
    document.getElementById('detalheDescricao').textContent = descricao;
    document.getElementById('detalheTags').innerHTML = tagsHTML;

    const statusModal = document.getElementById('detalheStatus');
    if (statusElement && statusModal) {
      statusModal.textContent = statusElement.textContent;
      statusModal.className = statusElement.className;
    }

    document.getElementById('nomeEmpresaResposta').textContent = `Posicionamento: ${empresa}`;
    modalDetalhes.classList.add('active');
  }

  document.addEventListener('click', (e) => {
    if (e.target && e.target.classList.contains('ver')) {
      e.preventDefault();
      const card = e.target.closest('.chamado');
      if (card) abrirDetalhesChamado(card);
    }
  });

  if (closeDetalhesBtn) {
    closeDetalhesBtn.addEventListener('click', () => modalDetalhes.classList.remove('active'));
  }

  if (modalDetalhes) {
    modalDetalhes.addEventListener('click', (e) => {
      if (e.target === modalDetalhes) modalDetalhes.classList.remove('active');
    });
  }

  if (formComentario) {
    formComentario.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = document.getElementById('inputComentario').value;
      if (!txt.trim()) return;

      const timelineList = document.getElementById('timelineList');
      const novoItem = document.createElement('div');
      novoItem.className = 'timeline-item';
      novoItem.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-content box-resposta">
          <div class="timeline-author">Você</div>
          <div class="timeline-date">Enviado agora</div>
          <p>${txt}</p>
        </div>
      `;

      timelineList.appendChild(novoItem);
      formComentario.reset();
      exibirToast('Mensagem enviada para o chamado!');
    });
  }

  // ==========================================
  // 5. MODAL: ABRIR NOVO CHAMADO
  // ==========================================
  const modalChamado = document.getElementById('modalChamado');
  const closeModalBtn = document.getElementById('closeModal');
  const formChamado = document.getElementById('formNovoChamado');
  const chamadoList = document.getElementById('chamadoList');

  const openModalBtns = document.querySelectorAll('a[href="#abrir"], .btn-cta');
  openModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (modalChamado) modalChamado.classList.add('active');
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', () => modalChamado.classList.remove('active'));

  if (modalChamado) {
    modalChamado.addEventListener('click', (e) => {
      if (e.target === modalChamado) modalChamado.classList.remove('active');
    });
  }

  if (formChamado && chamadoList) {
    formChamado.addEventListener('submit', (e) => {
      e.preventDefault();

      const empresa = document.getElementById('inputEmpresa').value;
      const categoria = document.getElementById('selectCategoria').value;
      const titulo = document.getElementById('inputTitulo').value;
      const descricao = document.getElementById('inputDescricao').value;

      const protocolo = `#${Math.floor(10000 + Math.random() * 90000)}-A`;
      const sigla = empresa.substring(0, 2).toUpperCase();

      const novoArticle = document.createElement('article');
      novoArticle.className = 'chamado';
      novoArticle.dataset.cat = categoria;

      novoArticle.innerHTML = `
        <div class="chamado-top">
          <div class="avatar" style="background:#1768AC">${sigla}</div>
          <div class="chamado-meta">
            <div class="empresa">${empresa}</div>
            <div class="protocolo">Protocolo ${protocolo}</div>
          </div>
          <span class="status aguardando">Aguardando empresa</span>
        </div>
        <h3>${titulo}</h3>
        <p>${descricao}</p>
        <div class="chamado-tags">
          <span class="tag">Novo</span>
        </div>
        <div class="chamado-foot">
          <span>Aberto hoje · Aguardando retorno</span>
          <a href="#" class="ver">Ver chamado →</a>
        </div>
      `;

      chamadoList.insertBefore(novoArticle, chamadoList.firstChild);
      formChamado.reset();
      modalChamado.classList.remove('active');
      aplicarFiltros();

      exibirToast('Chamado publicado com sucesso!');
    });
  }

  function exibirToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = msg;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
});