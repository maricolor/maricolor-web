(async function () {
  const { ROOT, PAGE, loadJson } = window.MaricolorApp;

  // Shared News Modal
  function ensureNewsModal() {
    let backdrop = document.getElementById('news-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'news-modal-backdrop';
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true">
          <button type="button" class="modal-close" id="news-modal-close" aria-label="閉じる">×</button>
          <div id="news-modal-content"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('is-open');
      });
      document.getElementById('news-modal-close').addEventListener('click', () => {
        backdrop.classList.remove('is-open');
      });
    }
    return backdrop;
  }

  function openNewsModal(item) {
    const backdrop = ensureNewsModal();
    const content = document.getElementById('news-modal-content');
    content.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
        <span class="badge">${item.category}</span>
        <span class="news-date">${item.date}</span>
      </div>
      <h2 style="font-family:var(--font-display);margin:0 0 16px;font-size:1.35rem;">${item.title}</h2>
      <p style="white-space:pre-line;margin:0;color:var(--ink-dark);">${item.body}</p>
    `;
    backdrop.classList.add('is-open');
  }

  // 1. Hero Cast Strip (Home)
  const heroCastEl = document.getElementById('hero-cast-strip');
  if (heroCastEl) {
    const chars = await loadJson('characters.json', 'characters');
    heroCastEl.innerHTML = chars.map(c => `
      <a href="${ROOT}characters/index.html#${c.id}" class="hero-cast-item" title="${c.name}">
        <img src="${ROOT}${c.image}" alt="${c.name}" style="border-color:${c.color};background:${c.softColor};">
        <span class="hero-cast-name" style="color:${c.color};">${c.shortName}</span>
      </a>
    `).join('');
  }

  // 2. Character Spotlight Switcher (Home)
  const charTabsEl = document.getElementById('char-tabs');
  const charSpotlightEl = document.getElementById('char-spotlight');
  if (charTabsEl && charSpotlightEl) {
    const chars = await loadJson('characters.json', 'characters');

    function renderSpotlight(char) {
      charTabsEl.querySelectorAll('.char-tab-btn').forEach(btn => {
        const active = btn.dataset.id === char.id;
        btn.classList.toggle('is-active', active);
        btn.style.background = active ? char.softColor : '#FFFFFF';
      });

      charSpotlightEl.innerHTML = `
        <div class="char-spotlight-card anim-pop" style="border-color:var(--border-ink);">
          <div class="char-visual-frame" style="background:${char.softColor};">
            <img src="${ROOT}${char.image}" alt="${char.name}">
          </div>
          <div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:6px;">
              <span class="badge" style="background:${char.color};color:#FFFFFF;">${char.colorName}</span>
              <span class="badge" style="background:${char.softColor};">モチーフ：${char.motif}</span>
            </div>
            <h3 style="font-family:var(--font-display);font-size:1.85rem;margin:4px 0 0;">${char.name}</h3>
            <p style="margin:0;font-size:0.88rem;color:var(--ink-muted);font-weight:700;">${char.kana}</p>

            <div class="speech-bubble" id="spotlight-bubble" style="border-color:${char.color};">
              「${char.catchphrase}」
            </div>

            <p style="margin:0 0 14px;">${char.description}</p>

            <div class="char-meta-grid">
              <div class="char-meta-item">
                <span class="char-meta-label">話し方・口調</span>
                <span class="char-meta-value">${char.tone}</span>
              </div>
              <div class="char-meta-item">
                <span class="char-meta-label">決め台詞</span>
                <span class="char-meta-value">「${char.catchphrase}」</span>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
              <button type="button" class="comic-btn" id="btn-shout-catchphrase" style="background:${char.color};color:#FFFFFF;">
                💬 決め台詞リアクション！
              </button>
              <a href="${ROOT}characters/index.html#${char.id}" class="comic-btn comic-btn--white">
                詳しく見る →
              </a>
            </div>
          </div>
        </div>
      `;

      const shoutBtn = document.getElementById('btn-shout-catchphrase');
      const bubble = document.getElementById('spotlight-bubble');
      if (shoutBtn && bubble) {
        shoutBtn.addEventListener('click', () => {
          bubble.classList.remove('anim-shout');
          void bubble.offsetWidth;
          bubble.classList.add('anim-shout');
          if (char.audio) {
            const audio = new Audio(`${ROOT}${char.audio}`);
            audio.play().catch(() => {});
          }
        });
      }
    }

    charTabsEl.innerHTML = chars.map((c, idx) => `
      <button type="button" class="char-tab-btn ${idx === 0 ? 'is-active' : ''}" data-id="${c.id}">
        <span class="dot" style="background:${c.color};"></span>
        <span>${c.shortName}</span>
      </button>
    `).join('');

    charTabsEl.querySelectorAll('.char-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = chars.find(c => c.id === btn.dataset.id);
        if (target) renderSpotlight(target);
      });
    });

    if (chars[0]) renderSpotlight(chars[0]);
  }

  // 3. Full Characters Directory (Characters Page)
  const charFullListEl = document.getElementById('characters-full-list');
  if (charFullListEl) {
    const chars = await loadJson('characters.json', 'characters');
    charFullListEl.innerHTML = chars.map(char => `
      <article id="${char.id}" class="char-spotlight-card" style="margin-bottom:28px;">
        <div class="char-visual-frame" style="background:${char.softColor};">
          <img src="${ROOT}${char.image}" alt="${char.name}">
        </div>
        <div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="badge" style="background:${char.color};color:#FFFFFF;">${char.colorName}</span>
            <span class="badge" style="background:${char.softColor};">モチーフ：${char.motif}</span>
          </div>
          <h2 style="font-family:var(--font-display);font-size:1.9rem;margin:0;">${char.name}</h2>
          <p style="margin:2px 0 10px;font-size:0.9rem;color:var(--ink-muted);font-weight:700;">${char.kana}</p>
          <div class="speech-bubble" style="border-color:${char.color};">
            「${char.catchphrase}」
          </div>
          <p style="margin:0 0 16px;">${char.description}</p>
          <div class="char-meta-grid">
            <div class="char-meta-item">
              <span class="char-meta-label">口調</span>
              <span class="char-meta-value">${char.tone}</span>
            </div>
            <div class="char-meta-item">
              <span class="char-meta-label">他の呼び方</span>
              <span class="char-meta-value">${char.callingNotes}</span>
            </div>
          </div>
        </div>
      </article>
    `).join('');
  }

  // 4. News List (Home pickup & News full page)
  const newsListEl = document.getElementById('news-list-container');
  if (newsListEl) {
    const news = await loadJson('news.json', 'news');
    const limit = Number(newsListEl.dataset.limit || 0);
    const filterBar = document.getElementById('news-filter-bar');

    function renderNews(cat = 'すべて') {
      let filtered = cat === 'すべて' ? news : news.filter(n => n.category === cat);
      if (limit > 0) filtered = filtered.slice(0, limit);

      newsListEl.innerHTML = filtered.map(item => `
        <div class="comic-card news-item" data-news-id="${item.id}">
          <span class="news-date">${item.date}</span>
          <span class="badge">${item.category}</span>
          <h3 class="news-title">${item.title}</h3>
        </div>
      `).join('');

      newsListEl.querySelectorAll('.news-item').forEach(el => {
        el.addEventListener('click', () => {
          const found = news.find(n => n.id === el.dataset.newsId);
          if (found) openNewsModal(found);
        });
      });
    }

    if (filterBar) {
      const cats = ['すべて', '動画', 'グッズ・スタンプ', 'お知らせ'];
      filterBar.innerHTML = cats.map((c, idx) => `
        <button type="button" class="filter-btn ${idx === 0 ? 'is-active' : ''}" data-cat="${c}">${c}</button>
      `).join('');
      filterBar.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          renderNews(btn.dataset.cat);
        });
      });
    }

    renderNews();
  }

  // 5. Contents Grid (Home pickup & Contents full page)
  const contentsGridEl = document.getElementById('contents-grid-container');
  if (contentsGridEl) {
    const contents = await loadJson('contents.json', 'contents');
    const limit = Number(contentsGridEl.dataset.limit || 0);
    const filterBar = document.getElementById('contents-filter-bar');

    function renderContents(cat = 'すべて') {
      let filtered = cat === 'すべて' ? contents : contents.filter(c => c.category === cat);
      if (limit > 0) filtered = filtered.slice(0, limit);

      contentsGridEl.innerHTML = filtered.map(item => {
        const isExternal = item.linkUrl && item.linkUrl.startsWith('http');
        const resolvedUrl = !item.linkUrl
          ? ''
          : isExternal
            ? item.linkUrl
            : `${ROOT}${item.linkUrl}`;

        return `
          <article class="comic-card content-card">
            <div class="content-thumb" style="background:${item.accent}22;color:var(--ink-dark);">
              <div>
                <div style="font-size:0.8rem;color:var(--ink-muted);margin-bottom:4px;">${item.badge}</div>
                <div>${item.category}</div>
              </div>
            </div>
            <div class="content-body">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="badge" style="background:${item.accent};color:#FFFFFF;">${item.category}</span>
                <span style="font-size:0.78rem;font-weight:800;color:var(--ink-muted);">${item.status}</span>
              </div>
              <h3>${item.title}</h3>
              <p>${item.description}</p>
              ${resolvedUrl
                ? `<a href="${resolvedUrl}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} class="comic-btn" style="width:100%;">${item.linkText}</a>`
                : `<button type="button" class="comic-btn comic-btn--white" style="width:100%;opacity:0.75;" disabled>${item.linkText}</button>`
              }
            </div>
          </article>
        `;
      }).join('');
    }

    if (filterBar) {
      const cats = ['すべて', '動画', 'ゲーム', 'LINEスタンプ・グッズ', '交換日記'];
      filterBar.innerHTML = cats.map((c, idx) => `
        <button type="button" class="filter-btn ${idx === 0 ? 'is-active' : ''}" data-cat="${c}">${c}</button>
      `).join('');
      filterBar.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          renderContents(btn.dataset.cat);
        });
      });
    }

    renderContents();
  }

  // 6. Hashtag Copy Button
  const copyTagBtn = document.getElementById('copy-hashtag-btn');
  if (copyTagBtn) {
    copyTagBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText('#MARICOLOR');
      const prev = copyTagBtn.textContent;
      copyTagBtn.textContent = 'コピーしました！ (#MARICOLOR)';
      setTimeout(() => { copyTagBtn.textContent = prev; }, 2000);
    });
  }
})();
