/**
 * Venetian Chamber Music Synthesizer (Web Audio API)
 * Generates three lush, soothing classical European wedding movements
 * with zero reliance on external audio files.
 */
class VenetianMusicPlayer {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.trackIndex = 0;
    this.stepIndex = 0;
    this.timerId = null;
    this.volume = 0.42;

    this.tracks = [
      {
        title: 'Valzer sul Canal Grande',
        subtitle: 'Harp & Chamber Strings · Movement I',
        bpm: 96,
        notes: [
          [261.63, 329.63, 392.00], [392.00, 493.88], [329.63, 493.88],
          [293.66, 349.23, 440.00], [440.00, 523.25], [349.23, 523.25],
          [246.94, 293.66, 392.00], [392.00, 587.33], [329.63, 493.88],
          [261.63, 329.63, 523.25], [392.00, 659.25], [329.63, 523.25]
        ]
      },
      {
        title: 'Jardins de Lavande',
        subtitle: 'French Piano Nocturne · Movement II',
        bpm: 78,
        notes: [
          [233.08, 311.13, 466.16], [392.00, 587.33], [311.13, 466.16],
          [207.65, 261.63, 392.00], [349.23, 523.25], [261.63, 466.16],
          [196.00, 293.66, 392.00], [349.23, 587.33], [293.66, 466.16],
          [233.08, 349.23, 523.25], [392.00, 622.25], [311.13, 466.16]
        ]
      },
      {
        title: 'Chiaroscuro à Venise',
        subtitle: 'Celesta & Lagoon Aria · Movement III',
        bpm: 86,
        notes: [
          [196.00, 293.66, 493.88], [392.00, 587.33], [329.63, 493.88],
          [220.00, 329.63, 523.25], [440.00, 659.25], [392.00, 587.33],
          [246.94, 349.23, 587.33], [493.88, 783.99], [440.00, 659.25],
          [196.00, 293.66, 392.00], [587.33, 783.99], [493.88, 587.33]
        ]
      }
    ];

    this.bindUI();
    this.updateTrackDisplay();
  }

  ensureAudioContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;

    // Warm cathedral/palazzo echo delay
    const delay = this.ctx.createDelay();
    delay.delayTime.value = 0.34;
    const fb = this.ctx.createGain();
    fb.gain.value = 0.28;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;

    delay.connect(filter);
    filter.connect(fb);
    fb.connect(delay);
    delay.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    this.echoBus = delay;
  }

  playVoice(freq, duration, isBass = false) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = isBass ? 'sine' : 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const peak = isBass ? 0.16 : 0.085;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(peak * 0.45, now + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.value = isBass ? 0.15 : 0.22;

    osc.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.masterGain);
    if (this.echoBus) gain.connect(this.echoBus);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  tick() {
    if (!this.isPlaying) return;
    const track = this.tracks[this.trackIndex];
    const chord = track.notes[this.stepIndex % track.notes.length];
    const beatSec = 60 / track.bpm;

    chord.forEach((freq, idx) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playVoice(freq, beatSec * (idx === 0 ? 1.85 : 1.35), idx === 0);
      }, idx * 48);
    });

    this.stepIndex = (this.stepIndex + 1) % track.notes.length;
    const pct = ((this.stepIndex || track.notes.length) / track.notes.length) * 100;
    const fill = document.getElementById('music-progress-fill');
    const timeEl = document.getElementById('music-time');
    if (fill) fill.style.width = `${pct}%`;
    if (timeEl) {
      const secs = Math.round(this.stepIndex * beatSec);
      const mins = Math.floor(secs / 60);
      const rem = String(secs % 60).padStart(2, '0');
      timeEl.textContent = `${mins}:${rem}`;
    }

    this.timerId = setTimeout(() => this.tick(), beatSec * 1000);
  }

  toggle() {
    this.ensureAudioContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      this.tick();
    } else {
      clearTimeout(this.timerId);
    }
    this.updateTrackDisplay();
  }

  setTrack(idx) {
    this.trackIndex = idx;
    this.stepIndex = 0;
    this.updateTrackDisplay();
    if (this.isPlaying) {
      clearTimeout(this.timerId);
      this.tick();
    }
  }

  updateTrackDisplay() {
    const track = this.tracks[this.trackIndex];
    const titleEl = document.getElementById('music-title');
    const subEl = document.getElementById('music-subtitle');
    const dock = document.getElementById('music-dock');
    const playIcon = document.getElementById('music-play-icon');
    const navBtn = document.getElementById('nav-music-btn');

    if (titleEl) titleEl.textContent = track.title;
    if (subEl) subEl.textContent = track.subtitle;
    if (dock) dock.classList.toggle('is-playing', this.isPlaying);
    if (playIcon) {
      playIcon.innerHTML = this.isPlaying
        ? '<rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect>'
        : '<polygon points="7 4 20 12 7 20 7 4"></polygon>';
    }
    if (navBtn) {
      navBtn.textContent = this.isPlaying ? 'Sound: On' : 'Music';
    }

    document.querySelectorAll('.track-chip').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === this.trackIndex);
    });
  }

  bindUI() {
    const playBtn = document.getElementById('music-play-btn');
    const collapseBtn = document.getElementById('music-collapse-btn');
    const dock = document.getElementById('music-dock');
    const vol = document.getElementById('music-volume');
    const navBtn = document.getElementById('nav-music-btn');

    if (playBtn) playBtn.addEventListener('click', () => this.toggle());
    if (navBtn) navBtn.addEventListener('click', () => this.toggle());

    if (collapseBtn && dock) {
      if (window.innerWidth <= 640) {
        dock.classList.add('is-collapsed');
        collapseBtn.textContent = '+';
      }
      collapseBtn.addEventListener('click', () => {
        dock.classList.toggle('is-collapsed');
        collapseBtn.textContent = dock.classList.contains('is-collapsed') ? '+' : '−';
      });
    }

    if (vol) {
      vol.addEventListener('input', (e) => {
        this.volume = parseFloat(e.target.value);
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
        }
      });
    }

    document.querySelectorAll('.track-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.track, 10);
        this.setTrack(idx);
        if (!this.isPlaying) this.toggle();
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.VenetianMusic = new VenetianMusicPlayer();
});
