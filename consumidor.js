document.addEventListener('DOMContentLoaded', () => {
  const accessGate = document.getElementById('accessGate');
  const btnAcessar = document.getElementById('btnAcessar');
  const confirmAccess = document.getElementById('confirmAccess');
  const forumForm = document.getElementById('forumForm');
  const forumList = document.getElementById('forumList');
  const forumText = document.getElementById('forumText');
  const forumType = document.getElementById('forumType');

  const hasAccess = () => {
    const urlAccess = new URLSearchParams(window.location.search).get('acesso');
    const storedAccess = localStorage.getItem('via_consumer_access');
    return urlAccess === 'consumidor' || storedAccess === 'true';
  };

  const closeGate = () => {
    if (accessGate) {
      accessGate.classList.add('hidden');
      accessGate.setAttribute('aria-hidden', 'true');
    }
  };

  if (hasAccess()) {
    closeGate();
  } else {
    if (accessGate) {
      accessGate.classList.remove('hidden');
      accessGate.setAttribute('aria-hidden', 'false');
    }
  }

  [btnAcessar, confirmAccess].forEach((btn) => {
    if (btn) {
      btn.addEventListener('click', () => {
        localStorage.setItem('via_consumer_access', 'true');
        closeGate();
      });
    }
  });

  if (forumForm && forumList && forumText && forumType) {
    forumForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = forumText.value.trim();
      if (!text) return;

      const type = forumType.value === 'feedback' ? 'Feedback' : 'Sugestão';
      const tagClass = forumType.value === 'feedback' ? 'feedback' : '';

      const post = document.createElement('article');
      post.className = 'forum-post';
      post.innerHTML = `
        <div class="forum-post-head">
          <div>
            <strong>Você</strong>
            <span class="forum-tag ${tagClass}">${type}</span>
          </div>
          <span class="forum-time">Agora</span>
        </div>
        <p>${text}</p>
      `;

      forumList.prepend(post);
      forumForm.reset();
      forumText.focus();
    });
  }
});
