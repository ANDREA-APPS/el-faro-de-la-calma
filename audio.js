/**
 * audio.js - Motor de melodies dolces i cançons de bressol pures
 * Sense cap soroll blanc, sense xiulets ni ones estranyes.
 * 100% notes musicals pures estil capseta de música, celesta i arpa suau.
 */

class CalmingAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.currentTrackIndex = 0;
    this.masterGain = null;
    this.melodyTimer = null;
    this.padOscs = [];
    this.volume = 0.55;
    this.stepIndex = 0;
    this.sleepTimerTimeout = null;
    this.sleepTimerMinutes = 0;
    this.pinkNoiseBuffer = null;
    this.natureNodes = {
      wind: null,
      river: null,
      rain: null,
      crickets: null
    };

    // 4 Melodies musicals dolces i reconfortants en català
    this.tracks = [
      {
        id: 'capseta_fades',
        name: 'Capseta de Música de les Fades 🧚',
        tempo: 2200,
        // Melodia dolça de bressol pentatònica
        notes: [
          523.25, 523.25, 783.99, 783.99, 880.00, 880.00, 783.99,
          698.46, 698.46, 659.25, 659.25, 587.33, 587.33, 523.25,
          783.99, 783.99, 698.46, 698.46, 659.25, 659.25, 587.33
        ],
        chord: [130.81, 196.00, 261.63] // Do Major càlid
      },
      {
        id: 'bressol_brahms',
        name: 'El Somni del Petit Valent (Cançó de Bressol) 🌙',
        tempo: 2400,
        // Adaptació bressol clàssica suau
        notes: [
          659.25, 659.25, 783.99, 659.25, 659.25, 783.99, 659.25, 783.99,
          1046.50, 987.77, 880.00, 880.00, 783.99, 587.33, 659.25, 698.46,
          587.33, 587.33, 659.25, 698.46, 783.99, 880.00, 659.25, 523.25
        ],
        chord: [174.61, 220.00, 261.63] // Fa Major dolç
      },
      {
        id: 'arpa_estels',
        name: 'Arpa Màgica dels Estels 🌟',
        tempo: 1900,
        // Arpegi fluid d'arpa celestial
        notes: [
          349.23, 440.00, 523.25, 698.46, 880.00, 698.46, 523.25, 440.00,
          392.00, 493.88, 587.33, 783.99, 987.77, 783.99, 587.33, 493.88,
          329.63, 392.00, 523.25, 659.25, 783.99, 659.25, 523.25, 392.00
        ],
        chord: [146.83, 220.00, 293.66] // Re menor suau i reconfortant
      },
      {
        id: 'campanes_pau',
        name: 'Campanetes de la Lluna i Pau 🕊️',
        tempo: 2600,
        // Notes espaiades molt relaxants
        notes: [
          523.25, 659.25, 783.99, 880.00, 1046.50, 880.00, 783.99, 659.25,
          587.33, 783.99, 880.00, 1174.66, 880.00, 783.99, 587.33, 523.25
        ],
        chord: [130.81, 164.81, 196.00] // Do Major profund
      },
      {
        id: 'meditacio_profunda',
        name: 'Núvol de Cotó i Somnis Dolços (Meditació) 🌌',
        tempo: 3300,
        // Harmonia ultra-lenta, relaxant i càlida pentatònica
        notes: [
          392.00, 440.00, 523.25, 659.25, 783.99, 659.25, 523.25, 440.00,
          329.63, 392.00, 523.25, 659.25, 523.25, 392.00, 329.63, 261.63
        ],
        chord: [130.81, 164.81, 196.00, 261.63] // Do Major serè i profund
      },
      {
        id: 'bosc_magic',
        name: 'El Bosc Secret dels Estels: Brisa, Rierol i Pau 🌲🍃',
        tempo: 3200,
        // Melodia pentatònica de fusta, aigua i campanes del bosc
        notes: [
          329.63, 392.00, 440.00, 493.88, 587.33, 493.88, 440.00, 392.00,
          293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 246.94
        ],
        chord: [123.47, 164.81, 196.00, 246.94] // Mi menor 7 càlid i vegetal
      }
    ];
  }

  initContext() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  togglePlay() {
    this.initContext();
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.playTrack(this.currentTrackIndex);
      return true;
    }
  }

  playTrack(index) {
    this.initContext();
    this.stopCurrent();
    this.currentTrackIndex = (index + this.tracks.length) % this.tracks.length;
    const track = this.tracks[this.currentTrackIndex];

    this.startWarmPad(track.chord);
    this.startMelodySequence(track);

    this.isPlaying = true;
    return track;
  }

  nextTrack() {
    return this.playTrack(this.currentTrackIndex + 1);
  }

  stop() {
    this.stopCurrent();
    this.isPlaying = false;
  }

  stopCurrent() {
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    this.padOscs.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {}
    });
    this.padOscs = [];
    this.stepIndex = 0;
    this.stopAllNatureSounds();
  }

  /**
   * Generador de Soroll Rosa Calmat (Pink Noise) per a sons naturals orgànics
   */
  getPinkNoiseBuffer() {
    if (this.pinkNoiseBuffer && this.ctx) return this.pinkNoiseBuffer;
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 5; // 5 segons en bucle suau
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuffer = buffer;
    return this.pinkNoiseBuffer;
  }

  /**
   * 1. Brisa i Viatge entre les Fulles dels Arbres
   */
  startWind() {
    this.stopNatureSound('wind');
    this.initContext();
    const noiseBuf = this.getPinkNoiseBuffer();
    if (!noiseBuf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.1, this.ctx.currentTime);

    // LFO per mecer la brisa suaument
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(140, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.045, this.ctx.currentTime + 2.0);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start();
    lfo.start();

    this.natureNodes.wind = { src, filter, lfo, lfoGain, gain };
  }

  /**
   * 2. Rierol d'Aigua Cristal·lina sobre pedres
   */
  startRiver() {
    this.stopNatureSound('river');
    this.initContext();
    const noiseBuf = this.getPinkNoiseBuffer();
    if (!noiseBuf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    // Doble filtre de ressonància aquàtica
    const filter1 = this.ctx.createBiquadFilter();
    filter1.type = 'bandpass';
    filter1.frequency.setValueAtTime(680, this.ctx.currentTime);
    filter1.Q.setValueAtTime(2.2, this.ctx.currentTime);

    const filter2 = this.ctx.createBiquadFilter();
    filter2.type = 'bandpass';
    filter2.frequency.setValueAtTime(1250, this.ctx.currentTime);
    filter2.Q.setValueAtTime(2.5, this.ctx.currentTime);

    const lfo1 = this.ctx.createOscillator();
    lfo1.frequency.setValueAtTime(0.35, this.ctx.currentTime);
    const lfoGain1 = this.ctx.createGain();
    lfoGain1.gain.setValueAtTime(90, this.ctx.currentTime);
    lfo1.connect(lfoGain1);
    lfoGain1.connect(filter1.frequency);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.038, this.ctx.currentTime + 2.0);

    src.connect(filter1);
    src.connect(filter2);
    filter1.connect(gain);
    filter2.connect(gain);
    gain.connect(this.masterGain);

    src.start();
    lfo1.start();

    this.natureNodes.river = { src, filter1, filter2, lfo1, lfoGain1, gain };
  }

  /**
   * 3. Grills de Nit Suaus de l'Estiu
   */
  startCrickets() {
    this.stopNatureSound('crickets');
    this.initContext();

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(4350, this.ctx.currentTime);

    const mod = this.ctx.createOscillator();
    mod.frequency.setValueAtTime(3.6, this.ctx.currentTime);
    const modGain = this.ctx.createGain();
    modGain.gain.setValueAtTime(0.015, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.018, this.ctx.currentTime + 2.5);

    mod.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    mod.start();

    this.natureNodes.crickets = { osc, mod, gain };
  }

  /**
   * 4. Pluja Suau i Fina de Bosc
   */
  startRain() {
    this.stopNatureSound('rain');
    this.initContext();
    const noiseBuf = this.getPinkNoiseBuffer();
    if (!noiseBuf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, this.ctx.currentTime);

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(450, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 1.5);

    src.connect(highpass);
    highpass.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start();

    this.natureNodes.rain = { src, filter, highpass, gain };
  }

  stopNatureSound(type) {
    const node = this.natureNodes[type];
    if (!node) return;
    try {
      if (node.src && node.src.stop) node.src.stop();
      if (node.osc && node.osc.stop) node.osc.stop();
      if (node.lfo && node.lfo.stop) node.lfo.stop();
      if (node.mod && node.mod.stop) node.mod.stop();
    } catch(e) {}
    this.natureNodes[type] = null;
  }

  stopAllNatureSounds() {
    ['wind', 'river', 'crickets', 'rain'].forEach(type => this.stopNatureSound(type));
  }

  toggleNatureSound(type) {
    if (this.natureNodes[type]) {
      this.stopNatureSound(type);
      return false;
    } else {
      if (type === 'wind') this.startWind();
      else if (type === 'river') this.startRiver();
      else if (type === 'crickets') this.startCrickets();
      else if (type === 'rain') this.startRain();
      return true;
    }
  }

  isNatureSoundActive(type) {
    return !!this.natureNodes[type];
  }

  /**
   * Aplica automàticament l'ambientació musical i de natura segons la meditació triada
   */
  applyMeditationTheme(medId = 'cloud') {
    this.initContext();
    this.stopAllNatureSounds();

    if (medId === 'forest') {
      // 1. Melodia pentatònica de fusta i bosc
      const idx = this.tracks.findIndex(t => t.id === 'bosc_magic');
      this.playTrack(idx !== -1 ? idx : 0);
      this.setVolume(0.32);

      // 2. Activar simultàniament sons autèntics del bosc: Brisa, Rierol i Grills suaus
      this.startWind();
      this.startRiver();
      this.startCrickets();
    } else if (medId === 'cloud') {
      // Melodia mecedora de núvol
      const idx = this.tracks.findIndex(t => t.id === 'meditacio_profunda');
      this.playTrack(idx !== -1 ? idx : 0);
      this.setVolume(0.35);

      // Brisa suau del cel
      this.startWind();
    } else if (medId === 'shield') {
      // Campanetes de pau
      const idx = this.tracks.findIndex(t => t.id === 'campanes_pau');
      this.playTrack(idx !== -1 ? idx : 0);
      this.setVolume(0.35);

      // Brisa suau
      this.startWind();
    }
  }

  /**
   * Coixí harmònic pur (sons suaus de vellut per acompanyar)
   */
  startWarmPad(chordFreqs) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    chordFreqs.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine'; // Ona pura sense distorsió
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.02, now + 2.5); // Entrada molt suau

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      this.padOscs.push(osc, gain, filter);
    });
  }

  /**
   * Seqüenciador de la melodia de bressol
   */
  startMelodySequence(track) {
    this.stepIndex = 0;
    this.playBellNote(track.notes[0]);
    this.stepIndex = 1;

    this.melodyTimer = setInterval(() => {
      if (!this.isPlaying) return;
      const noteFreq = track.notes[this.stepIndex];
      this.playBellNote(noteFreq);
      this.stepIndex = (this.stepIndex + 1) % track.notes.length;
    }, track.tempo);
  }

  /**
   * Nota de campana/capseta de música cristal·lina i dolça
   */
  playBellNote(freq) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Envolupant acústic suau: atac ràpid i ressonància càlida
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    // Ressonància dolça subtil
    const overtone = this.ctx.createOscillator();
    const overGain = this.ctx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(0.012, now + 0.03);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc.connect(gain);
    gain.connect(this.masterGain);

    overtone.connect(overGain);
    overGain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);

    osc.stop(now + 2.7);
    overtone.stop(now + 1.2);
  }

  /**
   * Reprodueix directament la pista especial de meditació guiada
   */
  playMeditationTrack() {
    this.initContext();
    const medIdx = this.tracks.findIndex(t => t.id === 'meditacio_profunda');
    if (medIdx !== -1) {
      this.playTrack(medIdx);
    } else {
      this.playTrack(0);
    }
    this.setVolume(0.35); // Volum suau per acompanyar la veu
  }

  /**
   * Temporitzador de desconnexió suau per a dormir
   */
  setSleepTimer(minutes) {
    if (this.sleepTimerTimeout) {
      clearTimeout(this.sleepTimerTimeout);
      this.sleepTimerTimeout = null;
    }
    this.sleepTimerMinutes = parseInt(minutes, 10) || 0;
    if (this.sleepTimerMinutes <= 0) return;

    this.sleepTimerTimeout = setTimeout(() => {
      this.fadeOutAndStop(20);
    }, this.sleepTimerMinutes * 60 * 1000);
  }

  fadeOutAndStop(durationSec = 15) {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.setValueAtTime(this.volume, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + durationSec);
      setTimeout(() => {
        this.stop();
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        }
      }, durationSec * 1000);
    } catch(e) {
      this.stop();
    }
  }

  /**
   * Campaneta per a les interaccions del joc
   */
  playSingleChime(freq) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.7);
  }
}

// Instància global
window.calmingAudio = new CalmingAudioEngine();
