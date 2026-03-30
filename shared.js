/* ==========================================
   FORKD — shared.js
   Page transition engine + shared state
   ========================================== */

/* ── SHARED STATE ── */
const FORKD = {
  user: {
    name: 'Alex Kim', username: 'alexkim', initials: 'AK',
    bio: 'Full-stack engineer · building tools that don\'t suck · OSS contributor',
    langs: ['JavaScript','Python','Rust'], website: 'https://alexkim.dev', github: null,
  },
  posts: [
    {
      id:1, userId:'priya', name:'Priya Nair', initials:'PN', handle:'priyanair', time:'2h',
      text:'Just deployed my first Rust web server with Axum 🦀 The performance difference vs my old Node.js setup is insane. Latency dropped from 80ms to 4ms on the same hardware.',
      code:`use axum::{routing::get, Router};\n\nasync fn hello() -> &'static str {\n    "Hello, Forkd!"\n}\n\n#[tokio::main]\nasync fn main() {\n    let app = Router::new().route("/", get(hello));\n    axum::Server::bind(&"0.0.0.0:3000".parse().unwrap())\n        .serve(app.into_make_service()).await.unwrap();\n}`,
      lang:'Rust', tags:['#rust','#webdev','#performance'], likes:142, comments:28, shares:19, forks:34, liked:false,
    },
    {
      id:2, userId:'carlos', name:'Carlos M.', initials:'CM', handle:'carlosm', time:'5h',
      text:'Hot take: most codebases don\'t need microservices. A well-structured monolith with clean internal boundaries beats a distributed mess every time. Start simple, extract when you feel real pain.',
      code:null, tags:['#architecture','#softwaredevelopment'], likes:387, comments:91, shares:64, forks:0, liked:true,
    },
    {
      id:3, userId:'sarah', name:'Sarah Chen', initials:'SC', handle:'sarahchen', time:'1d',
      text:'CSS container queries are finally production-ready. Here\'s the pattern I\'ve been using for truly responsive components:',
      code:`.card-wrapper {\n  container-type: inline-size;\n  container-name: card;\n}\n\n@container card (min-width: 400px) {\n  .card {\n    display: grid;\n    grid-template-columns: 200px 1fr;\n  }\n}`,
      lang:'CSS', tags:['#css','#webdev','#frontend'], likes:524, comments:47, shares:112, forks:87, liked:false,
    },
    {
      id:4, userId:'riku', name:'Riku T.', initials:'RT', handle:'dev_riku', time:'2d',
      text:'Built a terminal portfolio in 3 days. Responds to `ls`, `cat about.md`, `open projects`. Source is on GitHub — open for PRs.',
      code:null, tags:['#opensource','#javascript','#terminal'], likes:203, comments:56, shares:41, forks:78, liked:false,
    },
  ],
  notifications: [
    { type:'like',    user:'Priya Nair',  text:'liked your post about Rust',            time:'2m',  unread:true  },
    { type:'comment', user:'Carlos M.',   text:'commented: "Great point on monoliths"', time:'18m', unread:true  },
    { type:'follow',  user:'Sarah Chen',  text:'started following you',                 time:'1h',  unread:true  },
    { type:'fork',    user:'Riku T.',     text:'forked your CSS snippet',               time:'3h',  unread:false },
    { type:'like',    user:'Maya Brooks', text:'liked your post about tRPC',            time:'5h',  unread:false },
    { type:'follow',  user:'Joel Park',   text:'started following you',                 time:'1d',  unread:false },
  ],
  messages: [
    { id:1, user:'Priya Nair', initials:'PN', preview:'That Rust snippet was 🔥 can you share...', time:'5m'  },
    { id:2, user:'Carlos M.',  initials:'CM', preview:"Let's collab on the OSS project",           time:'1h'  },
    { id:3, user:'Sarah Chen', initials:'SC', preview:'Have you tried container queries in...',    time:'3h'  },
  ],
  suggestions: [
    { name:'Maya Brooks', initials:'MB', handle:'mayabrooks', following:false },
    { name:'Joel Park',   initials:'JP', handle:'joelpark',   following:false },
    { name:'Lin Wei',     initials:'LW', handle:'linwei',     following:false },
  ],
  trending: [
    { rank:1, tag:'#javascript', count:'24.1k posts' },
    { rank:2, tag:'#rust',       count:'18.7k posts' },
    { rank:3, tag:'#opensource', count:'15.2k posts' },
    { rank:4, tag:'#devops',     count:'11.8k posts' },
    { rank:5, tag:'#python',     count:'9.4k posts'  },
  ],
  exploreUsers: [
    { name:'Priya Nair',  initials:'PN', handle:'priyanair',  bio:'Rust & WASM nerd',             langs:['rs','py'] },
    { name:'Carlos M.',   initials:'CM', handle:'carlosm',    bio:'Backend @Stripe · distributed', langs:['go','py'] },
    { name:'Sarah Chen',  initials:'SC', handle:'sarahchen',  bio:'CSS wizard · frontend arch',   langs:['js','ts'] },
    { name:'Riku T.',     initials:'RT', handle:'dev_riku',   bio:'Building in public · OSS',     langs:['js','rs'] },
    { name:'Maya Brooks', initials:'MB', handle:'mayabrooks', bio:'ML engineer · PyTorch',        langs:['py']      },
    { name:'Joel Park',   initials:'JP', handle:'joelpark',   bio:'DevOps · k8s · GitOps',        langs:['go']      },
  ],
  repos: [
    { name:'forkd-cli',     desc:'CLI for Forkd API',              lang:'Rust',       color:'#f74c00', stars:342,  forks:41 },
    { name:'react-hooks-x', desc:'Advanced React hooks for async', lang:'TypeScript', color:'#3178c6', stars:1284, forks:93 },
    { name:'devlog',        desc:'Minimal blog engine for devs',   lang:'JavaScript', color:'#f7df1e', stars:87,   forks:14 },
    { name:'perf-bench',    desc:'HTTP framework benchmarks',      lang:'Go',         color:'#00aed8', stars:521,  forks:67 },
  ],
};

/* persist posts across pages via sessionStorage */
(function syncState() {
  try {
    const saved = sessionStorage.getItem('forkd_posts');
    if (saved) FORKD.posts = JSON.parse(saved);
    const savedUser = sessionStorage.getItem('forkd_user');
    if (savedUser) FORKD.user = JSON.parse(savedUser);
  } catch(e) {}
})();

function saveState() {
  try {
    sessionStorage.setItem('forkd_posts', JSON.stringify(FORKD.posts));
    sessionStorage.setItem('forkd_user', JSON.stringify(FORKD.user));
  } catch(e) {}
}

/* ── PAGE TRANSITION ENGINE ── */
function buildTransitionBlocks() {
  const overlay = document.getElementById('page-transition');
  if (!overlay) return;
  overlay.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const b = document.createElement('div');
    b.className = 'pt-block';
    overlay.appendChild(b);
  }
}

function navigateTo(url) {
  buildTransitionBlocks();
  document.body.classList.add('page-exit');
  const dur = 460;
  setTimeout(() => { window.location.href = url; }, dur);
}

/* run enter animation on page load */
document.addEventListener('DOMContentLoaded', () => {
  buildTransitionBlocks();
  document.body.classList.add('page-enter');
  setTimeout(() => document.body.classList.remove('page-enter'), 900);
  initSidebar();
  initCompose();
});

/* ── SIDEBAR ── */
function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  // highlight active page
  const page = location.pathname.split('/').pop() || 'feed.html';
  sidebar.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.href === page);
  });

  // nav clicks
  sidebar.querySelectorAll('.nav-item[data-href]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(item.dataset.href);
    });
  });

  // compose button
  const composeBtn = sidebar.querySelector('.compose-btn');
  if (composeBtn) composeBtn.addEventListener('click', () => openComposeModal());

  // sidebar user → profile
  const sideUser = sidebar.querySelector('.sidebar-user');
  if (sideUser) sideUser.addEventListener('click', () => navigateTo('profile.html'));

  // logout
  const logout = sidebar.querySelector('.logout-btn');
  if (logout) logout.addEventListener('click', () => navigateTo('login.html'));

  // fill user info
  fillSidebarUser();
}

function fillSidebarUser() {
  const u = FORKD.user;
  const el = id => document.getElementById(id);
  const set = (i, v) => { const e = el(i); if (e) e.textContent = v; };
  ['sidebar-avatar','compose-avatar'].forEach(i => set(i, u.initials));
  set('sidebar-name', u.name);
  set('sidebar-handle', `@${u.username}`);
}

/* ── SHARED RENDERERS ── */
function escapeHTML(s) {
  if (typeof s !== 'string') return '';
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderPostCard(p) {
  const code = p.code ? `
    <div class="post-code-block">
      <div class="code-lang-bar">
        <span class="code-lang-name">${escapeHTML(p.lang||'code')}</span>
        <button class="code-copy-btn" onclick="copyCode(this,\`${p.code.replace(/`/g,'\\`').replace(/\$/g,'\\$')}\`)">copy</button>
      </div>
      <pre class="code-content">${escapeHTML(p.code)}</pre>
    </div>` : '';
  const tags = p.tags && p.tags.length
    ? `<div class="post-tags">${p.tags.map(t=>`<span class="post-tag">${escapeHTML(t)}</span>`).join('')}</div>` : '';
  return `
  <div class="post-card" data-id="${p.id}">
    <div class="post-header">
      <div class="avatar sm">${escapeHTML(p.initials)}</div>
      <div>
        <div class="post-user-name">${escapeHTML(p.name)}</div>
        <div class="post-user-meta">@${escapeHTML(p.handle)}<span>·</span>${escapeHTML(p.time)}</div>
      </div>
    </div>
    <div class="post-body">${escapeHTML(p.text)}</div>
    ${code}${tags}
    <div class="post-actions-row">
      <button class="post-action-btn like ${p.liked?'liked':''}" data-action="like" data-id="${p.id}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="${p.liked?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        <span>${p.likes}</span>
      </button>
      <button class="post-action-btn comment" data-action="comment" data-id="${p.id}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
        <span>${p.comments}</span>
      </button>
      <button class="post-action-btn fork" data-action="fork" data-id="${p.id}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M18 9a9 9 0 01-9 9"/></svg>
        <span>${p.forks}</span>
      </button>
      <button class="post-action-btn share" data-action="share" data-id="${p.id}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
        <span>${p.shares}</span>
      </button>
    </div>
  </div>`;
}

function bindPostActions(container) {
  container.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const post = FORKD.posts.find(p => p.id === parseInt(btn.dataset.id));
      if (!post) return;
      const action = btn.dataset.action;
      if (action === 'like') {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        btn.classList.toggle('liked', post.liked);
        btn.querySelector('svg').setAttribute('fill', post.liked ? 'currentColor' : 'none');
        btn.querySelector('span').textContent = post.likes;
      } else if (action === 'fork') {
        post.forks++;
        btn.querySelector('span').textContent = post.forks;
        flash(btn, 'var(--yellow)');
      } else if (action === 'share') {
        flash(btn, 'var(--accent)');
      }
      saveState();
    });
  });
}

function flash(el, color) {
  el.style.color = color;
  setTimeout(() => el.style.color = '', 600);
}

function copyCode(btn, code) {
  navigator.clipboard.writeText(code).then(() => {
    btn.textContent = 'copied!';
    setTimeout(() => btn.textContent = 'copy', 1500);
  });
}

function renderTrending(container) {
  if (!container) return;
  container.innerHTML = FORKD.trending.map(t => `
    <div class="trending-item">
      <div class="trending-rank">${t.rank}. trending</div>
      <div class="trending-tag">${escapeHTML(t.tag)}</div>
      <div class="trending-count">${escapeHTML(t.count)}</div>
    </div>`).join('');
}

function renderSuggestions(container) {
  if (!container) return;
  const draw = () => {
    container.innerHTML = FORKD.suggestions.map((s,i) => `
      <div class="suggestion-item">
        <div class="avatar sm">${escapeHTML(s.initials)}</div>
        <div class="suggestion-info">
          <div class="suggestion-name">${escapeHTML(s.name)}</div>
          <div class="suggestion-handle">@${escapeHTML(s.handle)}</div>
        </div>
        <button class="follow-btn ${s.following?'following':''}" data-si="${i}">${s.following?'Following':'Follow'}</button>
      </div>`).join('');
    container.querySelectorAll('.follow-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = parseInt(btn.dataset.si);
        FORKD.suggestions[i].following = !FORKD.suggestions[i].following;
        draw();
      });
    });
  };
  draw();
}

/* ── LOGO SVG ── */
const LOGO_SVG = `<svg width="20" height="20" viewBox="0 0 36 36" fill="none">
  <circle cx="18" cy="10" r="6" fill="#00FFB2"/>
  <circle cx="8"  cy="28" r="5" fill="#00FFB2" opacity=".6"/>
  <circle cx="28" cy="28" r="5" fill="#00FFB2" opacity=".6"/>
  <line x1="18" y1="16" x2="8"  y2="23" stroke="#00FFB2" stroke-width="2" opacity=".5"/>
  <line x1="18" y1="16" x2="28" y2="23" stroke="#00FFB2" stroke-width="2" opacity=".5"/>
  <line x1="8"  y1="23" x2="28" y2="23" stroke="#00FFB2" stroke-width="2" opacity=".3"/>
</svg>`;

/* ── SIDEBAR HTML helper ── */
function sidebarHTML(activePage) {
  const pages = [
    { href:'feed.html',          label:'Feed',          badge:'',  icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
    { href:'explore.html',       label:'Explore',       badge:'',  icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' },
    { href:'notifications.html', label:'Notifications', badge:'3', icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>' },
    { href:'messages.html',      label:'Messages',      badge:'',  icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>' },
    { href:'profile.html',       label:'Profile',       badge:'',  icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
  ];
  return `
  <aside class="sidebar">
    <div class="sidebar-top">
      <div class="sidebar-logo">
        <div class="logo-mark sm">${LOGO_SVG}</div>
        <span class="logo-wordmark">forkd</span>
      </div>
      <nav class="sidebar-nav">
        ${pages.map(p => `
          <a class="nav-item ${p.href === activePage ? 'active' : ''}" data-href="${p.href}">
            ${p.icon}<span>${p.label}</span>
            ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
          </a>`).join('')}
      </nav>
    </div>
    <div class="sidebar-bottom">
      <button class="compose-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span>New Post</span>
      </button>
      <div class="sidebar-user">
        <div class="avatar sm" id="sidebar-avatar">AK</div>
        <div class="sidebar-user-info">
          <span class="sidebar-user-name" id="sidebar-name">Alex Kim</span>
          <span class="sidebar-user-handle" id="sidebar-handle">@alexkim</span>
        </div>
        <button class="logout-btn" title="Sign out">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>
    </div>
  </aside>`;
}

function rightPanelHTML() {
  return `
  <aside class="right-panel">
    <div>
      <div class="right-title">Trending</div>
      <div id="trending-container"></div>
    </div>
    <div>
      <div class="right-title">Who to Follow</div>
      <div id="suggestions-container"></div>
    </div>
  </aside>`;
}

/* ── COMPOSE MODAL ── */
function initCompose() {
  const modal = document.getElementById('compose-modal');
  if (!modal) return;
  document.getElementById('close-compose')?.addEventListener('click', closeComposeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeComposeModal(); });

  const textarea = document.getElementById('compose-text');
  const charCount = document.getElementById('char-count');
  textarea?.addEventListener('input', () => {
    const l = textarea.value.length;
    charCount.textContent = `${l} / 500`;
    charCount.style.color = l > 450 ? 'var(--red)' : 'var(--text-4)';
  });

  document.querySelectorAll('.compose-tool').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.compose-tool').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('code-block-area')?.classList.toggle('hidden', btn.dataset.tool !== 'code');
    });
  });

  document.getElementById('publish-btn')?.addEventListener('click', publishPost);
}

function openComposeModal() {
  document.getElementById('compose-modal')?.classList.remove('hidden');
}

function closeComposeModal() {
  document.getElementById('compose-modal')?.classList.add('hidden');
}

function publishPost() {
  const text = document.getElementById('compose-text')?.value.trim();
  if (!text) return;
  const codeActive = document.querySelector('.compose-tool[data-tool="code"]')?.classList.contains('active');
  const code = codeActive ? document.getElementById('compose-code')?.value.trim() : null;
  const lang = document.getElementById('lang-select')?.value || 'JavaScript';
  const tagVal = document.getElementById('compose-tags')?.value || '';
  const tags = tagVal.split(/[\s,]+/).filter(t => t.startsWith('#'));
  const u = FORKD.user;
  const newPost = {
    id: Date.now(), userId:'me', name:u.name, initials:u.initials,
    handle:u.username, time:'just now', text, code:code||null,
    lang:code?lang:null, tags, likes:0, comments:0, shares:0, forks:0, liked:false,
  };
  FORKD.posts.unshift(newPost);
  saveState();
  closeComposeModal();
  // refresh feed list if on feed page
  const feedEl = document.getElementById('feed-posts');
  if (feedEl) { feedEl.innerHTML = FORKD.posts.map(renderPostCard).join(''); bindPostActions(feedEl); }
}

function composeModalHTML() {
  return `
  <div id="compose-modal" class="modal-overlay hidden">
    <div class="modal">
      <div class="modal-header">
        <h3>Create Post</h3>
        <button class="modal-close" id="close-compose">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="modal-body">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="avatar sm" id="compose-avatar">AK</div>
          <div>
            <div style="font-weight:600;font-size:14px;" id="compose-name">Alex Kim</div>
            <select style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;color:var(--text-3);font-size:12px;padding:3px 8px;outline:none;margin-top:4px;">
              <option>Public</option><option>Followers only</option>
            </select>
          </div>
        </div>
        <textarea id="compose-text" placeholder="What are you building? Share code, ideas, questions..." rows="5" style="width:100%;background:transparent;border:none;outline:none;color:var(--text-1);font-size:16px;line-height:1.65;resize:none;font-family:var(--font-ui);margin-top:8px;"></textarea>
        <div style="display:flex;gap:6px;border-top:1px solid var(--border);padding-top:12px;">
          <button class="compose-tool active" data-tool="text" style="display:flex;align-items:center;gap:6px;background:none;border:1px solid var(--border);border-radius:8px;color:var(--text-3);font-size:13px;padding:6px 12px;transition:all .18s;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>Text
          </button>
          <button class="compose-tool" data-tool="code" style="display:flex;align-items:center;gap:6px;background:none;border:1px solid var(--border);border-radius:8px;color:var(--text-3);font-size:13px;padding:6px 12px;transition:all .18s;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>Code
          </button>
        </div>
        <div id="code-block-area" class="hidden">
          <select id="lang-select" style="background:var(--bg-0);border:1px solid var(--border);border-radius:var(--r) var(--r) 0 0;border-bottom:none;color:var(--accent);font-family:var(--font-code);font-size:13px;padding:8px 12px;outline:none;width:100%;">
            <option>JavaScript</option><option>TypeScript</option><option>Python</option><option>Rust</option><option>Go</option><option>CSS</option>
          </select>
          <textarea id="compose-code" rows="6" placeholder="// paste your code here..." style="width:100%;background:var(--bg-0);border:1px solid var(--border);border-radius:0 0 var(--r) var(--r);color:#a9dc76;font-family:var(--font-code);font-size:13px;padding:12px;outline:none;resize:vertical;line-height:1.6;"></textarea>
        </div>
        <input type="text" id="compose-tags" class="field-input" placeholder="#tag  e.g. #javascript" style="margin-top:4px;" />
      </div>
      <div class="modal-footer">
        <span class="char-count" id="char-count" style="font-size:13px;color:var(--text-4);font-family:var(--font-code);margin-right:auto;">0 / 500</span>
        <button class="btn-primary" id="publish-btn" style="width:auto;padding:10px 24px;">Publish</button>
      </div>
    </div>
  </div>`;
}

/* ── AUTH GRID ── */
function buildAuthGrid(gridEl) {
  if (!gridEl) return;
  for (let i = 0; i < 96; i++) {
    const c = document.createElement('div');
    c.className = 'grid-cell';
    gridEl.appendChild(c);
  }
  setInterval(() => {
    const cells = gridEl.querySelectorAll('.grid-cell');
    const idx = Math.floor(Math.random() * cells.length);
    cells[idx].classList.add('lit');
    setTimeout(() => cells[idx].classList.remove('lit'), 1200 + Math.random() * 800);
  }, 130);
}
