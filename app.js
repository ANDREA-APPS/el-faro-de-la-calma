/**
 * app.js - Lògica interactiva per a "El Far de la Calma"
 * Dissenyat per a co-regulació emocional, autoestima i calma nocturna en català.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicialitzar Cel Estrellat
  initStarrySky();

  // 2. Control d'Àudio Ambient
  initAudioControls();

  // 3. Navegació per Illes
  initNavigation();

  // 4. Mòdul de Nit (Viatge a la Barca de les Estrelles)
  initNightJourney();

  // 5. Mòdul d'Autoestima (El Far Interior & El Mirall Amic)
  initSelfEsteemModule();

  // 5.1 Mòdul del Poder de l'Encara (Mentalitat de Creixement)
  initGrowthMindsetModule();

  // 5.2 Mòdul del Capità Savi (Equip i Respecte)
  initTeamModule();

  // 5.3 Mòdul de la Brúixola de les Emocions
  initEmotionsModule();

  // 6. Mòdul del Volcà (Gestió de la Ràbia)
  initVolcanoModule();

  // 7. Mur de Superpoders
  initSuperpowersModule();

  // 7.1 Botons narradors per a infants que estan aprenent a llegir
  initCardNarrators();

  // 8. Modal SOS Mare
  initMamaSosModal();
});

/* ============================================================
   UTILITAT DE VEU PER A INFANTS QUE ESTAN APRENENT A LLEGIR
   ============================================================ */
let cachedVoices = [];
let activeSpeakingBtn = null;
let selectedVoiceName = localStorage.getItem('far_chosen_voice') || null;
let selectedMedEsVoiceName = localStorage.getItem('far_chosen_med_es_voice') || null;
let activeMedUtterance = null;

function isMaleVoice(voice) {
  if (!voice) return false;
  const name = voice.name.toLowerCase();
  return /(jordi|jorge|pau|enrique|david|manuel|diego|carlos|alvaro|miguel|pablo|raul|male|hombre|masculino|guy)/i.test(name);
}

function isSweetFemaleVoice(voice) {
  if (!voice) return false;
  const name = voice.name.toLowerCase();
  return /(montserrat|carme|joana|nuria|núria|laura|mònica|monica|helena|elena|lucia|lucía|carmen|paulina|paloma|alba|soledad|rosa|isabel|victoria|mar|ona|elvira|estrella|conchita|marisol|sofia|sofía|female|natural|neural|premium|enhanced|charlotte|google español)/i.test(name) && !isMaleVoice(voice);
}

function scoreSpanishMedVoice(v) {
  let score = 0;
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  if (lang.startsWith('es-es')) score += 25;
  else if (lang.startsWith('es')) score += 10;
  else return -1000;

  if (isMaleVoice(v)) score -= 200;
  if (/(natural|neural|enhanced|premium)/i.test(name)) score += 45;
  if (/(mónica|monica|elena|helena|lucía|lucia|laura|elvira|estrella|paloma|carmen|conchita|paulina|marisol|sofía|sofia|google español)/i.test(name)) score += 35;
  if (navigator.onLine === false && v.localService) score += 20;
  if (v.localService) score += 5;
  return score;
}

function getBestSpanishMeditationVoice(preferLocalOnly = false) {
  if (!('speechSynthesis' in window)) return null;
  if (!cachedVoices.length) cachedVoices = window.speechSynthesis.getVoices();
  const voices = cachedVoices;
  if (!voices || !voices.length) return null;

  if (!preferLocalOnly && selectedMedEsVoiceName) {
    const chosen = voices.find(v => v.name === selectedMedEsVoiceName && v.lang.toLowerCase().startsWith('es'));
    if (chosen) return chosen;
  }

  let esVoices = voices.filter(v => v.lang.toLowerCase().startsWith('es'));
  if (preferLocalOnly) {
    const localEs = esVoices.filter(v => v.localService);
    if (localEs.length) esVoices = localEs;
  }
  if (!esVoices.length) return getBestVoice('es');

  esVoices.sort((a, b) => scoreSpanishMedVoice(b) - scoreSpanishMedVoice(a));
  return esVoices[0] || null;
}

function updateMedEsVoiceDropdown() {
  const select = document.getElementById('medEsVoiceSelect');
  if (!select) return;
  if (!('speechSynthesis' in window)) {
    select.innerHTML = '<option value="">Síntesi de veu no disponible</option>';
    return;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || !voices.length) {
    select.innerHTML = '<option value="">Carregant veus en castellà...</option>';
    return;
  }

  let esVoices = voices.filter(v => v.lang.toLowerCase().startsWith('es'));
  if (!esVoices.length) esVoices = voices;
  esVoices.sort((a, b) => scoreSpanishMedVoice(b) - scoreSpanishMedVoice(a));

  const best = getBestSpanishMeditationVoice();
  const activeName = selectedMedEsVoiceName || (best ? best.name : '');

  select.innerHTML = '';
  esVoices.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.name;
    const isSweet = isSweetFemaleVoice(v);
    const offlineTag = v.localService ? 'Offline' : 'Red';
    opt.textContent = `${isSweet ? '🌸 ' : '🔹 '}${v.name} (${v.lang} · ${offlineTag})`;
    if (v.name === activeName) opt.selected = true;
    select.appendChild(opt);
  });
}

function refreshVoices() {
  if ('speechSynthesis' in window) {
    cachedVoices = window.speechSynthesis.getVoices();
    updateVoiceSelectorDropdown();
    updateMedEsVoiceDropdown();
  }
}

if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = refreshVoices;
  refreshVoices();
}

function getBestVoice(preferLang = 'ca') {
  if (!('speechSynthesis' in window)) return null;
  if (!cachedVoices.length) refreshVoices();
  const voices = cachedVoices;
  if (!voices || !voices.length) return null;

  // 1. Si la mare ha triat manualment una veu que existeix al dispositiu, mantenir-la
  if (selectedVoiceName) {
    const chosen = voices.find(v => v.name === selectedVoiceName);
    if (chosen) return chosen;
  }

  // 2. Si es demana català (idioma principal de l'app):
  if (preferLang === 'ca') {
    // a) Veu catalana dolça i femenina detectada
    const caSweet = voices.find(v => 
      (v.lang.toLowerCase().startsWith('ca') || /catal/i.test(v.name)) && 
      isSweetFemaleVoice(v)
    );
    if (caSweet) return caSweet;

    // b) Qualsevol veu catalana que no sigui masculina
    const caNonMale = voices.find(v => 
      (v.lang.toLowerCase().startsWith('ca') || /catal/i.test(v.name)) && 
      !isMaleVoice(v)
    );
    if (caNonMale) return caNonMale;

    // c) Qualsevol veu catalana existent
    const caAny = voices.find(v => 
      v.lang.toLowerCase().startsWith('ca') || /catal/i.test(v.name)
    );
    if (caAny) return caAny;

    // d) Si el dispositiu no té català, cercar veu materna dolça en espanyol
    const esSweet = voices.find(v => 
      v.lang.toLowerCase().startsWith('es') && 
      isSweetFemaleVoice(v)
    );
    if (esSweet) return esSweet;

    const esNonMale = voices.find(v => 
      v.lang.toLowerCase().startsWith('es') && 
      !isMaleVoice(v)
    );
    if (esNonMale) return esNonMale;
  }

  // 3. Si es demana espanyol específicament:
  if (preferLang === 'es') {
    const esSweet = voices.find(v => 
      v.lang.toLowerCase().startsWith('es') && 
      isSweetFemaleVoice(v)
    );
    if (esSweet) return esSweet;

    const esNonMale = voices.find(v => 
      v.lang.toLowerCase().startsWith('es') && 
      !isMaleVoice(v)
    );
    if (esNonMale) return esNonMale;

    const esAny = voices.find(v => v.lang.toLowerCase().startsWith('es'));
    if (esAny) return esAny;
  }

  return voices[0] || null;
}

function updateVoiceSelectorDropdown() {
  const select = document.getElementById('deviceVoiceSelect');
  if (!select) return;
  if (!('speechSynthesis' in window)) {
    select.innerHTML = '<option value="">Síntesi de veu no disponible</option>';
    return;
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices || !voices.length) {
    select.innerHTML = '<option value="">Carregant veus del dispositiu...</option>';
    return;
  }

  let available = voices.filter(v => v.lang.toLowerCase().startsWith('ca') || v.lang.toLowerCase().startsWith('es'));
  if (!available.length) available = voices;

  available.sort((a, b) => {
    const aSweet = isSweetFemaleVoice(a) ? 1 : 0;
    const bSweet = isSweetFemaleVoice(b) ? 1 : 0;
    if (bSweet !== aSweet) return bSweet - aSweet;
    const aMale = isMaleVoice(a) ? 1 : 0;
    const bMale = isMaleVoice(b) ? 1 : 0;
    return aMale - bMale;
  });

  const bestDefault = getBestVoice(localStorage.getItem('far_med_lang') || 'ca');
  const activeName = selectedVoiceName || (bestDefault ? bestDefault.name : '');

  select.innerHTML = '';
  available.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.name;
    const isSweet = isSweetFemaleVoice(v);
    const langBadge = v.lang.toLowerCase().startsWith('ca') ? 'Català' : (v.lang.toLowerCase().startsWith('es') ? 'Español' : v.lang);
    opt.textContent = `${isSweet ? '🌸 ' : '🔹 '}${v.name} (${langBadge}${isSweet ? ' - Dolça' : ''})`;
    if (v.name === activeName) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });
}

function initVoiceSelectorUI() {
  const select = document.getElementById('deviceVoiceSelect');
  const testBtn = document.getElementById('testVoiceBtn');
  if (!select) return;

  updateVoiceSelectorDropdown();

  select.addEventListener('change', (e) => {
    selectedVoiceName = e.target.value;
    localStorage.setItem('far_chosen_voice', selectedVoiceName);
    stopAllSpeech();
  });

  if (testBtn) {
    testBtn.addEventListener('click', () => {
      if (window.speechSynthesis && window.speechSynthesis.speaking && testBtn.classList.contains('speaking')) {
        stopAllSpeech();
        testBtn.classList.remove('speaking');
        testBtn.innerHTML = '▶️ Prova';
        return;
      }

      stopAllSpeech();
      const currentVoice = getBestVoice(localStorage.getItem('far_med_lang') || 'ca');
      const isEs = currentVoice && currentVoice.lang.toLowerCase().startsWith('es');
      const sampleText = isEs
        ? 'Hola Eric, cariño. Esta es mi voz dulce y tranquila. Te acompañaré a relajarte y tener unos sueños maravillosos.'
        : 'Hola Eric, carinyet. Aquesta és la meva veu dolça i tranquil·la. T\'acompanyaré a relaxar-te i tenir uns somnis màgics.';

      const utterance = new SpeechSynthesisUtterance(sampleText);
      if (currentVoice) utterance.voice = currentVoice;
      utterance.lang = currentVoice ? currentVoice.lang : 'ca-ES';
      utterance.rate = 0.73;
      utterance.pitch = 1.15; // To dolç i càlid matern
      utterance.volume = 0.42; // Volum calmat

      testBtn.classList.add('speaking');
      testBtn.innerHTML = '⏹️ Aturar';

      utterance.onend = () => {
        testBtn.classList.remove('speaking');
        testBtn.innerHTML = '▶️ Prova';
      };
      utterance.onerror = () => {
        testBtn.classList.remove('speaking');
        testBtn.innerHTML = '▶️ Prova';
      };

      window.speechSynthesis.speak(utterance);
    });
  }
}

function cleanTextForSpeech(text) {
  return text
    .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stopAllSpeech() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  if (activeSpeakingBtn) {
    const orig = activeSpeakingBtn.getAttribute('data-original-html');
    if (orig) activeSpeakingBtn.innerHTML = orig;
    activeSpeakingBtn.classList.remove('speaking');
    activeSpeakingBtn = null;
  }
  const testBtn = document.getElementById('testVoiceBtn');
  if (testBtn && testBtn.classList.contains('speaking')) {
    testBtn.classList.remove('speaking');
    testBtn.innerHTML = '▶️ Prova';
  }
}

function speakTextCalmly(rawText, onEnd, btnElement) {
  if (!('speechSynthesis' in window)) return;

  // Si premem el mateix botó que està parlant: ATURAR LA VEU (Funció apagar/toggle)
  if (activeSpeakingBtn && activeSpeakingBtn === btnElement && window.speechSynthesis.speaking) {
    stopAllSpeech();
    return;
  }

  // Aturar qualsevol altra veu activa prèvia
  stopAllSpeech();

  const text = cleanTextForSpeech(rawText);
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = getBestVoice('ca');
  if (voice) utterance.voice = voice;
  utterance.lang = voice ? voice.lang : 'ca-ES';
  utterance.rate = 0.74; // Ritme pausat i clar per a un infant
  utterance.pitch = 1.14; // To dolç i càlid matern (evita la gravetat robòtica)
  utterance.volume = 0.42; // Volum suau i calmat per no tapar la música ni sobresaltar

  if (btnElement) {
    activeSpeakingBtn = btnElement;
    if (!btnElement.getAttribute('data-original-html')) {
      btnElement.setAttribute('data-original-html', btnElement.innerHTML);
    }
    btnElement.classList.add('speaking');
    btnElement.innerHTML = '<span class="narrator-icon">⏹️</span> <span class="narrator-label">Aturar veu</span>';
  }

  utterance.onend = () => {
    stopAllSpeech();
    if (onEnd) onEnd();
  };

  utterance.onerror = () => {
    stopAllSpeech();
  };

  window.speechSynthesis.speak(utterance);
}

/* ============================================================
   1. CEL ESTRELLAT DINÀMIC
   ============================================================ */
function initStarrySky() {
  const container = document.getElementById('starsContainer');
  if (!container) return;
  const numStars = 60;
  for (let i = 0; i < numStars; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 3 + 1;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 85}%`;
    star.style.animationDelay = `${Math.random() * 4}s`;
    star.style.animationDuration = `${Math.random() * 3 + 2}s`;
    container.appendChild(star);
  }
}

/* ============================================================
   2. CONTROL D'ÀUDIO RELAXANT
   ============================================================ */
function initAudioControls() {
  const ambientBtn = document.getElementById('ambientSoundBtn');
  const audioBar = document.getElementById('audioBar');
  const togglePlayBtn = document.getElementById('togglePlayBtn');
  const nextTrackBtn = document.getElementById('nextSoundtrackBtn');
  const volumeSlider = document.getElementById('volumeSlider');
  const musicLabel = document.getElementById('musicLabel');
  const musicIcon = document.getElementById('musicIcon');
  const currentTrackName = document.getElementById('currentTrackName');

  function updateAudioUi(isPlaying, track) {
    if (isPlaying) {
      if (ambientBtn) ambientBtn.classList.add('playing');
      if (audioBar) audioBar.classList.remove('hidden');
      if (togglePlayBtn) togglePlayBtn.textContent = '⏸️';
      if (musicIcon) musicIcon.textContent = '🎶';
      if (musicLabel) musicLabel.textContent = 'Pausar';
      if (track && currentTrackName) currentTrackName.textContent = track.name;
    } else {
      if (ambientBtn) ambientBtn.classList.remove('playing');
      if (togglePlayBtn) togglePlayBtn.textContent = '▶️';
      if (musicIcon) musicIcon.textContent = '🎵';
      if (musicLabel) musicLabel.textContent = 'Música';
    }
  }

  if (window.calmingAudio) {
    window.calmingAudio.onUiSync = updateAudioUi;
  }

  ambientBtn.addEventListener('click', () => {
    const isPlaying = window.calmingAudio.togglePlay();
    const track = window.calmingAudio.tracks[window.calmingAudio.currentTrackIndex];
    updateAudioUi(isPlaying, track);
  });

  togglePlayBtn.addEventListener('click', () => {
    const isPlaying = window.calmingAudio.togglePlay();
    const track = window.calmingAudio.tracks[window.calmingAudio.currentTrackIndex];
    updateAudioUi(isPlaying, track);
  });

  nextTrackBtn.addEventListener('click', () => {
    const track = window.calmingAudio.nextTrack();
    updateAudioUi(true, track);
  });

  volumeSlider.addEventListener('input', (e) => {
    window.calmingAudio.setVolume(parseFloat(e.target.value));
  });
}

/* ============================================================
   3. NAVEGACIÓ ENTRE ILLES (PESTANYES)
   ============================================================ */
function initNavigation() {
  const navTabs = document.querySelectorAll('.nav-tab');
  const sections = document.querySelectorAll('.content-section');

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-target');
      
      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      sections.forEach(sec => {
        if (sec.id === targetId) {
          sec.classList.add('active');
        } else {
          sec.classList.remove('active');
        }
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   4. RITUAL NOCTURN (EL VIATGE DE LES ESTRELLES - MILLORAT)
   ============================================================ */

/* --- 4.1 BANC DE 31 FRASES DIÀRIES DE CONNEXIÓ (PAS 1) --- */
const DAILY_PHRASES = [
  {
    day: 1,
    ca: "Aquí estàs segur, amor meu. El dia ja s'ha acabat, res dolent pot passar. Jo estic amb tu, et cuido i t'estimo sempre.",
    es: "Aquí estás seguro, mi amor. El día ya ha terminado, nada malo puede pasar. Yo estoy contigo, te cuido y te quiero siempre."
  },
  {
    day: 2,
    ca: "M'encanta ser la teva mare. De tot l'univers sencer, el meu lloc preferit és aquí, al teu costat abraçats.",
    es: "Me encanta ser tu madre. De todo el universo entero, mi lugar favorito es aquí, a tu lado abrazados."
  },
  {
    day: 3,
    ca: "Avui has fet coses meravelloses, i encara que alguna hagi costat, el teu esforç val or. Estic molt orgullosa de tu.",
    es: "Hoy has hecho cosas maravillosas, y aunque algo haya costado, tu esfuerzo vale oro. Estoy muy orgullosa de ti."
  },
  {
    day: 4,
    ca: "No has de demostrar res per merèixer tot el meu amor. T'estimo simplement per ser tu, exactament com ets.",
    es: "No tienes que demostrar nada para merecer todo mi amor. Te quiero simplemente por ser tú, exactamente como eres."
  },
  {
    day: 5,
    ca: "Les pors es fan petites quan les abracem junts. Aquesta nit la teva única feina és descansar i somiar bonic.",
    es: "Los miedos se hacen pequeños cuando los abrazamos juntos. Esta noche tu único trabajo es descansar y soñar bonito."
  },
  {
    day: 6,
    ca: "El teu cor és valent, noble i ple de llum. Qualsevol ràbia o tristesa d'avui ja ha marxat amb les onades. Només queda pau.",
    es: "Tu corazón es valiente, noble y lleno de luz. Cualquier rabia o tristeza de hoy ya se fue con las olas. Solo queda paz."
  },
  {
    day: 7,
    ca: "Pots deixar anar tot el cansament del dia. Jo sóc el teu refugi ferm i la teva guardiana. Tanca els ullets tranquil.",
    es: "Puedes soltar todo el cansancio del día. Yo soy tu refugio firme y tu guardiana. Cierra los ojitos tranquilo."
  },
  {
    day: 8,
    ca: "Tots els errors d'avui són només passos per aprendre. Ets molt intel·ligent i el teu cervell és elàstic i poderós.",
    es: "Todos los errores de hoy son solo pasos para aprender. Eres muy inteligente y tu cerebro es elástico y poderoso."
  },
  {
    day: 9,
    ca: "Quan miro els teus ulls, veig un nen meravellós amb un futur brillant. Gràcies per omplir la meva vida de felicitat.",
    es: "Cuando miro tus ojos, veo a un niño maravilloso con un futuro brillante. Gracias por llenar mi vida de felicidad."
  },
  {
    day: 10,
    ca: "Aquesta nit la lluna vigila la teva finestra i les estrelles vetllen per tu. Res no et pot fer mal.",
    es: "Esta noche la luna vigila tu ventana y las estrellas velan por ti. Nada te puede hacer daño."
  },
  {
    day: 11,
    ca: "T'estimo quan estàs alegre, t'estimo quan estàs cansat i t'estimo quan t'enfades. El meu amor per tu no s'acaba mai.",
    es: "Te quiero cuando estás alegre, te quiero cuando estás cansado y te quiero cuando te enfadas. Mi amor por ti no se acaba nunca."
  },
  {
    day: 12,
    ca: "Ets el meu tresor més gran. Dorm tranquil sabent que demà tindrem una nova aventura junts.",
    es: "Eres mi mayor tesoro. Duerme tranquilo sabiendo que mañana tendremos una nueva aventura juntos."
  },
  {
    day: 13,
    ca: "Respira la calma de la nit. Deixa que el teu cos pesi suau sobre el llit com una ploma que aterra al bosc.",
    es: "Respira la calma de la noche. Deja que tu cuerpo pese suave sobre la cama como una pluma que aterriza en el bosque."
  },
  {
    day: 14,
    ca: "M'agrada molt com rius, com penses i com jugues. Ets un company d'equip increïble.",
    es: "Me gusta mucho cómo te ríes, cómo piensas y cómo juegas. Eres un compañero de equipo increíble."
  },
  {
    day: 15,
    ca: "A casa nostra només hi ha espai per a la cura, el respecte i la tendresa. Aquí ets lliure per ser feliç.",
    es: "En nuestra casa solo hay espacio para el cuidado, el respeto y la ternura. Aquí eres libre para ser feliz."
  },
  {
    day: 16,
    ca: "Cada batec del meu cor et diu el mateix: t'estimo, t'estimo, t'estimo. Fins a l'infinit i més enllà.",
    es: "Cada latido de mi corazón te dice lo mismo: te quiero, te quiero, te quiero. Hasta el infinito y más allá."
  },
  {
    day: 17,
    ca: "Avui has superat petits reptes amb paciència. Cada dia et fas més fort, més savi i més capaç.",
    es: "Hoy has superado pequeños retos con paciencia. Cada día te haces más fuerte, más sabio y más capaz."
  },
  {
    day: 18,
    ca: "Si sents alguna preocupació, dona-me-la a mi. Jo la guardo i la desfaig en polsim de llum màgic.",
    es: "Si sientes alguna preocupación, dámela a mí. Yo la guardo y la deshago en polvito de luz mágico."
  },
  {
    day: 19,
    ca: "Tens una llum única que il·lumina tothom qui et coneix. No deixis mai que ningú apagui el teu somriure.",
    es: "Tienes una luz única que ilumina a todos los que te conocen. No dejes nunca que nadie apague tu sonrisa."
  },
  {
    day: 20,
    ca: "Pots descansar del tot. No cal vigilar res, la mare està desperta vetllant per tu mentre t'adorms.",
    es: "Puedes descansar del todo. No hace falta vigilar nada, mamá está despierta velando por ti mientras te duermes."
  },
  {
    day: 21,
    ca: "Les coses difícils d'avui demà seran més fàcils. El descans de la nit cura i renova la teva energia.",
    es: "Las cosas difíciles de hoy mañana serán más fáciles. El descanso de la noche cura y renueva tu energía."
  },
  {
    day: 22,
    ca: "M'omple d'orgull veure com creixes i com aprens a compartir i estimar. Ets un gran líder del teu equip.",
    es: "Me llena de orgullo ver cómo creces y cómo aprendes a compartir y querer. Eres un gran líder de tu equipo."
  },
  {
    day: 23,
    ca: "El teu llit és una barqueta màgica que flota cap al país dels somnis dolços. Jo sóc el teu timó d'amor.",
    es: "Tu cama es un barquito mágico que flota hacia el país de los sueños dulces. Yo soy tu timón de amor."
  },
  {
    day: 24,
    ca: "Ets important, ets estimat i la teva veu sempre és escoltada amb atenció i afecte.",
    es: "Eres importante, eres querido y tu voz siempre es escuchada con atención y cariño."
  },
  {
    day: 25,
    ca: "Abraça el teu coixí com si fos un núvol suau. Deixa anar les mans, afluixa la cara i somriu en pau.",
    es: "Abraza tu almohada como si fuera una nube suave. Suelta las manos, afloja la cara y sonríe en paz."
  },
  {
    day: 26,
    ca: "Res del que hagi passat en el passat pot entrar a la nostra bombolla de pau. El nostre present és pur amor.",
    es: "Nada de lo que haya pasado en el pasado puede entrar en nuestra burbuja de paz. Nuestro presente es puro amor."
  },
  {
    day: 27,
    ca: "Dorm feliç sabent que cada matí quan obris els ulls, el primer que trobaràs serà la meva mirada d'amor.",
    es: "Duerme feliz sabiendo que cada mañana cuando abras los ojos, lo primero que encontrarás será mi mirada de amor."
  },
  {
    day: 28,
    ca: "Ets una barreja perfecta de tendresa, valentia i curiositat. No canviïs mai el teu cor noble.",
    es: "Eres una mezcla perfecta de ternura, valentía y curiosidad. No cambies nunca tu noble corazón."
  },
  {
    day: 29,
    ca: "La nit és un mantell càlid que ens convida a desconnectar. Estem junts i estem fora de perill.",
    es: "La noche es un manto cálido que nos invita a desconectar. Estamos juntos y estamos a salvo."
  },
  {
    day: 30,
    ca: "Gràcies per triar-me com a mare. Cada dia al teu costat és el millor regal de la meva vida.",
    es: "Gracias por elegirme como madre. Cada día a tu lado es el mejor regalo de mi vida."
  },
  {
    day: 31,
    ca: "Tanca els ullets lentament... Deixa't portar pel bressol de la música. Que tinguis somnis màgics, rei meu.",
    es: "Cierra los ojitos lentamente... Déjate llevar por el arrullo de la música. Que tengas sueños mágicos, mi rey."
  }
];

/* --- 4.2 GUIÓNS DE LES 3 MEDITACIONS GUIADES INFANTILS (PAS 3) --- */
const MEDITATION_SCRIPTS = {
  // 1. Núvol de Cotó (Inspirada en Miryam Domínguez / YouTube fRL0_96qcUs per a dormir ràpid)
  cloud: {
    titleCa: "El Viatge en el Núvol de Cotó ☁️🌙",
    titleEs: "El Viaje en la Nube de Algodón ☁️🌙",
    icon: "☁️🌙",
    es: [
      "Cierra los ojos despacito... y busca tu postura más cómoda en la cama, como si fueras un osito de peluche muy blandito.",
      "Siente cómo tu cuerpo se afloja sobre el colchón... suelto, calentito y en calma.",
      "Vamos a respirar juntos muy despacio... Toma aire suave por la nariz, imaginando que hueles una flor dulce...",
      "Y suelta el aire por la boca muy lento, como si soplaras una pequeña vela sin querer apagarla...",
      "Muy bien... Otra vez. Respira hondo inflando la barriga como un globo suave...",
      "Y suelta el aire despacito, dejando marchar todo el cansancio del día... Eso es... qué bien se siente.",
      "Imagina ahora que por la ventana entra volando una nube suave y esponjosa, hecha de puro algodón de azúcar blanco y brillante.",
      "Esta nube mágica se coloca justo al lado de tu cama... es suave, tibia y acogedora.",
      "Te subes a ella despacito y sientes lo blandita que es... es como una cuna mágica que te abraza.",
      "La nube empieza a flotar muy suavemente, meciéndote en el aire con un ritmo lento y tranquilo... de un lado a otro... despacio... despacio...",
      "Te eleva hacia el cielo de noche, donde brillan miles de estrellas amables que te sonríen y te saludan.",
      "Una estrella muy brillante y especial se acerca a tu nube... Es tu estrella guardiana.",
      "Tu estrella derrama sobre ti una lluvia de polvito de luz dorada, suave y calentito como una caricia.",
      "Este polvillo mágico acaricia primero la punta de tus pies y tus deditos... que se aflojan y se quedan calentitos y descansados.",
      "Sube suavemente por tus tobillos, tus piernas y tus rodillas... se vuelven pesadas, blanditas y flojas sobre la nube.",
      "La luz tibia acaricia tu barriga y tu pecho... que suben y bajan al compás lento de tu respiración... calma... paz...",
      "Pasa por tus hombros y baja por tus brazos hasta la palma de tus manos y la punta de tus dedos... sueltos y descansados como muñecos de trapo.",
      "Llega a tu cuello y a tu mandíbula... aflojando la boca y dibujando una pequeña sonrisa serena.",
      "Acaricia tus mejillas, tus párpados pesados que se cierran con dulzura... y tu frente... dejando tu cabecita llena de paz y estrellas.",
      "Todo tu cuerpo está flotando en puro descanso, desde los pies hasta la coronilla.",
      "La nube de algodón te arropa con una mantita mágica de estrellas y te mece en silencio.",
      "Aquí estás totalmente protegido. Mamá está a tu lado, cuidándote con todo su amor.",
      "No hay nada más que hacer... solo respirar... y dejarte llevar por el sueño.",
      "Duerme profundo, mi valiente... duerme en paz... felices sueños..."
    ],
    ca: [
      "Tanca els ulls a poc a poc... i busca la teva postura més còmoda al llit, com si fossis un osset de peluix molt tou.",
      "Sent com el teu cos s'afluixa sobre el matalàs... relaxat, calentet i en calma.",
      "Respirem plegats molt a poc a poc... Agafa aire suau pel nas, imaginant que sents l'olor d'una flor dolça...",
      "I treu l'aire per la boca molt lentament, com si bufessis una espelmeta sense voler apagar-la...",
      "Molt bé... Una altra vegada. Respira fondo inflant la panxa com un globus suau...",
      "I treu l'aire a poc a poc, deixant marxar tot el cansament del dia... Així és... que bé que s'està.",
      "Imagina ara que per la finestra entra volant un núvol suau i esponjós, fet de pur cotó de sucre blanc i brillant.",
      "Aquest núvol màgic es col·loca al costat del teu llit... és tou, tebi i acollidor.",
      "Hi puges a poc a poc i sents com n'és de suau... és com un bressol màgic que t'abraça.",
      "El núvol comença a flotar molt suaument, bressolant-te en l'aire amb un ritme lent i tranquil... d'un costat a l'altre... a poc a poc...",
      "T'eleva cap al cel de nit, on brillen milers d'estels amables que et somriuen i et saluden.",
      "Un estel molt brillant i especial s'apropa al teu núvol... És el teu estel guardià.",
      "El teu estel deixa caure sobre teu una pluja de polsim de llum daurada, suau i calentó com una carícia.",
      "Aquest polsim màgic acaricia primer la punta dels teus peus i els teus ditets... que s'afluixen i es queden calentets i descansats.",
      "Puja suaument pels teus turmells, les teves cames i els teus genolls... les cames es tornen feixugues, toves i relaxades sobre el núvol.",
      "La llum tèbia acaricia la teva panxa i el teu pit... que pugen i baixen al compàs lent de la teva respiració... calma... pau...",
      "Passa per les teves espatlles i baixa pels braços fins al palmell de les mans i la punta dels dits... tous com ninos de drap.",
      "Arriba al teu coll i a la teva mandíbula... afluixant la boca i dibuixant un petit somriure serè.",
      "Acaricia les teves galtes, les teves parpelles feixugues que es tanquen amb dolçor... i el teu front... deixant el teu cap ple de pau i d'estels.",
      "Tot el teu cos està flotant en pur descans, des dels peus fins al cap.",
      "El núvol de cotó t'arropa amb una manteta màgica d'estels i et bressola en silenci.",
      "Aquí estàs totalment protegit. La mare és al teu costat, cuidant-te amb tot el seu amor.",
      "No hi ha res més a fer... només respirar... i deixar-te portar pel son.",
      "Dorm profundament, valent meu... dorm en pau... dolços somnis..."
    ]
  },

  // 2. L'Escut de Llum i la Cúpula Daurada (Seguretat, protecció i calma)
  shield: {
    titleCa: "L'Escut de Llum i la Cúpula Daurada 🛡️✨",
    titleEs: "El Escudo de Luz y la Cúpula Dorada 🛡️✨",
    icon: "🛡️✨",
    es: [
      "Cierra suavemente los ojos. Respira lentamente... Siente tu cuerpo acogido y bien protegido.",
      "Vamos a crear juntos tu escudo mágico más poderoso.",
      "Toma aire despacio por la nariz... llenando tu corazón de valentía y serenidad.",
      "Y suelta el aire por la boca... dejando que tus músculos se aflojen.",
      "Imagina ahora una esfera de luz dorada en el centro de tu pecho. Es cálida, brillante y llena de amor.",
      "Con cada respiración, esa luz dorada crece y se expande suavemente alrededor de ti.",
      "Cubre tus sábanas, tu almohada y todo tu lecho, formando una cúpula luminosa e irrompible.",
      "Es un escudo mágico perfecto. Ningún miedo, ningún ruido ni ninguna rabia puede atravesarlo jamás.",
      "Todo lo que pertenece al día o al pasado se queda fuera. Dentro de la cúpula solo hay paz, silencio y ternura.",
      "Siente ahora tus pies... relajados y tibios dentro del escudo.",
      "Tus piernas pesan placenteramente sobre el colchón... no hay nada que correr.",
      "Tus brazos y tus manos descansan sueltos... suaves como plumas.",
      "Tus hombros se dejan caer... liberando cualquier carga del día.",
      "Tu frente se alisa, tus ojos descansan pesados y tranquilos.",
      "Dentro de este escudo de luz estás completamente a salvo. Mamá está aquí contigo, cuidándote siempre.",
      "La luz dorada te abraza con una calidez dulce que te llena de sueño y descanso.",
      "Respira una vez más... profundo y lento...",
      "Suelta el aire... y déjate caer en el sueño más reparador y feliz.",
      "Buenas noches, mi pequeño gran héroe. Duerme en paz."
    ],
    ca: [
      "Tanca suaument els ulls. Respira lentament... Sent el teu cos acollit i ben protegit.",
      "Crearem plegats el teu escut màgic més poderós.",
      "Agafa aire a poc a poc pel nas... omplint el teu cor de valentia i serenor.",
      "I treu l'aire per la boca... deixant que tots els teus músculs s'afluixin.",
      "Imagina ara una esfera de llum daurada al centre del teu pit. És càlida, brillant i plena d'amor.",
      "Amb cada respiració, aquesta llum daurada creix i s'expandeix suaument al teu voltant.",
      "Cobreix els teus llençols, el teu coixí i tot el vostre llit, formant una cúpula lluminosa i irrompible.",
      "És un escut màgic perfecte. Cap por, cap soroll ni cap ràbia pot travessar-lo mai.",
      "Tot el que pertany al dia o al passat es queda fora. A dins de la cúpula només hi ha pau, silenci i tendresa.",
      "Sent ara els teus peus... relaxats i tebis a dins de l'escut.",
      "Les teves cames pesen dolçament sobre el matalàs... no cal córrer enlloc.",
      "Els teus braços i les teves mans descansen lliures... suaus com plomes.",
      "Les teves espatlles es deixen caure... alliberant qualsevol càrrega del dia.",
      "El teu front s'allisa, els teus ulls descansen feixucs i tranquils.",
      "A dins d'aquest escut de llum estàs completament segur. La mare és aquí amb tu, cuidant-te sempre.",
      "La llum daurada t'abraça amb una calidesa dolça que t'omple de son i de descans.",
      "Respira una vegada més... fondo i lent...",
      "Treu l'aire... i deixa't caure en el son més reparador i feliç.",
      "Bona nit, el meu petit gran heroi. Dorm en pau."
    ]
  },

  // 3. El Bosc Màgic dels Estels i la Pau
  forest: {
    titleCa: "El Bosc Màgic dels Estels i la Pau 🌲🦌",
    titleEs: "El Bosque Mágico de las Estrellas y la Paz 🌲🦌",
    icon: "🌲🦌",
    es: [
      "Cierra los ojos despacio... Respira hondo y siente la tranquilidad de la noche.",
      "Imagina que estás caminando descalzo por un sendero de musgo verde, mullido y fresco.",
      "Es el bosque mágico de los sueños, un lugar secreto donde reina un silencio acogedor.",
      "El aire huele a pino dulce y a tierra limpia. Se siente tan refrescante y agradable...",
      "Entre las ramas de los árboles altos vuelan pequeñas luciérnagas doradas que iluminan tu camino con ternura.",
      "A lo lejos se escucha el rumor lejano y constante de un arroyo de agua clara... shhh... shhh...",
      "Miras a tu alrededor y ves a los animalitos del bosque descansando tranquilos.",
      "Un pequeño conejito duerme hecho una bolita bajo un helecho suave.",
      "Un cervatillo descansa la cabeza en el regazo de su mamá, protegido y calientito.",
      "Todos los seres del bosque ya han apagado sus ruidos y duermen en profunda paz.",
      "Llegas a un claro iluminado por la luz plateada de la luna llena.",
      "Allí hay una camita hecha de hojas suaves y flores de lavanda que desprenden un aroma que da mucho sueño.",
      "Te acuestas en ella y notas lo acogedora que es. Tu espalda se acomoda perfectamente.",
      "La luna baja suavemente una mantita hecha de luz tenue que te cubre hasta el cuello.",
      "Tus ojos pesan... tus manos descansan... tus piernas ya no quieren moverse.",
      "Estás conectado con la calma infinita de la naturaleza.",
      "Mamá está contigo, sosteniendo tu mano en este viaje de serenidad.",
      "Respira el aire puro del bosque... y déjate dormir plácidamente.",
      "Que la noche te regale los sueños más mágicos. Buenas noches, mi tesoro."
    ],
    ca: [
      "Tanca els ulls a poc a poc... Respira fondo i sent la tranquil·litat de la nit.",
      "Imagina que camines descalç per un senderol de molsa verda, tova i fresca.",
      "És el bosc màgic dels somnis, un indret secret on regna un silenci acollidor.",
      "L'aire fa olor de pi dolç i de terra neta. És tan refrescant i agradable...",
      "Entre les branques dels arbres alts volen petites cuquetes de llum daurada que il·luminen el teu camí amb tendresa.",
      "De lluny se sent el murmuri suau i constant d'un rierol d'aigua clara... xist... xist...",
      "Mires al teu voltant i veus els animalons del bosc descansant tranquils.",
      "Un petit conillet dorm fet una boleta sota una falguera tova.",
      "Un cérvol petit recolza el cap a la falda de la seva mare, protegit i calentó.",
      "Tots els habitants del bosc ja han aturat els seus passos i dormen en profunda pau.",
      "Arribes a una clariana il·luminada per la llum platejada de la lluna plena.",
      "Allà hi ha un llitet fet de fulles suaus i flors d'espígol que fan una olor que fa venir molta son.",
      "T'hi estires i sents com n'és d'acollidor. La teva esquena s'hi acomoda a la perfecció.",
      "La lluna fa baixar suaument una manteta de llum tènue que et cobreix fins al coll.",
      "Els teus ulls pesen... les teves mans descansen... les teves cames ja no es volen moure.",
      "Estàs connectat amb la calma infinita de la natura.",
      "La mare és amb tu, agafant la teva mà en aquest viatge de serenor.",
      "Respira l'aire pur del bosc... i deixa't adormir plàcidament.",
      "Que la nit et regali els somnis més màgics. Bona nit, tresor meu."
    ]
  }
};

/* --- BASE DE DADES INDEXEDDB PER A LA VEU REAL DE LA MARE --- */
const MOM_VOICE_DB = 'EricCalmVoiceDB';
const MOM_VOICE_STORE = 'moms_recordings';

function openMomVoiceDB() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    const req = indexedDB.open(MOM_VOICE_DB, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(MOM_VOICE_STORE)) {
        db.createObjectStore(MOM_VOICE_STORE, { keyPath: 'medId' });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = () => resolve(null);
  });
}

async function saveMomVoiceBlob(medId, blob, metadata = {}) {
  try {
    const db = await openMomVoiceDB();
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(MOM_VOICE_STORE, 'readwrite');
      const store = tx.objectStore(MOM_VOICE_STORE);
      store.put({
        medId,
        blob,
        sourceType: metadata.sourceType || 'recording',
        fileName: metadata.fileName || '',
        mimeType: blob.type || metadata.mimeType || 'audio/mpeg',
        date: Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch(e) {
    return false;
  }
}

async function getSavedAudioRecord(medId) {
  try {
    const db = await openMomVoiceDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(MOM_VOICE_STORE, 'readonly');
      const store = tx.objectStore(MOM_VOICE_STORE);
      const req = store.get(medId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch(e) {
    return null;
  }
}

async function getMomVoiceBlob(medId) {
  const rec = await getSavedAudioRecord(medId);
  return rec ? rec.blob : null;
}

async function deleteMomVoiceBlob(medId) {
  try {
    const db = await openMomVoiceDB();
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(MOM_VOICE_STORE, 'readwrite');
      const store = tx.objectStore(MOM_VOICE_STORE);
      store.delete(medId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch(e) {
    return false;
  }
}

const DEFAULT_MEDITATION_YOUTUBE = {
  cloud: 'https://www.youtube-nocookie.com/embed/fRL0_96qcUs?enablejsapi=1&rel=0',
  shield: 'https://www.youtube-nocookie.com/embed/fRL0_96qcUs?enablejsapi=1&rel=0',
  forest: 'https://www.youtube-nocookie.com/embed/fRL0_96qcUs?enablejsapi=1&rel=0'
};

function extractYouTubeEmbedUrl(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube-nocookie.com/embed/${match[2]}?enablejsapi=1&rel=0`;
  }
  if (url.includes('embed/')) return url;
  return null;
}

/* --- FUNCIÓ PRINCIPAL DEL RITUAL NOCTURN --- */
function initNightJourney() {
  const nextBtns = document.querySelectorAll('.next-step-btn');
  const prevBtns = document.querySelectorAll('.prev-step-btn');
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const stepContents = document.querySelectorAll('.step-content');

  function goToStep(stepNum) {
    stepIndicators.forEach(ind => {
      const s = parseInt(ind.getAttribute('data-step'), 10);
      if (s === stepNum) {
        ind.classList.add('active');
      } else if (s < stepNum) {
        ind.classList.add('completed');
        ind.classList.remove('active');
      } else {
        ind.classList.remove('active', 'completed');
      }
    });

    stepContents.forEach(content => {
      if (content.id === `nightStep${stepNum}`) {
        content.classList.add('active');
      } else {
        content.classList.remove('active');
      }
    });

    // Si sortim del pas 3, aturar la meditació guiada
    if (stepNum !== 3) {
      stopCurrentMeditationVoice();
    }

    // Activar música suau a partir del pas 2 si està apagada
    if (stepNum >= 2 && !window.calmingAudio.isPlaying) {
      window.calmingAudio.togglePlay();
      const track = window.calmingAudio.tracks[window.calmingAudio.currentTrackIndex];
      const ambientBtn = document.getElementById('ambientSoundBtn');
      const audioBar = document.getElementById('audioBar');
      const togglePlayBtn = document.getElementById('togglePlayBtn');
      const musicLabel = document.getElementById('musicLabel');
      const currentTrackName = document.getElementById('currentTrackName');
      if (ambientBtn) ambientBtn.classList.add('playing');
      if (audioBar) audioBar.classList.remove('hidden');
      if (togglePlayBtn) togglePlayBtn.textContent = '⏸️';
      if (musicLabel) musicLabel.textContent = 'Pausar';
      if (currentTrackName && track) currentTrackName.textContent = track.name;
    }
  }

  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const nextStep = parseInt(btn.getAttribute('data-next'), 10);
      goToStep(nextStep);
    });
  });

  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const prevStep = parseInt(btn.getAttribute('data-prev'), 10);
      goToStep(prevStep);
    });
  });

  stepIndicators.forEach(ind => {
    ind.addEventListener('click', () => {
      const step = parseInt(ind.getAttribute('data-step'), 10);
      goToStep(step);
    });
  });

  // Finalitzar Viatge Nocturn
  const finishNightBtn = document.getElementById('finishNightBtn');
  if (finishNightBtn) {
    finishNightBtn.addEventListener('click', () => {
      alert('🌟 Viatge nocturn completat! La música dolça es quedarà sonant suau per bressolar-vos. Que descansis molt bé, valent.');
      window.calmingAudio.setVolume(0.35);
    });
  }

  // Inicialitzar els 3 submòduls del Viatge Nocturn
  initDailyPhrasesSubmodule();
  initChestHistorySubmodule();
  initGuidedMeditationSubmodule();
}

/* ============================================================
   SUBMÒDUL 1: FRASES DIÀRIES VARIABLES DE CONNEXIÓ (PAS 1)
   ============================================================ */
let currentPhraseLang = localStorage.getItem('far_phrase_lang') || 'ca';
let currentPhraseIndex = (new Date().getDate() - 1) % DAILY_PHRASES.length;

function initDailyPhrasesSubmodule() {
  const phraseEl = document.getElementById('dailyGuidedPhrase');
  const badgeEl = document.getElementById('phraseDayBadge');
  const langCaBtn = document.getElementById('phraseLangBtnCa');
  const langEsBtn = document.getElementById('phraseLangBtnEs');
  const listenBtn = document.getElementById('listenPhraseBtn');
  const newPhraseBtn = document.getElementById('newPhraseBtn');

  if (!phraseEl) return;

  function updatePhraseDisplay() {
    const item = DAILY_PHRASES[currentPhraseIndex];
    if (!item) return;

    const dayNum = item.day || (currentPhraseIndex + 1);
    if (badgeEl) {
      badgeEl.textContent = currentPhraseLang === 'es' 
        ? `🌙 Frase de hoy (Día ${dayNum})`
        : `🌙 Frase d'avui (Dia ${dayNum})`;
    }

    const phraseText = currentPhraseLang === 'es' ? item.es : item.ca;
    phraseEl.textContent = `"${phraseText}"`;

    if (langCaBtn && langEsBtn) {
      if (currentPhraseLang === 'ca') {
        langCaBtn.classList.add('active');
        langEsBtn.classList.remove('active');
      } else {
        langEsBtn.classList.add('active');
        langCaBtn.classList.remove('active');
      }
    }
  }

  if (langCaBtn) {
    langCaBtn.addEventListener('click', () => {
      currentPhraseLang = 'ca';
      localStorage.setItem('far_phrase_lang', 'ca');
      updatePhraseDisplay();
    });
  }

  if (langEsBtn) {
    langEsBtn.addEventListener('click', () => {
      currentPhraseLang = 'es';
      localStorage.setItem('far_phrase_lang', 'es');
      updatePhraseDisplay();
    });
  }

  if (newPhraseBtn) {
    newPhraseBtn.addEventListener('click', () => {
      currentPhraseIndex = (currentPhraseIndex + 1) % DAILY_PHRASES.length;
      updatePhraseDisplay();
      if (window.calmingAudio) window.calmingAudio.playSingleChime(587.33);
    });
  }

  if (listenBtn) {
    listenBtn.addEventListener('click', () => {
      const item = DAILY_PHRASES[currentPhraseIndex];
      const textToSpeak = currentPhraseLang === 'es' ? item.es : item.ca;
      speakTextCalmly(textToSpeak, null, listenBtn);
    });
  }

  updatePhraseDisplay();
}

/* ============================================================
   SUBMÒDUL 2: HISTORIAL DEL COFRE DAURAT (PAS 2)
   ============================================================ */
function getChestHistory() {
  try {
    const raw = localStorage.getItem('far_historial_tresors');
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  return [];
}

function saveChestHistory(history) {
  try {
    localStorage.setItem('far_historial_tresors', JSON.stringify(history));
  } catch(e) {}
}

function initChestHistorySubmodule() {
  const saveGiftsBtn = document.getElementById('saveGiftsBtn');
  const chestFeedback = document.getElementById('chestFeedback');
  const openHistoryBtn = document.getElementById('openChestHistoryBtn');
  const historyModal = document.getElementById('chestHistoryModal');
  const closeHistoryBtn = document.getElementById('closeChestHistoryBtn');
  const closeHistoryFooterBtn = document.getElementById('closeChestHistoryFooterBtn');
  const countBadge = document.getElementById('chestCountBadge');
  const copyBtn = document.getElementById('copyMonthlyChestBtn');
  const filterTabs = document.querySelectorAll('.history-filter-tabs .filter-tab');

  const g1Input = document.getElementById('giftInput1');
  const g2Input = document.getElementById('giftInput2');
  const g3Input = document.getElementById('giftInput3');

  function updateCountBadge() {
    const history = getChestHistory();
    if (countBadge) {
      countBadge.textContent = `${history.length} ${history.length === 1 ? 'record' : 'records'}`;
    }
  }

  // Carregar els regals d'avui als inputs si ja s'havien guardat
  const todayStr = new Date().toISOString().slice(0, 10);
  const existingHistory = getChestHistory();
  const todayEntry = existingHistory.find(item => item.dateStr === todayStr);
  if (todayEntry && g1Input && g2Input && g3Input) {
    if (!g1Input.value && todayEntry.gifts[0]) g1Input.value = todayEntry.gifts[0];
    if (!g2Input.value && todayEntry.gifts[1]) g2Input.value = todayEntry.gifts[1];
    if (!g3Input.value && todayEntry.gifts[2]) g3Input.value = todayEntry.gifts[2];
  }

  updateCountBadge();

  // Guardar al Cofre Daurat
  if (saveGiftsBtn) {
    saveGiftsBtn.addEventListener('click', () => {
      const g1 = g1Input.value.trim();
      const g2 = g2Input.value.trim();
      const g3 = g3Input.value.trim();

      if (g1 || g2 || g3) {
        const history = getChestHistory();
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10);

        const optionsCa = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        const formattedCa = now.toLocaleDateString('ca-ES', optionsCa);
        const formattedEs = now.toLocaleDateString('es-ES', optionsCa);

        // Si ja existia entrada d'avui, actualitzar-la
        const existingIdx = history.findIndex(item => item.dateStr === dateStr);
        const newEntry = {
          id: existingIdx !== -1 ? history[existingIdx].id : Date.now(),
          dateStr: dateStr,
          timestamp: now.getTime(),
          formattedCa: formattedCa.charAt(0).toUpperCase() + formattedCa.slice(1),
          formattedEs: formattedEs.charAt(0).toUpperCase() + formattedEs.slice(1),
          gifts: [
            g1 || 'Un somriure càlid',
            g2 || 'Haver jugat i après',
            g3 || 'Dormir en pau fent un gran equip'
          ]
        };

        if (existingIdx !== -1) {
          history[existingIdx] = newEntry;
        } else {
          history.unshift(newEntry);
        }

        saveChestHistory(history);
        updateCountBadge();

        if (window.calmingAudio) window.calmingAudio.playSingleChime(783.99);

        chestFeedback.classList.remove('hidden');
        chestFeedback.textContent = '✨ Guardat al Cofre Daurat! Els vostres moments bonics il·luminen el vostre far.';
        setTimeout(() => {
          chestFeedback.classList.add('hidden');
        }, 4500);
      } else {
        alert('Escriviu almenys un moment bonic per guardar al vostre cofre màgic.');
      }
    });
  }

  // Gestió del Modal d'Historial
  function renderHistory(filter = 'all') {
    const container = document.getElementById('chestHistoryListContainer');
    const summaryText = document.getElementById('chestSummaryText');
    if (!container) return;

    const history = getChestHistory();
    const now = Date.now();
    const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
    const oneMonthMs = 31 * 24 * 60 * 60 * 1000;

    let filtered = history;
    if (filter === 'week') {
      filtered = history.filter(item => (now - item.timestamp) <= oneWeekMs);
    } else if (filter === 'month') {
      filtered = history.filter(item => (now - item.timestamp) <= oneMonthMs);
    }

    if (summaryText) {
      summaryText.textContent = history.length > 0
        ? `Ja teniu ${history.length} ${history.length === 1 ? 'nit de tresors guardada' : 'nits de tresors guardades'}! Cada record us recorda quant us estimeu.`
        : "Encara no heu guardat tresors. Escriviu les 3 coses boniques d'avui per començar el vostre llibre màgic!";
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="history-empty-state">
          <div class="history-empty-icon">✨🎁✨</div>
          <p>No hi ha records per a aquest període. Guardeu el moment d'avui per veure'l aquí!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(item => {
      const dateLabel = currentPhraseLang === 'es' ? (item.formattedEs || item.formattedCa) : item.formattedCa;
      return `
        <div class="history-day-card" data-id="${item.id}">
          <div class="history-day-header">
            <span class="history-day-date">📅 ${dateLabel}</span>
            <div class="history-day-actions">
              <button type="button" class="history-btn-narrate" data-narrate-gifts="${item.id}" title="Escoltar en veu alta">
                <span>🔊</span> <span>Escoltar</span>
              </button>
              <button type="button" class="history-btn-del" data-delete-gifts="${item.id}" title="Eliminar aquest dia">
                <span>🗑️</span>
              </button>
            </div>
          </div>
          <ul class="history-gifts-list">
            <li class="history-gift-item">
              <span class="history-gift-bullet">💛</span>
              <span><strong>La mare:</strong> ${escapeHtml(item.gifts[0])}</span>
            </li>
            <li class="history-gift-item">
              <span class="history-gift-bullet">⭐</span>
              <span><strong>L'Eric:</strong> ${escapeHtml(item.gifts[1])}</span>
            </li>
            <li class="history-gift-item">
              <span class="history-gift-bullet">🤝</span>
              <span><strong>El nostre equip:</strong> ${escapeHtml(item.gifts[2])}</span>
            </li>
          </ul>
        </div>
      `;
    }).join('');

    // Connectar botons narradors i d'eliminar de cada targeta
    container.querySelectorAll('.history-btn-narrate').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.getAttribute('data-narrate-gifts'), 10);
        const item = history.find(it => it.id === id);
        if (item) {
          const dateLabel = currentPhraseLang === 'es' ? (item.formattedEs || item.formattedCa) : item.formattedCa;
          const speech = currentPhraseLang === 'es'
            ? `Recuerdos del ${dateLabel}. Mamá dijo: ${item.gifts[0]}. Eric dijo: ${item.gifts[1]}. Como equipo: ${item.gifts[2]}.`
            : `Records del ${dateLabel}. La mare va dir: ${item.gifts[0]}. L'Eric va dir: ${item.gifts[1]}. Com a gran equip: ${item.gifts[2]}.`;
          speakTextCalmly(speech, null, btn);
        }
      });
    });

    container.querySelectorAll('.history-btn-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.getAttribute('data-delete-gifts'), 10);
        if (confirm('Voleu esborrar aquest dia del vostre llibre de records?')) {
          const newHistory = getChestHistory().filter(it => it.id !== id);
          saveChestHistory(newHistory);
          updateCountBadge();
          renderHistory(document.querySelector('.history-filter-tabs .filter-tab.active')?.getAttribute('data-filter') || 'all');
        }
      });
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  if (openHistoryBtn && historyModal) {
    openHistoryBtn.addEventListener('click', () => {
      historyModal.classList.remove('hidden');
      renderHistory('all');
    });
  }

  if (closeHistoryBtn && historyModal) {
    closeHistoryBtn.addEventListener('click', () => historyModal.classList.add('hidden'));
  }

  if (closeHistoryFooterBtn && historyModal) {
    closeHistoryFooterBtn.addEventListener('click', () => historyModal.classList.add('hidden'));
  }

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderHistory(tab.getAttribute('data-filter'));
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const history = getChestHistory();
      if (history.length === 0) {
        alert('Encara no hi ha records per copiar.');
        return;
      }
      let summary = "📖 ✨ EL NOSTRE GRAN LLIBRE DE TRESORS DAURATS ✨ 📖\n\n";
      history.forEach(item => {
        summary += `📅 ${item.formattedCa} / ${item.formattedEs}\n`;
        summary += `  💛 La mare: ${item.gifts[0]}\n`;
        summary += `  ⭐ L'Eric: ${item.gifts[1]}\n`;
        summary += `  🤝 Equip: ${item.gifts[2]}\n\n`;
      });
      navigator.clipboard.writeText(summary).then(() => {
        alert('📋 Resum de tresors copiat al porta-retalls! Ja el podeu enviar o guardar.');
      }).catch(() => {
        alert('No s\'ha pogut copiar directament.');
      });
    });
  }
}

/* ============================================================
   SUBMÒDUL 3: LES 3 MEDITACIONS GUIADES INFANTILS (PAS 3)
   ============================================================ */
let activeMeditationId = localStorage.getItem('far_active_med_id') || 'cloud'; // 'cloud', 'shield', 'forest'
if (!['cloud', 'shield', 'forest'].includes(activeMeditationId)) {
  activeMeditationId = 'cloud';
}
let activeMeditationLang = localStorage.getItem('far_med_lang') || 'es';
let currentMedMode = localStorage.getItem('far_med_mode_v2');
if (!currentMedMode || !['recorder', 'music-only', 'youtube'].includes(currentMedMode)) {
  currentMedMode = 'recorder'; // Per defecte 100% Sense Internet i amb suport de pantalla bloquejada
}
let meditationUtteranceIndex = 0;
let isMeditationRunning = false;
let meditationPauseTimer = null;
let savedAudioPresence = {};
let momAudioInstance = null;
let momAudioObjectUrl = null;
let momMediaRecorder = null;
let momAudioChunks = [];
let momRecordTimer = null;
let momRecordSeconds = 0;
let ytPlayer = null;
let isYtApiReady = false;

window.onYouTubeIframeAPIReady = function() {
  const frame = document.getElementById('meditationYoutubeFrame');
  if (frame && window.YT) {
    try {
      ytPlayer = new YT.Player('meditationYoutubeFrame', {
        events: {
          'onReady': () => { isYtApiReady = true; }
        }
      });
    } catch(e) {}
  }
};

function playYouTubeVideo() {
  if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
    try {
      ytPlayer.playVideo();
    } catch(e) {}
  }
  const frame = document.getElementById('meditationYoutubeFrame');
  if (frame && frame.contentWindow) {
    frame.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
  }
}

function pauseYouTubeVideo() {
  if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
    try {
      ytPlayer.pauseVideo();
    } catch(e) {}
  }
  const frame = document.getElementById('meditationYoutubeFrame');
  if (frame && frame.contentWindow) {
    frame.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
  }
}

function releaseMomAudioInstance() {
  if (momAudioInstance) {
    momAudioInstance.pause();
    try { momAudioInstance.currentTime = 0; } catch(e) {}
    momAudioInstance = null;
  }
  if (momAudioObjectUrl) {
    try { URL.revokeObjectURL(momAudioObjectUrl); } catch(e) {}
    momAudioObjectUrl = null;
  }
}

function stopCurrentMeditationVoice() {
  isMeditationRunning = false;
  if (meditationPauseTimer) {
    clearTimeout(meditationPauseTimer);
    meditationPauseTimer = null;
  }
  pauseYouTubeVideo();
  releaseMomAudioInstance();
  activeMedUtterance = null;

  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  const voiceIndicator = document.getElementById('voiceSpeakingIndicator');
  const playVoiceBtn = document.getElementById('playVoiceMeditationBtn');
  const stopVoiceBtn = document.getElementById('stopVoiceBtn');
  const playRecordBtn = document.getElementById('playMomRecordBtn');

  if (voiceIndicator) voiceIndicator.classList.add('hidden');
  if (playVoiceBtn) playVoiceBtn.classList.remove('hidden');
  if (stopVoiceBtn) stopVoiceBtn.classList.add('hidden');
  if (playRecordBtn) playRecordBtn.innerHTML = '▶️ Escoltar Àudio Guardat';

  // Retornar estils dels ítems de text
  document.querySelectorAll('.med-phrase-item').forEach(el => {
    el.classList.remove('active', 'completed');
  });
}

function setSavedAudioMediaSession(title, audioEl) {
  if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: title,
      artist: 'El Far de la Calma - Meditació Offline',
      album: 'Somnis per a l\'Eric'
    });
    navigator.mediaSession.playbackState = 'playing';
    navigator.mediaSession.setActionHandler('play', () => {
      if (audioEl) audioEl.play().catch(() => {});
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      if (audioEl) audioEl.pause();
    });
    navigator.mediaSession.setActionHandler('stop', () => {
      stopCurrentMeditationVoice();
    });
  } catch(e) {}
}

function initGuidedMeditationSubmodule() {
  const medCards = document.querySelectorAll('.meditation-cards-grid .med-card');
  const langEsBtn = document.getElementById('medVoiceLangEs');
  const langCaBtn = document.getElementById('medVoiceLangCa');
  const playBtn = document.getElementById('playVoiceMeditationBtn');
  const stopBtn = document.getElementById('stopVoiceBtn');
  const scriptContainer = document.getElementById('meditationScriptContainer');
  const progressText = document.getElementById('voiceProgressText');
  const visualIcon = document.getElementById('medVisualIcon');
  const stepTitle = document.getElementById('meditationStepTitle');
  const timerPills = document.querySelectorAll('.timer-pills .timer-pill');

  // Elements de Modes
  const modeTabs = document.querySelectorAll('.med-mode-tab');
  const modePanels = {
    youtube: document.getElementById('youtubePlayerCard'),
    recorder: document.getElementById('momRecorderCard'),
    'music-only': document.getElementById('musicOnlyCard')
  };

  // Elements de YouTube (Només s'inicialitza si l'usuària obre la pestanya YouTube)
  const ytFrame = document.getElementById('meditationYoutubeFrame');
  const ytInput = document.getElementById('customYoutubeInput');
  const saveYtBtn = document.getElementById('saveYoutubeBtn');
  const ytFeedback = document.getElementById('youtubeUrlFeedback');
  const playYoutubeDirectBtn = document.getElementById('playYoutubeDirectBtn');
  const ytDirectLink = document.getElementById('ytDirectLink');
  const ytDescBadge = document.getElementById('ytDescBadge');

  // Elements d'Àudio Propi Offline (Importar fitxer MP3 o Gravar Veu de la Mare)
  const importAudioBtn = document.getElementById('importAudioFileBtn');
  const importAudioInput = document.getElementById('importAudioFileInput');
  const mixBgMusicCheckbox = document.getElementById('mixBgMusicWithAudio');
  const enableMedSpokenCheckbox = document.getElementById('enableMedSpokenVoice');
  const medEsVoiceSelect = document.getElementById('medEsVoiceSelect');
  const testMedEsVoiceBtn = document.getElementById('testMedEsVoiceBtn');
  const startRecordBtn = document.getElementById('startMomRecordBtn');
  const stopRecordBtn = document.getElementById('stopMomRecordBtn');
  const playRecordBtn = document.getElementById('playMomRecordBtn');
  const deleteRecordBtn = document.getElementById('deleteMomRecordBtn');
  const recordStatusBanner = document.getElementById('momRecordingStatusText');
  const recordTimerSpan = document.getElementById('recordTimer');
  const recordFeedback = document.getElementById('momRecordFeedback');

  if (enableMedSpokenCheckbox) {
    const savedSpoken = localStorage.getItem('far_enable_med_spoken');
    if (savedSpoken !== null) {
      enableMedSpokenCheckbox.checked = savedSpoken === 'true';
    }
    enableMedSpokenCheckbox.addEventListener('change', () => {
      localStorage.setItem('far_enable_med_spoken', enableMedSpokenCheckbox.checked ? 'true' : 'false');
    });
  }

  updateMedEsVoiceDropdown();
  if (medEsVoiceSelect) {
    medEsVoiceSelect.addEventListener('change', (e) => {
      selectedMedEsVoiceName = e.target.value;
      localStorage.setItem('far_chosen_med_es_voice', selectedMedEsVoiceName);
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    });
  }

  if (testMedEsVoiceBtn) {
    testMedEsVoiceBtn.addEventListener('click', () => {
      if (!('speechSynthesis' in window)) return;
      if (window.speechSynthesis.speaking && testMedEsVoiceBtn.classList.contains('speaking')) {
        window.speechSynthesis.cancel();
        testMedEsVoiceBtn.classList.remove('speaking');
        testMedEsVoiceBtn.textContent = '▶️ Provar veu';
        return;
      }
      window.speechSynthesis.cancel();
      const v = getBestSpanishMeditationVoice();
      const u = new SpeechSynthesisUtterance('Hola Eric, cariño. Respira despacito... cierra los ojos y siente mucha paz.');
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'es-ES';
      u.rate = 0.76;
      u.pitch = 1.07;
      u.volume = 0.48;
      activeMedUtterance = u;
      testMedEsVoiceBtn.classList.add('speaking');
      testMedEsVoiceBtn.textContent = '⏹️ Aturar';
      u.onend = () => {
        testMedEsVoiceBtn.classList.remove('speaking');
        testMedEsVoiceBtn.textContent = '▶️ Provar veu';
      };
      u.onerror = () => {
        testMedEsVoiceBtn.classList.remove('speaking');
        testMedEsVoiceBtn.textContent = '▶️ Provar veu';
      };
      window.speechSynthesis.speak(u);
    });
  }

  if (mixBgMusicCheckbox) {
    const savedMix = localStorage.getItem(`far_mix_bg_${activeMeditationId}`);
    if (savedMix !== null) {
      mixBgMusicCheckbox.checked = savedMix === 'true';
    }
    mixBgMusicCheckbox.addEventListener('change', () => {
      localStorage.setItem(`far_mix_bg_${activeMeditationId}`, mixBgMusicCheckbox.checked ? 'true' : 'false');
    });
  }

  function syncMixToggleForCurrentMed(record) {
    if (!mixBgMusicCheckbox) return;
    const savedMix = localStorage.getItem(`far_mix_bg_${activeMeditationId}`);
    if (savedMix !== null) {
      mixBgMusicCheckbox.checked = savedMix === 'true';
    } else {
      // Si és un MP3 importat amb música pròpia, per defecte no barregem altra melodia; si és veu gravada, sí!
      mixBgMusicCheckbox.checked = !(record && record.sourceType === 'file');
    }
  }

  function setMeditationMode(mode) {
    if (!['recorder', 'music-only', 'youtube'].includes(mode)) {
      mode = 'recorder';
    }
    currentMedMode = mode;
    localStorage.setItem('far_med_mode_v2', mode);

    modeTabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-mode') === mode));
    Object.keys(modePanels).forEach(k => {
      if (modePanels[k]) {
        modePanels[k].classList.toggle('hidden', k !== mode);
        modePanels[k].classList.toggle('active', k === mode);
      }
    });

    const playBtnText = document.getElementById('voiceGuideBtnText');
    if (playBtnText) {
      if (mode === 'youtube') playBtnText.textContent = 'Posar Música i Guió del Vídeo';
      else if (mode === 'recorder') playBtnText.textContent = 'Començar Meditació Guiada';
      else playBtnText.textContent = 'Escoltar Veu Dolça + Música';
    }

    if (mode === 'youtube') {
      updateYouTubeFrame();
    }
  }

  modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-mode');
      if (mode) setMeditationMode(mode);
    });
  });

  function updateYouTubeFrame() {
    if (!ytFrame || currentMedMode !== 'youtube') return;
    const custom = localStorage.getItem(`far_yt_url_${activeMeditationId}`);
    const urlToUse = custom || DEFAULT_MEDITATION_YOUTUBE[activeMeditationId] || 'https://youtu.be/fRL0_96qcUs';
    const embed = extractYouTubeEmbedUrl(urlToUse);
    if (embed && ytFrame.getAttribute('src') !== embed) {
      ytFrame.src = embed;
    }
    if (ytInput) ytInput.value = urlToUse;
    if (ytDirectLink) ytDirectLink.href = urlToUse;
    if (ytDescBadge) {
      const descriptions = {
        cloud: '☁️ Opcional YouTube: El Viaje en la Nube de Algodón (Requereix Internet)',
        shield: '🛡️ Opcional YouTube: L\'Escut de Llum i Protecció (Enganxa un enllaç o usa Mode Offline)',
        forest: '🌲 Opcional YouTube: El Bosc Màgic dels Somnis (Enganxa un enllaç o usa Mode Offline)'
      };
      ytDescBadge.textContent = descriptions[activeMeditationId] || descriptions.cloud;
    }
  }

  if (playYoutubeDirectBtn) {
    playYoutubeDirectBtn.addEventListener('click', () => {
      startMeditation();
      playYouTubeVideo();
    });
  }

  if (saveYtBtn && ytInput) {
    saveYtBtn.addEventListener('click', () => {
      const url = ytInput.value.trim();
      if (!url) return;
      const embed = extractYouTubeEmbedUrl(url);
      if (embed) {
        localStorage.setItem(`far_yt_url_${activeMeditationId}`, url);
        if (ytFrame) ytFrame.src = embed;
        if (ytDirectLink) ytDirectLink.href = url;
        if (ytFeedback) {
          ytFeedback.textContent = '✨ Vídeo actualitzat correctament per a aquesta meditació!';
          ytFeedback.classList.remove('hidden');
          setTimeout(() => ytFeedback.classList.add('hidden'), 3500);
        }
      } else {
        alert('Si us plau, enganxa un enllaç vàlid de YouTube.');
      }
    });
  }

  async function checkMomRecordingStatus() {
    if (!recordStatusBanner) return;
    const record = await getSavedAudioRecord(activeMeditationId);
    savedAudioPresence[activeMeditationId] = !!(record && record.blob);
    const medTitle = MEDITATION_SCRIPTS[activeMeditationId] ? MEDITATION_SCRIPTS[activeMeditationId].titleCa : 'aquest conte';
    syncMixToggleForCurrentMed(record);

    if (record && record.blob) {
      if (record.sourceType === 'file') {
        const safeName = escapeHtml(record.fileName || 'Àudio propi importat');
        recordStatusBanner.innerHTML = `🎶 <strong>Cançó / Àudio propi guardat per a "${medTitle}":</strong> <em>${safeName}</em> (100% sense internet i amb pantalla bloquejada 🔒)`;
      } else {
        recordStatusBanner.innerHTML = `💖 <strong>Tens una gravació de la mare guardada per a "${medTitle}"!</strong> Sona sense internet i amb la pantalla bloquejada.`;
      }
      if (playRecordBtn) playRecordBtn.classList.remove('hidden');
      if (deleteRecordBtn) deleteRecordBtn.classList.remove('hidden');
      if (startRecordBtn) startRecordBtn.textContent = '🔄 Tornar a Gravar Veu';
    } else {
      recordStatusBanner.innerHTML = `🌙 <strong>"${medTitle}"</strong> està a punt amb la seva melodia pròpia + veu dolça guiada en castellà. També pots <em>importar un MP3</em> o <em>gravar la teva veu</em>!`;
      if (playRecordBtn) playRecordBtn.classList.add('hidden');
      if (deleteRecordBtn) deleteRecordBtn.classList.add('hidden');
      if (startRecordBtn) startRecordBtn.textContent = '🔴 Gravar la Meva Veu';
    }
  }

  if (importAudioBtn && importAudioInput) {
    importAudioBtn.addEventListener('click', () => {
      importAudioInput.value = '';
      importAudioInput.click();
    });

    importAudioInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const medTitle = MEDITATION_SCRIPTS[activeMeditationId] ? MEDITATION_SCRIPTS[activeMeditationId].titleCa : activeMeditationId;
      const ok = await saveMomVoiceBlob(activeMeditationId, file, {
        sourceType: 'file',
        fileName: file.name,
        mimeType: file.type
      });

      if (ok) {
        // Per defecte per a un MP3 complet, desactivar música extra perquè no es barregin dues melodies
        localStorage.setItem(`far_mix_bg_${activeMeditationId}`, 'false');
        if (mixBgMusicCheckbox) mixBgMusicCheckbox.checked = false;
        if (recordFeedback) {
          recordFeedback.textContent = `✅ "${file.name}" guardat a la memòria de "${medTitle}"! Ja es pot escoltar sense internet i amb la pantalla bloquejada.`;
          recordFeedback.classList.remove('hidden');
          setTimeout(() => recordFeedback.classList.add('hidden'), 6000);
        }
        await checkMomRecordingStatus();
      } else {
        alert('No s\'ha pogut guardar el fitxer d\'àudio a la memòria del navegador.');
      }
    });
  }

  if (startRecordBtn) {
    startRecordBtn.addEventListener('click', async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('El teu navegador no permet l\'enregistrament de micròfon.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        momAudioChunks = [];
        momMediaRecorder = new MediaRecorder(stream);
        momMediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) momAudioChunks.push(e.data);
        };
        momMediaRecorder.onstop = async () => {
          stream.getTracks().forEach(track => track.stop());
          clearInterval(momRecordTimer);
          const mime = momMediaRecorder.mimeType || 'audio/webm';
          const blob = new Blob(momAudioChunks, { type: mime });
          await saveMomVoiceBlob(activeMeditationId, blob, {
            sourceType: 'recording',
            fileName: 'Veu de la Mare',
            mimeType: mime
          });
          localStorage.setItem(`far_mix_bg_${activeMeditationId}`, 'true');
          if (mixBgMusicCheckbox) mixBgMusicCheckbox.checked = true;
          if (recordFeedback) {
            recordFeedback.textContent = '✅ Gravació guardada amb èxit! La teva veu dolça està llesta per a l\'Eric.';
            recordFeedback.classList.remove('hidden');
            setTimeout(() => recordFeedback.classList.add('hidden'), 4000);
          }
          await checkMomRecordingStatus();
          if (startRecordBtn) startRecordBtn.classList.remove('hidden');
          if (stopRecordBtn) stopRecordBtn.classList.add('hidden');
        };

        momMediaRecorder.start(250);
        momRecordSeconds = 0;
        if (recordTimerSpan) recordTimerSpan.textContent = '00:00';
        if (startRecordBtn) startRecordBtn.classList.add('hidden');
        if (stopRecordBtn) stopRecordBtn.classList.remove('hidden');
        if (recordStatusBanner) recordStatusBanner.innerHTML = '🔴 <strong>Enregistrant la teva veu...</strong> Parla a poc a poc amb el teu to dolç i tranquil habitual.';

        momRecordTimer = setInterval(() => {
          momRecordSeconds++;
          const mins = String(Math.floor(momRecordSeconds / 60)).padStart(2, '0');
          const secs = String(momRecordSeconds % 60).padStart(2, '0');
          if (recordTimerSpan) recordTimerSpan.textContent = `${mins}:${secs}`;
        }, 1000);
      } catch(err) {
        alert('No s\'ha pogut accedir al micròfon. Revisa que hagis concedit permisos al navegador.');
      }
    });
  }

  if (stopRecordBtn) {
    stopRecordBtn.addEventListener('click', () => {
      if (momMediaRecorder && momMediaRecorder.state !== 'inactive') {
        momMediaRecorder.stop();
      }
    });
  }

  if (playRecordBtn) {
    playRecordBtn.addEventListener('click', async () => {
      if (momAudioInstance && !momAudioInstance.paused) {
        releaseMomAudioInstance();
        playRecordBtn.innerHTML = '▶️ Escoltar Àudio Guardat';
        return;
      }
      const record = await getSavedAudioRecord(activeMeditationId);
      if (!record || !record.blob) return;
      releaseMomAudioInstance();
      momAudioObjectUrl = URL.createObjectURL(record.blob);
      momAudioInstance = new Audio(momAudioObjectUrl);
      const medTitle = MEDITATION_SCRIPTS[activeMeditationId] ? MEDITATION_SCRIPTS[activeMeditationId].titleCa : 'Meditació';
      setSavedAudioMediaSession(medTitle, momAudioInstance);
      momAudioInstance.play().catch(() => {});
      playRecordBtn.innerHTML = '⏹️ Aturar Reproducció';
      momAudioInstance.onended = () => {
        playRecordBtn.innerHTML = '▶️ Escoltar Àudio Guardat';
      };
      momAudioInstance.onerror = () => {
        playRecordBtn.innerHTML = '▶️ Escoltar Àudio Guardat';
      };
    });
  }

  if (deleteRecordBtn) {
    deleteRecordBtn.addEventListener('click', async () => {
      if (confirm('Vols esborrar aquest àudio guardat per poder-ne posar un altre?')) {
        releaseMomAudioInstance();
        localStorage.removeItem(`far_mix_bg_${activeMeditationId}`);
        await deleteMomVoiceBlob(activeMeditationId);
        await checkMomRecordingStatus();
      }
    });
  }

  function renderMeditationScript() {
    if (!scriptContainer) return;
    const medData = MEDITATION_SCRIPTS[activeMeditationId];
    if (!medData) return;

    const phrases = activeMeditationLang === 'es' ? medData.es : medData.ca;

    scriptContainer.innerHTML = phrases.map((phrase, idx) => {
      return `
        <div class="med-phrase-item" id="medPhrase_${idx}" data-idx="${idx}">
          <span class="phrase-idx-num">${idx + 1}.</span> <em>"${phrase}"</em>
        </div>
      `;
    }).join('');

    if (visualIcon && medData.icon) {
      visualIcon.textContent = medData.icon;
    }
  }

  function updateActiveCard() {
    medCards.forEach(card => {
      const id = card.getAttribute('data-med-id');
      if (id === activeMeditationId) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });

    const medData = MEDITATION_SCRIPTS[activeMeditationId];
    if (stepTitle && medData) {
      stepTitle.textContent = `Pas 3: ${activeMeditationLang === 'es' ? medData.titleEs : medData.titleCa}`;
    }
    if (visualIcon && medData && medData.icon) {
      visualIcon.textContent = medData.icon;
    }

    updateYouTubeFrame();
    checkMomRecordingStatus();
  }

  function updateLangButtons() {
    if (langEsBtn && langCaBtn) {
      if (activeMeditationLang === 'es') {
        langEsBtn.classList.add('active');
        langCaBtn.classList.remove('active');
      } else {
        langCaBtn.classList.add('active');
        langEsBtn.classList.remove('active');
      }
    }
  }

  medCards.forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-med-id');
      if (!id) return;
      const wasRunning = isMeditationRunning;
      stopCurrentMeditationVoice();
      activeMeditationId = id;
      localStorage.setItem('far_active_med_id', id);
      updateActiveCard();
      renderMeditationScript();
      if (window.calmingAudio) {
        window.calmingAudio.playSingleChime(659.25);
        if (window.calmingAudio.isPlaying || wasRunning) {
          window.calmingAudio.applyMeditationTheme(activeMeditationId);
          syncNaturePills();
        }
      }
    });
  });

  if (langEsBtn) {
    langEsBtn.addEventListener('click', () => {
      if (activeMeditationLang !== 'es') {
        stopCurrentMeditationVoice();
        activeMeditationLang = 'es';
        localStorage.setItem('far_med_lang', 'es');
        updateLangButtons();
        updateActiveCard();
        renderMeditationScript();
      }
    });
  }

  if (langCaBtn) {
    langCaBtn.addEventListener('click', () => {
      if (activeMeditationLang !== 'ca') {
        stopCurrentMeditationVoice();
        activeMeditationLang = 'ca';
        localStorage.setItem('far_med_lang', 'ca');
        updateLangButtons();
        updateActiveCard();
        renderMeditationScript();
      }
    });
  }

  function highlightPhraseAndBreath(idx, currentPhrase, phrasesLength, medData, labelPrefix = '') {
    document.querySelectorAll('.med-phrase-item').forEach((el, i) => {
      if (i === idx) {
        el.classList.add('active');
        el.classList.remove('completed');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else if (i < idx) {
        el.classList.remove('active');
        el.classList.add('completed');
      } else {
        el.classList.remove('active', 'completed');
      }
    });

    if (progressText && currentMedMode !== 'youtube') {
      progressText.textContent = `${labelPrefix}${medData.titleEs} · Paso ${idx + 1} de ${phrasesLength}`;
    }

    const breathCircle = document.getElementById('nightBreathCircle');
    const breathText = document.getElementById('nightBreathText');
    if (breathCircle && breathText) {
      const lower = currentPhrase.toLowerCase();
      if (lower.includes('toma aire') || lower.includes('agafa aire') || lower.includes('respira')) {
        breathCircle.style.transform = 'scale(1.55)';
        breathCircle.style.backgroundColor = 'rgba(255, 217, 102, 0.45)';
        breathText.textContent = activeMeditationLang === 'es' ? '🌸 Toma aire suave por la nariz...' : '🌸 Agafa aire suaument pel nas...';
      } else if (lower.includes('suelta el aire') || lower.includes('treu l\'aire')) {
        breathCircle.style.transform = 'scale(1)';
        breathCircle.style.backgroundColor = 'rgba(114, 239, 221, 0.3)';
        breathText.textContent = activeMeditationLang === 'es' ? '🍃 Suelta el aire muy despacio por la boca...' : '🍃 Treu l\'aire a poc a poc per la boca...';
      }
    }
  }

  function stepMeditationSilently() {
    const medData = MEDITATION_SCRIPTS[activeMeditationId];
    if (!medData) return;
    const phrases = activeMeditationLang === 'es' ? medData.es : medData.ca;

    if (!isMeditationRunning || meditationUtteranceIndex >= phrases.length) {
      if (!momAudioInstance || momAudioInstance.paused || momAudioInstance.ended) {
        finishMeditation();
      }
      return;
    }

    const currentPhrase = phrases[meditationUtteranceIndex];
    highlightPhraseAndBreath(meditationUtteranceIndex, currentPhrase, phrases.length, medData);

    meditationUtteranceIndex++;
    if (isMeditationRunning) {
      meditationPauseTimer = setTimeout(stepMeditationSilently, 8000);
    }
  }

  function stepMeditationWithSpanishVoice(forceLocalVoice = false) {
    const medData = MEDITATION_SCRIPTS[activeMeditationId];
    if (!medData) return;
    const esPhrases = medData.es; // Sempre narrem en castellà perquè soni dolç i clar

    if (!isMeditationRunning || meditationUtteranceIndex >= esPhrases.length) {
      finishMeditation();
      return;
    }

    const currentIdx = meditationUtteranceIndex;
    const spokenPhrase = esPhrases[currentIdx];
    const displayPhrases = activeMeditationLang === 'es' ? medData.es : medData.ca;
    const displayPhrase = displayPhrases[currentIdx] || spokenPhrase;

    highlightPhraseAndBreath(currentIdx, displayPhrase, esPhrases.length, medData, '🗣️ ');

    if (!('speechSynthesis' in window)) {
      stepMeditationSilently();
      return;
    }

    try {
      window.speechSynthesis.cancel();
    } catch(e) {}

    const utterance = new SpeechSynthesisUtterance(spokenPhrase);
    const voice = getBestSpanishMeditationVoice(forceLocalVoice || navigator.onLine === false);
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : 'es-ES';
    utterance.rate = 0.76;   // Ritme dolç, tranquil i pausat
    utterance.pitch = 1.07;  // To suau i càlid sense estridències
    utterance.volume = 0.42; // Veu suau perquè la melodia acaroni l'Eric

    activeMedUtterance = utterance;
    let handled = false;
    let safetyTimer = null;

    const scheduleNext = () => {
      if (handled) return;
      handled = true;
      if (safetyTimer) clearTimeout(safetyTimer);
      if (!isMeditationRunning) return;
      meditationUtteranceIndex++;
      // Pausa llarga i relaxant entre frases (més llarga en respiracions)
      const lower = spokenPhrase.toLowerCase();
      const pauseMs = (lower.includes('respira') || lower.includes('aire') || lower.includes('duerme')) ? 4800 : 3500;
      meditationPauseTimer = setTimeout(() => {
        if (isMeditationRunning) stepMeditationWithSpanishVoice(forceLocalVoice);
      }, pauseMs);
    };

    utterance.onend = scheduleNext;
    utterance.onerror = () => {
      if (handled) return;
      // Si falla una veu online sense internet, reintentar un cop amb veu local
      if (!forceLocalVoice) {
        handled = true;
        if (safetyTimer) clearTimeout(safetyTimer);
        stepMeditationWithSpanishVoice(true);
      } else {
        scheduleNext();
      }
    };

    // Temporitzador de seguretat per si algun navegador mòbil no dispara onend
    safetyTimer = setTimeout(scheduleNext, 18000);
    window.speechSynthesis.speak(utterance);
  }

  async function startMeditation() {
    stopCurrentMeditationVoice();
    isMeditationRunning = true;
    meditationUtteranceIndex = 0;

    if (playBtn) playBtn.classList.add('hidden');
    if (stopBtn) stopBtn.classList.remove('hidden');
    const voiceIndicator = document.getElementById('voiceSpeakingIndicator');
    if (voiceIndicator) voiceIndicator.classList.remove('hidden');

    const medData = MEDITATION_SCRIPTS[activeMeditationId] || MEDITATION_SCRIPTS.cloud;
    const medTitle = activeMeditationLang === 'es' ? medData.titleEs : medData.titleCa;
    const spokenEnabled = enableMedSpokenCheckbox ? enableMedSpokenCheckbox.checked : true;

    if (currentMedMode === 'youtube') {
      if (window.calmingAudio) {
        window.calmingAudio.applyMeditationTheme(activeMeditationId);
        syncNaturePills();
      }
      const vidCont = document.getElementById('meditationVideoContainer');
      if (vidCont) vidCont.scrollIntoView({ behavior: 'smooth', block: 'center' });
      playYouTubeVideo();
      if (progressText) {
        progressText.innerHTML = activeMeditationLang === 'es'
          ? '🎶 <strong>Música iniciada.</strong> Si tu móvil no reproduce el vídeo automáticamente, <em>¡toca la pantalla del vídeo arriba!</em>'
          : '🎶 <strong>Música dolça iniciada.</strong> Si el mòbil no arrenca el vídeo sol, <em>¡toca la pantalla del vídeo a dalt!</em>';
      }
      stepMeditationSilently();
    } else if (currentMedMode === 'recorder') {
      // Si sabem de forma síncrona que no hi ha MP3/gravació guardada, arranquem de seguida sense await perquè Safari/mòbil no perdi el gest d'usuari
      if (!savedAudioPresence[activeMeditationId]) {
        if (window.calmingAudio) {
          window.calmingAudio.applyMeditationTheme(activeMeditationId);
          window.calmingAudio.setVolume(0.78);
          syncNaturePills();
        }
        if (spokenEnabled) {
          stepMeditationWithSpanishVoice();
        } else {
          stepMeditationSilently();
        }
        return;
      }

      const record = await getSavedAudioRecord(activeMeditationId);
      const shouldMixMusic = mixBgMusicCheckbox ? mixBgMusicCheckbox.checked : true;

      if (record && record.blob) {
        if (window.calmingAudio) {
          if (shouldMixMusic) {
            window.calmingAudio.applyMeditationTheme(activeMeditationId);
            window.calmingAudio.setVolume(record.sourceType === 'file' ? 0.30 : 0.40);
            syncNaturePills();
          } else {
            window.calmingAudio.stop();
          }
        }

        momAudioObjectUrl = URL.createObjectURL(record.blob);
        momAudioInstance = new Audio(momAudioObjectUrl);
        momAudioInstance.loop = false;
        setSavedAudioMediaSession(medTitle, momAudioInstance);

        momAudioInstance.play().catch(e => {
          console.log('Error reproduint àudio guardat:', e);
        });

        momAudioInstance.onended = () => {
          if (isMeditationRunning) {
            if (window.calmingAudio && !window.calmingAudio.isPlaying) {
              window.calmingAudio.applyMeditationTheme(activeMeditationId);
              window.calmingAudio.setVolume(0.65);
              syncNaturePills();
            }
            finishMeditation();
          }
        };

        stepMeditationSilently();
      } else {
        // Sense MP3 ni gravació guardada encara -> música pròpia de la meditació + veu dolça pausada en castellà!
        if (window.calmingAudio) {
          window.calmingAudio.applyMeditationTheme(activeMeditationId);
          window.calmingAudio.setVolume(0.78);
          syncNaturePills();
        }
        if (spokenEnabled) {
          stepMeditationWithSpanishVoice();
        } else {
          stepMeditationSilently();
        }
      }
    } else {
      // Mode 'music-only' -> Veu Dolça en Castellà + Música Pròpia de la Meditació
      if (window.calmingAudio) {
        window.calmingAudio.applyMeditationTheme(activeMeditationId);
        window.calmingAudio.setVolume(0.78);
        syncNaturePills();
      }
      if (spokenEnabled) {
        stepMeditationWithSpanishVoice();
      } else {
        stepMeditationSilently();
      }
    }
  }

  function finishMeditation() {
    stopCurrentMeditationVoice();
    
    // Obtenir temporitzador seleccionat i deixar la música bressolant sense cap alerta que molesti el son
    const activeTimerPill = document.querySelector('.timer-pills .timer-pill.active');
    const mins = activeTimerPill ? parseInt(activeTimerPill.getAttribute('data-minutes'), 10) : 30;

    if (window.calmingAudio && typeof window.calmingAudio.setSleepTimer === 'function' && mins > 0) {
      window.calmingAudio.setSleepTimer(mins);
    }

    const voiceIndicator = document.getElementById('voiceSpeakingIndicator');
    if (voiceIndicator) voiceIndicator.classList.remove('hidden');

    if (progressText) {
      progressText.textContent = activeMeditationLang === 'es'
        ? '🌟 Meditación completada. La música dulce seguirá sonando suave hasta dormiros...'
        : '🌟 Meditació completada! La música dolça seguirà sonant suau per bressolar-vos...';
    }
  }

  if (playBtn) {
    playBtn.addEventListener('click', startMeditation);
  }

  if (stopBtn) {
    stopBtn.addEventListener('click', stopCurrentMeditationVoice);
  }

  // Sons relaxants de la natura (Brisa, Rierol, Pluja)
  const naturePills = document.querySelectorAll('.nature-sound-pills .nature-pill');

  function syncNaturePills() {
    if (!window.calmingAudio) return;
    naturePills.forEach(pill => {
      const type = pill.getAttribute('data-nature');
      if (typeof window.calmingAudio.isNatureSoundActive === 'function') {
        const isActive = window.calmingAudio.isNatureSoundActive(type);
        pill.classList.toggle('active', !!isActive);
      }
    });
  }

  naturePills.forEach(pill => {
    pill.addEventListener('click', () => {
      const type = pill.getAttribute('data-nature');
      if (window.calmingAudio && typeof window.calmingAudio.toggleNatureSound === 'function') {
        const active = window.calmingAudio.toggleNatureSound(type);
        pill.classList.toggle('active', active);
      }
    });
  });

  // Temporitzador de música
  timerPills.forEach(pill => {
    pill.addEventListener('click', () => {
      timerPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const mins = parseInt(pill.getAttribute('data-minutes'), 10);
      if (window.calmingAudio && typeof window.calmingAudio.setSleepTimer === 'function') {
        window.calmingAudio.setSleepTimer(mins);
      }
    });
  });

  // Botó d'emergència per actualitzar l'aplicació i netejar memòria cau
  const forceUpdateBtn = document.getElementById('forceUpdateAppBtn');
  if (forceUpdateBtn) {
    forceUpdateBtn.addEventListener('click', async () => {
      if (confirm('Vols recarregar l\'aplicació amb l\'última versió neta (v2.3.0)?')) {
        if ('serviceWorker' in navigator) {
          try {
            const registrations = await navigator.serviceWorker.getRegistrations();
            for (let reg of registrations) {
              await reg.unregister();
            }
          } catch(e) {}
        }
        if ('caches' in window) {
          try {
            const keys = await caches.keys();
            for (let key of keys) {
              await caches.delete(key);
            }
          } catch(e) {}
        }
        localStorage.removeItem('far_med_mode');
        localStorage.removeItem('far_med_mode_v2');
        window.location.reload(true);
      }
    });
  }

  setMeditationMode(currentMedMode);
  updateActiveCard();
  updateLangButtons();
  renderMeditationScript();
  syncNaturePills();
}

/* ============================================================
   5. MÒDUL D'AUTOESTIMA I "EL MIRALL AMIC"
   ============================================================ */
function initSelfEsteemModule() {
  const igniteBtn = document.getElementById('igniteBeaconBtn');
  const glowStatus = document.getElementById('beaconGlowStatus');
  const headerLighthouse = document.getElementById('headerLighthouse');

  if (igniteBtn) {
    igniteBtn.addEventListener('click', () => {
      glowStatus.classList.remove('hidden');
      headerLighthouse.classList.add('beacon-full-glow');
      igniteBtn.textContent = '💡 ¡El teu Far està Encès i Brillant!';
      igniteBtn.style.background = 'linear-gradient(135deg, #ffd166, #ff9f1c)';
      igniteBtn.style.color = '#1f1b24';
    });
  }

  const quizQuestions = [
    {
      question: '1. Quan estàs dibuixant o construint una torre de blocs i cau a terra... què sent el teu cor?',
      options: [
        {
          text: 'M\'enfado molt i sento que no en sé prou.',
          advice: 'És normal sentir ràbia o frustració! Però recorda: equivocar-se és l\'única manera que té el cervell per aprendre coses noves. Ets molt intel·ligent, només estàs entrenant!'
        },
        {
          text: 'Em molesta una mica, però respiro i ho torno a intentar.',
          advice: 'Quin superpoder de paciència que tens! Quan respires, el teu cervell es fa molt més fort.'
        },
        {
          text: 'Demano una abraçada a la mare i ho resolem plegats.',
          advice: 'Això és meravellós! Demanar ajuda i buscar refugi en la mare és de nens valents i savis.'
        }
      ]
    },
    {
      question: '2. Saps com d\'infinitament t\'estima la mare quan estàs enfadat, cansat o tens un dia difícil?',
      options: [
        {
          text: 'M\'estima sempre, al 100%, tots els dies del món!',
          advice: 'Exacte! L\'amor de la mare per tu és infinit i res de res a tot l\'univers el podrà canviar mai.'
        },
        {
          text: 'A vegades tinc por que es cansi de mi o s\'enfadi.',
          advice: 'Escolta bé el que et diu la mare: Encara que a vegades la mare posi límits ferms, MAI es cansa de tu. Sempre t\'estima amb tota la seva ànima. Ets el seu tresor més gran.'
        }
      ]
    },
    {
      question: '3. Si avui et mires al mirall màgic... quin nen hi veus?',
      options: [
        {
          text: 'Un nen valent, intel·ligent i amb moltes ganes de jugar.',
          advice: 'Això és el que ets! Tens una espurna única al món i el teu somriure omple de llum tota la casa.'
        },
        {
          text: 'Un nen que a vegades sent molta ràbia, però que té un cor molt noble.',
          advice: 'Ben cert! Tenir ràbia a dins no et fa un nen dolent. La ràbia només és una alarma que estem aprenent a domar plegats.'
        }
      ]
    },
    {
      question: '4. Què és el que més t\'agradaria recordar avui abans de dormir?',
      options: [
        {
          text: 'Que aquí a casa amb la mare estic completament segur.',
          advice: 'Estàs fora de perill. Qualsevol por del passat ja ha quedat enrere. La mare és el teu escut i aquí només hi ha amor i pau.'
        },
        {
          text: 'Que sóc un nen valuós i especial, exactament tal com sóc.',
          advice: 'Ets perfecte tal com ets! Amb els teus riures, les teves idees i el teu gran cor. Ets molt valuós.'
        }
      ]
    }
  ];

  let currentQuestionIndex = 0;
  const container = document.getElementById('selfEsteemQuizContainer');
  const resultBox = document.getElementById('quizResultBox');
  const restartBtn = document.getElementById('restartQuizBtn');

  function renderQuestion(index) {
    if (!container) return;
    if (index >= quizQuestions.length) {
      showQuizCompletion();
      return;
    }

    const q = quizQuestions[index];
    container.innerHTML = `
      <div class="quiz-step-card">
        <div class="quiz-question-number">Pregunta ${index + 1} de ${quizQuestions.length}</div>
        <h3 class="quiz-question-text">
          ${q.question}
          <button class="voice-mini-btn" id="readQuizQuestionBtn" title="Escolta la pregunta amb veu">🔊</button>
        </h3>
        <div class="quiz-options-list">
          ${q.options.map((opt, i) => `
            <button class="quiz-option-btn" data-opt-index="${i}">
              <span class="quiz-option-bullet">${String.fromCharCode(65 + i)}</span>
              <span class="quiz-option-label">${opt.text}</span>
            </button>
          `).join('')}
        </div>
        <div id="quizOptionFeedback" class="quiz-option-feedback hidden"></div>
        <div class="quiz-nav-row hidden" id="quizNavRow">
          <button id="nextQuizBtn" class="primary-btn">Continuar a la següent pregunta ✨</button>
        </div>
      </div>
    `;

    // Botó per escoltar la pregunta per veu (per a infants que aprenen a llegir)
    const readQBtn = container.querySelector('#readQuizQuestionBtn');
    if (readQBtn) {
      readQBtn.addEventListener('click', () => {
        const speech = `${q.question}. Opció A: ${q.options[0].text}. Opció B: ${q.options[1].text}.${q.options[2] ? ' Opció C: ' + q.options[2].text : ''}`;
        speakTextCalmly(speech);
      });
    }

    const optionBtns = container.querySelectorAll('.quiz-option-btn');
    const feedbackEl = document.getElementById('quizOptionFeedback');
    const navRow = document.getElementById('quizNavRow');
    const nextQuizBtn = document.getElementById('nextQuizBtn');

    optionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        optionBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        const optIndex = parseInt(btn.getAttribute('data-opt-index'), 10);
        const selectedOpt = q.options[optIndex];

        feedbackEl.innerHTML = `
          <div class="feedback-bubble">
            <span class="feedback-icon">💡</span>
            <p>${selectedOpt.advice}</p>
          </div>
        `;
        feedbackEl.classList.remove('hidden');
        navRow.classList.remove('hidden');
      });
    });

    nextQuizBtn.addEventListener('click', () => {
      currentQuestionIndex++;
      renderQuestion(currentQuestionIndex);
    });
  }

  function showQuizCompletion() {
    container.innerHTML = '';
    resultBox.classList.remove('hidden');
    const resultMessage = document.getElementById('resultMessage');
    resultMessage.innerHTML = `
      Has demostrat ser un nen reflexiu, sincer i amb una força interior gegant.<br><br>
      Recorda sempre: <strong>El teu gran valor no depèn dels teus enfadaments ni dels teus errors. Ets únic, ets valent i la mare t'estima incondicionalment cada segon.</strong>
    `;
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      currentQuestionIndex = 0;
      resultBox.classList.add('hidden');
      renderQuestion(currentQuestionIndex);
    });
  }

  renderQuestion(0);
}

/* ============================================================
   6. MÒDUL DEL PODER DE L'ENCARA (MENTALITAT DE CREIXEMENT)
   ============================================================ */
function initGrowthMindsetModule() {
  const items = document.querySelectorAll('.thought-item');

  items.forEach(item => {
    const btn = item.querySelector('.transform-btn');
    const afterEl = item.querySelector('.thought-after');

    if (btn && afterEl) {
      btn.addEventListener('click', () => {
        item.classList.add('transformed');
        btn.classList.add('hidden');
        afterEl.classList.remove('hidden');

        if (window.calmingAudio) {
          window.calmingAudio.initContext();
          window.calmingAudio.playSingleChime(523.25);
          setTimeout(() => window.calmingAudio.playSingleChime(659.25), 180);
          setTimeout(() => window.calmingAudio.playSingleChime(783.99), 360);
        }

        // Llegir en veu alta la nova frase màgica perquè el nen no s'hagi de cansar llegint
        const afterText = afterEl.querySelector('.thought-after-text');
        if (afterText) {
          setTimeout(() => {
            speakTextCalmly(afterText.textContent);
          }, 450);
        }
      });
    }
  });

  const addPointBtn = document.getElementById('addBrainPointBtn');
  const levelTitle = document.getElementById('brainLevelTitle');
  const progressFill = document.getElementById('brainProgressFill');
  const pointsText = document.getElementById('brainPointsText');
  const brainIcon = document.getElementById('brainIcon');

  let brainPoints = 1;
  try {
    brainPoints = parseInt(localStorage.getItem('far_brain_points') || '1', 10);
  } catch(e) {}

  function updateBrainGymUI() {
    if (!pointsText || !progressFill || !levelTitle) return;

    pointsText.textContent = `${brainPoints} intent${brainPoints === 1 ? '' : 's'} valent${brainPoints === 1 ? '' : 's'} acumulat${brainPoints === 1 ? '' : 's'} avui`;

    if (brainPoints <= 2) {
      levelTitle.textContent = '🌱 Cervellet Curiós en Entrenament!';
      progressFill.style.width = `${Math.min(100, brainPoints * 33)}%`;
      if (brainIcon) brainIcon.textContent = '🧠🌱';
    } else if (brainPoints <= 5) {
      levelTitle.textContent = '⚡ Múscul Mental Elàstic i Fort!';
      progressFill.style.width = `${Math.min(100, (brainPoints / 5) * 100)}%`;
      if (brainIcon) brainIcon.textContent = '🧠⚡';
    } else {
      levelTitle.textContent = '💎 Ment Invencible de Diamant!';
      progressFill.style.width = '100%';
      if (brainIcon) brainIcon.textContent = '🧠💎👑';
    }
  }

  if (addPointBtn) {
    addPointBtn.addEventListener('click', () => {
      brainPoints++;
      try {
        localStorage.setItem('far_brain_points', brainPoints.toString());
      } catch(e) {}
      updateBrainGymUI();

      if (window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(659.25);
        setTimeout(() => window.calmingAudio.playSingleChime(880.00), 200);
      }

      addPointBtn.textContent = '¡Força Cerebral Afegida! ✨';
      setTimeout(() => {
        addPointBtn.textContent = 'Avui ho he intentat amb ganes! 💥 (+1 Flexió Cerebral)';
      }, 2000);
    });
  }

  updateBrainGymUI();
}

/* ============================================================
   7. EL CAPITÀ SAVI (COOPERACIÓ I RESPECTE)
   ============================================================ */
function initTeamModule() {
  const dilemmas = document.querySelectorAll('.dilemma-card');
  dilemmas.forEach(card => {
    card.addEventListener('click', () => {
      if (card.classList.contains('revealed') && window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(587.33);
        setTimeout(() => window.calmingAudio.playSingleChime(880.00), 160);
      }
    });
  });

  const pactItems = document.querySelectorAll('.pact-item');
  pactItems.forEach(item => {
    item.addEventListener('click', () => {
      const isSealed = item.classList.contains('sealed');
      const statusSpan = item.querySelector('.pact-status');
      if (statusSpan) {
        statusSpan.textContent = isSealed ? '¡Segellat amb Honor! 🌟' : 'Toca per segellar 🤝';
      }
      if (isSealed && window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(523.25);
        setTimeout(() => window.calmingAudio.playSingleChime(659.25), 180);
      }
    });
  });

  const addMedalBtn = document.getElementById('addTeamMedalBtn');
  const medalFeedback = document.getElementById('teamMedalFeedback');

  if (addMedalBtn && medalFeedback) {
    addMedalBtn.addEventListener('click', () => {
      let medals = 0;
      try {
        medals = parseInt(localStorage.getItem('far_team_medals') || '0', 10) + 1;
        localStorage.setItem('far_team_medals', medals.toString());
      } catch(e) {}

      medalFeedback.classList.remove('hidden');
      medalFeedback.textContent = `⛵ Medalla de Gran Capità aconseguida! Porteu ${medals} medalla${medals === 1 ? '' : 'es'} de respecte mutu.`;

      if (window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(659.25);
        setTimeout(() => window.calmingAudio.playSingleChime(783.99), 160);
        setTimeout(() => window.calmingAudio.playSingleChime(1046.50), 320);
      }

      setTimeout(() => {
        medalFeedback.classList.add('hidden');
      }, 5000);
    });
  }
}

/* ============================================================
   8. LA BRÚIXOLA DE LES EMOCIONS
   ============================================================ */
function initEmotionsModule() {
  const emotionData = {
    rabia: {
      name: 'La Ràbia o Ira',
      icon: '🔥',
      colorBadge: 'Vermell Foc',
      sensation: 'Punys ben tancats, mandíbula tensa, cor ràpid i escalfor que puja pel pit i la cara.',
      message: 'T\'avisa que una cosa et sembla injusta o que sents que has perdut el control. La ràbia no és dolenta, però no permetem que cremi la mare ni els altres!',
      superpower: 'La respiració del drac, esprémer les llimones màgiques i dir: "Mare, tinc molta ràbia ara mateix".',
      secret: '💡 Moltes vegades la ràbia és només una disfressa per tapar la por o la tristesa.'
    },
    miedo: {
      name: 'La Por o Tremolor',
      icon: '⚡',
      colorBadge: 'Morat Misteri',
      sensation: 'Panxa freda com un glaçó, cames que volen córrer o amagar-se i ganes de demanar auxili.',
      message: 'T\'avisa que et sents en perill o insegur. El teu cos busca refugi i protecció.',
      superpower: 'Buscar la mà de la mare, sentir la seva abraçada i recordar: "Qualsevol perill del passat ja ha marxat. Aquí i ara estic segur".',
      secret: '💡 Dir "tinc por" és de nens molt valents.'
    },
    tristeza: {
      name: 'La Tristesa o Pluja Suau',
      icon: '🌧️',
      colorBadge: 'Blau Calma',
      sensation: 'Un nus a la gola, ulls brillants amb ganes d\'aigua i cos feixuc sense ganes de jugar.',
      message: 'T\'avisa que has perdut una cosa que volies o que necessites carícies i descans.',
      superpower: 'Plorar quan ho necessites (les llàgrimes netegen el cor com la pluja rega les flors) i demanar un petó dolç a la mare.',
      secret: '💡 La tristesa sempre acaba passant i deixa pas a un arc de Sant Martí.'
    },
    frustracion: {
      name: 'La Frustració',
      icon: '🌪️',
      colorBadge: 'Taronja Remolí',
      sensation: 'Impaciència, cap calent i ganes de llençar a terra el que estàs dibuixant o construint.',
      message: 'T\'avisa que vols aconseguir una cosa ara mateix, però encara necessites pràctica.',
      superpower: 'La clau màgica de l\'ENCARA! Respira fondo 3 vegades, deixa el joc a un costat 2 minuts i demana ajuda a la mare.',
      secret: '💡 Cada vegada que una cosa no surt a la primera, el teu cervell fa gimnàstica!'
    },
    verguenza: {
      name: 'La Vergonya',
      icon: '🙈',
      colorBadge: 'Rosa Enrogiment',
      sensation: 'Galtes i orelles cremant com una estufa, ganes d\'amagar-te dins una closca de tortuga o enfadar-te perquè no et mirin.',
      message: 'T\'avisa que tens por d\'equivocar-te o que pensin que has fet una cosa malament.',
      superpower: 'Recordar que equivocar-se és normal per a tothom. La mare t\'estima amb tot el seu cor, facis les fallades que facis.',
      secret: '💡 Ningú neix sabent-ho tot. Ets un gran explorador!'
    },
    alegria: {
      name: 'L\'Alegria',
      icon: '☀️',
      colorBadge: 'Groc Sol',
      sensation: 'Somriure que no cap a la cara, pessigolles saltarines als peus i energia per cantar i ballar.',
      message: 'T\'avisa que una cosa t\'encanta, et fa feliç i omple el teu far de llum daurada.',
      superpower: 'Compartir l\'alegria amb la mare, fer una abraçada saltarina i guardar el record al Cofre Daurat.',
      secret: '💡 El teu somriure il·lumina tothom que tens a prop.'
    },
    calma: {
      name: 'La Calma i Pau',
      icon: '🌊',
      colorBadge: 'Verd Maragdina',
      sensation: 'Músculs tous com plastilina tèbia, respiració lenta com una onada suau i ment en pau.',
      message: 'Et diu que el teu cos està fora de perill, ple d\'amor i a punt per descansar.',
      superpower: 'Tancar els ullets, escoltar la música dolça i sentir que ets un nen profundament estimat.',
      secret: '💡 La calma és la teva autèntica llar, i sempre pots tornar-hi.'
    }
  };

  const pickerBtns = document.querySelectorAll('.emotion-btn');
  const detailBox = document.getElementById('emotionDetailBox');

  function renderEmotionDetail(key) {
    if (!detailBox) return;
    const data = emotionData[key];
    if (!data) return;

    detailBox.innerHTML = `
      <div class="emotion-detail-header">
        <span class="emotion-big-icon">${data.icon}</span>
        <div>
          <h3 class="emotion-detail-title">${data.name}</h3>
          <span class="emotion-badge-sub">Color: ${data.colorBadge}</span>
        </div>
      </div>
      <button class="voice-read-btn" id="listenEmotionVoiceBtn">
        <span class="voice-icon">🔊</span>
        <span id="listenEmotionBtnLabel">Escolta la veu que t'explica aquesta emoció</span>
      </button>
      <div class="emotion-somatic-box">
        <strong>📍 On se sent al cos?</strong>
        <p>${data.sensation}</p>
      </div>
      <div class="emotion-somatic-box" style="background: rgba(255, 209, 102, 0.08);">
        <strong>📬 Quina carta et porta?</strong>
        <p>${data.message}</p>
      </div>
      <div class="emotion-superpower-box">
        <strong>🪄 Superpoder per gestionar-la:</strong>
        <p>${data.superpower}</p>
      </div>
      <div class="emotion-secret-box" style="background: rgba(114, 239, 221, 0.1);">
        <p>${data.secret}</p>
      </div>
    `;

    const listenVoiceBtn = detailBox.querySelector('#listenEmotionVoiceBtn');
    if (listenVoiceBtn) {
      listenVoiceBtn.addEventListener('click', () => {
        // Toggle: si ja està parlant, aturar la veu immediatament
        if (activeSpeakingBtn === listenVoiceBtn && window.speechSynthesis.speaking) {
          stopAllSpeech();
          return;
        }
        const speechText = `${data.name}. On se sent al cos? ${data.sensation}. Què et diu? ${data.message}. Quin és el teu superpoder per gestionar-la? ${data.superpower}. I recorda: ${data.secret}`;
        speakTextCalmly(speechText, null, listenVoiceBtn);
      });
    }

    if (window.calmingAudio) {
      window.calmingAudio.initContext();
      window.calmingAudio.playSingleChime(523.25);
    }
  }

  pickerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      pickerBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const emotionKey = btn.getAttribute('data-emotion');
      renderEmotionDetail(emotionKey);
    });
  });

  renderEmotionDetail('rabia');

  // Check-in diari
  const feelTags = document.querySelectorAll('.feel-tag');
  const checkinResult = document.getElementById('checkinResult');
  const checkinText = document.getElementById('checkinText');

  feelTags.forEach(tag => {
    tag.addEventListener('click', () => {
      feelTags.forEach(t => t.classList.remove('selected'));
      tag.classList.add('selected');
      const text = tag.getAttribute('data-tag');

      checkinResult.classList.remove('hidden');
      checkinText.innerHTML = `
        Avui sents: <strong>"${text}"</strong>.<br>
        És genial que t'adonis del que sent el teu cos. La mare et comprèn, t'acompanya i et fa una abraçada ben forta.
      `;

      if (window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(659.25);
        setTimeout(() => window.calmingAudio.playSingleChime(880.00), 160);
      }
    });
  });
}

/* ============================================================
   9. MÒDUL DEL VOLCÀ (GESTIÓ DE LA RÀBIA)
   ============================================================ */
function initVolcanoModule() {
  const volcanoBtns = document.querySelectorAll('.volcano-btn');
  const adviceEl = document.getElementById('volcanoAdvice');

  const volcanoResponses = {
    calma: {
      title: '🟢 El teu mar està en calma',
      text: 'Quina sensació tan agradable! Gaudeix d\'aquest moment de pau. El teu cos està relaxat i segur.',
      badge: 'Tranquil·litat'
    },
    chispa: {
      title: '🟡 El volcà avisa: surt una mica de fum',
      text: 'Molt ben fet per adonar-te\'n a temps! Quan notes pessigolles o tensió, és el moment d\'avisar la mare: "Mare, m\'estic començant a enfadar". Anem a esprémer les llimones màgiques.',
      badge: 'Alerta primerenca'
    },
    fuego: {
      title: '🔴 ¡Foc i Lava al volcà!',
      text: '¡Alto el foc! Tens molta ràbia a dins i el teu cos vol explotar. No estàs sol. Posa les dues mans al pit, no parlis amb paraules lletges i fes la respiració del drac. La mare t\'acompanya i et protegeix.',
      badge: 'Emergència de calma'
    }
  };

  volcanoBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      volcanoBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const level = btn.getAttribute('data-level');
      const data = volcanoResponses[level];

      adviceEl.innerHTML = `
        <div class="volcano-advice-card ${level}">
          <h4>${data.title}</h4>
          <p>${data.text}</p>
        </div>
      `;
      adviceEl.classList.remove('hidden');
    });
  });

  // Temporitzador de la llimona màgica
  const lemonBtn = document.getElementById('lemonTimerBtn');
  const lemonDisplay = document.getElementById('lemonTimerDisplay');
  let lemonTimer = null;

  if (lemonBtn && lemonDisplay) {
    lemonBtn.addEventListener('click', () => {
      if (lemonTimer) clearInterval(lemonTimer);
      lemonDisplay.classList.remove('hidden');
      lemonBtn.disabled = true;

      let countdown = 5;
      lemonDisplay.innerHTML = `
        <div class="timer-squeeze-alert">
          <span class="squeeze-emoji">✊🍋✊</span>
          <h4>¡PREM FORT ELS PUNYS!</h4>
          <div class="countdown-number">${countdown}</div>
          <p>¡Esprem tot el suc amb força!</p>
        </div>
      `;

      lemonTimer = setInterval(() => {
        countdown--;
        if (countdown > 0) {
          lemonDisplay.querySelector('.countdown-number').textContent = countdown;
        } else {
          clearInterval(lemonTimer);
          lemonDisplay.innerHTML = `
            <div class="timer-release-alert">
              <span class="squeeze-emoji">👐✨</span>
              <h4>¡DEIXA ANAR DE COP!</h4>
              <p>Deixa les mans i les espatlles toves com gelatina... Sacseja els dits. La ràbia se n'ha anat pel terra!</p>
            </div>
          `;
          lemonBtn.disabled = false;
        }
      }, 1000);
    });
  }

  // Respiració guiada
  const startBreathBtn = document.getElementById('startBreathBubbleBtn');
  const stopBreathBtn = document.getElementById('stopBreathBubbleBtn');
  const centralBubble = document.getElementById('centralBreathBubble');
  const instructionEl = document.getElementById('bubbleInstruction');
  let breathInterval = null;

  if (startBreathBtn && centralBubble) {
    startBreathBtn.addEventListener('click', () => {
      startBreathBtn.classList.add('hidden');
      stopBreathBtn.classList.remove('hidden');

      let phase = 0;

      function runPhase() {
        if (phase === 0) {
          centralBubble.style.transform = 'scale(1.6)';
          centralBubble.style.backgroundColor = '#48cae4';
          centralBubble.textContent = 'Agafa aire 🌬️';
          instructionEl.textContent = 'Agafa aire a poc a poc pel nas... inflant la panxeta.';
          phase = 1;
          breathInterval = setTimeout(runPhase, 4000);
        } else if (phase === 1) {
          centralBubble.style.transform = 'scale(1.65)';
          centralBubble.style.backgroundColor = '#ffd166';
          centralBubble.textContent = 'Mantingues 💛';
          instructionEl.textContent = 'Guarda l\'aire un momentet a dins...';
          phase = 2;
          breathInterval = setTimeout(runPhase, 2000);
        } else {
          centralBubble.style.transform = 'scale(1.0)';
          centralBubble.style.backgroundColor = '#72efdd';
          centralBubble.textContent = 'Treu aire 🍃';
          instructionEl.textContent = 'Bufa molt suaument per la boca, com si no volguessis trencar una bombolla.';
          phase = 0;
          breathInterval = setTimeout(runPhase, 5000);
        }
      }

      runPhase();
    });

    stopBreathBtn.addEventListener('click', () => {
      if (breathInterval) clearTimeout(breathInterval);
      stopBreathBtn.classList.add('hidden');
      startBreathBtn.classList.remove('hidden');
      centralBubble.style.transform = 'scale(1)';
      centralBubble.textContent = 'Respira aquí';
      instructionEl.textContent = 'Prem iniciar quan vulguis practicar la respiració.';
    });
  }
}

/* ============================================================
   10. MUR DE SUPERPODERS
   ============================================================ */
function initSuperpowersModule() {
  const cards = document.querySelectorAll('.power-card');
  const addBtn = document.getElementById('addCustomPowerBtn');
  const input = document.getElementById('customPowerInput');
  const customList = document.getElementById('customPowerList');

  let savedPowers = [];
  try {
    savedPowers = JSON.parse(localStorage.getItem('far_superpowers') || '[]');
  } catch(e) {}

  cards.forEach(card => {
    const id = card.getAttribute('data-power');
    const toggleBtn = card.querySelector('.power-toggle-btn');

    if (savedPowers.includes(id)) {
      card.classList.add('active');
      toggleBtn.textContent = '¡Activat! 🌟';
    }

    card.addEventListener('click', () => {
      card.classList.toggle('active');
      const isActive = card.classList.contains('active');
      toggleBtn.textContent = isActive ? '¡Activat! 🌟' : 'El tinc ✨';

      const activeCards = Array.from(document.querySelectorAll('.power-card.active'))
        .map(c => c.getAttribute('data-power'))
        .filter(Boolean);
      try {
        localStorage.setItem('far_superpowers', JSON.stringify(activeCards));
      } catch(e) {}
    });
  });

  if (addBtn && input && customList) {
    addBtn.addEventListener('click', () => {
      const val = input.value.trim();
      if (!val) return;

      const customCard = document.createElement('div');
      customCard.className = 'custom-power-item';
      customCard.innerHTML = `
        <span class="custom-badge">⭐ Superpoder especial:</span>
        <p><strong>${val}</strong></p>
      `;
      customList.appendChild(customCard);
      input.value = '';
    });
  }
}

/* ============================================================
   11. MODAL SOS MARE
   ============================================================ */
function initMamaSosModal() {
  const openBtn = document.getElementById('openMamaSosBtn');
  const closeBtn = document.getElementById('closeMamaSosBtn');
  const modal = document.getElementById('mamaSosModal');

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => {
      modal.classList.remove('hidden');
    });
  }

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  }
}

/* ============================================================
   12. NARRADORS DE VEU PER A TOTES LES SECCIONS DE L'APP
   ============================================================ */
function initCardNarrators() {
  const narrations = {
    'autoestima': "La llum del teu far interior. Imagina que a dins del teu pit tens un far màgic. Aquest far té una llum brillant que es diu autoestima. Vol dir saber que ets una persona única, meravellosa i molt valuosa a tot el món. La teva llum no s'apaga mai quan una cosa no et surt bé, ni quan t'enfades o plores. La teva llum brilla sempre perquè ets tu, i la mare t'estima incondicionalment.",
    
    'creixement': "El secret del teu cervell elàstic. Saps que el teu cervell no és una pedra quieta? És com un supermúscul de plastilina màgica! Quan una cosa és difícil o t'equivoques, el teu cervell està fent flexions i creant camins de llum nous. Mai diguis 'no ho sé', digues: 'no ho sé... encara!'. Mai diguis 'no puc', digues: 'no puc... encara!'. Estàs aprenent, i cada dia ets més fort.",
    
    'capita': "El secret del gran capità. Tens una força de líder increïble. Però saps què fa els millors capitans del món? Un capità de veritat no mana a crits ni trepitja els altres per guanyar. Cuida la seva tripulació, escolta, ajuda els amics i sap que junts som invencibles. Saber perdre amb un somriure demostra que ets un heroi de debò.",
    
    'pacte': "El nostre jurament d'honor. La mare i tu sou el millor equip del món. Al nostre vaixell ens parlem amb respecte i afecte, sense faltes de respecte. Ens ajudem a casa, sabem guanyar i perdre, i recordem que la mare et cuida i t'estima sempre.",
    
    'emocions-intro': "El mapa de les teves emocions. Les emocions són visites màgiques que arriben al teu cos. Cap emoció és dolenta. Cadascuna et porta una carta important. I recorda el gran secret: moltes vegades la ràbia és només una disfressa per tapar la por, la tristesa o el cansament. Quan li dius a la mare la veritat, la ràbia s'apaga sola com per art de màgia.",
    
    'volca': "El volcà i el domador de dracs. A vegades a dins del cos sentim un foc gegant que vol explotar. Això és la ràbia. La ràbia no és dolenta, ens avisa que una cosa ens ha fet mal o ens ha espantat. Però tu ets el capità del teu cos i pots aprendre a refredar el volcà sense cremar ningú.",
    
    'llimona': "El joc de la llimona màgica. Quan la ràbia puja als braços i a la mandíbula, tanca fort els punys com si espremessis dues llimones gegants amb totes les teves forces durant cinc segons: cinc, quatre, tres, dos, un... I després deixa anar de cop! Sacseja els dits i sent com la ràbia se'n va pel terra.",
    
    'drac': "La respiració del drac a la brisa. Primer traiem l'aire calent com un drac per buidar el foc, i després bufem molt suaument com si féssim bombolles de sabó que no volem que explotin.",
    
    'superpoders': "El mur dels superpoders. A vegades se'ns oblida com som d'increïbles. Recorda que portes a dins la valentia, un gran cor, la creativitat, el poder de reparar errors i demanar perdó, la força noble i la calma. Tria els superpoders que has fet servir avui."
  };

  const narratorBtns = document.querySelectorAll('.voice-card-narrator-btn');
  narratorBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const narrateId = btn.getAttribute('data-narrate-id');
      const textToSpeak = narrations[narrateId];
      if (textToSpeak) {
        speakTextCalmly(textToSpeak, null, btn);
      }
    });
  });
}
