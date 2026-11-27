/**
 * app.js - Lógica interactiva para "El Faro de la Calma"
 * Diseñado especialmente para co-regulación emocional, autoestima y calma nocturna.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar Cielo Estrellado
  initStarrySky();

  // 2. Control de Audio Ambiente
  initAudioControls();

  // 3. Navegación por Islas (Pestañas)
  initNavigation();

  // 4. Módulo de Noche (Viaje en la Barca de las Estrellas)
  initNightJourney();

  // 5. Módulo de Autoestima (El Faro Interior & El Espejo Amigo)
  initSelfEsteemModule();

  // 5.1 Módulo del Poder del Todavía (Mentalidad de Crecimiento)
  initGrowthMindsetModule();

  // 5.2 Módulo del Capitán Sabio (Equipo y Respeto)
  initTeamModule();

  // 5.3 Módulo de la Brújula de las Emociones
  initEmotionsModule();

  // 6. Módulo del Volcán (Gestión de la Rabia)
  initVolcanoModule();

  // 7. Muro de Superpoderes
  initSuperpowersModule();

  // 8. Modal SOS Mamá
  initMamaSosModal();
});

/* ============================================================
   1. CIELO ESTRELLADO DINÁMICO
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
   2. CONTROL DE AUDIO RELAJANTE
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
   3. NAVEGACIÓN ENTRE ISLAS (PESTAÑAS)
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

      // Scroll suave hacia arriba
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

/* ============================================================
   4. RITUAL NOCTURNO (EL VIAJE DE LAS ESTRELLAS)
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

    // En el paso 3 o al iniciar la noche, invitar a activar la música si está apagada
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

  // Guardar en el Cofre Dorado (Paso 2)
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
          g1: g1 || 'Una sonrisa bonita',
          g2: g2 || 'Jugar juntos',
          g3: g3 || 'Dormir con calma'
        };
        try {
          localStorage.setItem('faro_ultimos_regalos', JSON.stringify(giftsData));
        } catch(e) {}

        chestFeedback.classList.remove('hidden');
        chestFeedback.textContent = '✨ ¡Guardado en el Cofre de Oro! Vuestras palabras iluminan la noche.';
        setTimeout(() => {
          chestFeedback.classList.add('hidden');
        }, 4000);
      } else {
        alert('Escribid al menos una cosita bonita que queráis recordar.');
      }
    });
  }

  // Respiración en Paso 3
  const breathCircle = document.getElementById('nightBreathCircle');
  const breathText = document.getElementById('nightBreathText');
  if (breathCircle && breathText) {
    let breathState = 0; // 0: inhala, 1: mantén, 2: exhala
    setInterval(() => {
      const currentStepActive = document.getElementById('nightStep3').classList.contains('active');
      if (!currentStepActive) return;

      if (breathState === 0) {
        breathText.textContent = '🌸 Toma aire suavemente por la nariz...';
        breathCircle.style.transform = 'scale(1.5)';
        breathCircle.style.backgroundColor = 'rgba(255, 217, 102, 0.4)';
        breathState = 1;
      } else if (breathState === 1) {
        breathText.textContent = '✨ Guarda la calma dentro de ti...';
        breathState = 2;
      } else {
        breathText.textContent = '🍃 Suelta el aire despacito por la boca...';
        breathCircle.style.transform = 'scale(1)';
        breathCircle.style.backgroundColor = 'rgba(114, 239, 221, 0.3)';
        breathState = 0;
      }
    }, 4000);
  }

  // Finalizar Viaje Nocturno
  const finishNightBtn = document.getElementById('finishNightBtn');
  if (finishNightBtn) {
    finishNightBtn.addEventListener('click', () => {
      alert('🌟 ¡Noche mágica completada! La música se quedará sonando suavemente para arrullaros. Que descanses, pequeño valiente.');
      // Dejar la música sonando suavemente
      window.calmingAudio.setVolume(0.5);
    });
  }
}

/* ============================================================
   5. MÓDULO DE AUTOESTIMA Y "EL ESPEJO AMIGO"
   ============================================================ */
function initSelfEsteemModule() {
  const igniteBtn = document.getElementById('igniteBeaconBtn');
  const glowStatus = document.getElementById('beaconGlowStatus');
  const headerLighthouse = document.getElementById('headerLighthouse');

  if (igniteBtn) {
    igniteBtn.addEventListener('click', () => {
      glowStatus.classList.remove('hidden');
      headerLighthouse.classList.add('beacon-full-glow');
      igniteBtn.textContent = '💡 ¡Tu Faro está Encendido y Brillando!';
      igniteBtn.style.background = 'linear-gradient(135deg, #ffd166, #ff9f1c)';
      igniteBtn.style.color = '#1f1b24';
    });
  }

  // Preguntas adaptadas para 6 años (Enfoque Trauma-Informed)
  const quizQuestions = [
    {
      question: '1. Cuando estás dibujando o armando algo y no sale como querías... ¿qué siente tu corazoncito?',
      options: [
        {
          text: 'Me enfado mucho y siento que no sé hacerlo.',
          advice: '¡Es normal sentir frustración! Pero recuerda: equivocarse es la única forma de que el cerebro aprenda. No significa que no seas listo, ¡solo que estás practicando!'
        },
        {
          text: 'Me molesta un poco, pero respiro y lo intento otra vez.',
          advice: '¡Qué gran superpoder de paciencia tienes! Cuando respiras, tu cerebro pensante se hace más fuerte.'
        },
        {
          text: 'Pido un abrazo a mamá y lo resolvemos juntos.',
          advice: '¡Eso es maravilloso! Pedir ayuda y buscar refugio en mamá es de niños valientes y sabios.'
        }
      ]
    },
    {
      question: '2. ¿Sabías cuánto te ama mamá cuando estás enfadado, cansado o tienes un mal día?',
      options: [
        {
          text: '¡Me ama siempre, al 100%, todos los días del mundo!',
          advice: '¡Exacto! El amor de mamá por ti es infinito y nada en el universo lo puede apagar jamás.'
        },
        {
          text: 'A veces tengo miedo de que se canse de mí o se enfade.',
          advice: 'Escucha bien esto que te dice mamá: Aunque a veces mamá ponga límites o esté seria, NUNCA se cansa de ti. Siempre te ama con todo su ser. Eres su mayor tesoro.'
        }
      ]
    },
    {
      question: '3. Si hoy te miras en el espejo mágico... ¿qué niño ves allí?',
      options: [
        {
          text: 'Un niño valiente, inteligente y con ganas de jugar.',
          advice: '¡Eso es lo que eres! Tienes una chispa única en el mundo y tu sonrisa llena de luz la casa.'
        },
        {
          text: 'Un niño que a veces siente mucha rabia, pero que tiene un corazón noble.',
          advice: '¡Totalmente cierto! Tener rabia dentro no te hace un niño malo. La rabia solo es una alarma que estamos aprendiendo a domar juntos.'
        }
      ]
    },
    {
      question: '4. ¿Qué es lo que más te gustaría recordar hoy antes de dormir?',
      options: [
        {
          text: 'Que aquí en casa con mamá estoy completamente seguro.',
          advice: 'Estás a salvo. Todo peligro del pasado quedó atrás. Mamá es tu escudo protector y aquí solo hay paz.'
        },
        {
          text: 'Que soy un niño valioso y especial, tal y como soy.',
          advice: '¡Eres perfecto tal y como eres! Con tus risas, tus juegos y tu gran corazón. Eres muy valioso.'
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
        <h3 class="quiz-question-text">${q.question}</h3>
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
          <button id="nextQuizBtn" class="primary-btn">Continuar a la siguiente pregunta ✨</button>
        </div>
      </div>
    `;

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
      Has demostrado ser un niño reflexivo, sincero y con una fuerza interior gigante.<br><br>
      Recuerda siempre: <strong>Tu valor no depende de tus enfados ni de tus errores. Eres único, eres valiente y mamá te ama incondicionalmente cada segundo.</strong>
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
   6. MÓDULO DEL VOLCÁN (GESTIÓN DE LA RABIA)
   ============================================================ */
function initVolcanoModule() {
  const volcanoBtns = document.querySelectorAll('.volcano-btn');
  const adviceEl = document.getElementById('volcanoAdvice');

  const volcanoResponses = {
    calma: {
      title: '🟢 Tu mar está en calma',
      text: '¡Qué agradable sensación! Disfruta de este momento de paz. Tu cuerpo está relajado y seguro.',
      badge: 'Tranquilidad'
    },
    chispa: {
      title: '🟡 El volcán avisa: sale un poco de humo',
      text: '¡Bien hecho por darte cuenta a tiempo! Cuando notas cosquilleo o tensión, es el momento de avisar a mamá: "Mamá, me estoy empezando a enfadar". Vamos a exprimir los limones mágicos.',
      badge: 'Alerta temprana'
    },
    fuego: {
      title: '🔴 ¡Fuego y Lava en el volcán!',
      text: '¡Alto el fuego! Tienes mucha rabia dentro y tu cuerpo quiere explotar. No estás solo. Pon las dos manos en tu pecho, no hables con palabras feas y haz la respiración del dragón. Mamá te acompaña y te protege.',
      badge: 'Emergencia de calma'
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

  // Temporizador del limón mágico (Apretar y soltar)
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
          <h4>¡APRIETA FUERTE TUS PUÑOS!</h4>
          <div class="countdown-number">${countdown}</div>
          <p>¡Exprime todo el jugo con fuerza!</p>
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
              <h4>¡SUELTA DE GOLPE!</h4>
              <p>Deja tus manos y hombros blanditos como gelatina... Sacude los dedos. ¡La rabia se fue por el suelo!</p>
            </div>
          `;
          lemonBtn.disabled = false;
        }
      }, 1000);
    });
  }

  // Respiración guiada con burbuja
  const startBreathBtn = document.getElementById('startBreathBubbleBtn');
  const stopBreathBtn = document.getElementById('stopBreathBubbleBtn');
  const centralBubble = document.getElementById('centralBreathBubble');
  const instructionEl = document.getElementById('bubbleInstruction');
  let breathInterval = null;

  if (startBreathBtn && centralBubble) {
    startBreathBtn.addEventListener('click', () => {
      startBreathBtn.classList.add('hidden');
      stopBreathBtn.classList.remove('hidden');

      let phase = 0; // 0: inhala (4s), 1: mantén (2s), 2: exhala (5s)

      function runPhase() {
        if (phase === 0) {
          centralBubble.style.transform = 'scale(1.6)';
          centralBubble.style.backgroundColor = '#48cae4';
          centralBubble.textContent = 'Inhala 🌬️';
          instructionEl.textContent = 'Toma aire despacito por la nariz... llenando tu barriga.';
          phase = 1;
          breathInterval = setTimeout(runPhase, 4000);
        } else if (phase === 1) {
          centralBubble.style.transform = 'scale(1.65)';
          centralBubble.style.backgroundColor = '#ffd166';
          centralBubble.textContent = 'Mantén 💛';
          instructionEl.textContent = 'Guarda el aire un momentito dentro...';
          phase = 2;
          breathInterval = setTimeout(runPhase, 2000);
        } else {
          centralBubble.style.transform = 'scale(1.0)';
          centralBubble.style.backgroundColor = '#72efdd';
          centralBubble.textContent = 'Exhala 🍃';
          instructionEl.textContent = 'Sopla suavemente por la boca, como si no quisieras romper una pompa.';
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
      instructionEl.textContent = 'Pulsa iniciar cuando quieras practicar la respiración.';
    });
  }
}

/* ============================================================
   7. MURO DE SUPERPODERES
   ============================================================ */
function initSuperpowersModule() {
  const cards = document.querySelectorAll('.power-card');
  const addBtn = document.getElementById('addCustomPowerBtn');
  const input = document.getElementById('customPowerInput');
  const customList = document.getElementById('customPowerList');

  // Cargar estado previo
  let savedPowers = [];
  try {
    savedPowers = JSON.parse(localStorage.getItem('faro_superpowers') || '[]');
  } catch(e) {}

  cards.forEach(card => {
    const id = card.getAttribute('data-power');
    const toggleBtn = card.querySelector('.power-toggle-btn');

    if (savedPowers.includes(id)) {
      card.classList.add('active');
      toggleBtn.textContent = '¡Activado! 🌟';
    }

    card.addEventListener('click', () => {
      card.classList.toggle('active');
      const isActive = card.classList.contains('active');
      toggleBtn.textContent = isActive ? '¡Activado! 🌟' : 'Lo tengo ✨';

      // Actualizar localStorage
      const activeCards = Array.from(document.querySelectorAll('.power-card.active'))
        .map(c => c.getAttribute('data-power'))
        .filter(Boolean);
      try {
        localStorage.setItem('faro_superpowers', JSON.stringify(activeCards));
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
   8. MODAL SOS MAMÁ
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

  // Cerrar al pulsar fuera del contenido
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  }
}

/* ============================================================
   9. EL PODER DEL TODAVÍA (MENTALIDAD DE CRECIMIENTO)
   ============================================================ */
function initGrowthMindsetModule() {
  // Transformador de pensamientos bloqueados
  const items = document.querySelectorAll('.thought-item');

  items.forEach(item => {
    const btn = item.querySelector('.transform-btn');
    const afterEl = item.querySelector('.thought-after');

    if (btn && afterEl) {
      btn.addEventListener('click', () => {
        item.classList.add('transformed');
        btn.classList.add('hidden');
        afterEl.classList.remove('hidden');

        // Campanitas mágicas si el motor de audio está disponible
        if (window.calmingAudio) {
          window.calmingAudio.initContext();
          window.calmingAudio.playSingleChime(523.25);
          setTimeout(() => window.calmingAudio.playSingleChime(659.25), 180);
          setTimeout(() => window.calmingAudio.playSingleChime(783.99), 360);
        }
      });
    }
  });

  // Gimnasio del cerebro (Contador de intentos valientes)
  const addPointBtn = document.getElementById('addBrainPointBtn');
  const levelTitle = document.getElementById('brainLevelTitle');
  const progressFill = document.getElementById('brainProgressFill');
  const pointsText = document.getElementById('brainPointsText');
  const brainIcon = document.getElementById('brainIcon');

  let brainPoints = 1;
  try {
    brainPoints = parseInt(localStorage.getItem('faro_brain_points') || '1', 10);
  } catch(e) {}

  function updateBrainGymUI() {
    if (!pointsText || !progressFill || !levelTitle) return;

    pointsText.textContent = `${brainPoints} intento${brainPoints === 1 ? '' : 's'} valiente${brainPoints === 1 ? '' : 's'} acumulado${brainPoints === 1 ? '' : 's'}`;

    if (brainPoints <= 2) {
      levelTitle.textContent = '🌱 ¡Cerebrito Curioso en Entrenamiento!';
      progressFill.style.width = `${Math.min(100, brainPoints * 33)}%`;
      if (brainIcon) brainIcon.textContent = '🧠🌱';
    } else if (brainPoints <= 5) {
      levelTitle.textContent = '⚡ ¡Músculo Mental Elástico y Fuerte!';
      progressFill.style.width = `${Math.min(100, (brainPoints / 5) * 100)}%`;
      if (brainIcon) brainIcon.textContent = '🧠⚡';
    } else {
      levelTitle.textContent = '💎 ¡Mente Invencible de Diamante!';
      progressFill.style.width = '100%';
      if (brainIcon) brainIcon.textContent = '🧠💎👑';
    }
  }

  if (addPointBtn) {
    addPointBtn.addEventListener('click', () => {
      brainPoints++;
      try {
        localStorage.setItem('faro_brain_points', brainPoints.toString());
      } catch(e) {}
      updateBrainGymUI();

      // Efecto sonoro de logro
      if (window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(659.25);
        setTimeout(() => window.calmingAudio.playSingleChime(880.00), 200);
      }

      addPointBtn.textContent = '¡Fuerza Cerebral Añadida! ✨';
      setTimeout(() => {
        addPointBtn.textContent = '¡Hoy lo he intentado con ganas! 💥 (+1 Flexión Cerebral)';
      }, 2000);
    });
  }

  updateBrainGymUI();
}

/* ============================================================
   10. EL CAPITÁN SABIO (COOPERACIÓN Y RESPETO)
   ============================================================ */
function initTeamModule() {
  // Campanitas al sellar pactos o revelar dilemas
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
        statusSpan.textContent = isSealed ? '¡Sellado con Honor! 🌟' : 'Toca para sellar 🤝';
      }
      if (isSealed && window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(523.25);
        setTimeout(() => window.calmingAudio.playSingleChime(659.25), 180);
      }
    });
  });

  // Botón sumar medalla de equipo
  const addMedalBtn = document.getElementById('addTeamMedalBtn');
  const medalFeedback = document.getElementById('teamMedalFeedback');

  if (addMedalBtn && medalFeedback) {
    addMedalBtn.addEventListener('click', () => {
      let medals = 0;
      try {
        medals = parseInt(localStorage.getItem('faro_team_medals') || '0', 10) + 1;
        localStorage.setItem('faro_team_medals', medals.toString());
      } catch(e) {}

      medalFeedback.classList.remove('hidden');
      medalFeedback.textContent = `⛵ ¡Medalla de Gran Capitán conseguida! Lleváis ${medals} medalla${medals === 1 ? '' : 's'} de respeto mutuo.`;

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
   11. LA BRÚJULA DE LAS EMOCIONES
   ============================================================ */
function initEmotionsModule() {
  const emotionData = {
    rabia: {
      name: 'La Rabia o Ira',
      icon: '🔥',
      colorBadge: 'Rojo Fuego',
      sensation: 'Puños apretados, mandíbula tensa, corazón rápido y calor que sube por el pecho y la cara.',
      message: 'Te avisa de que algo te parece injusto o de que has perdido el control. ¡La rabia no es mala, pero no permitimos que queme a mamá ni a los demás!',
      superpower: 'La respiración del dragón, apretar fuerte los limones mágicos y decir: "Mamá, tengo muchísima rabia ahora mismo".',
      secret: '💡 A veces la rabia es solo un disfraz para tapar el miedo o la tristeza.'
    },
    miedo: {
      name: 'El Miedo o Temblor',
      icon: '⚡',
      colorBadge: 'Morado Misterio',
      sensation: 'Tripa fría como un cubito de hielo, piernas que quieren correr o esconderse y ganas de pedir socorro.',
      message: 'Te avisa de que te sientes en peligro o inseguro. Tu cuerpo busca protección.',
      superpower: 'Buscar la mano de mamá, sentir su abrazo tibio y recordar: "Todo peligro del pasado quedó atrás. Aquí y ahora estoy a salvo".',
      secret: '💡 Decir "tengo miedo" es de los niños más valientes del mundo.'
    },
    tristeza: {
      name: 'La Tristeza o Lluvia Suave',
      icon: '🌧️',
      colorBadge: 'Azul Calma',
      sensation: 'Nudo apretado en la garganta, ojos brillantes con ganas de agüita y cuerpo pesado sin ganas de jugar.',
      message: 'Te avisa de que has perdido algo que querías o de que necesitas cariño y descanso.',
      superpower: 'Llorar cuando lo necesitas (las lágrimas limpian el corazón como la lluvia riega las flores) y pedir un beso tierno de mamá.',
      secret: '💡 La tristeza siempre pasa y da paso a un arcoíris nuevo.'
    },
    frustracion: {
      name: 'La Frustración',
      icon: '🌪️',
      colorBadge: 'Naranja Remolino',
      sensation: 'Impaciencia, cabeza caliente y ganas de tirar al suelo lo que estás dibujando o construyendo.',
      message: 'Te avisa de que quieres conseguir algo ya mismo, pero todavía necesitas práctica.',
      superpower: '¡La llave mágica del TODAVÍA! Respira hondo 3 veces, deja el juego a un lado 2 minutos y pide ayuda a mamá.',
      secret: '💡 Cada vez que algo no sale a la primera, ¡tu cerebro está haciendo gimnasia!'
    },
    verguenza: {
      name: 'La Vergüenza',
      icon: '🙈',
      colorBadge: 'Rosa Rubor',
      sensation: 'Mejillas y orejas ardiendo como una estufa, ganas de meterte dentro de un caparazón de tortuga o enfadarte para que no te miren.',
      message: 'Te avisa de que tienes miedo de equivocarte o de que piensen que has hecho algo mal.',
      superpower: 'Recordar que equivocarse es normal para todo el mundo. Mamá te ama con todo su ser, cometas los errores que cometas.',
      secret: '💡 Nadie nace sabiéndolo todo. ¡Eres un gran explorador!'
    },
    alegria: {
      name: 'La Alegría',
      icon: '☀️',
      colorBadge: 'Amarillo Sol',
      sensation: 'Sonrisa que no cabe en la cara, cosquillitas saltarinas en los pies y energía para cantar y bailar.',
      message: 'Te avisa de que algo te gusta, te hace feliz y llena tu faro de luz dorada.',
      superpower: 'Compartir esa alegría con mamá, dar un abrazo saltarín y guardar ese recuerdo bonito en el Cofre Dorado.',
      secret: '💡 Tu sonrisa ilumina a todas las personas que tienes cerca.'
    },
    calma: {
      name: 'La Calma y Paz',
      icon: '🌊',
      colorBadge: 'Verde Esmeralda',
      sensation: 'Músculos sueltos como plastilina tibia, respiración lenta como una ola suave y mente en paz.',
      message: 'Te dice que tu cuerpo está seguro, lleno de amor y listo para disfrutar o descansar.',
      superpower: 'Cerrar los ojitos, escuchar la música relajante y sentir que eres un niño profundamente querido.',
      secret: '💡 La calma es tu verdadero hogar, y siempre puedes volver a ella.'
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
      <div class="emotion-somatic-box">
        <strong>📍 ¿Dónde se siente en el cuerpo?</strong>
        <p>${data.sensation}</p>
      </div>
      <div class="emotion-somatic-box" style="background: rgba(255, 209, 102, 0.08);">
        <strong>📬 ¿Qué mensaje te trae?</strong>
        <p>${data.message}</p>
      </div>
      <div class="emotion-superpower-box">
        <strong>🪄 Superpoder para gestionarla:</strong>
        <p>${data.superpower}</p>
      </div>
      <div class="emotion-secret-box" style="background: rgba(114, 239, 221, 0.1);">
        <p>${data.secret}</p>
      </div>
    `;

    // Sonido suave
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

  // Render inicial
  renderEmotionDetail('rabia');

  // Check-in diario de emociones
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
        Hoy sientes: <strong>"${text}"</strong>.<br>
        Es genial que te des cuenta de lo que siente tu cuerpo. Mamá te comprende, te acompaña y te da un abrazo protector.
      `;

      if (window.calmingAudio) {
        window.calmingAudio.initContext();
        window.calmingAudio.playSingleChime(659.25);
        setTimeout(() => window.calmingAudio.playSingleChime(880.00), 160);
      }
    });
  });
}
