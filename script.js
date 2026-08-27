/* ============================================================
   GOLD DUST — 금가루 모임
   JavaScript
   ============================================================ */

// ──────────────────────────────────────────────
// 1. 골드 파티클 캔버스
// ──────────────────────────────────────────────
(function initGoldParticles() {
  const canvas = document.getElementById('goldCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  const GOLD = '#d4a843';
  const GOLD_LIGHT = '#f0c860';
  const GOLD_PALE = '#c9952e';

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3 - 0.1;
      this.opacity = Math.random() * 0.6 + 0.2;
      this.pulseSpeed = Math.random() * 0.02 + 0.005;
      this.pulseOffset = Math.random() * Math.PI * 2;
      this.twinkleSpeed = Math.random() * 0.03 + 0.01;
      this.twinkleOffset = Math.random() * Math.PI * 2;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < -10) this.x = W + 10;
      if (this.x > W + 10) this.x = -10;
      if (this.y < -10) this.y = H + 10;
      if (this.y > H + 10) this.y = -10;
    }

    draw() {
      const pulse = Math.sin(Date.now() * this.pulseSpeed + this.pulseOffset) * 0.3 + 0.7;
      const twinkle = Math.sin(Date.now() * this.twinkleSpeed + this.twinkleOffset) * 0.3 + 0.7;
      const alpha = this.opacity * pulse * twinkle;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);

      const grad = ctx.createRadialGradient(
        this.x - this.size * 0.3,
        this.y - this.size * 0.3,
        0,
        this.x,
        this.y,
        this.size
      );
      grad.addColorStop(0, GOLD_LIGHT);
      grad.addColorStop(0.5, GOLD);
      grad.addColorStop(1, GOLD_PALE);

      ctx.fillStyle = grad;
      ctx.globalAlpha = alpha;
      ctx.fill();

      if (this.size > 1.8) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = GOLD_LIGHT;
        ctx.globalAlpha = alpha * 0.08;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    }
  }

  function initParticles() {
    const count = Math.min(Math.floor((W * H) / 12000), 120);
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function drawConnections() {
    const connectionDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < connectionDist) {
          const alpha = (1 - dist / connectionDist) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = GOLD;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawConnections();
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });

  resize();
  initParticles();
  animate();
})();

// ──────────────────────────────────────────────
// 2. 네비게이션 스크롤 효과
// ──────────────────────────────────────────────
(function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
        ticking = false;
      });
      ticking = true;
    }
  });
})();

// ──────────────────────────────────────────────
// 3. 확언 (Affirmation)
// ──────────────────────────────────────────────
(function initAffirmation() {
  const input = document.getElementById('affirmationInput');
  const saveBtn = document.getElementById('affirmationSave');
  const display = document.getElementById('affirmationDisplay');
  const countEl = document.getElementById('affirmationCount');
  if (!input || !saveBtn || !display) return;

  // 이미지 HTML (저장 후에도 유지)
  const imageHtml = `
    <div class="ad-image">
      <img
        src="https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=500&q=80"
        alt="빛"
        class="ad-img"
      >
      <div class="ad-img-overlay"></div>
    </div>
  `;

  // 글자 수 카운트
  input.addEventListener('input', () => {
    countEl.textContent = input.value.length;
  });

  // 저장된 확언 불러오기
  function loadAffirmation() {
    const saved = localStorage.getItem('gd_affirmation');
    const date = localStorage.getItem('gd_affirmation_date');
    if (saved && display) {
      display.innerHTML = imageHtml + `
        <div class="ad-content">
          <p>"${escapeHtml(saved)}"</p>
          <span class="ad-date">${date ? '저장된 날짜: ' + date : ''}</span>
        </div>
      `;
    }
  }

  // 저장
  saveBtn.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text) {
      input.style.borderColor = '#c0392b';
      setTimeout(() => { input.style.borderColor = ''; }, 1500);
      return;
    }

    localStorage.setItem('gd_affirmation', text);
    localStorage.setItem('gd_affirmation_date', new Date().toLocaleDateString('ko-KR'));
    countEl.textContent = text.length;

    display.innerHTML = imageHtml + `
      <div class="ad-content">
        <p>"${escapeHtml(text)}"</p>
        <span class="ad-date">오늘 · ${new Date().toLocaleDateString('ko-KR')}</span>
      </div>
    `;

    saveBtn.style.transform = 'scale(0.95)';
    setTimeout(() => { saveBtn.style.transform = ''; }, 200);
  });

  loadAffirmation();
})();

// ──────────────────────────────────────────────
// 4. 할 일 (To-Do)
// ──────────────────────────────────────────────
(function initTodo() {
  const form = document.getElementById('todoForm');
  const input = document.getElementById('todoInput');
  const list = document.getElementById('todoList');
  if (!form || !input || !list) return;

  let todos = [];
  try {
    const raw = localStorage.getItem('gd_todos');
    if (raw) todos = JSON.parse(raw);
  } catch (e) { todos = []; }

  function saveTodos() {
    localStorage.setItem('gd_todos', JSON.stringify(todos));
  }

  function renderTodos() {
    if (todos.length === 0) {
      list.innerHTML = `
        <div class="todo-empty">
          <span class="todo-empty-icon">✦</span>
          <p>아직 할 일이 없습니다.<br>오늘 꼭 할 일 한 가지를 적어보세요.</p>
        </div>
      `;
      return;
    }

    list.innerHTML = todos.map((todo, index) => `
      <li class="todo-item ${todo.done ? 'done' : ''}" data-index="${index}">
        <div class="todo-check" data-action="toggle"></div>
        <span class="todo-text">${escapeHtml(todo.text)}</span>
        <button class="todo-delete" data-action="delete" title="삭제">✕</button>
      </li>
    `).join('');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    todos.unshift({
      text,
      done: false,
      createdAt: new Date().toISOString()
    });

    saveTodos();
    renderTodos();
    input.value = '';
    input.focus();
  });

  list.addEventListener('click', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    const index = parseInt(item.dataset.index, 10);
    const action = e.target.dataset.action;

    if (action === 'toggle') {
      todos[index].done = !todos[index].done;
      saveTodos();
      renderTodos();
    } else if (action === 'delete') {
      todos.splice(index, 1);
      saveTodos();
      renderTodos();
    }
  });

  renderTodos();
})();

// ──────────────────────────────────────────────
// 5. 축복 (Blessing)
// ──────────────────────────────────────────────
(function initBlessing() {
  const saveBtns = document.querySelectorAll('.bless-save');
  const blessingList = document.getElementById('blessingList');
  if (!blessingList) return;

  let blessings = [];
  try {
    const raw = localStorage.getItem('gd_blessings');
    if (raw) blessings = JSON.parse(raw);
  } catch (e) { blessings = []; }

  function saveBlessings() {
    localStorage.setItem('gd_blessings', JSON.stringify(blessings));
  }

  saveBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;
      const textarea = document.querySelector(`.blessing-input[data-category="${category}"]`);
      if (!textarea) return;

      const text = textarea.value.trim();
      if (!text) {
        textarea.style.borderColor = '#c0392b';
        setTimeout(() => { textarea.style.borderColor = ''; }, 1500);
        return;
      }

      blessings.unshift({
        category,
        text,
        createdAt: new Date().toISOString()
      });

      saveBlessings();
      renderBlessings();

      btn.style.transform = 'scale(0.95)';
      setTimeout(() => { btn.style.transform = ''; }, 200);
    });
  });

  document.querySelectorAll('.blessing-input').forEach(input => {
    const countEl = document.querySelector(`.bc-count[data-category="${input.dataset.category}"]`);
    if (countEl) {
      input.addEventListener('input', () => {
        countEl.textContent = input.value.length;
      });
    }
  });

  function renderBlessings() {
    if (blessings.length === 0) {
      blessingList.innerHTML = `<div class="bs-empty">아직 저장된 축복이 없습니다.</div>`;
      return;
    }

    const categoryLabels = {
      family: '가족',
      friend: '친구',
      colleague: '동료'
    };

    blessingList.innerHTML = blessings.map(b => `
      <div class="bs-item">
        <span class="bs-item-category">✦ ${categoryLabels[b.category] || b.category}</span>
        <p class="bs-item-text">"${escapeHtml(b.text)}"</p>
        <span class="bs-item-date">${new Date(b.createdAt).toLocaleDateString('ko-KR')}</span>
      </div>
    `).join('');
  }

  renderBlessings();
})();

// ──────────────────────────────────────────────
// 유틸: HTML 이스케이프
// ──────────────────────────────────────────────
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
