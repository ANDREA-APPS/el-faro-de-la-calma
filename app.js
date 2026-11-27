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

function refreshVoices() {
  if ('speechSynthesis' in window) {
    cachedVoices = window.speechSynthesis.getVoices();
  }
}

if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = refreshVoices;
  refreshVoices();
}

function getBestVoice() {
  if (!('speechSynthesis' in window)) return null;
  if (!cachedVoices.length) refreshVoices();
  const voices = cachedVoices;
  if (!voices || !voices.length) return null;

  // 1. Cercar primer veus catalanes nactives de qualitat (Android: "Catalan", "ca-es"; iOS: "Montserrat", "Jordi")
  const caVoice = voices.find(v => 
    v.lang.toLowerCase().startsWith('ca') || 
    /catal|montserrat|jordi/i.test(v.name)
  );
  if (caVoice) return caVoice;

  // 2. Si el dispositiu no té català instal·lat, fer servir veu en castellà suau
  const esVoice = voices.find(v => v.lang === 'es-ES' || v.lang === 'es_ES');
  return esVoice || voices.find(v => v.lang.startsWith('es')) || voices[0] || null;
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
  const voice = getBestVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = voice ? voice.lang : 'ca-ES';
  utterance.rate = 0.79; // Ritme relaxat i clar per a un infant
  utterance.pitch = 0.96; // To càlid i suau
  utterance.volume = 0.70; // Volum calmat, mai estrepitosament alt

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
      ambientBtn.classList.add('playing');
      audioBar.classList.remove('hidden');
      togglePlayBtn.textContent = '⏸️';
      musicIcon.textContent = '🎶';
      musicLabel.textContent = 'Pausar';
      if (track) currentTrackName.textContent = track.name;
    } else {
      ambientBtn.classList.remove('playing');
      togglePlayBtn.textContent = '▶️';
      musicIcon.textContent = '🎵';
      musicLabel.textContent = 'Música';
    }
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
   4. RITUAL NOCTURN (EL VIATGE DE LES ESTRELLES)
   ============================================================ */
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

    // Si sortim del pas 3, aturar la veu guiada si estava parlant
    if (stepNum !== 3 && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const voiceIndicator = document.getElementById('voiceSpeakingIndicator');
      const voiceBtn = document.getElementById('playVoiceMeditationBtn');
      if (voiceIndicator) voiceIndicator.classList.add('hidden');
      if (voiceBtn) voiceBtn.classList.remove('hidden');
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
      if (currentTrackName) currentTrackName.textContent = track.name;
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

  // Guardar al Cofre Daurat (Pas 2)
  const saveGiftsBtn = document.getElementById('saveGiftsBtn');
  const chestFeedback = document.getElementById('chestFeedback');
  if (saveGiftsBtn) {
    saveGiftsBtn.addEventListener('click', () => {
      const g1 = document.getElementById('giftInput1').value.trim();
      const g2 = document.getElementById('giftInput2').value.trim();
      const g3 = document.getElementById('giftInput3').value.trim();

      if (g1 || g2 || g3) {
        const giftsData = {
          date: new Date().toLocaleDateString(),
          g1: g1 || 'Un somriure bonic',
          g2: g2 || 'Jugar junts',
          g3: g3 || 'Dormir amb calma'
        };
        try {
          localStorage.setItem('far_ultims_regals', JSON.stringify(giftsData));
        } catch(e) {}

        chestFeedback.classList.remove('hidden');
        chestFeedback.textContent = '✨ Guardat al Cofre Daurat! Les vostres paraules il·luminen la nit.';
        setTimeout(() => {
          chestFeedback.classList.add('hidden');
        }, 4000);
      } else {
        alert('Escriviu almenys una coseta bonica que vulgueu recordar.');
      }
    });
  }

  // Respiració al Pas 3
  const breathCircle = document.getElementById('nightBreathCircle');
  const breathText = document.getElementById('nightBreathText');
  if (breathCircle && breathText) {
    let breathState = 0;
    setInterval(() => {
      const currentStepActive = document.getElementById('nightStep3').classList.contains('active');
      if (!currentStepActive) return;

      if (breathState === 0) {
        breathText.textContent = '🌸 Agafa aire suaument pel nas...';
        breathCircle.style.transform = 'scale(1.5)';
        breathCircle.style.backgroundColor = 'rgba(255, 217, 102, 0.4)';
        breathState = 1;
      } else if (breathState === 1) {
        breathText.textContent = '✨ Guarda la calma a dins teu...';
        breathState = 2;
      } else {
        breathText.textContent = '🍃 Treu l\'aire a poc a poc per la boca...';
        breathCircle.style.transform = 'scale(1)';
        breathCircle.style.backgroundColor = 'rgba(114, 239, 221, 0.3)';
        breathState = 0;
      }
    }, 4000);
  }

  // Guia de Veu per a la Meditació de la Cúpula Daurada (Pas 3)
  const playVoiceBtn = document.getElementById('playVoiceMeditationBtn');
  const voiceIndicator = document.getElementById('voiceSpeakingIndicator');
  const stopVoiceBtn = document.getElementById('stopVoiceBtn');
  let currentUtteranceIndex = 0;
  let voiceRunning = false;

  const meditationScript = [
    "Tanca suaument els ulls. Respira lentament... Sent el teu cos acollit i ben protegit.",
    "Imagina ara una bombolla daurada, calenteta i brillant que envolta tot el vostre llit.",
    "És una cúpula màgica i irrompible. Res del passat, cap por ni cap ràbia hi pot entrar mai.",
    "A dins només esteu tu i la mare, plens d'amor, de tendresa i de calma.",
    "Sent els teus peus relaxats... les teves cames lleugeres com plomes... les teves espatlles descansades... El teu cos està completament segur.",
    "Ara respirem junts amb la bombolla. Agafa aire suaument pel nas...",
    "Guarda la calma a dins teu...",
    "I treu l'aire a poc a poc per la boca... Deixa anar tot el cansament del dia.",
    "Molt bé... Una altra vegada. Agafa aire suau... Llenant la panxa d'amor.",
    "Guarda la pau... I treu l'aire lentament...",
    "Estàs segur. La mare és aquí amb tu. Que tinguis uns somnis molt dolços i bonics, valent."
  ];

  function getBestVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    // Prioritzar català
    const caVoice = voices.find(v => v.lang.startsWith('ca') || v.lang.includes('ca-ES'));
    if (caVoice) return caVoice;
    // Fallback a espanyol suau
    const esVoice = voices.find(v => v.lang.startsWith('es') || v.lang.includes('es-ES'));
    return esVoice || voices[0] || null;
  }

  function speakNextPhrase() {
    if (!voiceRunning || currentUtteranceIndex >= meditationScript.length) {
      stopVoiceMeditation();
      return;
    }

    const text = meditationScript[currentUtteranceIndex];
    const utterance = new SpeechSynthesisUtterance(cleanTextForSpeech(text));
    const selectedVoice = getBestVoice();
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = selectedVoice ? selectedVoice.lang : 'ca-ES';
    utterance.rate = 0.77; // Ritme lent i relaxant
    utterance.pitch = 0.95; // To càlid i acollidor
    utterance.volume = 0.65; // Volum suau i calmat per no tapar la música

    utterance.onend = () => {
      currentUtteranceIndex++;
      if (voiceRunning) {
        setTimeout(speakNextPhrase, 1400); // Pausa serena entre frases
      }
    };

    utterance.onerror = () => {
      currentUtteranceIndex++;
      if (voiceRunning) setTimeout(speakNextPhrase, 1000);
    };

    window.speechSynthesis.speak(utterance);
  }

  function startVoiceMeditation() {
    if (!('speechSynthesis' in window)) {
      alert('El teu navegador no té síntesi de veu disponible, però pots seguir el text amb la mare!');
      return;
    }
    stopAllSpeech();
    voiceRunning = true;
    currentUtteranceIndex = 0;
    playVoiceBtn.classList.add('hidden');
    voiceIndicator.classList.remove('hidden');

    // Mantenir la música a un volum dolç i perfectament audible
    if (!window.calmingAudio.isPlaying) {
      window.calmingAudio.togglePlay();
    }
    window.calmingAudio.setVolume(0.48);

    speakNextPhrase();
  }

  function stopVoiceMeditation() {
    voiceRunning = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    voiceIndicator.classList.add('hidden');
    playVoiceBtn.classList.remove('hidden');
    window.calmingAudio.setVolume(0.55);
  }

  if (playVoiceBtn) {
    playVoiceBtn.addEventListener('click', startVoiceMeditation);
  }
  if (stopVoiceBtn) {
    stopVoiceBtn.addEventListener('click', stopVoiceMeditation);
  }

  // Finalitzar Viatge Nocturn
  const finishNightBtn = document.getElementById('finishNightBtn');
  if (finishNightBtn) {
    finishNightBtn.addEventListener('click', () => {
      alert('🌟 Viatge nocturn completat! La música dolça es quedarà sonant suau per bressolar-vos. Que descansis molt bé, valent.');
      window.calmingAudio.setVolume(0.4);
    });
  }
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
