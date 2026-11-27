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
