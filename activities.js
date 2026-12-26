// Interactive Co-op Activities Engine for Khaled & Reem!
// 1. Shared Pixel Drawing Board (Live Online Sync + Save PNG)
// 2. Movie Night & Date Wheel Spinner (Animated Canvas + Live Sync)
// 3. Our 21 Memories & Couples Trivia Quiz
// 4. Shared Wishing Jar & Love Notes Wall (Live Sync + Persisted)
// 5. Toss Cat Treat / Yarn Toy for Taco & Cinema!

window.CozyActivities = {
  init(hooks) {
    this.hooks = hooks; // { openModal, closeModal, showToast, sendMP, spawnParticles, tossTreat }
    this.initDrawBoard();
    this.initWheel();
    this.initQuiz();
    this.initWishes();
  },

  // Handle incoming online multiplayer activity events
  onRemoteData(data) {
    if (data.type === 'draw_px') {
      this.applyPixel(data.gx, data.gy, data.color);
    } else if (data.type === 'draw_clear') {
      this.clearBoard(false);
    } else if (data.type === 'wheel_spin') {
      this.spinWheelTo(data.targetAngle, false);
    } else if (data.type === 'wish_add') {
      this.addWish(data.text, data.author, false);
    } else if (data.type === 'cat_treat') {
      this.hooks.tossTreat(data.x, data.y, false);
    }
  },

  // =========================================================
  // 1. SHARED PIXEL DRAWING BOARD
  // =========================================================
  initDrawBoard() {
    const canvas = document.getElementById('drawCanvas');
    const ctx = canvas.getContext('2d');
    const cols = 28;
    const rows = 20;
    const cell = 16;
    canvas.width = cols * cell;
    canvas.height = rows * cell;

    this.drawCtx = ctx;
    this.drawCols = cols;
    this.drawRows = rows;
    this.drawCell = cell;
    this.drawColor = '#f29ab8';
    this.isDrawing = false;

    this.clearBoard(false);

    const palette = [
      '#f29ab8', '#e6396b', '#f5b963', '#ffe580',
      '#58a852', '#52b8e8', '#2a4b8d', '#9b59d6',
      '#ffffff', '#241611'
    ];
    const palEl = document.getElementById('drawPalette');
    palEl.innerHTML = '';
    palette.forEach((col, i) => {
      const btn = document.createElement('button');
      btn.className = 'color-swatch' + (i === 0 ? ' active' : '');
      btn.style.background = col;
      btn.title = col;
      btn.addEventListener('click', () => {
        this.drawColor = col;
        palEl.querySelectorAll('.color-swatch').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
      palEl.appendChild(btn);
    });

    const paintFromEvent = (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
      const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
      const gx = Math.floor(sx / cell);
      const gy = Math.floor(sy / cell);
      if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
        this.applyPixel(gx, gy, this.drawColor);
        this.hooks.sendMP({ type: 'draw_px', gx, gy, color: this.drawColor });
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      this.isDrawing = true;
      canvas.setPointerCapture(e.pointerId);
      paintFromEvent(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.isDrawing) paintFromEvent(e);
    });
    canvas.addEventListener('pointerup', () => { this.isDrawing = false; });
    canvas.addEventListener('pointercancel', () => { this.isDrawing = false; });

    document.getElementById('btnDrawClear').addEventListener('click', () => {
      this.clearBoard(true);
    });
    document.getElementById('btnDrawSave').addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'khaled-reem-pixel-art.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      this.hooks.showToast('🖼️ تم حفظ رسمتكم كصورة!');
    });
  },

  applyPixel(gx, gy, color) {
    const c = this.drawCell;
    this.drawCtx.fillStyle = color;
    this.drawCtx.fillRect(gx * c, gy * c, c, c);
    this.drawCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    this.drawCtx.strokeRect(gx * c, gy * c, c, c);
  },

  clearBoard(broadcast = false) {
    const c = this.drawCell;
    this.drawCtx.fillStyle = '#241611';
    this.drawCtx.fillRect(0, 0, this.drawCols * c, this.drawRows * c);
    this.drawCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < this.drawCols; x++) {
      for (let y = 0; y < this.drawRows; y++) {
        this.drawCtx.strokeRect(x * c, y * c, c, c);
      }
    }
    if (broadcast) this.hooks.sendMP({ type: 'draw_clear' });
  },

  // =========================================================
  // 2. MOVIE NIGHT & DATE WHEEL SPINNER
  // =========================================================
  initWheel() {
    this.wheelItems = [
      { label: 'فيلم باتمان 🦇', color: '#243559' },
      { label: 'أنمي جيبلي ✨', color: '#3b7a57' },
      { label: 'فيلم كوميدي 😂', color: '#d97a36' },
      { label: 'المحقق كونان 🔍', color: '#9e2b3b' },
      { label: 'يانسون وحكاوي 🍵', color: '#8f5b34' },
      { label: 'ماتش كورة ⚽', color: '#2e6e44' },
      { label: 'أنيميشن لطيف 🐰', color: '#c45b84' },
      { label: 'مفاجأة ريم 🩷', color: '#7a3b8c' }
    ];
    this.wheelAngle = 0;
    this.wheelSpinning = false;
    this.wheelCanvas = document.getElementById('wheelCanvas');
    this.wheelCtx = this.wheelCanvas.getContext('2d');
    this.drawWheel();

    document.getElementById('btnSpinWheel').addEventListener('click', () => {
      if (this.wheelSpinning) return;
      const extraSpins = Math.PI * 2 * (5 + Math.random() * 3) + Math.random() * Math.PI * 2;
      const target = this.wheelAngle + extraSpins;
      this.spinWheelTo(target, true);
    });
  },

  drawWheel() {
    const ctx = this.wheelCtx;
    const size = this.wheelCanvas.width;
    const r = size / 2 - 10;
    const cx = size / 2;
    const cy = size / 2;
    const n = this.wheelItems.length;
    const slice = (Math.PI * 2) / n;

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.wheelAngle);

    for (let i = 0; i < n; i++) {
      const start = i * slice;
      const end = start + slice;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, end);
      ctx.closePath();
      ctx.fillStyle = this.wheelItems[i].color;
      ctx.fill();
      ctx.strokeStyle = '#f5b963';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + slice / 2);
      ctx.fillStyle = '#fdf3e7';
      ctx.font = 'bold 12px Cairo, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.wheelItems[i].label, r - 12, 0);
      ctx.restore();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#241611';
    ctx.fill();
    ctx.strokeStyle = '#f5b963';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Pointer triangle at top
    ctx.beginPath();
    ctx.moveTo(cx - 10, 4);
    ctx.lineTo(cx + 10, 4);
    ctx.lineTo(cx, 22);
    ctx.closePath();
    ctx.fillStyle = '#ffe066';
    ctx.fill();
  },

  spinWheelTo(targetAngle, broadcast = false) {
    if (this.wheelSpinning) return;
    this.wheelSpinning = true;
    if (broadcast) this.hooks.sendMP({ type: 'wheel_spin', targetAngle });

    const startAngle = this.wheelAngle;
    const startTime = performance.now();
    const duration = 3600;
    const resultEl = document.getElementById('wheelResult');
    resultEl.textContent = 'العجلة بتلف... 🎡';

    const step = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out cubic
      const ease = 1 - Math.pow(1 - p, 3);
      this.wheelAngle = startAngle + (targetAngle - startAngle) * ease;
      this.drawWheel();
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        this.wheelSpinning = false;
        const n = this.wheelItems.length;
        const slice = (Math.PI * 2) / n;
        // Pointer is at -PI/2 (top)
        const norm = ((-this.wheelAngle - Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor(norm / slice) % n;
        const winner = this.wheelItems[idx].label;
        resultEl.textContent = `🎉 اختيار الليلة: ${winner}!`;
        window.cozyAudio && window.cozyAudio.playHug();
        this.hooks.showToast(`🎡 اختيار الليلة: ${winner}`);
      }
    };
    requestAnimationFrame(step);
  },

  // =========================================================
  // 3. OUR 21 MEMORIES & COUPLES TRIVIA QUIZ
  // =========================================================
  initQuiz() {
    this.questions = [
      {
        q: 'إيه أول مسلسل/فيلم شوفناه سوا في قائمة ٢٠٢٦ يوم 2-7-2026؟',
        options: ['The Promised Neverland S1', 'Spirited Away', 'Batman TAS', 'Incredibles 2'],
        answer: 0
      },
      {
        q: 'مين القطة البيج الفلافي اللي لابسة بلوفر بينك في بيتنا؟',
        options: ['تاكو (Taco)', 'سينما (Cinema)', 'جودي (Judy)', 'هيلو كيتي'],
        answer: 1
      },
      {
        q: 'في أي فيلم من أفلامنا شوفنا مطعم فراخ كورية مقرمشة مضحك جداً؟',
        options: ['Nobody 2021', 'Extreme Job', 'Coyote vs Acme', 'Minions'],
        answer: 1
      },
      {
        q: 'إيه الماتش اللي شوفناه سوا في نفس يوم فيلم Minions (19-7-2026)؟',
        options: ['مصر والأرجنتين', 'إسبانيا والأرجنتين', 'مصر وإسبانيا', 'البرازيل والأرجنتين'],
        answer: 1
      },
      {
        q: 'إيه اسم الفيلم السادس للمحقق كونان اللي شوفناه يوم 23-10-2026؟',
        options: ['Captured in Her Eyes', 'The Phantom of Baker Street', 'Countdown to Heaven', 'Zero the Enforcer'],
        answer: 1
      },
      {
        q: 'إيه الحاجة اللي البطل كان بيدور عليها في فيلم Nobody (2021) يوم 16-12-2026؟',
        options: ['خاتم دهب', 'أسورة القطة البينك', 'ساعة قديمة', 'عربية'],
        answer: 1
      },
      {
        q: 'في أوضة شغلنا المشتركة، إيه الأداة الشهيرة اللي على مكتب المهندسة المعمارية ريم؟',
        options: ['مسطرة T وماكيت', 'أوسيلوسكوب', 'أنتينا راديو', 'باتارانج'],
        answer: 0
      },
      {
        q: 'لما خالد وريم بيقعدوا في البلكونة بالليل، بيشربوا إيه سوا؟',
        options: ['عصير مانجا', 'يانسون سخن 🍵', 'شاي بالنعناع', 'سحلب'],
        answer: 1
      }
    ];
    this.quizIdx = 0;
    this.quizScore = 0;
    document.getElementById('btnQuizRestart').addEventListener('click', () => {
      this.quizIdx = 0;
      this.quizScore = 0;
      this.renderQuiz();
    });
    this.renderQuiz();
  },

  renderQuiz() {
    const qEl = document.getElementById('quizQuestion');
    const optEl = document.getElementById('quizOptions');
    const progEl = document.getElementById('quizProgress');
    const restartBtn = document.getElementById('btnQuizRestart');

    if (this.quizIdx >= this.questions.length) {
      progEl.textContent = `النتيجة النهائية: ${this.quizScore} / ${this.questions.length} 🏆`;
      qEl.textContent = this.quizScore >= 6
        ? 'يا سلاااام! حافظين ذكريات خالد وريم صم! ♥🎉'
        : 'حلو أوي! لفوا البيت تاني وافتكروا باقي الذكريات ♥';
      optEl.innerHTML = '';
      restartBtn.classList.remove('hidden');
      return;
    }

    restartBtn.classList.add('hidden');
    const cur = this.questions[this.quizIdx];
    progEl.textContent = `سؤال ${this.quizIdx + 1} من ${this.questions.length} • النقاط: ${this.quizScore}`;
    qEl.textContent = cur.q;
    optEl.innerHTML = '';

    cur.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        const right = idx === cur.answer;
        if (right) {
          this.quizScore++;
          btn.classList.add('correct');
          window.cozyAudio && window.cozyAudio.playChime();
        } else {
          btn.classList.add('wrong');
        }
        optEl.querySelectorAll('button').forEach(b => b.disabled = true);
        setTimeout(() => {
          this.quizIdx++;
          this.renderQuiz();
        }, 750);
      });
      optEl.appendChild(btn);
    });
  },

  // =========================================================
  // 4. SHARED WISHING JAR / LOVE NOTES WALL
  // =========================================================
  initWishes() {
    this.wishes = [];
    try {
      this.wishes = JSON.parse(localStorage.getItem('khaled_reem_wishes_v1') || '[]');
    } catch (_) {}

    if (this.wishes.length === 0) {
      this.wishes = [
        { author: 'خالد 💙', text: 'نفسي نعيش في بيتنا الحقيقي الدافي عن قريب سوا يا ريم ♥' },
        { author: 'ريم 🩷', text: 'أحلى سهرات أفلام وكوباية يانسون في البلكونة مع تاكو وسينما!' }
      ];
    }

    const form = document.getElementById('wishForm');
    const input = document.getElementById('wishInput');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      const author = (window.cozyMP && window.cozyMP.role === 'guest') ? 'ريم 🩷' : 'خالد 💙';
      this.addWish(val, author, true);
      input.value = '';
    });

    this.renderWishes();
  },

  addWish(text, author, broadcast = false) {
    this.wishes.unshift({ author, text });
    try {
      localStorage.setItem('khaled_reem_wishes_v1', JSON.stringify(this.wishes.slice(0, 40)));
    } catch (_) {}
    this.renderWishes();
    window.cozyAudio && window.cozyAudio.playChime();
    if (broadcast) this.hooks.sendMP({ type: 'wish_add', text, author });
  },

  renderWishes() {
    const list = document.getElementById('wishList');
    list.innerHTML = '';
    this.wishes.forEach(w => {
      const card = document.createElement('div');
      card.className = 'wish-note';
      card.innerHTML = `<div class="wish-author">${w.author}</div><div class="wish-text">${w.text}</div>`;
      list.appendChild(card);
    });
  }
};
