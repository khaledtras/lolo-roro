// Cozy Procedural Web Audio Engine (House Lullaby + 3-Station Balcony Radio + SFX)
class CozyAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.musicTimer = null;
    this.noteIndex = 0;
    this.radioStation = 0; // 0 = Default Cozy Lullaby, 1 = Balcony Fairuz-style Breeze, 2 = Winter Waltz, 3 = Lo-Fi Night

    this.stations = [
      {
        name: '🎶 موسيقى البيت الهادية',
        tempo: 520,
        wave: 'sine',
        notes: [
          523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 0,
          440.00, 523.25, 659.25, 523.25, 392.00, 440.00, 523.25, 0,
          659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 0,
          440.00, 587.33, 523.25, 392.00, 523.25, 0, 392.00, 0
        ]
      },
      {
        name: '📻 إذاعة البلكونة — سهرة شتاء كلاسيك',
        tempo: 430,
        wave: 'triangle',
        // Warm Hijaz/Nostalgic Oriental-inspired gentle breeze melody
        notes: [
          440.00, 466.16, 554.37, 587.33, 554.37, 466.16, 440.00, 0,
          587.33, 659.25, 587.33, 554.37, 466.16, 440.00, 392.00, 0,
          440.00, 554.37, 587.33, 698.46, 659.25, 587.33, 554.37, 0,
          466.16, 554.37, 466.16, 440.00, 440.00, 0, 0, 0
        ]
      },
      {
        name: '📻 إذاعة البلكونة — أغنية رومانسية هادية',
        tempo: 480,
        wave: 'sine',
        // Warm romantic waltz feel
        notes: [
          392.00, 493.88, 587.33, 659.25, 587.33, 493.88,
          440.00, 523.25, 659.25, 783.99, 659.25, 523.25,
          493.88, 587.33, 739.99, 783.99, 739.99, 587.33,
          659.25, 587.33, 523.25, 493.88, 392.00, 0
        ]
      },
      {
        name: '📻 إذاعة البلكونة — نغمات اليانسون والليل',
        tempo: 390,
        wave: 'triangle',
        // Chill jazzy lo-fi night progression
        notes: [
          349.23, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 0,
          329.63, 392.00, 493.88, 587.33, 523.25, 493.88, 392.00, 0,
          293.66, 349.23, 440.00, 523.25, 493.88, 440.00, 349.23, 0,
          392.00, 493.88, 587.33, 659.25, 523.25, 0, 0, 0
        ]
      }
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.startMusic();
      this.playChime();
    } else {
      this.stopMusic();
    }
    return this.enabled;
  }

  enable() {
    if (!this.enabled) {
      this.enabled = true;
      this.ensureContext();
      this.startMusic();
    }
  }

  nextRadioStation() {
    this.enable();
    this.radioStation = (this.radioStation + 1) % this.stations.length;
    this.noteIndex = 0;
    this.stopMusic();
    this.playRadioClick();
    this.startMusic();
    return this.stations[this.radioStation].name;
  }

  startMusic() {
    if (this.musicTimer) return;
    const st = this.stations[this.radioStation];
    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.ctx) return;
      const cur = this.stations[this.radioStation];
      const freq = cur.notes[this.noteIndex % cur.notes.length];
      this.noteIndex++;
      if (freq > 0) {
        this.playTone(freq, 0.85, cur.wave, 0.032);
        if (this.noteIndex % 4 === 1) {
          this.playTone(freq / 2, 1.25, 'sine', 0.018);
        }
      }
    }, st.tempo);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playTone(freq, duration = 0.25, type = 'sine', volume = 0.06, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playRadioClick() {
    if (!this.enabled) return;
    this.ensureContext();
    this.playTone(220, 0.06, 'square', 0.035, 0);
    this.playTone(660, 0.14, 'sine', 0.045, 0.07);
  }

  playChime() {
    if (!this.enabled) return;
    this.ensureContext();
    this.playTone(587.33, 0.22, 'sine', 0.06, 0);
    this.playTone(783.99, 0.28, 'sine', 0.06, 0.09);
    this.playTone(1046.5, 0.42, 'sine', 0.055, 0.18);
  }

  playHug() {
    if (!this.enabled) return;
    this.ensureContext();
    this.playTone(523.25, 0.55, 'sine', 0.055, 0);
    this.playTone(659.25, 0.55, 'sine', 0.05, 0.07);
    this.playTone(783.99, 0.65, 'sine', 0.05, 0.14);
    this.playTone(1046.5, 0.8, 'triangle', 0.04, 0.21);
  }

  playMeow() {
    if (!this.enabled || !this.ctx) return;
    this.ensureContext();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(840, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playGiggle() {
    if (!this.enabled) return;
    this.ensureContext();
    this.playTone(784, 0.12, 'sine', 0.05, 0);
    this.playTone(988, 0.12, 'sine', 0.05, 0.09);
    this.playTone(1175, 0.18, 'sine', 0.05, 0.18);
  }

  playStep() {
    if (!this.enabled || !this.ctx) return;
    this.playTone(140 + Math.random() * 35, 0.045, 'triangle', 0.014, 0);
  }
}

window.cozyAudio = new CozyAudio();
