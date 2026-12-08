(async function () {
  const { ROOT, loadJson } = window.MaricolorApp;

  // 1. Projects List & Dashboard Summary
  const projectsListEl = document.getElementById('dev-projects-list');
  const statsContainer = document.getElementById('dev-stats-summary');
  if (projectsListEl || statsContainer) {
    const projects = await loadJson('dev-projects.json', 'devProjects');

    if (statsContainer) {
      const activeCount = projects.filter(p => p.status === '進行中').length;
      const doneCount = projects.filter(p => p.status === '公開済み').length;
      const planCount = projects.filter(p => p.status === '準備中').length;
      statsContainer.innerHTML = `
        <div class="dev-card">
          <div style="color:var(--dev-muted);font-size:0.85rem;">進行中プロジェクト</div>
          <div class="dev-stat-num">${activeCount}</div>
        </div>
        <div class="dev-card">
          <div style="color:var(--dev-muted);font-size:0.85rem;">公開・完了済み</div>
          <div class="dev-stat-num" style="color:#10B981;">${doneCount}</div>
        </div>
        <div class="dev-card">
          <div style="color:var(--dev-muted);font-size:0.85rem;">企画・準備中</div>
          <div class="dev-stat-num" style="color:#F59E0B;">${planCount}</div>
        </div>
      `;
    }

    if (projectsListEl) {
      const filterBar = document.getElementById('dev-project-filters');
      function renderProjects(statusFilter = 'すべて') {
        const list = statusFilter === 'すべて'
          ? projects
          : projects.filter(p => p.status === statusFilter);

        projectsListEl.innerHTML = list.map(p => `
          <div class="dev-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
              <span style="font-size:0.8rem;color:var(--dev-muted);font-weight:700;">${p.category}</span>
              <span class="status-badge ${p.statusClass}">${p.status}</span>
            </div>
            <h3>${p.title}</h3>
            <p style="font-size:0.9rem;color:var(--dev-muted);margin:8px 0 14px;">${p.summary}</p>
            <div style="background:var(--dev-bg);height:8px;border-radius:999px;overflow:hidden;">
              <div style="width:${p.progress}%;height:100%;background:#38BDF8;"></div>
            </div>
            <div style="text-align:right;font-size:0.78rem;color:var(--dev-muted);margin-top:4px;">進捗目安: ${p.progress}%</div>
          </div>
        `).join('');
      }

      if (filterBar) {
        ['すべて', '進行中', '公開済み', '準備中'].forEach((st, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `dev-btn ${idx === 0 ? 'is-active' : ''}`;
          btn.textContent = st;
          btn.addEventListener('click', () => {
            filterBar.querySelectorAll('.dev-btn').forEach(b => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            renderProjects(st);
          });
          filterBar.appendChild(btn);
        });
      }

      renderProjects();
    }
  }

  // 2. Character Design Specs (Dev Specs Page)
  const specsListEl = document.getElementById('dev-char-specs');
  if (specsListEl) {
    const chars = await loadJson('characters.json', 'characters');
    specsListEl.innerHTML = chars.map(c => `
      <div class="dev-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <h3 style="margin:0;">${c.name}（${c.kana}）</h3>
          <span class="dev-pill">決め台詞：${c.catchphrase}</span>
        </div>
        <div class="color-chip-row">
          <span class="color-swatch" style="background:${c.color};"></span>
          <div>
            <div style="font-weight:700;font-size:0.9rem;">${c.colorName}</div>
            <div style="font-size:0.82rem;color:var(--dev-muted);">メイン: <code>${c.color}</code> / サブ: <code>${c.softColor}</code></div>
          </div>
          <button type="button" class="dev-btn copy-hex-btn" data-hex="${c.color}" style="margin-left:auto;">HEXコピー</button>
        </div>
        <p style="font-size:0.88rem;color:var(--dev-muted);margin:8px 0;"><strong>外見・衣装チェック：</strong>${c.designNotes}</p>
        <p style="font-size:0.85rem;color:var(--dev-muted);margin:0;"><strong>呼び方ルール：</strong>${c.callingNotes}</p>
      </div>
    `).join('');

    specsListEl.querySelectorAll('.copy-hex-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.hex);
        const orig = btn.textContent;
        btn.textContent = 'コピー済!';
        setTimeout(() => { btn.textContent = orig; }, 1500);
      });
    });
  }

  // 3. Sandbox Preview Controller
  const sandboxFrame = document.getElementById('sandbox-iframe');
  const pageSelect = document.getElementById('sandbox-page-select');
  const btnDesktop = document.getElementById('btn-view-desktop');
  const btnMobile = document.getElementById('btn-view-mobile');
  if (sandboxFrame && pageSelect) {
    pageSelect.addEventListener('change', () => {
      sandboxFrame.src = `${ROOT}${pageSelect.value}`;
    });
    btnDesktop?.addEventListener('click', () => {
      sandboxFrame.classList.remove('is-mobile');
      btnDesktop.classList.add('is-active');
      btnMobile?.classList.remove('is-active');
    });
    btnMobile?.addEventListener('click', () => {
      sandboxFrame.classList.add('is-mobile');
      btnMobile.classList.add('is-active');
      btnDesktop?.classList.remove('is-active');
    });
  }
})();
