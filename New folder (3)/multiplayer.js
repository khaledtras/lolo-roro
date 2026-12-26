// Real-Time Online Co-op Engine for Khaled & Reem (PeerJS WebRTC — Zero Backend Needed!)

class CozyMultiplayer {
  constructor() {
    this.peer = null;
    this.conn = null;
    this.role = null; // 'host' (Khaled) | 'guest' (Reem)
    this.roomCode = null;
    this.connected = false;
    this.onStatus = () => {};
    this.onData = () => {};
    this.lastSend = 0;
  }

  makePeerId(code) {
    return `khaled-reem-cozy-home-2026-${String(code).trim()}`;
  }

  generateCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  isLibraryReady() {
    return typeof window.Peer !== 'undefined';
  }

  hostRoom(customCode) {
    if (!this.isLibraryReady()) {
      this.onStatus('error', 'تعذر تحميل خدمة الأونلاين — تأكد من اتصال الإنترنت.');
      return;
    }
    this.disconnect();
    this.role = 'host';
    this.roomCode = customCode || this.generateCode();
    this.onStatus('connecting', 'جاري فتح البيت أونلاين لريم...');

    this.peer = new Peer(this.makePeerId(this.roomCode));

    this.peer.on('open', () => {
      this.onStatus('waiting', `البيت مفتوح! كود الغرفة: ${this.roomCode}`);
    });

    this.peer.on('connection', (conn) => {
      if (this.conn) {
        try { this.conn.close(); } catch (_) {}
      }
      this.conn = conn;
      this.setupConn(conn);
    });

    this.peer.on('error', (err) => {
      if (err.type === 'unavailable-id') {
        // Retry with a fresh code automatically
        this.hostRoom(this.generateCode());
      } else {
        this.onStatus('error', 'حصل خطأ بسيط في الاتصال — جرب تاني.');
      }
    });
  }

  joinRoom(code) {
    if (!this.isLibraryReady()) {
      this.onStatus('error', 'تعذر تحميل خدمة الأونلاين — تأكد من اتصال الإنترنت.');
      return;
    }
    const clean = String(code || '').trim();
    if (!clean) {
      this.onStatus('error', 'اكتبي كود الغرفة الأول!');
      return;
    }
    this.disconnect();
    this.role = 'guest';
    this.roomCode = clean;
    this.onStatus('connecting', 'جاري الدخول لبيت خالد...');

    this.peer = new Peer();

    this.peer.on('open', () => {
      const conn = this.peer.connect(this.makePeerId(clean), { reliable: false });
      this.conn = conn;
      this.setupConn(conn);
    });

    this.peer.on('error', () => {
      this.onStatus('error', 'مش لاقي البيت بالكود ده — اتأكدي إن خالد فاتح البيت وبعتلك الكود الصح!');
    });
  }

  setupConn(conn) {
    conn.on('open', () => {
      this.connected = true;
      this.onStatus('connected', this.role === 'host' ? 'ريم دخلت البيت معاك! 🩷' : 'دخلتي البيت مع خالد! 💙');
    });

    conn.on('data', (data) => {
      if (data && typeof data === 'object') {
        this.onData(data);
      }
    });

    conn.on('close', () => {
      this.connected = false;
      this.onStatus('disconnected', 'الاتصال اتقفل — تقدروا تتصلوا تاني في أي وقت.');
    });

    conn.on('error', () => {
      this.connected = false;
      this.onStatus('error', 'انقطع الاتصال — جربوا تاني.');
    });
  }

  send(payload) {
    if (!this.connected || !this.conn || !this.conn.open) return;
    try {
      this.conn.send(payload);
    } catch (_) {}
  }

  sendThrottled(payload, minIntervalMs = 55) {
    const now = performance.now();
    if (now - this.lastSend < minIntervalMs) return;
    this.lastSend = now;
    this.send(payload);
  }

  getInviteUrl() {
    const base = window.location.origin + window.location.pathname;
    return `${base}?join=${encodeURIComponent(this.roomCode || '')}`;
  }

  disconnect() {
    this.connected = false;
    if (this.conn) {
      try { this.conn.close(); } catch (_) {}
      this.conn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
  }
}

window.cozyMP = new CozyMultiplayer();
