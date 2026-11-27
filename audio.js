/**
 * audio.js - Generador de música relajante y sonidos ambientales
 * Basado en Web Audio API: 100% nativo, sin archivos externos, funciona sin conexión.
 */

class CalmingAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.currentTrackIndex = 0;
    this.masterGain = null;
    this.currentNodes = [];
    this.chimeTimer = null;
    this.volume = 0.7;

    this.tracks = [
      {
        id: 'sea_breeze',
        name: 'Olas del Mar & Cúpula de Paz',
        desc: 'Rumor de olas suaves con notas tibias que calman el corazón'
      },
      {
        id: 'starlight_lullaby',
        name: 'Nana de las Estrellas Doradas',
        desc: 'Campanitas suaves de ensueño y acordes reconfortantes'
      },
      {
        id: 'heartbeat_shield',
        name: 'Abrazo Seguro & Respiración Serena',
        desc: 'Tono rítmico profundo y cálido que relaja el cuerpo'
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
    this.stopCurrentNodes();
    this.currentTrackIndex = (index + this.tracks.length) % this.tracks.length;
    const track = this.tracks[this.currentTrackIndex];

    switch (track.id) {
      case 'sea_breeze':
        this.startSeaBreeze();
        break;
      case 'starlight_lullaby':
        this.startStarlightLullaby();
        break;
      case 'heartbeat_shield':
        this.startHeartbeatShield();
        break;
      default:
        this.startSeaBreeze();
    }

    this.isPlaying = true;
    return track;
  }

  nextTrack() {
    return this.playTrack(this.currentTrackIndex + 1);
  }

  stop() {
    this.stopCurrentNodes();
    this.isPlaying = false;
  }

  stopCurrentNodes() {
    if (this.chimeTimer) {
      clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    this.currentNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {}
    });
    this.currentNodes = [];
  }

  // Pista 1: Olas del mar con acordes flotantes cálidos
  startSeaBreeze() {
    const t = this.ctx.currentTime;
    
    // Generador de ruido rosa/blanco para olas
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filtro paso bajo modulado lentamente para simular oleaje rítmico (olas de 8 seg)
    const waveFilter = this.ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.setValueAtTime(250, t);

    const waveGain = this.ctx.createGain();
    waveGain.gain.setValueAtTime(0.2, t);

    // LFO para modular la ola
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, t); // Una ola cada ~8.3 segundos
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(180, t);

    lfo.connect(waveFilter.frequency);
    whiteNoise.connect(waveFilter);
    waveFilter.connect(waveGain);
    waveGain.connect(this.masterGain);

    whiteNoise.start();
    lfo.start();
    this.currentNodes.push(whiteNoise, lfo, waveGain, waveFilter);

    // Acordes flotantes pacíficos (Frecuencias basadas en F - Do - La bemol - Mi bemol / 432 Hz)
    const baseFreqs = [174, 216, 258, 324]; // Tonos cálidos y relajantes
    baseFreqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      // Micro modulaciones para sonido sedoso
      const subtleLfo = this.ctx.createOscillator();
      subtleLfo.frequency.setValueAtTime(0.08 + idx * 0.02, t);
      const subtleGain = this.ctx.createGain();
      subtleGain.gain.setValueAtTime(0.02, t);

      oscGain.gain.setValueAtTime(0.035, t);
      subtleLfo.connect(oscGain.gain);

      osc.connect(oscGain);
      oscGain.connect(this.masterGain);

      osc.start();
      subtleLfo.start();
      this.currentNodes.push(osc, subtleLfo, oscGain);
    });
  }

  // Pista 2: Nana de las Estrellas Doradas (Campanitas tibias + pad armónico)
  startStarlightLullaby() {
    const t = this.ctx.currentTime;
    
    // Pad de ensueño en escala pentatónica mayor
    const chord = [196.00, 246.94, 293.66, 392.00]; // G mayor cálido
    chord.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(450, t);

      gain.gain.setValueAtTime(0.03, t);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      this.currentNodes.push(osc, filter, gain);
    });

    // Pequeñas campanitas o destellos de estrellas cada 3-5 segundos
    const starNotes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // Notas celestiales
    this.chimeTimer = setInterval(() => {
      if (!this.isPlaying) return;
      const noteFreq = starNotes[Math.floor(Math.random() * starNotes.length)];
      this.playSingleChime(noteFreq);
    }, 3800);
  }

  playSingleChime(freq) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Envolvente de campana suave
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 3.3);
  }

  // Pista 3: Latido protector y brisa tibia
  startHeartbeatShield() {
    const t = this.ctx.currentTime;

    // Tono profundo protector (432Hz fundamental en subarmónico 108Hz)
    const drone = this.ctx.createOscillator();
    const droneGain = this.ctx.createGain();
    drone.type = 'sine';
    drone.frequency.setValueAtTime(108, t);
    droneGain.gain.setValueAtTime(0.05, t);

    drone.connect(droneGain);
    droneGain.connect(this.masterGain);
    drone.start();
    this.currentNodes.push(drone, droneGain);

    // Armónico suave en quinta
    const fifth = this.ctx.createOscillator();
    const fifthGain = this.ctx.createGain();
    fifth.type = 'sine';
    fifth.frequency.setValueAtTime(162, t);
    fifthGain.gain.setValueAtTime(0.03, t);

    fifth.connect(fifthGain);
    fifthGain.connect(this.masterGain);
    fifth.start();
    this.currentNodes.push(fifth, fifthGain);

    // Pulso rítmico suave simulando latido materno tranquilo (60 bpm)
    this.chimeTimer = setInterval(() => {
      if (!this.isPlaying) return;
      this.playSoftHeartThump();
    }, 1800);
  }

  playSoftHeartThump() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(70, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.55);
  }
}

// Instancia global
window.calmingAudio = new CalmingAudioEngine();
