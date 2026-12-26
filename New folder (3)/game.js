// Cozy Pixel Home (v2) — Khaled & Reem's 7-Room World, Proximity Reactions & Animated Dioramas

(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const walls = createHouseWalls();
  const discovered = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem('cozy_home_memories_v2') || '[]');
    saved.forEach(id => discovered.add(id));
  } catch (_) {}

  const state = {
    started: false,
    time: 0,
    zoom: 3.2,
    followMode: true,
    activePlayer: 'him', // 'him' (Khaled) | 'reem'
    batSignalOn: true,
    radioPlaying: false,
    sittingBalcony: false,
    activityPose: null, // null | 'balcony' | 'sofa' | 'cinema' | 'bed'
    sitTimer: 0,
    modalOpen: true,
    celebratedAll: discovered.size === WATCHLIST_MEMORIES.length,
    clickTarget: null,
    clickInteract: null
  };

  // Players: Khaled & Reem (spawn right in the Cozy Living Room, clear view of Balcony door up!)
  const him = {
    id: 'him',
    name: 'خالد',
    x: 23.8 * TILE,
    y: 12.2 * TILE,
    dir: 'down',
    speed: 68,
    moving: false,
    seed: 0.2,
    bubble: null,
    bubbleTimer: 0
  };

  const reem = {
    id: 'reem',
    name: 'ريم',
    x: 25.2 * TILE,
    y: 12.2 * TILE,
    dir: 'down',
    speed: 68,
    moving: false,
    seed: 1.7,
    bubble: null,
    bubbleTimer: 0
  };

  // Autonomous NPCs across all 7 rooms: Judy, Taco, Cinema
  const npcs = [
    {
      id: 'judy',
      name: 'جودي (Judy)',
      isCat: false,
      x: 38 * TILE,
      y: 25 * TILE,
      dir: 'down',
      speed: 38,
      moving: false,
      seed: 2.3,
      target: null,
      waitTimer: 1.5,
      bubble: 'أهلاً بابا خالد وماما ريم! ♥',
      bubbleTimer: 4,
      waypoints: [
        [38, 25], [40, 23], [24, 15], [24, 25], [38, 12], [9, 13], [24, 4], [7, 23]
      ],
      phrases: [
        'تاكو! تعال نلعب! 🐾',
        'سينما مستنية الفيلم في السينما! 🎬',
        'بابا خالد وماما ريم بحبكم! ♥',
        'المينيونز بيرقصوا تحت! 🍌',
        'ماما ريم بتعمل ماكيت حلو أوي! 📐',
        'بابا خالد الأوسيلوسكوب منور! 📡'
      ]
    },
    {
      id: 'taco',
      name: 'تاكو (Taco)',
      isCat: true,
      x: 19.5 * TILE,
      y: 13.5 * TILE,
      dir: 'right',
      speed: 26,
      moving: false,
      sleeping: false,
      seed: 4.1,
      target: null,
      waitTimer: 2.2,
      bubble: 'مياو~ 🐾',
      bubbleTimer: 3.5,
      waypoints: [
        [19.5, 13.5], [13.5, 23], [35, 27], [8, 14], [22, 26], [37, 13], [38, 25.5]
      ],
      phrases: [
        'مياو~ البلوفر الكحلي دافي أوي! ❄️',
        'خرررر~ تاكو بيحب خالد وريم! ♥',
        'مياو! يلا نلعب بكورة الصوف! 🧶',
        'تاكو بيلعب مع سينما! 🐾'
      ]
    },
    {
      id: 'cinema',
      name: 'سينما (Cinema)',
      isCat: true,
      x: 24.5 * TILE,
      y: 25.5 * TILE,
      dir: 'left',
      speed: 27,
      moving: false,
      sleeping: false,
      seed: 5.9,
      target: null,
      waitTimer: 2.8,
      bubble: 'خررر~ فيلم الليلة! 🎬',
      bubbleTimer: 3.5,
      waypoints: [
        [24.5, 25.5], [24, 22], [25, 13], [36, 27], [10, 13], [13, 22.5], [38, 25]
      ],
      phrases: [
        'مياو~ سينما جاهزة لفيلم الليلة! 🎬',
        'خرررر~ البلوفر البينك شيك أوي 🩷',
        'مياو! اقعدوا في السينما معايا ♥',
        'سينما بتحب ريم أوي! 🐾'
      ]
    }
  ];

  // Outdoor snowflakes for the Winter Garden!
  const gardenSnow = Array.from({ length: 65 }, () => ({
    x: Math.random() * MAP_W * TILE,
    y: Math.random() * 6.5 * TILE,
    vy: 8 + Math.random() * 12,
    vx: (Math.random() - 0.5) * 6
  }));

  const particles = [];
  const activeTreats = []; // Thrown fish treats / yarn toys for Taco & Cinema!
  const snowballs = []; // Flying pixel snowballs in the Winter Balcony!
  const soccer = {
    x: 39.5 * TILE,
    y: 25 * TILE,
    vx: 0,
    vy: 0,
    scoreKhaled: 0,
    scoreReem: 0,
    goalCooldown: 0
  };
  const cam = { x: him.x, y: him.y };
  const keys = new Set();

  // DOM Elements
  const roomLabel = document.getElementById('roomLabel');
  const memoryCounter = document.getElementById('memoryCounter');
  const interactPrompt = document.getElementById('interactPrompt');
  const interactText = document.getElementById('interactText');
  const toastEl = document.getElementById('toast');
  const btnFollow = document.getElementById('btnFollow');
  const followText = document.getElementById('followText');
  const activeCharText = document.getElementById('activeCharText');
  const soundIcon = document.getElementById('soundIcon');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3400);
  }

  function spawnParticles(x, y, type = 'heart', count = 6) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y - 6 + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 15,
        vy: -14 - Math.random() * 15,
        life: 1.1 + Math.random() * 0.7,
        type
      });
    }
  }

  function say(ent, text, duration = 3.2) {
    ent.bubble = text;
    ent.bubbleTimer = duration;
  }

  // Distance from a point to the nearest edge of a prop's bounding box
  function distToProp(px, py, p) {
    const x1 = p.x * TILE;
    const y1 = p.y * TILE;
    const x2 = (p.x + (p.w || 1)) * TILE;
    const y2 = (p.y + (p.h || 1)) * TILE;
    const clx = Math.max(x1, Math.min(px, x2));
    const cly = Math.max(y1, Math.min(py, y2));
    return Math.hypot(px - clx, py - cly);
  }

  function isBlocked(px, py) {
    const r = 4.2;
    const pts = [
      [px - r, py - 2],
      [px + r, py - 2],
      [px - r, py + 4],
      [px + r, py + 4]
    ];
    for (const [cx, cy] of pts) {
      const tx = Math.floor(cx / TILE);
      const ty = Math.floor(cy / TILE);
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
      if (walls[ty][tx] !== 0) return true;
      for (const p of PROPS) {
        if (!p.solid) continue;
        const x1 = p.x * TILE + 1;
        const y1 = p.y * TILE + 2;
        const x2 = (p.x + (p.w || 1)) * TILE - 1;
        const y2 = (p.y + (p.h || 1)) * TILE - 1;
        if (cx >= x1 && cx <= x2 && cy >= y1 && cy <= y2) return true;
      }
    }
    return false;
  }

  function moveEntity(ent, dx, dy, dt) {
    if (dx === 0 && dy === 0) {
      ent.moving = false;
      return;
    }
    const len = Math.hypot(dx, dy);
    const nx = (dx / len) * ent.speed * dt;
    const ny = (dy / len) * ent.speed * dt;

    if (Math.abs(dx) > Math.abs(dy)) ent.dir = dx < 0 ? 'left' : 'right';
    else ent.dir = dy < 0 ? 'up' : 'down';

    let moved = false;
    if (!isBlocked(ent.x + nx, ent.y)) { ent.x += nx; moved = true; }
    if (!isBlocked(ent.x, ent.y + ny)) { ent.y += ny; moved = true; }
    ent.moving = moved;
  }

  function findNearestTarget(player, maxDist = 20) {
    let best = null;
    let bestDist = maxDist;

    for (const p of PROPS) {
      if (!p.interactable) continue;
      const d = distToProp(player.x, player.y, p);
      if (d < bestDist) {
        bestDist = d;
        best = {
          kind: 'prop',
          obj: p,
          x: (p.x + (p.w || 1) / 2) * TILE,
          y: (p.y + (p.h || 1) / 2) * TILE,
          prompt: p.prompt
        };
      }
    }

    for (const npc of npcs) {
      const d = Math.hypot(player.x - npc.x, player.y - npc.y);
      if (d < bestDist + 6) {
        bestDist = d;
        best = {
          kind: 'npc',
          obj: npc,
          x: npc.x,
          y: npc.y,
          prompt: npc.isCat ? `طبطب على ${npc.name} 🐾` : `اتكلم مع ${npc.name} ♥`
        };
      }
    }
    return best;
  }

  function saveDiscovered() {
    try {
      localStorage.setItem('cozy_home_memories_v2', JSON.stringify([...discovered]));
    } catch (_) {}
    updateMemoryCounter();
  }

  function updateMemoryCounter() {
    memoryCounter.textContent = `${discovered.size}/${WATCHLIST_MEMORIES.length}`;
    if (discovered.size === WATCHLIST_MEMORIES.length && !state.celebratedAll) {
      state.celebratedAll = true;
      setTimeout(() => {
        cozyAudio.playHug();
        spawnParticles(him.x, him.y, 'heart', 16);
        spawnParticles(reem.x, reem.y, 'star', 16);
        showToast('🎉 اكتشفتوا كل الـ ٢١ ذكرى! افتحي جواب خالد لريم 💌');
      }, 400);
    }
  }

  function triggerInteract(target) {
    if (!target) return;
    if (target.kind === 'npc') {
      const npc = target.obj;
      npc.sleeping = false;
      npc.waitTimer = 2.6;
      const phrase = npc.phrases[Math.floor(Math.random() * npc.phrases.length)];
      say(npc, phrase, 3.6);
      if (npc.isCat) {
        cozyAudio.playMeow();
        spawnParticles(npc.x, npc.y, 'heart', 6);
      } else {
        cozyAudio.playGiggle();
        spawnParticles(npc.x, npc.y, 'star', 7);
      }
      return;
    }

    const prop = target.obj;
    if (prop.action === 'photo') {
      cozyAudio.playChime();
      openModal('photoModal');
      return;
    }
    if (prop.action === 'bat_signal') {
      state.batSignalOn = !state.batSignalOn;
      cozyAudio.playChime();
      showToast(state.batSignalOn ? '🦇 البات سيجنال نورت في أوضة خالد وريم!' : '🌙 طفيت البات سيجنال');
      cozyMP.send({ type: 'bat_signal', on: state.batSignalOn });
      return;
    }

    if (prop.action === 'balcony_radio') {
      const stationName = cozyAudio.nextRadioStation();
      state.radioPlaying = true;
      soundIcon.textContent = '🔊';
      spawnParticles(target.x, target.y, 'star', 8);
      showToast(stationName);
      cozyMP.send({ type: 'radio', station: cozyAudio.radioStation });
      return;
    }

    if (prop.action === 'sit_balcony') {
      if (state.activityPose === 'balcony') standUpFromPose(true);
      else enterPose('balcony', true);
      return;
    }

    if (prop.action === 'sit_sofa') {
      if (state.activityPose === 'sofa') standUpFromPose(true);
      else enterPose('sofa', true);
      return;
    }

    if (prop.action === 'sit_cinema') {
      if (state.activityPose === 'cinema') standUpFromPose(true);
      else enterPose('cinema', true);
      return;
    }

    if (prop.action === 'sit_bed') {
      if (state.activityPose === 'bed') standUpFromPose(true);
      else enterPose('bed', true);
      return;
    }

    if (prop.action === 'open_monopoly') {
      cozyAudio.playChime();
      openModal('monopolyModal');
      if (window.MonopolyDeal) {
        window.MonopolyDeal.render();
        cozyMP.send({ type: 'md_open' });
        window.MonopolyDeal.syncState();
      }
      return;
    }

    if (prop.action === 'make_coffee') {
      const next = !him.holdingDrink;
      him.holdingDrink = next;
      reem.holdingDrink = next;
      cozyAudio.playChime();
      spawnParticles(target.x, target.y, 'star', 7);
      if (next) {
        say(him, 'قهوتي جاهزة! ☕💙', 3.4);
        say(reem, 'والكاكاو السخن بتاعي! ☕🩷', 3.4);
        showToast('☕ بقيتوا ماسكين مج القهوة والكاكاو السخن وإنتوا بتتمشوا!');
      } else {
        showToast('☕ خلصتوا القهوة والكاكاو — بالهنا والشفا ♥');
      }
      cozyMP.send({ type: 'drink_toggle', on: next });
      return;
    }

    if (prop.memoryIds && prop.memoryIds.length > 0) {
      let newlyFound = 0;
      prop.memoryIds.forEach(id => {
        if (!discovered.has(id)) {
          discovered.add(id);
          newlyFound++;
        }
      });
      if (newlyFound > 0) {
        saveDiscovered();
        spawnParticles(target.x, target.y, 'star', 10);
        cozyMP.send({ type: 'memories', ids: [...discovered] });
      }
    }

    if (prop.card) {
      cozyAudio.playChime();
      document.getElementById('memIcon').textContent = prop.card.icon;
      document.getElementById('memBadge').textContent = prop.card.badge;
      document.getElementById('memTitle').textContent = prop.card.title;
      document.getElementById('memDate').textContent = prop.card.date;
      document.getElementById('memNote').textContent = prop.card.note;
      const extraEl = document.getElementById('memExtra');
      if (prop.card.extra) {
        extraEl.textContent = prop.card.extra;
        extraEl.style.whiteSpace = 'pre-line';
        extraEl.classList.remove('hidden');
      } else {
        extraEl.classList.add('hidden');
      }
      document.getElementById('memRoomHint').textContent = getRoomName(target.x, target.y);
      openModal('memoryModal');
    }
  }

  function enterPose(pose, broadcast = false) {
    state.activityPose = pose;
    state.sittingBalcony = (pose === 'balcony');
    state.sitTimer = 0;
    state.clickTarget = null;
    state.clickInteract = null;
    cozyAudio.playHug();

    const taco = npcs.find(n => n.id === 'taco');
    const cinema = npcs.find(n => n.id === 'cinema');

    if (pose === 'balcony') {
      him.x = 19.7 * TILE; him.y = 3.05 * TILE; him.dir = 'down';
      reem.x = 22.3 * TILE; reem.y = 3.05 * TILE; reem.dir = 'down';
      say(him, 'أحلى كوباية يانسون معاكي في البلكونة يا ريم 🍵♥', 4.5);
      say(reem, 'والجو يجنن! تاكو وسينما جايين يقعدوا على حجرنا 🐾🩷', 4.5);
      spawnParticles(21 * TILE, 2.8 * TILE, 'heart', 10);
      showToast('🍵 قاعدين في البلكونة بتشربوا يانسون — اتحركوا عشان تقوموا!');
    } else if (pose === 'sofa') {
      him.x = 19.6 * TILE; him.y = 11.0 * TILE; him.dir = 'down';
      reem.x = 20.6 * TILE; reem.y = 11.0 * TILE; reem.dir = 'down';
      say(him, 'نفس قعدة صورتنا بالبطانية الدافية ♥🛋️', 4.5);
      say(reem, 'أدفى حضن جنب الدفاية يا خالد 🩷🔥', 4.5);
      spawnParticles(20 * TILE, 10.6 * TILE, 'heart', 12);
      showToast('🛋️ قاعدين سوا على كنبة صورتكم — تاكو وسينما جايين جنبكم!');
    } else if (pose === 'cinema') {
      him.x = 23.3 * TILE; him.y = 24.0 * TILE; him.dir = 'up';
      reem.x = 24.7 * TILE; reem.y = 24.0 * TILE; reem.dir = 'up';
      say(him, 'الفيلم بدأ! هات شوية بوب كورن 🍿🎬', 4.2);
      say(reem, 'أحلى سهرة سينما معاك يا خالد 🩷🍿', 4.2);
      spawnParticles(24 * TILE, 23.5 * TILE, 'star', 10);
      showToast('🎬 قاعدين في السينما بتتفرجوا على Batman TAS وتاكلوا بوب كورن!');
    } else if (pose === 'bed') {
      him.x = 7.1 * TILE; him.y = 10.5 * TILE; him.dir = 'down';
      reem.x = 8.9 * TILE; reem.y = 10.5 * TILE; reem.dir = 'down';
      say(him, 'تصبح على خير يا أحلى ريم 🦇💤', 4.2);
      say(reem, 'وإنت من أهله يا خالد 🎀💤', 4.2);
      spawnParticles(8 * TILE, 10 * TILE, 'heart', 10);
      showToast('🛏️ نايمين سوا في سرير باتمان × هيلو كيتي — اتحركوا عشان تصحوا!');
    }

    him.moving = false;
    reem.moving = false;
    if (broadcast) cozyMP.send({ type: 'pose', pose });

    // Call Taco & Cinema over for Balcony, Sofa, and Cinema!
    if (pose === 'balcony' || pose === 'sofa' || pose === 'cinema') {
      if (taco) {
        taco.sleeping = false; taco.waitTimer = 0; taco.onLap = false;
        say(taco, 'مياو! جاي أقعد مع خالد 🐾', 3);
      }
      if (cinema) {
        cinema.sleeping = false; cinema.waitTimer = 0; cinema.onLap = false;
        say(cinema, 'مياو~ جاية أقعد مع ريم 🩷', 3);
      }
    }
  }

  function standUpFromPose(broadcast = false) {
    if (!state.activityPose) return;
    const prev = state.activityPose;
    state.activityPose = null;
    state.sittingBalcony = false;

    if (prev === 'balcony') {
      him.x = 20.2 * TILE; him.y = 4.6 * TILE;
      reem.x = 21.8 * TILE; reem.y = 4.6 * TILE;
    } else if (prev === 'sofa') {
      him.x = 19.2 * TILE; him.y = 12.6 * TILE;
      reem.x = 20.8 * TILE; reem.y = 12.6 * TILE;
    } else if (prev === 'cinema') {
      him.x = 23.2 * TILE; him.y = 25.8 * TILE;
      reem.x = 24.8 * TILE; reem.y = 25.8 * TILE;
    } else if (prev === 'bed') {
      him.x = 7.2 * TILE; him.y = 12.6 * TILE;
      reem.x = 8.8 * TILE; reem.y = 12.6 * TILE;
    }

    npcs.forEach(n => {
      if (n.onLap) {
        n.onLap = false;
        n.sleeping = false;
        n.y += 18;
        n.waitTimer = 1.5;
      }
    });
    if (broadcast) cozyMP.send({ type: 'pose', pose: null });
  }

  function sitOnBalcony(broadcast = false) { enterPose('balcony', broadcast); }
  function standUpFromBalcony(broadcast = false) { standUpFromPose(broadcast); }

  function throwSnowball(broadcast = true) {
    const me = (cozyMP.connected && cozyMP.role === 'guest') ? reem : (state.activePlayer === 'him' ? him : reem);
    const other = me === him ? reem : him;
    if (me.y > 7.5 * TILE) {
      showToast('❄️ اطلعوا البلكونة الشتوية فوق عشان تلعبوا بكرات التلج!');
      return;
    }
    let dx = other.x - me.x;
    let dy = other.y - me.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) {
      dx = me.dir === 'left' ? -1 : me.dir === 'right' ? 1 : 0;
      dy = me.dir === 'up' ? -1 : me.dir === 'down' ? 1 : 0;
    }
    const len = Math.hypot(dx, dy) || 1;
    const speed = 155;
    snowballs.push({
      x: me.x, y: me.y - 6,
      vx: (dx / len) * speed, vy: (dy / len) * speed,
      owner: me.id, life: 1.5
    });
    cozyAudio.playStep();
    if (broadcast) cozyMP.send({ type: 'snowball', x: me.x, y: me.y - 6, vx: (dx / len) * speed, vy: (dy / len) * speed, owner: me.id });
  }

  function doHug(broadcast = true) {
    const dist = Math.hypot(him.x - reem.x, him.y - reem.y);
    if (dist > 34 && !cozyMP.connected) {
      const lead = state.activePlayer === 'him' ? him : reem;
      const other = lead === him ? reem : him;
      const targetX = lead.x + (other.x >= lead.x ? 14 : -14);
      if (!isBlocked(targetX, lead.y)) {
        other.x = targetX;
        other.y = lead.y;
      }
    }
    cozyAudio.playHug();
    const mx = (him.x + reem.x) / 2;
    const my = (him.y + reem.y) / 2;
    spawnParticles(mx, my, 'heart', 14);
    say(him, 'بحبك أوي يا ريم ♥', 3.4);
    say(reem, 'وأنا كمان بحبك يا خالد ♥', 3.4);
    showToast('💕 أحلى حضن دافي بين خالد وريم!');
    if (broadcast) cozyMP.send({ type: 'hug' });
  }

  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
    state.modalOpen = true;
    if (id === 'scrapbookModal') renderScrapbook();
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    state.modalOpen = document.querySelectorAll('.modal-overlay:not(.hidden)').length > 0;
  }

  function renderScrapbook() {
    const list = document.getElementById('scrapbookList');
    document.getElementById('scrapbookCount').textContent = `${discovered.size} / ${WATCHLIST_MEMORIES.length}`;
    list.innerHTML = '';
    WATCHLIST_MEMORIES.forEach((m, idx) => {
      const isFound = discovered.has(m.id);
      const item = document.createElement('div');
      item.className = `scrap-item ${isFound ? 'found' : ''}`;
      item.innerHTML = `
        <div class="scrap-emoji">${m.icon}</div>
        <div class="scrap-info">
          <div class="scrap-title">${idx + 1}. ${m.title}</div>
          <div class="scrap-date">${m.date}</div>
          <div class="scrap-hint">${isFound ? '✨ تم اكتشافها!' : '📍 المكان: ' + m.room}</div>
        </div>
        <div class="scrap-status">${isFound ? '💛' : '🔒'}</div>
      `;
      item.addEventListener('click', () => {
        const prop = PROPS.find(p => p.id === m.propId);
        if (prop) {
          closeModal('scrapbookModal');
          triggerInteract({
            kind: 'prop',
            obj: prop,
            x: (prop.x + (prop.w || 1) / 2) * TILE,
            y: (prop.y + (prop.h || 1) / 2) * TILE
          });
        }
      });
      list.appendChild(item);
    });
  }

  // Wire up UI Buttons
  document.getElementById('btnStart').addEventListener('click', () => {
    state.started = true;
    closeModal('welcomeModal');
    cozyAudio.enable();
    soundIcon.textContent = '🔊';
    say(him, 'أهلاً بيكي في بيتنا يا ريم ♥', 4.2);
    say(reem, 'ياااه البيت تحفة يا خالد! 🩷', 4.2);
    spawnParticles((him.x + reem.x) / 2, him.y, 'heart', 10);
  });

  document.getElementById('btnActivities').addEventListener('click', () => openModal('activitiesModal'));
  document.getElementById('actOpenMonopoly').addEventListener('click', () => {
    closeModal('activitiesModal');
    openModal('monopolyModal');
    if (window.MonopolyDeal) {
      window.MonopolyDeal.render();
      cozyMP.send({ type: 'md_open' });
      window.MonopolyDeal.syncState();
    }
  });
  document.getElementById('actOpenDraw').addEventListener('click', () => { closeModal('activitiesModal'); openModal('drawModal'); });
  document.getElementById('actOpenWheel').addEventListener('click', () => { closeModal('activitiesModal'); openModal('wheelModal'); });
  document.getElementById('actOpenQuiz').addEventListener('click', () => { closeModal('activitiesModal'); openModal('quizModal'); });
  document.getElementById('actOpenWish').addEventListener('click', () => { closeModal('activitiesModal'); openModal('wishModal'); });
  document.getElementById('actTossTreat').addEventListener('click', () => {
    closeModal('activitiesModal');
    const me = (cozyMP.connected && cozyMP.role === 'guest') ? reem : (state.activePlayer === 'him' ? him : reem);
    const tx = me.x + (Math.random() - 0.5) * 42;
    const ty = me.y + 18 + Math.random() * 16;
    tossCatTreat(tx, ty, true);
  });

  function tossCatTreat(tx, ty, broadcast = false) {
    activeTreats.push({ x: tx, y: ty, life: 12 });
    cozyAudio.playChime();
    spawnParticles(tx, ty, 'star', 6);
    showToast('🐟 رميتوا لعبة وسمكة لتاكو وسينما! بصوا بيجروا عليها إزاي 🐾');
    if (broadcast) cozyMP.send({ type: 'cat_treat', x: tx, y: ty });
    npcs.forEach(n => {
      if (n.isCat) {
        n.sleeping = false;
        n.waitTimer = 0;
        say(n, n.id === 'taco' ? 'مياو! سمكة!! 🐟🐾' : 'مياو~ استناني يا تاكو! 🐟🩷', 3);
      }
    });
  }

  document.getElementById('btnCoop').addEventListener('click', () => openModal('coopModal'));
  document.getElementById('btnScrapbook').addEventListener('click', () => openModal('scrapbookModal'));
  document.getElementById('btnBalcony').addEventListener('click', () => {
    if (state.sittingBalcony) standUpFromBalcony();
    him.x = 22.8 * TILE;
    him.y = 4.8 * TILE;
    reem.x = 24.2 * TILE;
    reem.y = 4.8 * TILE;
    cozyAudio.playChime();
    showToast('🌿 وصلتوا البلكونة! اضغطوا على الكراسي عشان تشربوا يانسون 🍵');
  });
  document.getElementById('btnLetter').addEventListener('click', () => {
    cozyAudio.playHug();
    openModal('letterModal');
  });
  document.getElementById('btnPhoto').addEventListener('click', () => {
    cozyAudio.playChime();
    openModal('photoModal');
  });
  document.getElementById('btnHug').addEventListener('click', doHug);
  document.getElementById('btnHelp').addEventListener('click', () => openModal('helpModal'));

  btnFollow.addEventListener('click', () => {
    state.followMode = !state.followMode;
    btnFollow.classList.toggle('active', state.followMode);
    followText.textContent = state.followMode ? 'مع بعض: شغال' : 'مع بعض: مقفول';
    showToast(state.followMode ? '🤝 وضع "مع بعض" شغال — خالد وريم بيمشوا سوا!' : '🎮 كل شخصية بتتحرك لوحدها (WASD و الأسهم)');
  });

  document.getElementById('btnSwitch').addEventListener('click', () => {
    state.activePlayer = state.activePlayer === 'him' ? 'reem' : 'him';
    activeCharText.textContent = state.activePlayer === 'him' ? 'التحكم: خالد' : 'التحكم: ريم';
    showToast(state.activePlayer === 'him' ? '💙 الكاميرا والتحكم الأساسي: خالد' : '🩷 الكاميرا والتحكم الأساسي: ريم');
  });

  document.getElementById('btnSound').addEventListener('click', () => {
    const on = cozyAudio.toggle();
    soundIcon.textContent = on ? '🔊' : '🔇';
    showToast(on ? '🎵 الموسيقى الدافية شغالة' : '🔇 الصوت مكتوم');
  });

  interactPrompt.addEventListener('click', () => {
    const active = state.activePlayer === 'him' ? him : reem;
    const target = findNearestTarget(active, 24) || findNearestTarget(active === him ? reem : him, 24);
    if (target) triggerInteract(target);
  });

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && overlay.id !== 'welcomeModal') closeModal(overlay.id);
    });
  });

  // Keyboard Listeners
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
      return;
    }
    const key = e.key.toLowerCase();
    if (key === 'escape') {
      ['memoryModal', 'letterModal', 'photoModal', 'scrapbookModal', 'helpModal', 'coopModal', 'activitiesModal', 'drawModal', 'wheelModal', 'quizModal', 'wishModal', 'monopolyModal'].forEach(closeModal);
      return;
    }
    if (state.modalOpen) return;

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) {
      e.preventDefault();
    }

    keys.add(key);

    if (key === 'e' || key === ' ') {
      const target = findNearestTarget(him, 24) || findNearestTarget(reem, 24);
      if (target) triggerInteract(target);
    } else if (key === 'enter') {
      const target = findNearestTarget(reem, 24) || findNearestTarget(him, 24);
      if (target) triggerInteract(target);
    } else if (key === 'h') {
      doHug();
    } else if (key === 'f') {
      btnFollow.click();
    } else if (key === 'tab') {
      document.getElementById('btnSwitch').click();
    } else if (key === 'm') {
      openModal('scrapbookModal');
    } else if (key === 'l') {
      cozyAudio.playHug();
      openModal('letterModal');
    } else if (key === 'p') {
      cozyAudio.playChime();
      openModal('photoModal');
    } else if (key === 't') {
      throwSnowball(true);
    }
  });

  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  // Mobile Touch D-Pad & Action Buttons
  const dirKeyMap = { up: 'w', down: 's', left: 'a', right: 'd' };
  const dirKeyMapReem = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright' };
  document.querySelectorAll('.dpad-btn').forEach(btn => {
    const dir = btn.getAttribute('data-dir');
    const press = (e) => {
      e.preventDefault();
      btn.classList.add('pressed');
      const k = state.activePlayer === 'him' ? dirKeyMap[dir] : dirKeyMapReem[dir];
      keys.add(k);
    };
    const release = (e) => {
      e.preventDefault();
      btn.classList.remove('pressed');
      keys.delete(dirKeyMap[dir]);
      keys.delete(dirKeyMapReem[dir]);
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  });

  document.getElementById('mobInteract').addEventListener('click', () => {
    const active = state.activePlayer === 'him' ? him : reem;
    const target = findNearestTarget(active, 28) || findNearestTarget(active === him ? reem : him, 28);
    if (target) triggerInteract(target);
  });
  document.getElementById('mobHug').addEventListener('click', () => doHug(true));
  const mobSnowBtn = document.getElementById('mobSnow');
  mobSnowBtn.addEventListener('click', () => throwSnowball(true));

  // Mouse Click-to-Walk / Click-to-Interact
  canvas.addEventListener('click', (e) => {
    if (state.modalOpen) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wx = (sx - canvas.width / 2) / state.zoom + cam.x;
    const wy = (sy - canvas.height / 2) / state.zoom + cam.y;

    for (const npc of npcs) {
      if (Math.hypot(wx - npc.x, wy - npc.y) < 16) {
        const active = state.activePlayer === 'him' ? him : reem;
        if (Math.hypot(active.x - npc.x, active.y - npc.y) < 42) {
          triggerInteract({ kind: 'npc', obj: npc, x: npc.x, y: npc.y });
        } else {
          state.clickTarget = { x: npc.x, y: npc.y };
          state.clickInteract = { kind: 'npc', obj: npc, x: npc.x, y: npc.y };
        }
        return;
      }
    }

    for (const p of PROPS) {
      if (!p.interactable) continue;
      const x1 = p.x * TILE - 4;
      const y1 = p.y * TILE - 4;
      const x2 = (p.x + (p.w || 1)) * TILE + 4;
      const y2 = (p.y + (p.h || 1)) * TILE + 4;
      if (wx >= x1 && wx <= x2 && wy >= y1 && wy <= y2) {
        const cx = (p.x + (p.w || 1) / 2) * TILE;
        const cy = (p.y + (p.h || 1) / 2) * TILE;
        const active = state.activePlayer === 'him' ? him : reem;
        if (distToProp(active.x, active.y, p) < 36) {
          triggerInteract({ kind: 'prop', obj: p, x: cx, y: cy });
        } else {
          state.clickTarget = { x: cx, y: y2 + 10 };
          state.clickInteract = { kind: 'prop', obj: p, x: cx, y: cy };
        }
        return;
      }
    }

    if (state.activityPose) {
      standUpFromPose(true);
      return;
    }

    state.clickTarget = { x: wx, y: wy };
    state.clickInteract = null;
  });

  // === ONLINE CO-OP (PEERJS) WIRING ===
  const btnCoop = document.getElementById('btnCoop');
  const coopBtnText = document.getElementById('coopBtnText');
  const coopStatusBox = document.getElementById('coopStatusBox');
  const hostCodeArea = document.getElementById('hostCodeArea');
  const roomCodeVal = document.getElementById('roomCodeVal');
  const joinCodeInput = document.getElementById('joinCodeInput');
  const liveChatBar = document.getElementById('liveChatBar');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');

  const remoteTarget = { x: null, y: null, dir: 'down', moving: false };

  cozyMP.onStatus = (status, msg) => {
    coopStatusBox.innerHTML = `الحالة: <b>${msg}</b>`;
    coopStatusBox.classList.toggle('ok', status === 'connected');

    if (status === 'waiting') {
      hostCodeArea.classList.remove('hidden');
      roomCodeVal.textContent = cozyMP.roomCode;
      showToast(`🌐 البيت مفتوح لريم! الكود: ${cozyMP.roomCode}`);
    } else if (status === 'connected') {
      btnCoop.classList.add('connected');
      coopBtnText.textContent = 'متصلين ♥';
      liveChatBar.classList.remove('hidden');
      state.followMode = false;
      btnFollow.classList.remove('active');
      followText.textContent = 'أونلاين سوا ♥';
      state.activePlayer = cozyMP.role === 'host' ? 'him' : 'reem';
      activeCharText.textContent = state.activePlayer === 'him' ? 'التحكم: خالد' : 'التحكم: ريم';
      closeModal('coopModal');
      closeModal('welcomeModal');
      cozyAudio.playHug();
      showToast(`🌐 ${msg}`);
      // Sync initial memories
      cozyMP.send({ type: 'memories', ids: [...discovered] });
    } else if (status === 'disconnected' || status === 'error') {
      btnCoop.classList.remove('connected');
      coopBtnText.textContent = 'نخش سوا';
      liveChatBar.classList.add('hidden');
      showToast(msg);
    }
  };

  cozyMP.onData = (data) => {
    if (data.type === 'pos') {
      remoteTarget.x = data.x;
      remoteTarget.y = data.y;
      remoteTarget.dir = data.dir;
      remoteTarget.moving = data.moving;
    } else if (data.type === 'npcs' && cozyMP.role === 'guest') {
      data.list.forEach(item => {
        const npc = npcs.find(n => n.id === item.id);
        if (npc) {
          npc.x += (item.x - npc.x) * 0.45;
          npc.y += (item.y - npc.y) * 0.45;
          npc.dir = item.dir;
          npc.moving = item.moving;
          npc.sleeping = item.sleeping;
          npc.onLap = item.onLap;
        }
      });
    } else if (data.type === 'chat') {
      const sender = cozyMP.role === 'host' ? reem : him;
      say(sender, data.text, 4.5);
      cozyAudio.playChime();
      spawnParticles(sender.x, sender.y, 'heart', 4);
    } else if (data.type === 'hug') {
      doHug(false);
    } else if (data.type === 'pose') {
      if (data.pose) enterPose(data.pose, false);
      else standUpFromPose(false);
    } else if (data.type === 'drink_toggle') {
      him.holdingDrink = data.on;
      reem.holdingDrink = data.on;
    } else if (data.type === 'snowball') {
      snowballs.push({ x: data.x, y: data.y, vx: data.vx, vy: data.vy, owner: data.owner, life: 1.5 });
    } else if (data.type === 'soccer') {
      soccer.x = data.x; soccer.y = data.y;
      soccer.vx = data.vx; soccer.vy = data.vy;
      soccer.scoreKhaled = data.sk; soccer.scoreReem = data.sr;
    } else if (data.type === 'sit_balcony') {
      sitOnBalcony(false);
    } else if (data.type === 'stand_balcony') {
      standUpFromBalcony(false);
    } else if (data.type === 'radio') {
      cozyAudio.enable();
      cozyAudio.radioStation = data.station % cozyAudio.stations.length;
      cozyAudio.stopMusic();
      cozyAudio.startMusic();
      state.radioPlaying = true;
      soundIcon.textContent = '🔊';
      showToast(cozyAudio.stations[cozyAudio.radioStation].name);
    } else if (data.type === 'bat_signal') {
      state.batSignalOn = data.on;
    } else if (data.type === 'memories' && Array.isArray(data.ids)) {
      let added = 0;
      data.ids.forEach(id => {
        if (!discovered.has(id)) { discovered.add(id); added++; }
      });
      if (added > 0) saveDiscovered();
    } else if (data.type && data.type.startsWith('md_') && window.MonopolyDeal) {
      window.MonopolyDeal.onRemoteData(data);
    } else if (window.CozyActivities) {
      window.CozyActivities.onRemoteData(data);
    }
  };

  document.getElementById('btnHostRoom').addEventListener('click', () => {
    cozyMP.hostRoom();
  });

  document.getElementById('btnCopyInvite').addEventListener('click', () => {
    const url = cozyMP.getInviteUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        showToast('📋 تم نسخ اللينك! ابعته لريم على واتساب ♥');
      }).catch(() => {
        prompt('انسخ اللينك ده وابعته لريم:', url);
      });
    } else {
      prompt('انسخ اللينك ده وابعته لريم:', url);
    }
  });

  document.getElementById('btnJoinRoom').addEventListener('click', () => {
    cozyMP.joinRoom(joinCodeInput.value);
  });

  function sendChatBubble(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const me = cozyMP.role === 'guest' ? reem : him;
    say(me, clean, 4.5);
    cozyMP.send({ type: 'chat', text: clean });
    spawnParticles(me.x, me.y, 'heart', 3);
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    sendChatBubble(chatInput.value);
    chatInput.value = '';
    chatInput.blur();
  });

  document.querySelectorAll('.emote-chip').forEach(btn => {
    btn.addEventListener('click', () => sendChatBubble(btn.getAttribute('data-msg')));
  });

  // Auto-detect ?join=XXXX invite link for Reem!
  const urlParams = new URLSearchParams(window.location.search);
  const inviteCode = urlParams.get('join');
  if (inviteCode) {
    joinCodeInput.value = inviteCode;
    const startBtn = document.getElementById('btnStart');
    startBtn.textContent = 'ادخلي بيت خالد أونلاين 💕';
    startBtn.addEventListener('click', () => {
      cozyMP.joinRoom(inviteCode);
    }, { once: true });
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const minDim = Math.min(canvas.width, canvas.height);
    state.zoom = Math.max(2.5, Math.min(3.8, Math.floor((minDim / 200) * 2) / 2));
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  resize();
  updateMemoryCounter();

  if (window.MonopolyDeal) {
    window.MonopolyDeal.init({
      openModal,
      showToast,
      sendMP: (payload) => cozyMP.send(payload),
      isOnline: () => cozyMP.connected,
      myRole: () => cozyMP.role
    });
  }

  if (window.CozyActivities) {
    window.CozyActivities.init({
      openModal,
      closeModal,
      showToast,
      sendMP: (payload) => cozyMP.send(payload),
      spawnParticles,
      tossTreat: tossCatTreat
    });
  }

  function updateNPCs(dt) {
    for (const npc of npcs) {
      if (npc.bubbleTimer > 0) {
        npc.bubbleTimer -= dt;
        if (npc.bubbleTimer <= 0) npc.bubble = null;
      }

      // Special: Taco & Cinema sprint excitedly after tossed fish treats!
      if (activeTreats.length > 0 && npc.isCat && !state.sittingBalcony) {
        const treat = activeTreats[0];
        const dx = treat.x - npc.x;
        const dy = treat.y - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          activeTreats.shift();
          cozyAudio.playMeow();
          spawnParticles(treat.x, treat.y, 'heart', 9);
          say(npc, npc.id === 'taco' ? 'يم يم! تاكو مبسوط أوي! 🐟♥' : 'يم يم! سينما بتحبكم! 🐟🩷', 3.5);
          npc.waitTimer = 1.5;
        } else {
          const spd = 64;
          npc.x += (dx / dist) * spd * dt;
          npc.y += (dy / dist) * spd * dt;
          npc.moving = true;
          npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        }
        continue;
      }

      // Special: Taco & Cinema come sit & purr with Khaled & Reem on Balcony, Sofa, or Cinema!
      if ((state.activityPose === 'balcony' || state.activityPose === 'sofa' || state.activityPose === 'cinema') && npc.isCat) {
        const owner = npc.id === 'taco' ? him : reem;
        const lapX = state.activityPose === 'sofa' ? (npc.id === 'taco' ? him.x - 13 : reem.x + 13) : owner.x;
        const lapY = owner.y + 4;
        if (npc.onLap) {
          npc.x = lapX;
          npc.y = lapY;
          npc.moving = false;
          npc.sleeping = true;
          if (Math.random() < dt * 0.45) {
            spawnParticles(npc.x, npc.y - 4, 'heart', 2);
          }
          continue;
        }
        // Gently walk/hop straight toward owner's lap (smoothly even across rooms!)
        const dx = lapX - npc.x;
        const dy = lapY - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          npc.onLap = true;
          npc.x = lapX;
          npc.y = lapY;
          npc.moving = false;
          npc.sleeping = true;
          cozyAudio.playMeow();
          spawnParticles(lapX, lapY - 5, 'heart', 6);
          say(npc, npc.id === 'taco' ? 'خرررر~ دفا حجر خالد! 🐾♥' : 'خرررر~ دفا حجر ريم! 🩷🐾', 4.0);
        } else {
          // Move smoothly toward the balcony lap
          const spd = 54;
          npc.x += (dx / dist) * spd * dt;
          npc.y += (dy / dist) * spd * dt;
          npc.moving = true;
          npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        }
        continue;
      }

      if (npc.waitTimer > 0) {
        npc.waitTimer -= dt;
        npc.moving = false;
        if (npc.waitTimer <= 0) {
          npc.sleeping = false;
          const wp = npc.waypoints[Math.floor(Math.random() * npc.waypoints.length)];
          npc.target = { x: wp[0] * TILE, y: wp[1] * TILE };
          if (Math.random() < 0.35 && !npc.bubble) {
            say(npc, npc.phrases[Math.floor(Math.random() * npc.phrases.length)], 3.2);
          }
        }
        continue;
      }

      if (npc.target) {
        const dx = npc.target.x - npc.x;
        const dy = npc.target.y - npc.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 5) {
          npc.target = null;
          npc.moving = false;
          npc.waitTimer = 2.4 + Math.random() * 4.2;
          if (npc.isCat && Math.random() < 0.4) npc.sleeping = true;
        } else {
          const prevX = npc.x;
          const prevY = npc.y;
          moveEntity(npc, dx, dy, dt);
          if (Math.hypot(npc.x - prevX, npc.y - prevY) < 0.05) {
            npc.target = null;
            npc.waitTimer = 1.0;
          }
        }
      }
    }
  }

  let stepCooldown = 0;
  function update(dt) {
    state.time += dt;

    // Update Winter Garden Snowflakes!
    for (const sf of gardenSnow) {
      sf.y += sf.vy * dt;
      sf.x += sf.vx * dt;
      if (sf.y > 6.4 * TILE) {
        sf.y = 4;
        sf.x = Math.random() * MAP_W * TILE;
      }
    }

    if (!state.modalOpen) {
      let p1x = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
      let p1y = (keys.has('s') ? 1 : 0) - (keys.has('w') ? 1 : 0);
      let p2x = (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0);
      let p2y = (keys.has('arrowdown') ? 1 : 0) - (keys.has('arrowup') ? 1 : 0);

      if (p1x !== 0 || p1y !== 0 || p2x !== 0 || p2y !== 0) {
        if (state.activityPose) standUpFromPose(true);
        state.clickTarget = null;
        state.clickInteract = null;
      }

      if (state.activityPose) {
        state.sitTimer += dt;
        if (Math.random() < dt * 0.45) {
          const px = (him.x + reem.x) / 2;
          const py = him.y - 6;
          spawnParticles(px, py, state.activityPose === 'cinema' ? 'star' : 'heart', 1);
        }
      } else if (cozyMP.connected) {
        // Online Co-op Mode: each player controls their own character with WASD, Arrows, D-pad, or Tap!
        const me = cozyMP.role === 'host' ? him : reem;
        const partner = cozyMP.role === 'host' ? reem : him;
        let mx = p1x || p2x;
        let my = p1y || p2y;

        if (state.clickTarget) {
          const arrived = state.clickInteract && state.clickInteract.kind === 'prop'
            ? distToProp(me.x, me.y, state.clickInteract.obj) < 22
            : Math.hypot(state.clickTarget.x - me.x, state.clickTarget.y - me.y) < 12;
          if (arrived) {
            const toInteract = state.clickInteract;
            state.clickTarget = null;
            state.clickInteract = null;
            if (toInteract) triggerInteract(toInteract);
          } else {
            mx = state.clickTarget.x - me.x;
            my = state.clickTarget.y - me.y;
          }
        }

        if (mx !== 0 || my !== 0) moveEntity(me, mx, my, dt);
        else me.moving = false;

        // Smoothly interpolate partner from network
        if (remoteTarget.x !== null) {
          partner.x += (remoteTarget.x - partner.x) * Math.min(1, dt * 14);
          partner.y += (remoteTarget.y - partner.y) * Math.min(1, dt * 14);
          partner.dir = remoteTarget.dir;
          partner.moving = remoteTarget.moving;
        }

        // Send my position & (if host) NPC positions
        cozyMP.sendThrottled({
          type: 'pos',
          x: Math.round(me.x * 10) / 10,
          y: Math.round(me.y * 10) / 10,
          dir: me.dir,
          moving: me.moving
        }, 50);

        if (cozyMP.role === 'host' && Math.floor(state.time * 10) % 2 === 0) {
          cozyMP.send({
            type: 'npcs',
            list: npcs.map(n => ({
              id: n.id, x: Math.round(n.x), y: Math.round(n.y),
              dir: n.dir, moving: n.moving, sleeping: !!n.sleeping, onLap: !!n.onLap
            }))
          });
        }
      } else {
        if (state.clickTarget) {
          const active = state.activePlayer === 'him' ? him : reem;
          const arrived = state.clickInteract && state.clickInteract.kind === 'prop'
            ? distToProp(active.x, active.y, state.clickInteract.obj) < 22
            : Math.hypot(state.clickTarget.x - active.x, state.clickTarget.y - active.y) < 12;

          if (arrived) {
            const toInteract = state.clickInteract;
            state.clickTarget = null;
            state.clickInteract = null;
            if (toInteract) triggerInteract(toInteract);
          } else {
            const dx = state.clickTarget.x - active.x;
            const dy = state.clickTarget.y - active.y;
            if (active === him) { p1x = dx; p1y = dy; }
            else { p2x = dx; p2y = dy; }
          }
        }

        if (p1x !== 0 || p1y !== 0) {
          moveEntity(him, p1x, p1y, dt);
        } else if (state.followMode && (p2x !== 0 || p2y !== 0)) {
          const dx = reem.x - him.x;
          const dy = reem.y - him.y;
          if (Math.hypot(dx, dy) > 19) moveEntity(him, dx, dy, dt);
          else him.moving = false;
        } else {
          him.moving = false;
        }

        if (p2x !== 0 || p2y !== 0) {
          moveEntity(reem, p2x, p2y, dt);
        } else if (state.followMode) {
          const dx = him.x - reem.x;
          const dy = him.y - reem.y;
          if (Math.hypot(dx, dy) > 19) moveEntity(reem, dx, dy, dt);
          else reem.moving = false;
        } else {
          reem.moving = false;
        }
      }

      if (him.moving || reem.moving) {
        stepCooldown -= dt;
        if (stepCooldown <= 0) {
          cozyAudio.playStep();
          stepCooldown = 0.28;
        }
      }
    }

    [him, reem].forEach(p => {
      if (p.bubbleTimer > 0) {
        p.bubbleTimer -= dt;
        if (p.bubbleTimer <= 0) p.bubble = null;
      }
    });

    if (!(cozyMP.connected && cozyMP.role === 'guest')) {
      updateNPCs(dt);
    }

    // Update Live In-World Soccer Mini-Game (Matchday Pitch x: 35..44, y: 22..28)!
    if (soccer.goalCooldown > 0) soccer.goalCooldown -= dt;
    [him, reem].forEach(pl => {
      const dx = soccer.x - pl.x;
      const dy = soccer.y - pl.y;
      const d = Math.hypot(dx, dy);
      if (d < 11 && d > 0.1 && soccer.goalCooldown <= 0) {
        soccer.vx = (dx / d) * 115;
        soccer.vy = (dy / d) * 115;
        cozyAudio.playStep();
        if (cozyMP.connected) {
          cozyMP.send({ type: 'soccer', x: soccer.x, y: soccer.y, vx: soccer.vx, vy: soccer.vy, sk: soccer.scoreKhaled, sr: soccer.scoreReem });
        }
      }
    });
    soccer.x += soccer.vx * dt;
    soccer.y += soccer.vy * dt;
    soccer.vx *= Math.pow(0.18, dt);
    soccer.vy *= Math.pow(0.18, dt);
    const pitchL = 35.3 * TILE, pitchR = 43.7 * TILE, pitchT = 22.3 * TILE, pitchB = 27.7 * TILE;
    if (soccer.y < pitchT) { soccer.y = pitchT; soccer.vy = Math.abs(soccer.vy) * 0.7; }
    if (soccer.y > pitchB) { soccer.y = pitchB; soccer.vy = -Math.abs(soccer.vy) * 0.7; }
    const inGoalY = soccer.y > 24.1 * TILE && soccer.y < 25.9 * TILE;
    if (soccer.x < pitchL) {
      if (inGoalY && soccer.goalCooldown <= 0) {
        soccer.scoreReem++;
        soccer.goalCooldown = 1.6;
        soccer.x = 39.5 * TILE; soccer.y = 25 * TILE; soccer.vx = 0; soccer.vy = 0;
        cozyAudio.playHug();
        spawnParticles(pitchL + 8, 25 * TILE, 'heart', 14);
        showToast(`⚽ جوووول لريم!! النتيجة: خالد ${soccer.scoreKhaled} - ${soccer.scoreReem} ريم 🩷`);
        cozyMP.send({ type: 'soccer', x: soccer.x, y: soccer.y, vx: 0, vy: 0, sk: soccer.scoreKhaled, sr: soccer.scoreReem });
      } else {
        soccer.x = pitchL; soccer.vx = Math.abs(soccer.vx) * 0.7;
      }
    }
    if (soccer.x > pitchR) {
      if (inGoalY && soccer.goalCooldown <= 0) {
        soccer.scoreKhaled++;
        soccer.goalCooldown = 1.6;
        soccer.x = 39.5 * TILE; soccer.y = 25 * TILE; soccer.vx = 0; soccer.vy = 0;
        cozyAudio.playHug();
        spawnParticles(pitchR - 8, 25 * TILE, 'star', 14);
        showToast(`⚽ جوووول لخالد!! النتيجة: خالد ${soccer.scoreKhaled} - ${soccer.scoreReem} ريم 💙`);
        cozyMP.send({ type: 'soccer', x: soccer.x, y: soccer.y, vx: 0, vy: 0, sk: soccer.scoreKhaled, sr: soccer.scoreReem });
      } else {
        soccer.x = pitchR; soccer.vx = -Math.abs(soccer.vx) * 0.7;
      }
    }

    // Update Flying Snowballs in the Winter Balcony!
    for (let i = snowballs.length - 1; i >= 0; i--) {
      const sb = snowballs[i];
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.life -= dt;
      const target = sb.owner === 'him' ? reem : him;
      if (Math.hypot(sb.x - target.x, sb.y - (target.y - 6)) < 11) {
        spawnParticles(sb.x, sb.y, 'star', 8);
        cozyAudio.playGiggle();
        say(target, target.id === 'reem' ? 'آي! تلج ساقع يا خالد! 😂❄️' : 'حلوة الضربة دي يا ريم! 😂❄️', 3.2);
        snowballs.splice(i, 1);
        continue;
      }
      if (sb.life <= 0 || sb.y > 7.5 * TILE || sb.y < 10) snowballs.splice(i, 1);
    }

    // Show mobile Snowball button automatically when standing in the snowy balcony!
    const meForSnow = (cozyMP.connected && cozyMP.role === 'guest') ? reem : (state.activePlayer === 'him' ? him : reem);
    mobSnowBtn.classList.toggle('hidden', meForSnow.y > 7.5 * TILE);

    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    const focus = state.activePlayer === 'him' ? him : reem;
    const distBetween = Math.hypot(him.x - reem.x, him.y - reem.y);
    const targetCamX = distBetween < 95 ? (him.x + reem.x) / 2 : focus.x;
    const targetCamY = distBetween < 95 ? (him.y + reem.y) / 2 : focus.y;
    cam.x += (targetCamX - cam.x) * Math.min(1, dt * 6);
    cam.y += (targetCamY - cam.y) * Math.min(1, dt * 6);

    const halfW = (canvas.width / 2) / state.zoom;
    const halfH = (canvas.height / 2) / state.zoom;
    const mapPxW = MAP_W * TILE;
    const mapPxH = MAP_H * TILE;
    cam.x = mapPxW > halfW * 2 ? Math.max(halfW - 12, Math.min(mapPxW - halfW + 12, cam.x)) : mapPxW / 2;
    cam.y = mapPxH > halfH * 2 ? Math.max(halfH - 12, Math.min(mapPxH - halfH + 12, cam.y)) : mapPxH / 2;

    roomLabel.textContent = getRoomName(focus.x, focus.y);
    const nearest = !state.modalOpen ? (findNearestTarget(focus, 22) || findNearestTarget(focus === him ? reem : him, 22)) : null;
    if (nearest) {
      interactText.textContent = nearest.prompt;
      interactPrompt.classList.remove('hidden');
    } else {
      interactPrompt.classList.add('hidden');
    }
  }

  function drawScreenBubble(worldX, worldY, text, borderColor = '#f5b963') {
    ctx.save();
    ctx.font = 'bold 11px Cairo, sans-serif';
    const padX = 9;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = 21;
    const sx = (worldX - cam.x) * state.zoom + canvas.width / 2;
    const sy = (worldY - cam.y) * state.zoom + canvas.height / 2;

    ctx.fillStyle = 'rgba(30, 18, 14, 0.93)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.6;
    roundRect(ctx, sx - bw / 2, sy - bh, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fdf3e7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, sx, sy - bh / 2 + 1);
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function render() {
    ctx.fillStyle = '#110b0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(Math.round(canvas.width / 2), Math.round(canvas.height / 2));
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

    // 1. Floor & Walls
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        if (walls[ty][tx] === 0) {
          Sprites.drawFloorTile(ctx, tx, ty, getFloorStyle(tx, ty));
        } else {
          Sprites.drawWallTile(ctx, tx, ty, walls[ty][tx]);
        }
      }
    }

    // 2. Twinkling Warm String Fairy Lights along the Winter Balcony!
    for (let lx = 24; lx < MAP_W * TILE - 20; lx += 16) {
      const bulbOn = Math.floor(state.time * 2.5 + lx) % 2 === 0;
      const sag = Math.round(Math.sin(lx * 0.1) * 1.5);
      Sprites.px(ctx, lx, 15 + sag, 2, 2, bulbOn ? '#ffe484' : '#f29ab8');
    }

    // 3. Snowy Night Windows
    for (const win of SNOW_WINDOWS) {
      Sprites.drawSnowWindow(ctx, win.x * TILE, win.y * TILE, state.time);
    }

    // 4. Cozy Rugs
    for (const rug of RUGS) {
      Sprites.drawRug(ctx, rug);
    }

    // 5. Y-Sorted Props & Characters (with live proximity excitement!)
    const activeNearQuotes = [];
    const drawables = [];

    for (const p of PROPS) {
      const near = Math.min(distToProp(him.x, him.y, p), distToProp(reem.x, reem.y, p)) < 28;
      if (near && p.nearQuote && !state.modalOpen) {
        activeNearQuotes.push({
          x: (p.x + (p.w || 1) / 2) * TILE,
          y: p.y * TILE - 6,
          text: p.nearQuote
        });
      }
      const sortY = (p.y + (p.h || 1)) * TILE;
      drawables.push({
        sortY,
        draw: () => {
          Sprites.drawProp(ctx, p, state.time, state, near);
          if (p.memoryIds && p.memoryIds.some(id => !discovered.has(id))) {
            const pulse = Math.sin(state.time * 4 + p.x) * 1.6;
            const sx = (p.x + (p.w || 1) / 2) * TILE;
            const sy = p.y * TILE - 4 + pulse;
            Sprites.px(ctx, sx - 2, sy, 5, 1, '#ffe580');
            Sprites.px(ctx, sx, sy - 2, 1, 5, '#ffe580');
          }
        }
      });
    }

    [him, reem, ...npcs].forEach(ent => {
      let sy = ent.y + 4;
      if (state.activityPose && (ent.id === 'him' || ent.id === 'reem')) sy = ent.y + 30;
      if (ent.onLap) sy = ent.y + 38;
      drawables.push({
        sortY: sy,
        draw: () => Sprites.drawCharacter(ctx, ent, state.time)
      });
    });

    // Live Soccer Ball in the Matchday Pitch!
    drawables.push({
      sortY: soccer.y + 4,
      draw: () => {
        Sprites.px(ctx, soccer.x - 3, soccer.y - 3, 6, 6, '#ffffff');
        Sprites.px(ctx, soccer.x - 2, soccer.y - 2, 2, 2, '#1d1f26');
        Sprites.px(ctx, soccer.x + 1, soccer.y + 1, 2, 2, '#1d1f26');
      }
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const d of drawables) d.draw();

    // 6. Falling Snow in the Winter Garden!
    ctx.fillStyle = 'rgba(235, 246, 255, 0.85)';
    for (const sf of gardenSnow) {
      ctx.fillRect(Math.floor(sf.x), Math.floor(sf.y), 1.5, 1.5);
    }

    // Flying Snowballs!
    for (const sb of snowballs) {
      Sprites.px(ctx, sb.x - 2, sb.y - 2, 5, 5, '#ffffff');
      Sprites.px(ctx, sb.x - 1, sb.y - 1, 3, 3, '#d4ecff');
    }

    // 7. Tossed Fish Treats & Particles
    for (let i = activeTreats.length - 1; i >= 0; i--) {
      const tr = activeTreats[i];
      const bob = Math.round(Math.abs(Math.sin(state.time * 6)) * 2);
      Sprites.px(ctx, tr.x - 4, tr.y - 2 - bob, 7, 4, '#66c7f4'); // cute pixel fish!
      Sprites.px(ctx, tr.x + 3, tr.y - 3 - bob, 2, 6, '#48a4d4'); // fish tail
      Sprites.px(ctx, tr.x - 2, tr.y - 1 - bob, 1, 1, '#1a1f2b'); // fish eye
    }

    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / 0.8));
      if (pt.type === 'heart') {
        const hx = Math.round(pt.x);
        const hy = Math.round(pt.y);
        Sprites.px(ctx, hx - 2, hy - 1, 2, 2, '#f57ca6');
        Sprites.px(ctx, hx + 1, hy - 1, 2, 2, '#f57ca6');
        Sprites.px(ctx, hx - 1, hy, 3, 2, '#f57ca6');
        Sprites.px(ctx, hx, hy + 2, 1, 1, '#f57ca6');
      } else {
        Sprites.px(ctx, pt.x - 1, pt.y, 3, 1, '#ffe27a');
        Sprites.px(ctx, pt.x, pt.y - 1, 1, 3, '#ffe27a');
      }
      ctx.globalAlpha = 1;
    }

    // 8. Warm Cozy Lighting Overlay
    ctx.fillStyle = 'rgba(16, 10, 16, 0.22)';
    ctx.fillRect(0, 0, MAP_W * TILE, MAP_H * TILE);

    ctx.globalCompositeOperation = 'lighter';
    for (const p of PROPS) {
      if (!p.light) continue;
      if (p.light.conditional && !state[p.light.conditional]) continue;
      const lx = (p.x + (p.w || 1) / 2) * TILE;
      const ly = (p.y + (p.h || 1) / 2) * TILE;
      const flicker = Math.sin(state.time * 6 + p.x) * 3;
      const r = p.light.radius + flicker;
      const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, r);
      grad.addColorStop(0, p.light.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    ctx.restore();

    // 9. Screen-space Name Tags, Character Bubbles & Live Diorama Proximity Quotes!
    [him, reem, ...npcs].forEach(ent => {
      const sx = (ent.x - cam.x) * state.zoom + canvas.width / 2;
      const sy = (ent.y + 11 - cam.y) * state.zoom + canvas.height / 2;
      ctx.save();
      ctx.font = '700 10.5px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.fillText(ent.name, sx + 1, sy + 1);
      ctx.fillStyle = ent.id === 'reem' || ent.id === 'cinema' ? '#ffc2d9'
        : ent.id === 'him' ? '#b3d1ff'
        : ent.id === 'judy' ? '#ffe599'
        : '#dce3f0';
      ctx.fillText(ent.name, sx, sy);
      ctx.restore();
      if (ent.bubble) {
        drawScreenBubble(ent.x, ent.y - 24, ent.bubble, ent.id === 'reem' || ent.id === 'cinema' ? '#f29ab8' : '#f5b963');
      }
    });

    // Show live Soccer Scoreboard floating above the Matchday Pitch when nearby!
    if (Math.hypot(cam.x - 39.5 * TILE, cam.y - 25 * TILE) < 130) {
      drawScreenBubble(39.5 * TILE, 21.7 * TILE, `⚽ خالد ${soccer.scoreKhaled}  -  ${soccer.scoreReem} ريم`, '#68d483');
    }

    // Show live quote bubble above the closest active diorama!
    if (activeNearQuotes.length > 0) {
      const q = activeNearQuotes[0];
      drawScreenBubble(q.x, q.y, q.text, '#ffe066');
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
