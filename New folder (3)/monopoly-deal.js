// Cozy Pixel-Art Monopoly Deal Engine (Full Ruleset: 1v1 Online via PeerJS + Solo vs Smart Bot!)
// Inspired by alexwohlbruck/coopoly-deal, built 100% client-side for Khaled & Reem's Cozy Home.

(function () {
  const SETS = {
    brown:     { name: 'بني',       color: '#7a4b2a', need: 2, rent: [1, 2] },
    lightblue: { name: 'سماوي',     color: '#6ec4e8', need: 3, rent: [1, 2, 3] },
    pink:      { name: 'بينك',      color: '#e66c9e', need: 3, rent: [1, 2, 4] },
    orange:    { name: 'برتقالي',   color: '#e8822e', need: 3, rent: [1, 3, 5] },
    red:       { name: 'أحمر',      color: '#d93636', need: 3, rent: [2, 3, 6] },
    yellow:    { name: 'أصفر',      color: '#e6c229', need: 3, rent: [2, 4, 6] },
    green:     { name: 'أخضر',      color: '#348c4c', need: 3, rent: [2, 4, 7] },
    darkblue:  { name: 'كحلي',      color: '#22418c', need: 2, rent: [3, 8] },
    railroad:  { name: 'محطات',     color: '#3b3e47', need: 4, rent: [1, 2, 3, 4] },
    utility:   { name: 'مرافق',     color: '#7a9e7e', need: 2, rent: [1, 2] }
  };

  function buildDeck() {
    let uid = 1;
    const cards = [];
    const add = (c, count = 1) => {
      for (let i = 0; i < count; i++) cards.push({ ...c, uid: uid++ });
    };

    // Money Cards
    add({ type: 'money', title: '$1M', value: 1 }, 6);
    add({ type: 'money', title: '$2M', value: 2 }, 5);
    add({ type: 'money', title: '$3M', value: 3 }, 3);
    add({ type: 'money', title: '$4M', value: 4 }, 3);
    add({ type: 'money', title: '$5M', value: 5 }, 2);
    add({ type: 'money', title: '$10M', value: 10 }, 1);

    // Properties (Classic 28 properties with Khaled & Reem's cozy themed names!)
    const props = [
      ['brown', 1, 'شارع اليانسون'], ['brown', 1, 'بلكونة الشتاء'],
      ['lightblue', 1, 'شارع زوتوبيا'], ['lightblue', 1, 'حديقة تاكو'], ['lightblue', 1, 'ركن سينما'],
      ['pink', 2, 'شارع هيلو كيتي'], ['pink', 2, 'استوديو العمارة'], ['pink', 2, 'مسطرة T بلازا'],
      ['orange', 2, 'ميدان المينيونز'], ['orange', 2, 'مطعم الفراخ'], ['orange', 2, 'شارع أكمي'],
      ['red', 3, 'سماء جوثام'], ['red', 3, 'برج سلاحف النينجا'], ['red', 3, 'ميدان الخارقين'],
      ['yellow', 3, 'شارع بيكر 221B'], ['yellow', 3, 'حمام جيبلي'], ['yellow', 3, 'جريس فيلد'],
      ['green', 4, 'معمل الاتصالات'], ['green', 4, 'ستاد القاهرة'], ['green', 4, 'السينما المنزلية'],
      ['darkblue', 4, 'كهف باتمان'], ['darkblue', 4, 'بيت خالد وريم ♥'],
      ['railroad', 2, 'محطة جودي'], ['railroad', 2, 'محطة جوثام'], ['railroad', 2, 'محطة طوكيو'], ['railroad', 2, 'محطة بيكر'],
      ['utility', 2, 'طاقة البات سيجنال'], ['utility', 2, 'ماكينة القهوة']
    ];
    props.forEach(([color, value, title]) => add({ type: 'property', color, value, title }));

    // Wildcard Properties
    add({ type: 'wild', title: 'جوكر عقار 🌈', value: 0, colors: Object.keys(SETS), color: 'darkblue' }, 2);
    add({ type: 'wild', title: 'جوكر كحلي/أخضر', value: 4, colors: ['darkblue', 'green'], color: 'darkblue' }, 1);
    add({ type: 'wild', title: 'جوكر بينك/برتقالي', value: 2, colors: ['pink', 'orange'], color: 'pink' }, 2);
    add({ type: 'wild', title: 'جوكر أحمر/أصفر', value: 3, colors: ['red', 'yellow'], color: 'red' }, 2);
    add({ type: 'wild', title: 'جوكر سماوي/بني', value: 1, colors: ['lightblue', 'brown'], color: 'lightblue' }, 1);

    // Action Cards
    add({ type: 'action', action: 'pass_go', title: 'Pass Go 🃏', desc: 'اسحب كارتين زيادة', value: 1 }, 10);
    add({ type: 'action', action: 'birthday', title: 'عيد ميلادي! 🎂', desc: 'خد $2M من التاني', value: 2 }, 3);
    add({ type: 'action', action: 'debt', title: 'تحصيل دين 💸', desc: 'خد $5M من التاني', value: 3 }, 3);
    add({ type: 'action', action: 'sly_deal', title: 'صفقة خبيثة 🦊', desc: 'اسرق عقار من مجموعة ناقصة', value: 3 }, 3);
    add({ type: 'action', action: 'forced_deal', title: 'تبديل إجباري 🔄', desc: 'بدّل عقارك بعقار من التاني', value: 3 }, 3);
    add({ type: 'action', action: 'deal_breaker', title: 'Deal Breaker 💥', desc: 'اسرق مجموعة كاملة!', value: 5 }, 2);
    add({ type: 'action', action: 'just_say_no', title: 'لأ يعني لأ! 🛑', desc: 'إلغاء أي كارت أكشن ضدك', value: 4 }, 3);
    add({ type: 'action', action: 'double_rent', title: 'ضاعف الإيجار ✖️2', desc: 'بيزود إيجارك للضعف', value: 1 }, 2);
    add({ type: 'action', action: 'house', title: 'بيت 🏠 (+$3M)', desc: 'ضيفه على مجموعة كاملة', value: 3 }, 3);
    add({ type: 'action', action: 'hotel', title: 'فندق 🏨 (+$4M)', desc: 'ضيفه على مجموعة فيها بيت', value: 4 }, 2);

    // Rent Cards
    add({ type: 'action', action: 'rent_wild', title: 'إيجار أي لون 💰', desc: 'اطلب إيجار من أي لون عندك', value: 3 }, 3);
    add({ type: 'action', action: 'rent_pair', title: 'إيجار بينك/برتقالي', desc: 'إيجار بينك أو برتقالي', value: 1, colors: ['pink', 'orange'] }, 2);
    add({ type: 'action', action: 'rent_pair', title: 'إيجار أحمر/أصفر', desc: 'إيجار أحمر أو أصفر', value: 1, colors: ['red', 'yellow'] }, 2);
    add({ type: 'action', action: 'rent_pair', title: 'إيجار كحلي/أخضر', desc: 'إيجار كحلي أو أخضر', value: 1, colors: ['darkblue', 'green'] }, 2);
    add({ type: 'action', action: 'rent_pair', title: 'إيجار بني/سماوي', desc: 'إيجار بني أو سماوي', value: 1, colors: ['brown', 'lightblue'] }, 2);

    // Shuffle
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }

  const MonopolyDeal = {
    hooks: null,
    G: null,
    selectedPayUids: new Set(),

    init(hooks) {
      this.hooks = hooks; // { sendMP, isOnline, myRole, showToast }
      document.getElementById('btnMdNewGame').addEventListener('click', () => this.startNewGame(true));
      document.getElementById('btnMdEndTurn').addEventListener('click', () => this.requestEndTurn());
      this.startNewGame(false);
    },

    mySide() {
      if (this.hooks.isOnline()) return this.hooks.myRole() === 'host' ? 'khaled' : 'reem';
      return 'khaled';
    },

    otherSide(s) {
      return s === 'khaled' ? 'reem' : 'khaled';
    },

    isBotOpponent() {
      return !this.hooks.isOnline();
    },

    startNewGame(broadcast = true) {
      const deck = buildDeck();
      const drawN = (n) => {
        const out = [];
        for (let i = 0; i < n && deck.length; i++) out.push(deck.pop());
        return out;
      };

      this.G = {
        deck,
        discard: [],
        turn: 'khaled',
        playsLeft: 3,
        doubleRentActive: false,
        winner: null,
        pending: null, // { type: 'pay'|'jsn'|'pick_steal'|'pick_swap', from, to, amount, card, meta }
        log: ['🃏 بدأت لعبة مونوبولي ديل! أول واحد يكوّن ٣ مجموعات كاملة يكسب ♥'],
        players: {
          khaled: { name: 'خالد 💙', hand: drawN(5), bank: [], props: {} },
          reem:   { name: 'ريم 🩷',  hand: drawN(5), bank: [], props: {} }
        }
      };
      // Khaled starts turn by drawing 2 cards
      this.drawCards('khaled', 2);
      this.selectedPayUids.clear();
      this.render();
      if (broadcast) this.syncState();
    },

    syncState() {
      if (this.hooks && this.hooks.isOnline()) {
        this.hooks.sendMP({ type: 'md_state', state: this.G });
      }
    },

    onRemoteData(data) {
      if (data.type === 'md_state' && data.state) {
        this.G = data.state;
        this.selectedPayUids.clear();
        this.render();
      } else if (data.type === 'md_open') {
        if (this.hooks.openModal) this.hooks.openModal('monopolyModal');
        this.render();
      }
    },

    addLog(msg) {
      this.G.log.unshift(msg);
      if (this.G.log.length > 6) this.G.log.pop();
    },

    drawCards(side, n) {
      const p = this.G.players[side];
      for (let i = 0; i < n; i++) {
        if (this.G.deck.length === 0 && this.G.discard.length > 0) {
          this.G.deck = this.G.discard.splice(0);
          for (let k = this.G.deck.length - 1; k > 0; k--) {
            const j = Math.floor(Math.random() * (k + 1));
            [this.G.deck[k], this.G.deck[j]] = [this.G.deck[j], this.G.deck[k]];
          }
        }
        if (this.G.deck.length > 0) p.hand.push(this.G.deck.pop());
      }
    },

    getSetStatus(p, color) {
      const list = p.props[color] || [];
      const propCards = list.filter(c => c.type === 'property' || c.type === 'wild');
      const houses = list.filter(c => c.action === 'house').length;
      const hotels = list.filter(c => c.action === 'hotel').length;
      const def = SETS[color];
      const complete = propCards.length >= def.need;
      let rent = 0;
      if (propCards.length > 0) {
        rent = def.rent[Math.min(propCards.length, def.rent.length) - 1] + houses * 3 + hotels * 4;
      }
      return { list, propCount: propCards.length, need: def.need, complete, rent, houses, hotels };
    },

    countCompleteSets(side) {
      const p = this.G.players[side];
      return Object.keys(SETS).filter(c => this.getSetStatus(p, c).complete).length;
    },

    checkWin() {
      for (const s of ['khaled', 'reem']) {
        if (this.countCompleteSets(s) >= 3) {
          this.G.winner = s;
          this.G.pending = null;
          this.addLog(`🏆 ${this.G.players[s].name} كسب الماتش بـ ٣ مجموعات كاملة!! 🎉`);
          window.cozyAudio && window.cozyAudio.playHug();
          return true;
        }
      }
      return false;
    },

    totalAssetsValue(side) {
      const p = this.G.players[side];
      let sum = p.bank.reduce((a, c) => a + (c.value || 0), 0);
      Object.values(p.props).forEach(arr => arr.forEach(c => { sum += (c.value || 0); }));
      return sum;
    },

    // Play a card from hand
    playCard(side, uid, mode = 'auto', targetColor = null) {
      const G = this.G;
      if (G.winner || G.pending || G.turn !== side || G.playsLeft <= 0) return;
      const p = G.players[side];
      const oppSide = this.otherSide(side);
      const opp = G.players[oppSide];
      const idx = p.hand.findIndex(c => c.uid === uid);
      if (idx === -1) return;
      const card = p.hand[idx];

      // Option: Bank Money or Action-as-Money
      if (mode === 'bank' || card.type === 'money') {
        if (!card.value) return;
        p.hand.splice(idx, 1);
        p.bank.push(card);
        G.playsLeft--;
        this.addLog(`💰 ${p.name} حط ${card.title} ($${card.value}M) في البنك.`);
        window.cozyAudio && window.cozyAudio.playStep();
        this.afterPlay();
        return;
      }

      // Property or Wildcard
      if (card.type === 'property' || card.type === 'wild') {
        let col = targetColor || card.color;
        if (card.type === 'wild' && !targetColor) {
          // Pick best color the player already started or first allowed
          const allowed = card.colors || Object.keys(SETS);
          col = allowed.find(c => (p.props[c] || []).length > 0 && !this.getSetStatus(p, c).complete) || allowed[0];
        }
        p.hand.splice(idx, 1);
        card.color = col;
        if (!p.props[col]) p.props[col] = [];
        p.props[col].push(card);
        G.playsLeft--;
        this.addLog(`🏠 ${p.name} نزل عقار "${card.title}" (${SETS[col].name}).`);
        window.cozyAudio && window.cozyAudio.playChime();
        this.afterPlay();
        return;
      }

      // Action Cards!
      if (card.type === 'action') {
        if (card.action === 'pass_go') {
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          this.drawCards(side, 2);
          this.addLog(`🃏 ${p.name} لعب Pass Go وسحب كارتين!`);
          window.cozyAudio && window.cozyAudio.playChime();
          this.afterPlay();
          return;
        }
        if (card.action === 'double_rent') {
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          G.doubleRentActive = true;
          this.addLog(`✖️2 ${p.name} فعّل Double The Rent لكارت الإيجار الجاي!`);
          this.afterPlay();
          return;
        }
        if (card.action === 'house' || card.action === 'hotel') {
          const validColor = Object.keys(SETS).find(c => {
            if (c === 'railroad' || c === 'utility') return false;
            const st = this.getSetStatus(p, c);
            return card.action === 'house' ? (st.complete && st.houses === 0) : (st.complete && st.houses > 0 && st.hotels === 0);
          });
          if (!validColor) {
            this.hooks.showToast(card.action === 'house' ? 'محتاج مجموعة كاملة الأول عشان تحط بيت!' : 'محتاج مجموعة كاملة فيها بيت عشان تحط فندق!');
            return;
          }
          p.hand.splice(idx, 1);
          p.props[validColor].push(card);
          G.playsLeft--;
          this.addLog(`${card.action === 'house' ? '🏠' : '🏨'} ${p.name} بنى ${card.title} على مجموعة ${SETS[validColor].name}!`);
          window.cozyAudio && window.cozyAudio.playChime();
          this.afterPlay();
          return;
        }
        if (card.action === 'just_say_no') {
          this.hooks.showToast('كارت "لأ يعني لأ!" بتلعبه لما التاني يهاجمك، أو حطه في البنك بـ $4M!');
          return;
        }

        // Targeted actions against opponent (can be blocked by Just Say No!)
        if (card.action === 'birthday' || card.action === 'debt') {
          const amount = card.action === 'birthday' ? 2 : 5;
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          this.addLog(`💸 ${p.name} لعب ${card.title} وطلب $${amount}M من ${opp.name}!`);
          this.initiateActionRequest({ kind: 'pay', from: side, to: oppSide, amount, label: card.title });
          return;
        }

        if (card.action === 'rent_wild' || card.action === 'rent_pair') {
          const allowed = card.colors || Object.keys(SETS);
          // Pick highest rent color owned by player
          let bestCol = null;
          let bestRent = 0;
          allowed.forEach(c => {
            const r = this.getSetStatus(p, c).rent;
            if (r > bestRent) { bestRent = r; bestCol = c; }
          });
          if (!bestCol || bestRent <= 0) {
            this.hooks.showToast('ماعندكش عقارات من اللون ده عشان تطلب إيجار — تقدر تحطه في البنك!');
            return;
          }
          const mult = G.doubleRentActive ? 2 : 1;
          G.doubleRentActive = false;
          const amount = bestRent * mult;
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          this.addLog(`💰 ${p.name} طلب إيجار ${SETS[bestCol].name} بقيمة $${amount}M${mult === 2 ? ' (مضاعف!)' : ''}!`);
          this.initiateActionRequest({ kind: 'pay', from: side, to: oppSide, amount, label: `إيجار ${SETS[bestCol].name}` });
          return;
        }

        if (card.action === 'sly_deal') {
          const stealable = this.getStealableProps(oppSide, false);
          if (stealable.length === 0) {
            this.hooks.showToast('مفيش عقار غير مكتمل عند التاني تسرقه — تقدر تحطه في البنك!');
            return;
          }
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          const target = stealable[0];
          this.addLog(`🦊 ${p.name} لعب صفقة خبيثة عشان يسرق "${target.card.title}"!`);
          this.initiateActionRequest({ kind: 'sly_deal', from: side, to: oppSide, targetColor: target.color, targetUid: target.card.uid, label: `سرقة ${target.card.title}` });
          return;
        }

        if (card.action === 'forced_deal') {
          const oppProps = this.getStealableProps(oppSide, false);
          const myProps = this.getStealableProps(side, false);
          if (oppProps.length === 0 || myProps.length === 0) {
            this.hooks.showToast('محتاج يكون عندك وعند التاني عقارات غير مكتملة للتبديل!');
            return;
          }
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          this.addLog(`🔄 ${p.name} لعب تبديل إجباري: "${myProps[0].card.title}" مقابل "${oppProps[0].card.title}"!`);
          this.initiateActionRequest({
            kind: 'forced_deal', from: side, to: oppSide,
            myColor: myProps[0].color, myUid: myProps[0].card.uid,
            targetColor: oppProps[0].color, targetUid: oppProps[0].card.uid,
            label: `تبديل ${oppProps[0].card.title}`
          });
          return;
        }

        if (card.action === 'deal_breaker') {
          const fullColor = Object.keys(SETS).find(c => this.getSetStatus(opp, c).complete);
          if (!fullColor) {
            this.hooks.showToast('التاني لسه ماعندوش مجموعة كاملة تسرقها — تقدر تحطه في البنك بـ $5M!');
            return;
          }
          p.hand.splice(idx, 1);
          G.discard.push(card);
          G.playsLeft--;
          this.addLog(`💥 ${p.name} لعب Deal Breaker على مجموعة ${SETS[fullColor].name} الكاملة!!`);
          this.initiateActionRequest({ kind: 'deal_breaker', from: side, to: oppSide, targetColor: fullColor, label: `سرقة مجموعة ${SETS[fullColor].name}` });
          return;
        }
      }
    },

    getStealableProps(side, includeComplete = false) {
      const p = this.G.players[side];
      const out = [];
      Object.keys(SETS).forEach(col => {
        const st = this.getSetStatus(p, col);
        if (!includeComplete && st.complete) return;
        st.list.forEach(c => {
          if (c.type === 'property' || c.type === 'wild') out.push({ color: col, card: c });
        });
      });
      return out;
    },

    initiateActionRequest(req) {
      const targetPlayer = this.G.players[req.to];
      const hasJSN = targetPlayer.hand.some(c => c.action === 'just_say_no');
      if (hasJSN) {
        this.G.pending = { ...req, stage: 'jsn' };
      } else {
        this.resolveActionStage(req);
      }
      this.render();
      this.syncState();
      this.maybeRunBot();
    },

    respondJSN(useIt) {
      const pen = this.G.pending;
      if (!pen || pen.stage !== 'jsn') return;
      const responder = this.G.players[pen.to];
      if (useIt) {
        const idx = responder.hand.findIndex(c => c.action === 'just_say_no');
        if (idx !== -1) {
          const jsn = responder.hand.splice(idx, 1)[0];
          this.G.discard.push(jsn);
          this.addLog(`🛑 ${responder.name} لعب "لأ يعني لأ!" وألغى ${pen.label}!`);
          window.cozyAudio && window.cozyAudio.playChime();
          this.G.pending = null;
          this.afterPlay();
          return;
        }
      }
      this.resolveActionStage(pen);
      this.render();
      this.syncState();
      this.maybeRunBot();
    },

    resolveActionStage(req) {
      const G = this.G;
      const fromP = G.players[req.from];
      const toP = G.players[req.to];

      if (req.kind === 'pay') {
        if (this.totalAssetsValue(req.to) === 0) {
          this.addLog(`😅 ${toP.name} ماعندوش فلوس أو عقارات يدفع بيها!`);
          G.pending = null;
          this.afterPlay();
          return;
        }
        G.pending = { ...req, stage: 'pay' };
        this.selectedPayUids.clear();
        return;
      }

      if (req.kind === 'sly_deal') {
        const arr = toP.props[req.targetColor] || [];
        const i = arr.findIndex(c => c.uid === req.targetUid);
        if (i !== -1) {
          const stolen = arr.splice(i, 1)[0];
          if (!fromP.props[req.targetColor]) fromP.props[req.targetColor] = [];
          fromP.props[req.targetColor].push(stolen);
          this.addLog(`🦊 ${fromP.name} سرق "${stolen.title}" بنجاح!`);
        }
        G.pending = null;
        this.afterPlay();
        return;
      }

      if (req.kind === 'forced_deal') {
        const a1 = fromP.props[req.myColor] || [];
        const a2 = toP.props[req.targetColor] || [];
        const i1 = a1.findIndex(c => c.uid === req.myUid);
        const i2 = a2.findIndex(c => c.uid === req.targetUid);
        if (i1 !== -1 && i2 !== -1) {
          const c1 = a1.splice(i1, 1)[0];
          const c2 = a2.splice(i2, 1)[0];
          if (!fromP.props[req.targetColor]) fromP.props[req.targetColor] = [];
          if (!toP.props[req.myColor]) toP.props[req.myColor] = [];
          fromP.props[req.targetColor].push(c2);
          toP.props[req.myColor].push(c1);
          this.addLog(`🔄 تم التبديل بين "${c1.title}" و "${c2.title}"!`);
        }
        G.pending = null;
        this.afterPlay();
        return;
      }

      if (req.kind === 'deal_breaker') {
        const stolenSet = toP.props[req.targetColor] || [];
        toP.props[req.targetColor] = [];
        if (!fromP.props[req.targetColor]) fromP.props[req.targetColor] = [];
        fromP.props[req.targetColor].push(...stolenSet);
        this.addLog(`💥 ${fromP.name} خطف مجموعة ${SETS[req.targetColor].name} الكاملة!!`);
        G.pending = null;
        this.afterPlay();
      }
    },

    confirmPayment(payerSide, uids) {
      const G = this.G;
      const pen = G.pending;
      if (!pen || pen.stage !== 'pay' || pen.to !== payerSide) return;
      const payer = G.players[payerSide];
      const receiver = G.players[pen.from];
      let paid = 0;

      uids.forEach(uid => {
        let idx = payer.bank.findIndex(c => c.uid === uid);
        if (idx !== -1) {
          const c = payer.bank.splice(idx, 1)[0];
          receiver.bank.push(c);
          paid += (c.value || 0);
          return;
        }
        for (const col of Object.keys(payer.props)) {
          idx = payer.props[col].findIndex(c => c.uid === uid);
          if (idx !== -1) {
            const c = payer.props[col].splice(idx, 1)[0];
            if (!receiver.props[col]) receiver.props[col] = [];
            receiver.props[col].push(c);
            paid += (c.value || 0);
            return;
          }
        }
      });

      this.addLog(`💵 ${payer.name} دفع $${paid}M لـ ${receiver.name}.`);
      window.cozyAudio && window.cozyAudio.playChime();
      this.selectedPayUids.clear();
      G.pending = null;
      this.afterPlay();
    },

    afterPlay() {
      if (this.checkWin()) {
        this.render();
        this.syncState();
        return;
      }
      if (this.G.playsLeft <= 0 && !this.G.pending) {
        this.endTurn();
        return;
      }
      this.render();
      this.syncState();
      this.maybeRunBot();
    },

    requestEndTurn() {
      if (!this.G || this.G.winner || this.G.pending) return;
      if (this.G.turn !== this.mySide()) return;
      this.endTurn();
    },

    endTurn() {
      const G = this.G;
      const curP = G.players[G.turn];
      // Trim hand to max 7 cards if needed
      while (curP.hand.length > 7) {
        G.discard.push(curP.hand.pop());
      }
      G.doubleRentActive = false;
      G.turn = this.otherSide(G.turn);
      G.playsLeft = 3;
      const nextP = G.players[G.turn];
      this.drawCards(G.turn, nextP.hand.length === 0 ? 5 : 2);
      this.addLog(`➡️ دور ${nextP.name} (سحب كروت).`);
      this.render();
      this.syncState();
      this.maybeRunBot();
    },

    // Smart Cozy Bot for Solo Mode (plays as Reem when offline!)
    maybeRunBot() {
      if (!this.isBotOpponent() || !this.G || this.G.winner) return;

      // Bot responds to pending JSN or Payment
      if (this.G.pending && this.G.pending.to === 'reem') {
        setTimeout(() => {
          if (!this.G || !this.G.pending || this.G.pending.to !== 'reem') return;
          if (this.G.pending.stage === 'jsn') {
            // Use JSN on Deal Breaker, Sly Deal, or high rent (>=4)
            const important = this.G.pending.kind !== 'pay' || this.G.pending.amount >= 4;
            this.respondJSN(important);
          } else if (this.G.pending.stage === 'pay') {
            const p = this.G.players.reem;
            const pick = [];
            let sum = 0;
            const bankSorted = [...p.bank].sort((a, b) => a.value - b.value);
            for (const c of bankSorted) {
              if (sum >= this.G.pending.amount) break;
              pick.push(c.uid); sum += c.value;
            }
            if (sum < this.G.pending.amount) {
              for (const col of Object.keys(p.props)) {
                for (const c of p.props[col]) {
                  if (sum >= this.G.pending.amount) break;
                  pick.push(c.uid); sum += (c.value || 1);
                }
              }
            }
            this.confirmPayment('reem', pick);
          }
        }, 700);
        return;
      }

      // Bot's own turn
      if (!this.G.pending && this.G.turn === 'reem') {
        setTimeout(() => {
          if (!this.G || this.G.winner || this.G.pending || this.G.turn !== 'reem') return;
          const bot = this.G.players.reem;
          if (bot.hand.length === 0 || this.G.playsLeft <= 0) {
            this.endTurn();
            return;
          }
          // Priority: Property -> Pass Go -> Birthday/Debt -> Rent -> Money
          const prop = bot.hand.find(c => c.type === 'property' || c.type === 'wild');
          if (prop) { this.playCard('reem', prop.uid, 'auto'); return; }
          const passGo = bot.hand.find(c => c.action === 'pass_go');
          if (passGo) { this.playCard('reem', passGo.uid, 'auto'); return; }
          const bday = bot.hand.find(c => c.action === 'birthday' || c.action === 'debt');
          if (bday) { this.playCard('reem', bday.uid, 'auto'); return; }
          const money = bot.hand.find(c => c.type === 'money');
          if (money) { this.playCard('reem', money.uid, 'bank'); return; }
          const bankable = bot.hand.find(c => c.value > 0);
          if (bankable) { this.playCard('reem', bankable.uid, 'bank'); return; }
          this.endTurn();
        }, 850);
      }
    },

    // =========================================================
    // COZY PIXEL UI RENDERER
    // =========================================================
    render() {
      const G = this.G;
      if (!G) return;
      const my = this.mySide();
      const opp = this.otherSide(my);
      const myP = G.players[my];
      const oppP = G.players[opp];

      // Status header
      const statusEl = document.getElementById('mdStatus');
      const endBtn = document.getElementById('btnMdEndTurn');
      if (G.winner) {
        statusEl.innerHTML = `🏆 <b>${G.players[G.winner].name}</b> كسب الماتش!`;
        endBtn.disabled = true;
      } else {
        const isMyTurn = G.turn === my && !G.pending;
        statusEl.innerHTML = `الدور على: <b>${G.players[G.turn].name}</b> • باقي <b>${G.playsLeft}</b> كروت • الكوتشينة: ${G.deck.length}`;
        endBtn.disabled = !isMyTurn;
      }

      // Render Opponent Board
      this.renderBoard('mdOppBoard', oppP, opp, false);
      // Render My Board
      this.renderBoard('mdMyBoard', myP, my, true);

      // Render Log
      const logEl = document.getElementById('mdLog');
      logEl.innerHTML = G.log.slice(0, 3).map(l => `<div class="md-log-line">${l}</div>`).join('');

      // Render Pending Prompt (Just Say No or Payment!)
      const promptEl = document.getElementById('mdPrompt');
      if (G.pending && G.pending.to === my) {
        promptEl.classList.remove('hidden');
        if (G.pending.stage === 'jsn') {
          promptEl.innerHTML = `
            <div class="md-prompt-text">⚡ ${G.players[G.pending.from].name} لعب <b>${G.pending.label}</b> ضدك! تستخدم كارت <b>"لأ يعني لأ! 🛑"</b>؟</div>
            <div class="md-prompt-btns">
              <button id="mdBtnUseJsn" class="btn-primary">🛑 إلغاء بالكارت!</button>
              <button id="mdBtnSkipJsn" class="btn-secondary">عدّيها</button>
            </div>`;
          document.getElementById('mdBtnUseJsn').onclick = () => this.respondJSN(true);
          document.getElementById('mdBtnSkipJsn').onclick = () => this.respondJSN(false);
        } else if (G.pending.stage === 'pay') {
          const allPayables = [...myP.bank];
          Object.values(myP.props).forEach(arr => allPayables.push(...arr));
          let selectedVal = 0;
          allPayables.forEach(c => { if (this.selectedPayUids.has(c.uid)) selectedVal += (c.value || 0); });
          const maxPossible = this.totalAssetsValue(my);
          const canConfirm = selectedVal >= G.pending.amount || selectedVal >= maxPossible;

          promptEl.innerHTML = `
            <div class="md-prompt-text">💸 مطلوب تدفع <b>$${G.pending.amount}M</b> (${G.pending.label}) — اخترت: <b>$${selectedVal}M</b></div>
            <div id="mdPayPickList" class="md-pay-list"></div>
            <button id="mdBtnConfirmPay" class="btn-primary" ${canConfirm ? '' : 'disabled'}>ادفع الآن 💵</button>`;
          const list = document.getElementById('mdPayPickList');
          allPayables.forEach(c => {
            const chip = document.createElement('button');
            chip.className = 'md-pay-chip' + (this.selectedPayUids.has(c.uid) ? ' selected' : '');
            chip.textContent = `${c.title} ($${c.value || 0}M)`;
            chip.onclick = () => {
              if (this.selectedPayUids.has(c.uid)) this.selectedPayUids.delete(c.uid);
              else this.selectedPayUids.add(c.uid);
              this.render();
            };
            list.appendChild(chip);
          });
          document.getElementById('mdBtnConfirmPay').onclick = () => this.confirmPayment(my, [...this.selectedPayUids]);
        }
      } else if (G.pending && G.pending.to !== my) {
        promptEl.classList.remove('hidden');
        promptEl.innerHTML = `<div class="md-prompt-text">⏳ مستني رد ${G.players[G.pending.to].name}...</div>`;
      } else {
        promptEl.classList.add('hidden');
      }

      // Render My Hand
      const handEl = document.getElementById('mdHand');
      handEl.innerHTML = '';
      const canPlay = !G.winner && !G.pending && G.turn === my && G.playsLeft > 0;
      myP.hand.forEach(card => {
        const el = document.createElement('div');
        const headerColor = card.type === 'money' ? '#3a7a47'
          : (card.type === 'property' || card.type === 'wild') ? (SETS[card.color]?.color || '#6e4c9e')
          : '#9e384b';
        el.className = 'md-card' + (canPlay ? ' playable' : '');
        el.innerHTML = `
          <div class="md-card-top" style="background:${headerColor}">
            <span class="md-val">$${card.value || 0}M</span>
            <span class="md-type">${card.type === 'money' ? 'فلوس' : card.type === 'action' ? 'أكشن' : 'عقار'}</span>
          </div>
          <div class="md-card-title">${card.title}</div>
          <div class="md-card-desc">${card.desc || (card.color && SETS[card.color] ? 'مجموعة ' + SETS[card.color].name : '')}</div>
          <div class="md-card-btns">
            ${card.type !== 'money' ? `<button class="md-mini-btn md-play-main" ${canPlay ? '' : 'disabled'}>العب</button>` : ''}
            ${card.value > 0 ? `<button class="md-mini-btn md-play-bank" ${canPlay ? '' : 'disabled'}>بنك</button>` : ''}
          </div>`;
        const mainBtn = el.querySelector('.md-play-main');
        if (mainBtn) mainBtn.onclick = () => this.playCard(my, card.uid, 'auto');
        const bankBtn = el.querySelector('.md-play-bank');
        if (bankBtn) bankBtn.onclick = () => this.playCard(my, card.uid, 'bank');
        handEl.appendChild(el);
      });
    },

    renderBoard(elId, p, side, isMe) {
      const el = document.getElementById(elId);
      const bankTotal = p.bank.reduce((a, c) => a + (c.value || 0), 0);
      const setsDone = this.countCompleteSets(side);

      let setsHtml = '';
      Object.keys(SETS).forEach(col => {
        const st = this.getSetStatus(p, col);
        if (st.list.length === 0) return;
        setsHtml += `
          <div class="md-set ${st.complete ? 'complete' : ''}" style="border-color:${SETS[col].color}">
            <div class="md-set-hdr" style="background:${SETS[col].color}">
              ${SETS[col].name} (${st.propCount}/${st.need}) ${st.complete ? '⭐' : ''}
            </div>
            <div class="md-set-cards">
              ${st.list.map(c => `<div class="md-prop-pill">${c.title}</div>`).join('')}
            </div>
          </div>`;
      });

      el.innerHTML = `
        <div class="md-player-bar">
          <b>${p.name} ${isMe ? '(أنت)' : ''}</b>
          <span>🏆 المجموعات الكاملة: <b>${setsDone}/3</b> • 💰 البنك: <b>$${bankTotal}M</b> • 🃏 في الإيد: ${p.hand.length}</span>
        </div>
        <div class="md-sets-row">${setsHtml || '<span class="md-empty">مفيش عقارات نازلة لسه...</span>'}</div>`;
    }
  };

  window.MonopolyDeal = MonopolyDeal;
})();
