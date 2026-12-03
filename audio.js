/**
 * audio.js - Motor de melodies dolces i cançons de bressol pures
 * Genera àudio real en memòria (WAV sense connexió) reproduït mitjançant
 * reproductor natiu <audio> + Media Session API perquè funcioni 100% sense
 * internet i NO s'apagui quan bloqueges la pantalla del mòbil.
 */

class CalmingAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.currentTrackIndex = 0;
    this.masterGain = null;
    this.volume = 0.85;
    this.sleepTimerTimeout = null;
    this.sleepTimerMinutes = 0;
    this.fadeInterval = null;

    // Reproductor principal d'àudio natiu (segueix sonant amb pantalla bloquejada)
    this.bgAudio = new Audio();
    this.bgAudio.loop = true;
    this.bgAudio.preload = 'auto';
    this.bgAudio.volume = this.volume;

    // Caché en memòria de les pistes sintetitzades en format WAV
    this.renderedTrackUrls = {};
    this.renderedNatureUrls = {};

    // Reproductors natius independents per a sons suaus de natura
    this.natureAudios = {
      wind: null,
      river: null,
      rain: null,
      crickets: null
    };

    // Callbacks opcionals de sincronització amb la UI
    this.onUiSync = null;

    // 6 Melodies musicals dolces i reconfortants
    this.tracks = [
      {
        id: 'capseta_fades',
        name: 'Capseta de Música de les Fades 🧚',
        tempoSec: 1.45,
        notes: [
          523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 523.25,
          698.46, 587.33, 659.25, 523.25, 587.33, 659.25, 587.33, 523.25
        ],
        chord: [130.81, 196.00, 261.63]
      },
      {
        id: 'bressol_brahms',
        name: 'El Somni del Petit Valent (Cançó de Bressol) 🌙',
        tempoSec: 1.5,
        notes: [
          659.25, 659.25, 783.99, 659.25, 659.25, 783.99, 659.25, 783.99,
          1046.50, 987.77, 880.00, 783.99, 587.33, 659.25, 698.46, 523.25
        ],
        chord: [174.61, 220.00, 261.63]
      },
      {
        id: 'arpa_estels',
        name: 'Arpa Màgica dels Estels 🌟',
        tempoSec: 1.25,
        notes: [
          349.23, 440.00, 523.25, 698.46, 880.00, 698.46, 523.25, 440.00,
          392.00, 493.88, 587.33, 783.99, 659.25, 523.25, 440.00, 392.00
        ],
        chord: [146.83, 220.00, 293.66]
      },
      {
        id: 'campanes_pau',
        name: 'L\'Escut de Llum: Bols Tibetans i Pau Daurada 🛡️',
        timbre: 'bowl',
        tempoSec: 2.5,
        stepBeats: [1, 1, 1, 1.5, 1, 1, 1, 1.5],
        // Escala de Re Major serena amb ressonància càlida de bol tibetà
        notes: [
          293.66, 440.00, 369.99, 587.33,
          493.88, 440.00, 369.99, 293.66
        ],
        chord: [146.83, 220.00, 293.66]
      },
      {
        id: 'meditacio_profunda',
        name: 'Núvol de Cotó: Bressol Celestial Suau ☁️',
        timbre: 'celesta',
        tempoSec: 1.15,
        stepBeats: [1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 2],
        // Vals mecedor 3/4 en Fa Major (Fa-La-Do) dolç i somiador
        notes: [
          349.23, 440.00, 523.25,
          698.46, 587.33, 523.25,
          466.16, 440.00, 392.00,
          440.00, 523.25, 349.23
        ],
        chord: [174.61, 220.00, 261.63]
      },
      {
        id: 'bosc_magic',
        name: 'El Bosc Màgic: Arpa dels Estels i Aigua 🌲',
        timbre: 'harp',
        tempoSec: 0.9,
        stepBeats: [1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2],
        // Arpa fluida en Sol Major / Mi menor pentatònica del bosc
        notes: [
          392.00, 493.88, 587.33, 783.99,
          659.25, 587.33, 493.88, 392.00,
          329.63, 392.00, 493.88, 659.25,
          587.33, 493.88, 440.00, 392.00
        ],
        chord: [196.00, 246.94, 293.66]
      }
    ];

    this.setupMediaSessionHandlers();
  }

  initContext() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setupMediaSessionHandlers() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => {
        if (!this.isPlaying) {
          this.playTrack(this.currentTrackIndex);
          if (this.onUiSync) this.onUiSync(true, this.tracks[this.currentTrackIndex]);
        }
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        this.stop();
        if (this.onUiSync) this.onUiSync(false, this.tracks[this.currentTrackIndex]);
      });
      navigator.mediaSession.setActionHandler('stop', () => {
        this.stop();
        if (this.onUiSync) this.onUiSync(false, this.tracks[this.currentTrackIndex]);
      });
    } catch (e) {}
  }

  updateMediaMetadata(title, subtitle = 'El Far de la Calma - Somnis per a l\'Eric') {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title,
        artist: subtitle,
        album: 'El Far de la Calma (Offline)'
      });
      navigator.mediaSession.playbackState = 'playing';
    } catch (e) {}
  }

  /**
   * Codifica un Float32Array (-1..1) en un Blob WAV de 16 bits sense compressió
   */
  encodeFloat32ToWavBlob(samples, sampleRate) {
    const numSamples = samples.length;
    const dataLength = numSamples * 2;
    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    const writeString = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);       // Subchunk1Size (16 per PCM)
    view.setUint16(20, 1, true);        // AudioFormat (1 = PCM)
    view.setUint16(22, 1, true);        // NumChannels (1 = mono)
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // ByteRate
    view.setUint16(32, 2, true);        // BlockAlign
    view.setUint16(34, 16, true);       // BitsPerSample
    writeString(36, 'data');
    view.setUint32(40, dataLength, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
      let s = samples[i];
      if (s > 1) s = 1;
      else if (s < -1) s = -1;
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }

    return new Blob([buffer], { type: 'audio/wav' });
  }

  /**
   * Sintetitza un bucle musical perfecte sense salts ni clics per a la pista triada
   */
  getOrRenderTrackUrl(track) {
    if (this.renderedTrackUrls[track.id]) {
      return this.renderedTrackUrls[track.id];
    }

    const sr = 22050;
    const baseStepSamples = Math.floor(track.tempoSec * sr);
    const beats = track.stepBeats || track.notes.map(() => 1);
    const noteStarts = [];
    let cursor = 0;
    for (let idx = 0; idx < track.notes.length; idx++) {
      noteStarts.push(cursor);
      cursor += Math.floor((beats[idx] || 1) * baseStepSamples);
    }

    const totalSamples = cursor;
    const samples = new Float32Array(totalSamples);
    const twoPi = Math.PI * 2;
    const timbre = track.timbre || 'celesta';

    // 1. Coixí harmònic càlid adaptat al timbre de la pista
    const totalDurationSec = totalSamples / sr;
    const padBaseAmp = timbre === 'bowl' ? 0.058 : (timbre === 'harp' ? 0.036 : 0.048);
    track.chord.forEach((freq) => {
      const exactFreq = Math.max(1, Math.round(freq * totalDurationSec)) / totalDurationSec;
      const amp = (padBaseAmp / track.chord.length) * 3;
      for (let i = 0; i < totalSamples; i++) {
        const t = i / sr;
        const swell = 0.72 + 0.28 * Math.sin(twoPi * (t / totalDurationSec) * 2);
        samples[i] += Math.sin(twoPi * exactFreq * t) * amp * swell;
      }
    });

    // 2. Notes segons el timbre propi de cada meditació ('celesta', 'bowl', 'harp')
    const noteDurSec = timbre === 'bowl' ? 4.8 : (timbre === 'harp' ? 2.2 : 2.8);
    const noteDurationSamples = Math.floor(noteDurSec * sr);
    const attackSec = timbre === 'bowl' ? 0.09 : (timbre === 'harp' ? 0.015 : 0.035);
    const attackSamples = Math.floor(attackSec * sr);
    const decayRate = timbre === 'bowl' ? 0.85 : (timbre === 'harp' ? 2.6 : 1.9);

    track.notes.forEach((freq, noteIdx) => {
      const startSample = noteStarts[noteIdx];
      for (let k = 0; k < noteDurationSamples; k++) {
        const tNote = k / sr;
        let env = 0;
        if (k < attackSamples) {
          env = k / attackSamples;
        } else {
          const decayTime = (k - attackSamples) / sr;
          env = Math.exp(-decayTime * decayRate);
        }

        let wave = 0;
        if (timbre === 'bowl') {
          // Bol tibetà càlid amb lleuger batement relaxant i harmònic greu
          wave = Math.sin(twoPi * freq * tNote) * 0.25 +
                 Math.sin(twoPi * (freq + 1.1) * tNote) * 0.09 +
                 Math.sin(twoPi * (freq * 0.5) * tNote) * 0.07 * Math.exp(-tNote * 0.5);
        } else if (timbre === 'harp') {
          // Arpa de fusta dolça amb harmònics càlids que s'apaguen suau
          wave = Math.sin(twoPi * freq * tNote) * 0.27 +
                 Math.sin(twoPi * (freq * 2) * tNote) * 0.075 * Math.exp(-tNote * 5.0) +
                 Math.sin(twoPi * (freq * 3) * tNote) * 0.025 * Math.exp(-tNote * 9.0);
        } else {
          // Celesta / capseta de música cristal·lina
          wave = Math.sin(twoPi * freq * tNote) * 0.26 +
                 Math.sin(twoPi * (freq * 2) * tNote) * 0.06 * Math.exp(-tNote * 3.5);
        }

        const targetIdx = (startSample + k) % totalSamples;
        samples[targetIdx] += wave * env;
      }
    });

    // Limitador suau de seguretat
    for (let i = 0; i < totalSamples; i++) {
      if (samples[i] > 0.85) samples[i] = 0.85;
      else if (samples[i] < -0.85) samples[i] = -0.85;
    }

    const blob = this.encodeFloat32ToWavBlob(samples, sr);
    const url = URL.createObjectURL(blob);
    this.renderedTrackUrls[track.id] = url;
    return url;
  }

  /**
   * Sintetitza un bucle perfecte sense clics per als sons relaxants de la natura
   */
  getOrRenderNatureUrl(type) {
    if (this.renderedNatureUrls[type]) {
      return this.renderedNatureUrls[type];
    }

    const sr = 22050;
    const durationSec = 8;
    const totalSamples = sr * durationSec;
    const raw = new Float32Array(totalSamples);

    // Soroll rosa base
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < totalSamples; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }

    // Filtratge passa-baix senzill segons el tipus
    const filtered = new Float32Array(totalSamples);
    let lp = 0;
    let lp2 = 0;
    const alpha = type === 'wind' ? 0.055 : (type === 'river' ? 0.16 : 0.22);
    const twoPi = Math.PI * 2;

    for (let i = 0; i < totalSamples; i++) {
      lp = lp + alpha * (raw[i] - lp);
      let val = lp;
      if (type === 'wind') {
        const mod = 0.55 + 0.45 * Math.sin(twoPi * (i / totalSamples));
        val = lp * mod * 0.95;
      } else if (type === 'river') {
        lp2 = lp2 + 0.04 * (raw[i] - lp2);
        const shimmer = 0.72 + 0.28 * Math.sin(twoPi * (i / totalSamples) * 3);
        val = (lp - lp2 * 0.75) * shimmer * 1.15;
      } else if (type === 'rain') {
        lp2 = lp2 + 0.03 * (raw[i] - lp2);
        val = (lp - lp2 * 0.5) * 0.85;
      }
      filtered[i] = val;
    }

    // Encreuament (crossfade) als extrems per garantir un bucle 100% invisible
    const fadeLen = Math.floor(0.8 * sr);
    const seamless = new Float32Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      seamless[i] = filtered[i];
    }
    for (let i = 0; i < fadeLen; i++) {
      const ratio = i / fadeLen;
      const tailIdx = totalSamples - fadeLen + i;
      seamless[i] = filtered[i] * ratio + filtered[tailIdx] * (1 - ratio);
    }

    const blob = this.encodeFloat32ToWavBlob(seamless, sr);
    const url = URL.createObjectURL(blob);
    this.renderedNatureUrls[type] = url;
    return url;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.bgAudio) {
      this.bgAudio.volume = this.volume;
    }
    ['wind', 'river', 'rain'].forEach(type => {
      if (this.natureAudios[type]) {
        this.natureAudios[type].volume = Math.min(1, this.volume * 0.7);
      }
    });
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.playTrack(this.currentTrackIndex);
      return true;
    }
  }

  playTrack(index) {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
    this.currentTrackIndex = (index + this.tracks.length) % this.tracks.length;
    const track = this.tracks[this.currentTrackIndex];

    const url = this.getOrRenderTrackUrl(track);
    if (this.bgAudio.src !== url) {
      this.bgAudio.src = url;
    }
    this.bgAudio.volume = this.volume;
    this.bgAudio.play().catch(e => {
      console.log('Nota reproducció àudio:', e);
    });

    this.isPlaying = true;
    this.updateMediaMetadata(track.name);
    if (this.onUiSync) this.onUiSync(true, track);
    return track;
  }

  nextTrack() {
    return this.playTrack(this.currentTrackIndex + 1);
  }

  stop() {
    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }
    if (this.bgAudio) {
      this.bgAudio.pause();
      try { this.bgAudio.currentTime = 0; } catch (e) {}
    }
    this.stopAllNatureSounds();
    this.isPlaying = false;
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = 'paused'; } catch (e) {}
    }
    if (this.onUiSync) this.onUiSync(false, this.tracks[this.currentTrackIndex]);
  }

  startWind() {
    this.startNatureAudio('wind');
  }

  startRiver() {
    this.startNatureAudio('river');
  }

  startCrickets() {
    this.stopNatureSound('crickets');
  }

  startRain() {
    this.startNatureAudio('rain');
  }

  startNatureAudio(type) {
    if (type === 'crickets') return;
    this.stopNatureSound(type);
    const url = this.getOrRenderNatureUrl(type);
    const audio = new Audio(url);
    audio.loop = true;
    audio.volume = Math.min(1, this.volume * 0.7);
    audio.play().catch(() => {});
    this.natureAudios[type] = audio;
  }

  stopNatureSound(type) {
    const audio = this.natureAudios[type];
    if (audio) {
      audio.pause();
      try { audio.currentTime = 0; } catch (e) {}
      this.natureAudios[type] = null;
    }
  }

  stopAllNatureSounds() {
    ['wind', 'river', 'crickets', 'rain'].forEach(type => this.stopNatureSound(type));
  }

  toggleNatureSound(type) {
    if (this.natureAudios[type]) {
      this.stopNatureSound(type);
      return false;
    } else {
      this.startNatureAudio(type);
      return true;
    }
  }

  isNatureSoundActive(type) {
    return !!this.natureAudios[type];
  }

  /**
   * Aplica automàticament l'ambientació musical i de natura segons la meditació triada
   */
  applyMeditationTheme(medId = 'cloud') {
    this.stopAllNatureSounds();

    if (medId === 'forest') {
      const idx = this.tracks.findIndex(t => t.id === 'bosc_magic');
      this.setVolume(0.85);
      this.playTrack(idx !== -1 ? idx : 0);
      this.startRiver();
    } else if (medId === 'shield') {
      const idx = this.tracks.findIndex(t => t.id === 'campanes_pau');
      this.setVolume(0.85);
      this.playTrack(idx !== -1 ? idx : 0);
    } else {
      // 'cloud' per defecte
      const idx = this.tracks.findIndex(t => t.id === 'meditacio_profunda');
      this.setVolume(0.85);
      this.playTrack(idx !== -1 ? idx : 0);
      this.startWind();
    }
  }

  playMeditationTrack() {
    const medIdx = this.tracks.findIndex(t => t.id === 'meditacio_profunda');
    this.setVolume(0.85);
    this.playTrack(medIdx !== -1 ? medIdx : 0);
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
      this.fadeOutAndStop(15);
    }, this.sleepTimerMinutes * 60 * 1000);
  }

  fadeOutAndStop(durationSec = 15) {
    if (!this.isPlaying) return;
    if (this.fadeInterval) clearInterval(this.fadeInterval);

    const startVol = this.volume;
    const steps = Math.max(10, durationSec * 2);
    let step = 0;

    this.fadeInterval = setInterval(() => {
      step++;
      const factor = Math.max(0, 1 - step / steps);
      const currentVol = startVol * factor;
      if (this.bgAudio) this.bgAudio.volume = currentVol;
      ['wind', 'river', 'rain'].forEach(t => {
        if (this.natureAudios[t]) this.natureAudios[t].volume = currentVol * 0.7;
      });
      if (step >= steps) {
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
        this.stop();
        this.volume = startVol; // Restaurar per a la propera sessió
      }
    }, 500);
  }

  /**
   * Campaneta suau per a les interaccions del joc
   */
  playSingleChime(freq) {
    this.initContext();
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.6);
  }
}

// Instància global
window.calmingAudio = new CalmingAudioEngine();
