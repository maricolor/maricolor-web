(function () {
  const ROOT = document.documentElement.dataset.root || './';
  const PAGE = document.documentElement.dataset.page || 'home';
  const IS_DEV = document.body.classList.contains('dev-site');

  async function loadJson(fileName, fallbackKey) {
    try {
      const res = await fetch(`${ROOT}assets/data/${fileName}?v=2`);
      if (!res.ok) throw new Error('HTTP error');
      return await res.json();
    } catch (e) {
      if (window.MARICOLOR_DATA && window.MARICOLOR_DATA[fallbackKey]) {
        return window.MARICOLOR_DATA[fallbackKey];
      }
      return [];
    }
  }

  window.MaricolorApp = {
    ROOT,
    PAGE,
    loadJson
  };

  if (!IS_DEV) {
    const headerEl = document.getElementById('site-header');
    if (headerEl) {
      const navItems = [
        { key: 'home', label: 'トップ', href: `${ROOT}index.html` },
        { key: 'news', label: 'お知らせ', href: `${ROOT}news/index.html` },
        { key: 'characters', label: 'キャラクター', href: `${ROOT}characters/index.html` },
        { key: 'contents', label: 'コンテンツ', href: `${ROOT}contents/index.html` },
        { key: 'guideline', label: 'ガイドライン', href: `${ROOT}guideline/index.html` }
      ];

      headerEl.className = 'site-header';
      headerEl.innerHTML = `
        <div class="container header-inner">
          <a href="${ROOT}index.html" class="site-logo">
            <span class="logo-dots" aria-hidden="true">
              <span style="background:var(--char-mariko)"></span>
              <span style="background:var(--char-shizuka)"></span>
              <span style="background:var(--char-shiika)"></span>
              <span style="background:var(--char-uruto)"></span>
              <span style="background:var(--char-sharap)"></span>
            </span>
            <span>MARICOLOR</span>
          </a>
          <nav class="nav-desktop" aria-label="メインナビゲーション">
            ${navItems.map(item => `
              <a href="${item.href}" class="nav-link ${PAGE === item.key ? 'is-active' : ''}">${item.label}</a>
            `).join('')}
          </nav>
          <button type="button" class="nav-toggle" id="nav-toggle-btn" aria-expanded="false">
            ☰ メニュー
          </button>
        </div>
        <nav class="nav-mobile" id="nav-mobile-menu" aria-label="モバイルナビゲーション">
          ${navItems.map(item => `
            <a href="${item.href}" class="nav-link ${PAGE === item.key ? 'is-active' : ''}">${item.label}</a>
          `).join('')}
        </nav>
      `;

      const toggleBtn = document.getElementById('nav-toggle-btn');
      const mobileMenu = document.getElementById('nav-mobile-menu');
      if (toggleBtn && mobileMenu) {
        toggleBtn.addEventListener('click', () => {
          const open = mobileMenu.classList.toggle('is-open');
          toggleBtn.setAttribute('aria-expanded', String(open));
        });
      }
    }

    const footerEl = document.getElementById('site-footer');
    if (footerEl) {
      footerEl.className = 'site-footer';
      footerEl.innerHTML = `
        <div class="container">
          <div class="footer-inner">
            <div>
              <div class="site-logo" style="color:#FFFFFF;">MARICOLOR（マリコロール）</div>
              <p style="margin:6px 0 0;font-size:0.86rem;color:rgba(255,255,255,0.75);">
                5人の個性が弾けるオリジナルキャラクターIP
              </p>
            </div>
            <div class="footer-links">
              <a href="${ROOT}index.html">トップ</a>
              <a href="${ROOT}news/index.html">お知らせ</a>
              <a href="${ROOT}characters/index.html">キャラクター</a>
              <a href="${ROOT}contents/index.html">コンテンツ</a>
              <a href="${ROOT}guideline/index.html">ガイドライン</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© MARICOLOR Project. All Rights Reserved.</span>
            <span>公式ハッシュタグ：#MARICOLOR</span>
          </div>
        </div>
      `;
    }
  } else {
    const devHeader = document.getElementById('dev-header');
    if (devHeader) {
      const devNav = [
        { key: 'dev-home', label: 'ダッシュボード', href: `${ROOT}dev/index.html` },
        { key: 'dev-specs', label: '設定・デザイン仕様', href: `${ROOT}dev/specs/index.html` },
        { key: 'dev-projects', label: 'プロジェクト・進捗', href: `${ROOT}dev/projects/index.html` },
        { key: 'dev-sandbox', label: 'テスト環境 (Sandbox)', href: `${ROOT}dev/sandbox/index.html` },
        { key: 'public', label: '↗ 一般公開サイトを見る', href: `${ROOT}index.html` }
      ];
      devHeader.className = 'dev-header';
      devHeader.innerHTML = `
        <div class="container dev-header-inner">
          <a href="${ROOT}dev/index.html" class="dev-brand">
            <span>MARICOLOR DEV</span>
            <span class="dev-pill">制作ポータル</span>
          </a>
          <nav class="dev-nav">
            ${devNav.map(n => `
              <a href="${n.href}" class="${PAGE === n.key ? 'is-active' : ''}">${n.label}</a>
            `).join('')}
          </nav>
        </div>
      `;
    }
  }
})();
