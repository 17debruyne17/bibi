/* ═══════════════════════════════════════════════════
   SCRIPT.JS — Site Para Ela ❤️
   ─────────────────────────────────────────────────
   ✏️  SEÇÃO DE CONFIGURAÇÃO: edite tudo abaixo antes
       de enviar o site para ela.
═══════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════
   🔐 TELA DE SENHA — Password Gate
   Senha: 210824 | Tentativas: 5 | Bloqueio: 1 hora
══════════════════════════════════════════════════ */
(function PasswordGate() {
  const CORRECT_CODE = "210924";
  const MAX_ATTEMPTS = 5;
  const LOCK_DURATION = 60 * 60 * 1000; // 1 hora em ms
  const STORAGE_KEY = "pg_state";

  // Estado persistido
  function getState() {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      if (s.unlocked) {
        delete s.unlocked;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
      }
      return s;
    } catch (_) { return {}; }
  }
  function saveState(s) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }

  const gate = document.getElementById("password-gate");
  const msgEl = document.getElementById("pg-message");
  const attEl = document.getElementById("pg-attempts");
  const keypad = document.getElementById("pg-keypad");
  const dots = document.querySelectorAll(".pg-pin-dot");

  let currentCode = "";
  let state = getState();
  let countdownTimer = null;

  // Bloqueia rolagem da página inteira no início
  document.body.style.overflow = "hidden";
  document.body.style.position = "fixed";
  document.body.style.width = "100%";
  document.body.style.height = "100vh";

  // ── Verificar bloqueio ao carregar ─────────────
  function checkLock() {
    if (!state.lockedUntil) return false;
    const remaining = state.lockedUntil - Date.now();
    if (remaining > 0) {
      showLockedUI(remaining);
      return true;
    }
    // Desbloqueado: resetar tentativas
    state.attempts = 0;
    state.lockedUntil = null;
    saveState(state);
    return false;
  }

  // ── Iniciar ────────────────────────────────────
  function init() {
    if (checkLock()) return;
    buildAttemptDots();
    buildParticles();
    spawnPgHearts();
    updatePinDots();
  }

  // ── Dots de tentativas ─────────────────────────
  function buildAttemptDots() {
    attEl.innerHTML = "";
    const label = document.createElement("span");
    label.textContent = "Tentativas: ";
    attEl.appendChild(label);
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const d = document.createElement("span");
      d.className = "pg-attempt-dot" + (i < (state.attempts || 0) ? " used" : "");
      d.id = "pg-att-" + i;
      attEl.appendChild(d);
    }
  }

  function updateAttemptDots() {
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const d = document.getElementById("pg-att-" + i);
      if (d) d.classList.toggle("used", i < (state.attempts || 0));
    }
  }

  // ── PIN visual ─────────────────────────────────
  function updatePinDots() {
    dots.forEach((dot, i) => {
      dot.classList.remove("filled", "error", "success");
      if (i < currentCode.length) dot.classList.add("filled");
    });
  }

  function setPinState(state_name) {
    dots.forEach(d => {
      d.classList.remove("filled", "error", "success");
      d.classList.add(state_name);
    });
  }

  // ── Digitar dígito ─────────────────────────────
  function typeDigit(digit) {
    if (currentCode.length >= 6) return;
    currentCode += digit;
    updatePinDots();
    // Auto-confirmar quando chegar em 6 dígitos
    if (currentCode.length === 6) setTimeout(confirmCode, 300);
  }

  function clearDigit() {
    currentCode = currentCode.slice(0, -1);
    updatePinDots();
    msgEl.textContent = "";
    msgEl.className = "pg-message";
  }

  // ── Confirmar código ───────────────────────────
  function confirmCode() {
    if (currentCode.length === 0) return;

    if (currentCode === CORRECT_CODE) {
      // ✅ Correto!
      state.attempts = 0;
      saveState(state);
      setPinState("success");
      msgEl.textContent = "✨ Bem-vinda, amor! ❤️";
      msgEl.className = "pg-message success";
      disableKeypad(true);
      autoPlayMusic(); // ▶️ Começa a tocar a música sem delay
      setTimeout(() => unlockGate(true), 900);
    } else {
      // ❌ Errado
      state.attempts = (state.attempts || 0) + 1;
      saveState(state);
      setPinState("error");
      disableKeypad(true);

      const remaining = MAX_ATTEMPTS - state.attempts;

      if (state.attempts >= MAX_ATTEMPTS) {
        // Bloquear por 1 hora
        state.lockedUntil = Date.now() + LOCK_DURATION;
        saveState(state);
        setTimeout(() => {
          currentCode = "";
          showLockedUI(LOCK_DURATION);
        }, 700);
      } else {
        msgEl.textContent = remaining === 1
          ? "⚠️ Código incorreto. Última tentativa!"
          : `Código incorreto. Restam ${remaining} tentativas.`;
        msgEl.className = "pg-message";
        setTimeout(() => {
          currentCode = "";
          updatePinDots();
          updateAttemptDots();
          disableKeypad(false);
        }, 700);
      }
    }
  }

  // ── UI de bloqueio ─────────────────────────────
  function showLockedUI(durationMs) {
    // Esvaziar PIN dots e desabilitar teclado
    currentCode = "";
    updatePinDots();
    disableKeypad(true);

    msgEl.textContent = "🔒 Acesso bloqueado por 1 hora";
    msgEl.className = "pg-message locked";

    // Criar countdown
    attEl.innerHTML = "";
    const countdown = document.createElement("div");
    countdown.className = "pg-countdown";
    countdown.id = "pg-countdown";
    attEl.appendChild(countdown);

    let endTime = state.lockedUntil || (Date.now() + durationMs);

    function tick() {
      const rem = Math.max(0, endTime - Date.now());
      const h = Math.floor(rem / 3600000);
      const m = Math.floor((rem % 3600000) / 60000);
      const s = Math.floor((rem % 60000) / 1000);
      countdown.textContent =
        String(h).padStart(2, "0") + ":" +
        String(m).padStart(2, "0") + ":" +
        String(s).padStart(2, "0");

      if (rem <= 0) {
        clearInterval(countdownTimer);
        // Resetar
        state.attempts = 0;
        state.lockedUntil = null;
        saveState(state);
        buildAttemptDots();
        updatePinDots();
        disableKeypad(false);
        msgEl.textContent = "";
        msgEl.className = "pg-message";
      }
    }

    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  // ── Desabilitar teclado ─────────────────────────
  function disableKeypad(disabled) {
    keypad.querySelectorAll(".pg-key").forEach(k => {
      k.disabled = disabled;
    });
  }

  // ── Desbloquear o gate ─────────────────────────
  function unlockGate(animate) {
    autoPlayMusic(); // ▶️ Tocar a música imediatamente (sem delay)
    if (animate) {
      gate.classList.add("pg-unlocked");
      setTimeout(() => {
        gate.classList.add("pg-hidden");
        document.body.style.overflow = "";
        document.body.style.position = "";
        document.body.style.width = "";
        document.body.style.height = "";
      }, 900);
    } else {
      gate.classList.add("pg-hidden");
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.height = "";
    }
  }

  // ── Auto-play da música após senha correta ──────
  function autoPlayMusic() {
    const audioEl = document.getElementById("audio-player");
    const btnPlayEl = document.getElementById("btn-play");
    const waveEl = document.querySelector(".player-wave");
    const PAUSE_SVG_LOCAL = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;
    if (!audioEl) return;
    audioEl.play().then(() => {
      if (btnPlayEl) btnPlayEl.innerHTML = PAUSE_SVG_LOCAL;
      if (waveEl) waveEl.classList.add("playing");
      // Sincronizar com o estado global do player
      playing = true;
    }).catch(() => {
      // Navegador bloqueou o autoplay — usuário precisará clicar no play
    });
  }

  // ── Eventos do teclado numérico ─────────────────
  keypad.querySelectorAll(".pg-key[data-val]").forEach(btn => {
    btn.addEventListener("click", () => typeDigit(btn.dataset.val));
  });
  document.getElementById("pg-key-clear").addEventListener("click", clearDigit);
  document.getElementById("pg-key-enter").addEventListener("click", () => {
    if (currentCode.length > 0) confirmCode();
  });

  // Suporte ao teclado físico (quando o gate estiver visível)
  document.addEventListener("keydown", e => {
    if (gate.classList.contains("pg-hidden")) return;
    if (/^[0-9]$/.test(e.key)) { typeDigit(e.key); return; }
    if (e.key === "Backspace") { clearDigit(); return; }
    if (e.key === "Enter") { if (currentCode.length > 0) confirmCode(); }
  });

  // ── Partículas da tela de senha ─────────────────
  function buildParticles() {
    const container = document.getElementById("pg-particles");
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("div");
      p.className = "pg-particle";
      const size = Math.random() * 5 + 2;
      p.style.cssText = `
        width:${size}px; height:${size}px;
        top:${Math.random() * 100}%; left:${Math.random() * 100}%;
        --dur:${5 + Math.random() * 8}s;
        --delay:${Math.random() * 6}s;
        opacity:${0.3 + Math.random() * 0.5};
      `;
      container.appendChild(p);
    }
  }

  // ── Corações flutuantes da tela de senha ─────────
  function spawnPgHearts() {
    const container = document.getElementById("pg-hearts");
    const symbols = ["❤️", "💕", "💖", "✨", "🌸", "💗"];
    setInterval(() => {
      if (gate.classList.contains("pg-hidden")) return;
      const h = document.createElement("div");
      h.className = "pg-heart-item";
      h.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      h.style.cssText = `
        left:${Math.random() * 100}%;
        --size:${0.7 + Math.random() * 1}rem;
        --dur:${7 + Math.random() * 6}s;
        --delay:0s;
        --drift:${(Math.random() - 0.5) * 60}px;
      `;
      container.appendChild(h);
      setTimeout(() => h.remove(), 14000);
    }, 900);
  }

  init();
})();


/* ──────────────────────────────────────────
   🔧 CONFIG — PERSONALIZE AQUI
────────────────────────────────────────── */
const CONFIG = {
  // 👤 Nome dela
  HER_NAME: "Meu amor",

  // 👤 Seu nome (assinatura da carta)
  YOUR_NAME: "Seu amor ❤️",

  // 📅 Data de início do relacionamento (formato: "YYYY-MM-DD")
  RELATIONSHIP_START: "2024-09-21",

  // 🔑 Palavra secreta para easter egg (ela digita qualquer lugar)
  SECRET_WORD: "euteamo",

  // 🌙 Easter egg: quantos cliques seguidos no planeta central
  HEART_CLICKS_NEEDED: 7,
};

/* ──────────────────────────────────────────
   🌍 PLANETAS — Edite textos e adicione fotos
────────────────────────────────────────── */
const PLANETS = {
  1: {
    icon: "☿️",
    title: "Mercúrio",
    text: "Você é Mercúrio, pois é a pessoa mais rápida a fazer meu coração disparar. Bastou um olhar e eu já estava perdido em você. 💓",
    photos: ["☿️", "💫", "✨"],
  },
  2: {
    icon: "💛",
    title: "Vênus",
    text: "Você é Vênus, pois é a coisa mais linda do universo inteiro. A deusa do amor não chega nem perto de você. 💛✨",
    photos: ["💛", "🌹", "💕"],
  },
  3: {
    icon: "🌍",
    title: "Terra",
    text: "Você é a Terra, pois é o meu lar. Não importa onde eu esteja, meu lugar favorito no mundo é do seu lado. 🌍❤️",
    photos: ["🌍", "🏡", "💚"],
  },
  4: {
    icon: "🔴",
    title: "Marte",
    text: "Você é Marte, pois o nosso amor é tão forte que sobreviveria até em outro planeta. Eu iria até lá por você. 🔴🚀",
    photos: ["🔴", "🚀", "❤️‍🔥"],
  },
  5: {
    icon: "🟠",
    title: "Júpiter",
    text: "Você é Júpiter, pois o meu amor por você é gigante — o maior de todo o sistema solar. E não para de crescer. 🟠💖",
    photos: ["🟠", "⭐", "💗"],
  },
  6: {
    icon: "🪐",
    title: "Saturno",
    text: "Você é Saturno, pois merece o anel mais bonito do universo. E se eu pudesse, te daria todos eles. 🪐💍",
    photos: ["🪐", "💍", "✨"],
  },
  7: {
    icon: "🔵",
    title: "Urano",
    text: "Você é Urano, pois é única, diferente de tudo que já existiu. Ninguém nesse universo se compara a você. 🔵💙",
    photos: ["🔵", "🦋", "💎"],
  },
  8: {
    icon: "💙",
    title: "Netuno",
    text: "Você é Netuno, pois o meu amor por você é profundo como o oceano. Sem fim, sem fundo. 💙🌊",
    photos: ["💙", "🌊", "🥺"],
  },
};

/* ──────────────────────────────────────────
   🖼 FOTOS — Mural de Memórias
   Para adicionar fotos reais:
   src: "sua-foto.jpg"  (coloque na mesma pasta)
   ou  src: ""          (deixa o emoji placeholder)
────────────────────────────────────────── */
const PHOTOS = [
  {
    id: 1,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.19.jpeg",
    emoji: "📸",
    question: "Maior time do MUNDO?",
    password: "Juventude",
    rot: -3,
    tape: -2
  },
  {
    id: 2,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.20.jpeg",
    emoji: "🌅",
    question: "M,M,L...?",
    password: "Mel Mitcha Lili",
    rot: 2,
    tape: 1
  },
  {
    id: 3,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.20 (1).jpeg",
    emoji: "☕",
    question: "Coisa mais GOSTOSA do mundo com V além de VOCÊ?",
    password: "Vodka",
    rot: -1,
    tape: -3
  },
  {
    id: 4,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.20 (2).jpeg",
    emoji: "😂",
    question: "Quais serão os nomes do nosso Golden e Bernese?",
    password: "Neymar e Messi",
    rot: 4,
    tape: 2
  },
  {
    id: 5,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.21.jpeg",
    emoji: "🌸",
    question: "Qual meu sonho?",
    options: [
      "A) Casar contigo",
      "B) Ter filhos contigo",
      "C) Viajar o mundo contigo",
      "D) Juventude ser campeão da Libertadores",
      "E) A, B, C"
    ],
    password: "E",
    rot: -4,
    tape: -1
  },
  {
    id: 6,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.21 (1).jpeg",
    emoji: "🎉",
    question: "Qual o homem mais bonito do mundo?",
    password: "Gui",
    extraMessage: "Neymar também...",
    rot: 2,
    tape: 3
  },
  {
    id: 7,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.21 (2).jpeg",
    emoji: "🌙",
    question: "Quanto é 25% de 320?",
    password: "80",
    rot: -2,
    tape: -2
  },
  {
    id: 8,
    src: "imagens/WhatsApp Unknown 2026-06-08 at 10.24.01/WhatsApp Image 2026-06-08 at 10.23.22.jpeg",
    emoji: "💕",
    question: "Qual é a minha série favorita?",
    password: "Breaking Bad",
    rot: 3,
    tape: 1
  },
];

const CAROUSEL_PHOTOS = [
  { src: "imagens_dois/foto2.jpeg", caption: "" },
  { src: "imagens_dois/foto3.jpeg", caption: "" },
  { src: "imagens_dois/foto4.jpeg", caption: "" },
  { src: "imagens_dois/foto5.jpeg", caption: "" },
  { src: "imagens_dois/foto6.jpeg", caption: "" },
  { src: "imagens_dois/foto7.jpeg", caption: "" },
  { src: "imagens_dois/foto8.jpeg", caption: "" },
  { src: "imagens_dois/foto9.jpeg", caption: "" },
  { src: "imagens_dois/foto10.jpeg", caption: "" },
  { src: "imagens_dois/foto11.jpeg", caption: "" },
  { src: "imagens_dois/foto12.jpeg", caption: "" },
  { src: "imagens_dois/foto13.jpeg", caption: "" },
  { src: "imagens_dois/foto14.jpeg", caption: "" },
  { src: "imagens_dois/foto15.jpeg", caption: "" },
  { src: "imagens_dois/foto16.jpeg", caption: "" },
  { src: "imagens_dois/foto17.jpeg", caption: "" },
  { src: "imagens_dois/foto18.jpeg", caption: "" },
  { src: "imagens_dois/foto19.jpeg", caption: "" },
];

/* ──────────────────────────────────────────
   ✉️ CARTA — Texto completo
   Use \n para novas linhas
────────────────────────────────────────── */
const LETTER_TEXT = `Amor,

Existem coisas que eu tento dizer todo dia mas que as palavras sempre parecem pequenas demais.

Você chegou na minha vida e mudou o tom de tudo. É como se o mundo tivesse ficado em cores quando antes era preto e branco.

Eu olho pra você dormindo e fico pensando que não merecia tanta sorte assim. Olho pra você rindo e fico com vontade de parar o tempo.

Obrigado por cada mensagem de bom dia e boa noite. Por cada abraço que dura um segundo a mais. Por cada vez que você pega minha mão sem eu pedir.

Você é meu lugar favorito no mundo.

E eu prometo que vou continuar tentando te mostrar isso todo dia, mesmo quando as palavras falharem.

Eu te amo tanto.`;

/* ──────────────────────────────────────────
   💬 EASTER EGGS — Mensagens e reações
────────────────────────────────────────── */
const EASTER_EGGS = [
  { emoji: "💌", msg: "Você encontrou um segredo! Sabia que eu penso em você enquanto trabalho, enquanto dirijo, enquanto tento não pensar em você? 😂❤️" },
  { emoji: "🌹", msg: "Segredo desbloqueado: você é literalmente a pessoa mais linda que eu já vi na vida. E olho pra você todo dia e ainda me surpreendo." },
  { emoji: "🔑", msg: "PARABÉNS! Você descobriu o easter egg secreto. Prêmio: 1 abraço de 5 minutos sem tempo. Pode cobrar. ❤️" },
  { emoji: "✨", msg: "Segredo: quando você sorri, eu fico com a cara de bobo que você já viu. Não me envergonho. Vale cada segundo." },
];

/* ══════════════════════════════════════════════════
   CÓDIGO — Não precisa editar abaixo desta linha
   (a menos que queira customizar comportamentos)
══════════════════════════════════════════════════ */

// ── Atualiza nome na página
document.getElementById("letter-from").textContent = CONFIG.YOUR_NAME;
document.querySelector(".intro-sub strong").textContent = CONFIG.HER_NAME;

// ── Cursor personalizado ────────────────────────
const dot = document.getElementById("cursor-dot");
const ring = document.getElementById("cursor-ring");
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener("mousemove", e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx + "px";
  dot.style.top = my + "px";
});

(function animRing() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  ring.style.left = rx + "px";
  ring.style.top = ry + "px";
  requestAnimationFrame(animRing);
})();

// ── PARTÍCULAS (canvas global) ──────────────────
const canvas = document.getElementById("particles-canvas");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function createParticle() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.8 + 0.3,
    dx: (Math.random() - 0.5) * 0.3,
    dy: -Math.random() * 0.4 - 0.1,
    alpha: Math.random() * 0.6 + 0.2,
    life: Math.random(),
  };
}

for (let i = 0; i < 120; i++) particles.push(createParticle());

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p, i) => {
    p.x += p.dx; p.y += p.dy;
    p.life += 0.004;
    const alpha = p.alpha * Math.abs(Math.sin(p.life * Math.PI));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 100, 160, ${alpha})`;
    ctx.fill();
    if (p.y < -10) { particles[i] = createParticle(); particles[i].y = canvas.height + 5; }
  });
  requestAnimationFrame(drawParticles);
}
drawParticles();

// ── ESTRELAS DA INTRO ───────────────────────────
function createIntroStars() {
  const container = document.getElementById("intro-stars");
  for (let i = 0; i < 120; i++) {
    const s = document.createElement("div");
    s.className = "star";
    const size = Math.random() * 2.5 + 0.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      top:${Math.random() * 100}%; left:${Math.random() * 100}%;
      --dur:${2 + Math.random() * 4}s;
      --delay:${Math.random() * 4}s;
      opacity:0.1;
    `;
    container.appendChild(s);
  }
}
createIntroStars();

// ── CORAÇÕES FLUTUANTES DA INTRO ────────────────
function spawnFloatingHearts() {
  const container = document.getElementById("intro-hearts");
  const hearts = ["❤️", "💕", "💖", "💗", "💝", "💞"];
  setInterval(() => {
    const h = document.createElement("div");
    h.className = "floating-heart";
    h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    h.style.cssText = `
      left:${Math.random() * 100}%;
      --size:${0.8 + Math.random() * 1.2}rem;
      --dur:${5 + Math.random() * 6}s;
      --delay:0s;
      --drift:${(Math.random() - 0.5) * 80}px;
    `;
    container.appendChild(h);
    setTimeout(() => h.remove(), 12000);
  }, 600);
}

// ── LOADING SCREEN ──────────────────────────────
let loadPct = 0;
const loadBar = document.getElementById("loading-bar");
const loadScreen = document.getElementById("loading-screen");
const introContent = document.getElementById("intro-content");

const loadInterval = setInterval(() => {
  loadPct += Math.random() * 8 + 2;
  if (loadPct >= 100) { loadPct = 100; clearInterval(loadInterval); finishLoading(); }
  loadBar.style.width = loadPct + "%";
}, 80);

function finishLoading() {
  setTimeout(() => {
    loadScreen.classList.add("fade-out");
    setTimeout(() => {
      loadScreen.style.display = "none";
      introContent.classList.remove("hidden");
      spawnFloatingHearts();
    }, 800);
  }, 400);
}

// ── BOTÃO INICIAR ────────────────────────────────
document.getElementById("btn-start").addEventListener("click", () => {
  revealSection("universe");
  smoothScrollTo("universe");
});

// ── REVELAR SEÇÕES (scroll + IntersectionObserver) ─
function revealSection(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add("revealed");
    el.classList.remove("hidden-section");
  }
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("revealed");
      e.target.classList.remove("hidden-section");
      // Anima barras de stats quando visível
      if (e.target.id === "stats") animateStats();
      // Atualiza nav
      const id = e.target.id;
      document.querySelectorAll(".nav-dot").forEach(d => {
        d.classList.toggle("active", d.getAttribute("href") === "#" + id);
      });
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll(".hidden-section").forEach(s => observer.observe(s));

function smoothScrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Nav dots click
document.querySelectorAll(".nav-dot").forEach(d => {
  d.addEventListener("click", e => {
    e.preventDefault();
    const id = d.getAttribute("href").slice(1);
    revealSection(id);
    smoothScrollTo(id);
  });
});

// ── GALÁXIA — modal dos planetas ────────────────
let sunClickCount = 0;

document.querySelectorAll(".planet").forEach(planet => {
  planet.addEventListener("click", () => {
    const id = planet.dataset.planet;
    const data = PLANETS[id];
    if (!data) return;

    const modalIcon = document.getElementById("modal-icon");
    if (modalIcon) {
      modalIcon.style.display = "none";
    }
    document.getElementById("modal-title").textContent = data.title;
    document.getElementById("modal-text").textContent = data.text;

    const photosEl = document.getElementById("modal-photos");
    photosEl.innerHTML = "";

    const realPhotos = data.photos.filter(p =>
      p.startsWith("http") ||
      p.endsWith(".jpg") ||
      p.endsWith(".png") ||
      p.endsWith(".jpeg") ||
      p.endsWith(".webp") ||
      p.endsWith(".gif")
    );

    if (realPhotos.length > 0) {
      photosEl.style.display = "flex";
      realPhotos.forEach(p => {
        const slot = document.createElement("div");
        slot.className = "modal-photo-slot";
        const img = document.createElement("img");
        img.src = p; img.alt = "foto";
        slot.appendChild(img);
        photosEl.appendChild(slot);
      });
    } else {
      photosEl.style.display = "none";
    }

    const modal = document.getElementById("planet-modal");
    modal.classList.remove("hidden");
  });
});

// Ao clicar no Sol: abre modal mostrando todos os planetas e suas frases juntos
document.getElementById("galaxy-sun").addEventListener("click", () => {
  const sunModal = document.getElementById("sun-modal");
  const listEl = document.getElementById("sun-planets-list");
  listEl.innerHTML = "";

  Object.keys(PLANETS).forEach(key => {
    const p = PLANETS[key];
    const item = document.createElement("div");
    item.className = "sun-planet-item";
    item.style.cssText = `
      display: flex;
      gap: 12px;
      align-items: center;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 10px;
      transition: transform 0.2s, background 0.2s;
    `;

    // Efeito de micro-interação ao passar o mouse
    item.addEventListener("mouseenter", () => {
      item.style.transform = "translateX(4px)";
      item.style.background = "rgba(255, 45, 120, 0.05)";
    });
    item.addEventListener("mouseleave", () => {
      item.style.transform = "translateX(0)";
      item.style.background = "rgba(255, 255, 255, 0.02)";
    });

    const iconWrap = document.createElement("div");
    iconWrap.style.cssText = `
      font-size: 1.5rem;
      min-width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 45, 120, 0.1);
      border-radius: 50%;
      box-shadow: 0 0 10px rgba(255, 45, 120, 0.15);
    `;
    iconWrap.textContent = p.icon;

    const textWrap = document.createElement("div");
    textWrap.style.cssText = `
      font-size: 0.95rem;
      line-height: 1.5;
      color: var(--white);
    `;

    const planetTitle = document.createElement("strong");
    planetTitle.style.cssText = `
      color: var(--pink-light);
      margin-right: 6px;
      font-size: 1rem;
    `;
    planetTitle.textContent = p.title + ":";

    const phraseText = document.createElement("span");
    phraseText.style.color = "var(--white)";
    phraseText.textContent = p.text;

    textWrap.appendChild(planetTitle);
    textWrap.appendChild(phraseText);
    item.appendChild(iconWrap);
    item.appendChild(textWrap);
    listEl.appendChild(item);
  });

  sunModal.classList.remove("hidden");
});

document.getElementById("modal-close").addEventListener("click", () => {
  document.getElementById("planet-modal").classList.add("hidden");
});
document.querySelector("#planet-modal .modal-backdrop").addEventListener("click", () => {
  document.getElementById("planet-modal").classList.add("hidden");
});

document.getElementById("sun-modal-close").addEventListener("click", () => {
  document.getElementById("sun-modal").classList.add("hidden");
});
document.querySelector("#sun-modal .modal-backdrop").addEventListener("click", () => {
  document.getElementById("sun-modal").classList.add("hidden");
});

// ── MURAL DE MEMÓRIAS — polaroids ───────────────
// ── MURAL DE MEMÓRIAS — polaroids com trava e cadeado ───────────────
const unlockedMemories = {};

function isMemoryUnlocked(id) {
  return !!unlockedMemories[id];
}

function setMemoryUnlocked(id, unlocked) {
  unlockedMemories[id] = unlocked;
}

function buildPolaroids() {
  const grid = document.getElementById("polaroid-grid");
  grid.innerHTML = ""; // Limpa o grid antes de reconstruir

  PHOTOS.forEach((photo) => {
    const isUnlocked = isMemoryUnlocked(photo.id);

    const div = document.createElement("div");
    div.className = "polaroid" + (isUnlocked ? " unlocked" : " locked");
    div.style.setProperty("--rot", photo.rot + "deg");
    div.style.setProperty("--tape-rot", photo.tape_rot || (photo.tape + "deg"));

    // Wrapper para a imagem/emoji e overlay de cadeado
    const imgWrap = document.createElement("div");
    imgWrap.className = "polaroid-img-wrap";

    const imgDiv = document.createElement("div");
    imgDiv.className = "polaroid-img";

    if (photo.src) {
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      imgDiv.appendChild(img);
    } else {
      imgDiv.style.background = "linear-gradient(135deg, rgba(255, 45, 120, 0.05), rgba(255, 255, 255, 0.05))";
    }

    imgWrap.appendChild(imgDiv);

    // Se estiver bloqueado, adiciona o overlay de cadeado
    if (!isUnlocked) {
      const lockOverlay = document.createElement("div");
      lockOverlay.className = "polaroid-lock-overlay";

      const lockIcon = document.createElement("span");
      lockIcon.className = "lock-icon";
      lockIcon.textContent = "🔒";

      const lockText = document.createElement("span");
      lockText.className = "lock-text";
      lockText.textContent = "Bloqueado";

      lockOverlay.appendChild(lockIcon);
      lockOverlay.appendChild(lockText);
      imgWrap.appendChild(lockOverlay);
    }

    div.appendChild(imgWrap);

    // Tira o mini título do card conforme solicitado ("Tirar o mini titulo que esta na foto")

    grid.appendChild(div);

    div.addEventListener("click", () => {
      if (isMemoryUnlocked(photo.id)) {
        openLightbox(photo);
      } else {
        openMemoryUnlockModal(photo);
      }
    });
  });
}

// Controle de desbloqueio de memórias
let currentPhotoToUnlock = null;

function openMemoryUnlockModal(photo) {
  currentPhotoToUnlock = photo;

  const modal = document.getElementById("memory-lock-modal");
  const questionEl = document.getElementById("memory-question");
  const inputWrapper = document.getElementById("memory-input-wrapper");
  const inputEl = document.getElementById("memory-answer-input");
  const errorEl = document.getElementById("memory-error-msg");
  const unlockBtn = document.getElementById("btn-unlock-memory");
  const optionsContainer = document.getElementById("memory-options-container");

  questionEl.textContent = photo.question;
  inputEl.value = "";
  errorEl.classList.add("hidden");

  if (photo.options) {
    inputWrapper.style.display = "none";
    unlockBtn.style.display = "none";
    optionsContainer.classList.remove("hidden");
    optionsContainer.innerHTML = "";

    photo.options.forEach((option) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt";
      btn.textContent = option;
      btn.addEventListener("click", () => {
        const letter = option.trim().charAt(0);
        checkMemoryOption(letter);
      });
      optionsContainer.appendChild(btn);
    });
  } else {
    inputWrapper.style.display = "block";
    unlockBtn.style.display = "block";
    optionsContainer.classList.add("hidden");
    optionsContainer.innerHTML = "";
    setTimeout(() => inputEl.focus(), 50);
  }

  modal.classList.remove("hidden");
}

function normalizeString(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove acentos
    .replace(/[^a-z0-9]/g, "") // Remove espaços, pontuação, etc.
    .trim();
}

function checkMemoryOption(selectedOption) {
  if (!currentPhotoToUnlock) return;

  const errorEl = document.getElementById("memory-error-msg");
  const optionsContainer = document.getElementById("memory-options-container");

  const normUser = normalizeString(selectedOption);
  const normCorrect = normalizeString(currentPhotoToUnlock.password);

  if (normUser === normCorrect) {
    setMemoryUnlocked(currentPhotoToUnlock.id, true);
    spawnEmojiExplosion();

    document.getElementById("memory-lock-modal").classList.add("hidden");
    buildPolaroids();
    currentPhotoToUnlock = null;
  } else {
    errorEl.classList.remove("hidden");
    optionsContainer.classList.add("wobble-error");
    setTimeout(() => {
      optionsContainer.classList.remove("wobble-error");
    }, 500);
  }
}

function checkMemoryAnswer() {
  if (!currentPhotoToUnlock) return;

  const inputEl = document.getElementById("memory-answer-input");
  const errorEl = document.getElementById("memory-error-msg");
  const userAnswer = inputEl.value;

  const normUser = normalizeString(userAnswer);
  const normCorrect = normalizeString(currentPhotoToUnlock.password);

  if (normUser === normCorrect) {
    setMemoryUnlocked(currentPhotoToUnlock.id, true);
    spawnEmojiExplosion();

    document.getElementById("memory-lock-modal").classList.add("hidden");
    buildPolaroids();
    currentPhotoToUnlock = null;
  } else {
    errorEl.classList.remove("hidden");
    inputEl.classList.add("wobble-error");
    setTimeout(() => {
      inputEl.classList.remove("wobble-error");
    }, 500);
  }
}

// Configura eventos do modal de memória
document.getElementById("memory-lock-close").addEventListener("click", () => {
  document.getElementById("memory-lock-modal").classList.add("hidden");
});
document.querySelector("#memory-lock-modal .modal-backdrop").addEventListener("click", () => {
  document.getElementById("memory-lock-modal").classList.add("hidden");
});
document.getElementById("btn-unlock-memory").addEventListener("click", checkMemoryAnswer);
document.getElementById("memory-answer-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    checkMemoryAnswer();
  }
});

buildPolaroids();

// ── CAROUSEL DE MEMÓRIAS ADICIONAIS ────────────────
let currentCarouselIndex = 0;

function buildCarousel() {
  const track = document.getElementById("carousel-track");
  if (!track) return;
  track.innerHTML = "";

  // Clona e embaralha as fotos de forma aleatória
  const shuffledPhotos = [...CAROUSEL_PHOTOS].sort(() => Math.random() - 0.5);

  shuffledPhotos.forEach((photo) => {
    const slide = document.createElement("div");
    slide.className = "carousel-slide";

    const div = document.createElement("div");
    div.className = "polaroid unlocked";
    div.style.setProperty("--rot", "0deg");
    div.style.setProperty("--tape-rot", "1deg");
    div.style.cursor = "pointer";
    div.style.width = "100%";
    div.style.maxWidth = "330px";

    const imgWrap = document.createElement("div");
    imgWrap.className = "polaroid-img-wrap";

    const imgDiv = document.createElement("div");
    imgDiv.className = "polaroid-img";

    if (photo.src) {
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption;
      imgDiv.appendChild(img);
    } else {
      imgDiv.style.background = "linear-gradient(135deg, rgba(255, 45, 120, 0.05), rgba(255, 255, 255, 0.05))";
    }

    imgWrap.appendChild(imgDiv);
    div.appendChild(imgWrap);

    const cap = document.createElement("p");
    cap.className = "polaroid-caption";
    cap.textContent = photo.caption;
    div.appendChild(cap);

    slide.appendChild(div);
    track.appendChild(slide);

    div.addEventListener("click", () => {
      openLightbox(photo);
    });
  });

  updateCarouselPosition();
}

function updateCarouselPosition() {
  const track = document.getElementById("carousel-track");
  if (track) {
    track.style.transform = `translateX(-${currentCarouselIndex * 100}%)`;
  }
}

document.getElementById("carousel-prev").addEventListener("click", () => {
  if (currentCarouselIndex > 0) {
    currentCarouselIndex--;
  } else {
    currentCarouselIndex = CAROUSEL_PHOTOS.length - 1;
  }
  updateCarouselPosition();
});

document.getElementById("carousel-next").addEventListener("click", () => {
  if (currentCarouselIndex < CAROUSEL_PHOTOS.length - 1) {
    currentCarouselIndex++;
  } else {
    currentCarouselIndex = 0;
  }
  updateCarouselPosition();
});

buildCarousel();

function openLightbox(photo) {
  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  const cap = document.getElementById("lightbox-caption");
  if (photo.src) {
    img.src = photo.src;
    img.style.display = "block";
  } else {
    img.style.display = "none";
  }

  let captionText = photo.caption;
  if (photo.extraMessage) {
    captionText += ` - ${photo.extraMessage}`;
  }
  cap.textContent = captionText;

  lb.classList.remove("hidden");
}
document.getElementById("lightbox-close").addEventListener("click", () => {
  document.getElementById("lightbox").classList.add("hidden");
});
document.getElementById("lightbox-close-btn").addEventListener("click", () => {
  document.getElementById("lightbox").classList.add("hidden");
});

// ── ESTATÍSTICAS ─────────────────────────────────
function animateStats() {
  // Contador de dias juntos
  const start = new Date(CONFIG.RELATIONSHIP_START);
  const now = new Date();
  const days = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  animateCounter(document.getElementById("counter-days"), 0, days, 1800);

  // Outros contadores
  document.querySelectorAll(".counter-anim").forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    animateCounter(el, 0, target, 1400);
  });

  // Barras animadas
  setTimeout(() => {
    document.querySelectorAll(".stat-bar").forEach(bar => {
      const target = bar.getAttribute("data-target");
      bar.style.width = target;
    });
  }, 300);
}

function animateCounter(el, from, to, duration) {
  const startTime = performance.now();
  (function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.round(from + (to - from) * eased).toLocaleString("pt-BR");
    if (progress < 1) requestAnimationFrame(update);
  })(performance.now());
}

// ── CARTA DIGITAL ────────────────────────────────
// Data da carta
document.getElementById("letter-date").textContent = "12 de julho de 2026";

document.getElementById("btn-open-letter").addEventListener("click", () => {
  // Anima envelope
  document.getElementById("envelope-flap").classList.add("open");
  document.getElementById("envelope-seal").classList.add("hide");

  setTimeout(() => {
    document.getElementById("envelope").style.opacity = "0";
    document.getElementById("envelope").style.transform = "scale(0.9)";
    document.getElementById("envelope").style.transition = "opacity 0.4s, transform 0.4s";
    setTimeout(() => {
      document.getElementById("envelope").style.display = "none";
      const paper = document.getElementById("letter-paper");
      paper.classList.remove("hidden");
      typewriterEffect(document.getElementById("letter-body"), LETTER_TEXT, 60);
    }, 400);
  }, 700);
});

function typewriterEffect(el, text, speed) {
  el.innerHTML = "";
  const cursor = document.createElement("span");
  cursor.className = "cursor-blink";
  el.appendChild(cursor);
  let i = 0;
  const iv = setInterval(() => {
    if (i < text.length) {
      const char = text[i];
      if (char === "\n") {
        cursor.before(document.createElement("br"));
      } else {
        cursor.before(document.createTextNode(char));
      }
      i++;
      // Scroll automático dentro da carta
      el.parentElement.scrollTop = el.parentElement.scrollHeight;
    } else {
      clearInterval(iv);
      setTimeout(() => cursor.remove(), 2000);
    }
  }, speed);
}

// ── PLAYER DE MÚSICA ─────────────────────────────
const audio = document.getElementById("audio-player");
const btnPlay = document.getElementById("btn-play");
const fill = document.getElementById("player-fill");
const wave = document.querySelector(".player-wave");
let playing = false;

const PLAY_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
const PAUSE_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;

btnPlay.addEventListener("click", () => {
  if (!audio.src && !audio.querySelector("source")) {
    // Sem música configurada — mostra dica
    showFloatingTip("🎵 Adicione seu arquivo de música: coloque 'musica.mp3' na pasta e descomente a tag <source> no HTML");
    return;
  }
  if (playing) { audio.pause(); btnPlay.innerHTML = PLAY_SVG; wave.classList.remove("playing"); }
  else { audio.play(); btnPlay.innerHTML = PAUSE_SVG; wave.classList.add("playing"); }
  playing = !playing;
});

audio.addEventListener("timeupdate", () => {
  if (audio.duration) fill.style.width = (audio.currentTime / audio.duration * 100) + "%";
});

function showFloatingTip(msg) {
  const tip = document.createElement("div");
  tip.style.cssText = `
    position:fixed; bottom:90px; left:24px; max-width:260px;
    background:rgba(0,0,0,0.85); border:1px solid rgba(255,45,120,0.3);
    color:#ccc; font-size:0.72rem; padding:10px 14px; border-radius:10px;
    z-index:50; animation:slide-up 0.3s forwards;
    backdrop-filter:blur(8px); line-height:1.5;
  `;
  tip.textContent = msg;
  document.body.appendChild(tip);
  setTimeout(() => tip.remove(), 5000);
}

// ── FINALE ÉPICO ─────────────────────────────────
document.getElementById("btn-finale").addEventListener("click", () => {
  const overlay = document.getElementById("finale-overlay");
  overlay.classList.remove("hidden");

  // Fade in gradual
  overlay.style.opacity = "0";
  overlay.style.transition = "opacity 0.8s";
  requestAnimationFrame(() => { overlay.style.opacity = "1"; });

  buildStarrySky();
  buildHeartsRain();
  startFireworks();

  setTimeout(() => {
    document.getElementById("finale-message").style.opacity = "0";
    document.getElementById("finale-message").style.transition = "opacity 1.5s";
    requestAnimationFrame(() => {
      document.getElementById("finale-message").style.opacity = "1";
    });
  }, 600);
});

document.getElementById("btn-back-from-finale").addEventListener("click", () => {
  document.getElementById("finale-overlay").classList.add("hidden");
  smoothScrollTo("intro");
});

function buildStarrySky() {
  const sky = document.getElementById("starry-sky");
  sky.innerHTML = "";
  for (let i = 0; i < 200; i++) {
    const s = document.createElement("div");
    s.className = "sky-star";
    const sz = Math.random() * 3 + 0.5;
    s.style.cssText = `
      width:${sz}px; height:${sz}px;
      top:${Math.random() * 100}%; left:${Math.random() * 100}%;
      --dur:${2 + Math.random() * 4}s;
      --delay:${Math.random() * 5}s;
    `;
    sky.appendChild(s);
  }
}

function buildHeartsRain() {
  const rain = document.getElementById("hearts-rain");
  rain.innerHTML = "";
  const symbols = ["❤️", "💕", "💖", "💗", "🌹", "✨", "💫", "🌸", "💝"];
  for (let i = 0; i < 40; i++) {
    const h = document.createElement("div");
    h.className = "rain-heart";
    h.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    h.style.cssText = `
      left:${Math.random() * 100}%;
      --size:${1 + Math.random() * 2}rem;
      --dur:${3 + Math.random() * 5}s;
      --delay:${Math.random() * 6}s;
      --opacity:${0.5 + Math.random() * 0.5};
    `;
    rain.appendChild(h);
  }
}

// ── FOGOS / FIREWORKS ────────────────────────────
function startFireworks() {
  const fw = document.getElementById("fireworks-canvas");
  const fwx = fw.getContext("2d");
  fw.width = window.innerWidth;
  fw.height = window.innerHeight;

  let particles_fw = [];
  const colors = ["#ff2d78", "#ff6fa8", "#fff", "#ffb347", "#e8003d", "#ff9aaa", "#ffd6e7"];

  function explode(x, y) {
    for (let i = 0; i < 60; i++) {
      const angle = (Math.PI * 2 / 60) * i;
      const speed = Math.random() * 5 + 2;
      particles_fw.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * 3 + 1,
      });
    }
  }

  function animFW() {
    fwx.clearRect(0, 0, fw.width, fw.height);
    particles_fw = particles_fw.filter(p => p.alpha > 0.02);
    particles_fw.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.08;
      p.alpha -= 0.018;
      fwx.beginPath();
      fwx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fwx.fillStyle = p.color;
      fwx.globalAlpha = p.alpha;
      fwx.fill();
    });
    fwx.globalAlpha = 1;
    requestAnimationFrame(animFW);
  }
  animFW();

  // Explosões automáticas
  let fwCount = 0;
  const fwInterval = setInterval(() => {
    explode(
      Math.random() * fw.width * 0.8 + fw.width * 0.1,
      Math.random() * fw.height * 0.5 + 60
    );
    fwCount++;
    if (fwCount > 30) clearInterval(fwInterval);
  }, 400);
}

// ── EMOJI EXPLOSION (quiz) ────────────────────────
function spawnEmojiExplosion() {
  const emojis = ["🎉", "💕", "🎊", "✨", "💖", "🌟", "🥳"];
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const el = document.createElement("div");
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = `
        position:fixed; font-size:${1.5 + Math.random() * 1.5}rem;
        top:${20 + Math.random() * 60}%; left:${5 + Math.random() * 90}%;
        pointer-events:none; z-index:60;
        animation:float-up ${1.5 + Math.random()}s ease-out forwards;
        --drift:${(Math.random() - 0.5) * 100}px;
        --dur:${1.5 + Math.random()}s;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }, i * 80);
  }
}

// ── EASTER EGGS ────────────────────────────────────
let secretBuffer = "";
let eggIndex = 0;

// Palavra secreta via teclado
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  secretBuffer = (secretBuffer + e.key.toLowerCase()).slice(-CONFIG.SECRET_WORD.length);
  if (secretBuffer === CONFIG.SECRET_WORD) {
    secretBuffer = "";
    showEasterEgg(eggIndex % EASTER_EGGS.length);
    eggIndex++;
  }
});

// Konami code básico: ↑↑↓↓←→←→
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"];
let konamiPos = 0;
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  if (e.key === KONAMI[konamiPos]) {
    konamiPos++;
    if (konamiPos === KONAMI.length) {
      konamiPos = 0;
      showEasterEgg(1);
    }
  } else { konamiPos = 0; }
});

// Clique rápido no player
let playerClicks = 0;
document.getElementById("music-player").addEventListener("click", () => {
  playerClicks++;
  if (playerClicks >= 5) {
    playerClicks = 0;
    showEasterEgg(2);
  }
  setTimeout(() => { playerClicks = 0; }, 1500);
});

function showEasterEgg(i) {
  const egg = EASTER_EGGS[i] || EASTER_EGGS[0];
  document.getElementById("easter-emoji").textContent = egg.emoji;
  document.getElementById("easter-msg").textContent = egg.msg;
  document.getElementById("easter-egg-overlay").classList.remove("hidden");
  spawnEmojiExplosion();
}
document.getElementById("btn-close-easter").addEventListener("click", () => {
  document.getElementById("easter-egg-overlay").classList.add("hidden");
});

// ── EFEITO DE MOUSE (rastro de partículas) ─────────
const trailCanvas = document.createElement("canvas");
trailCanvas.style.cssText = "position:fixed;inset:0;z-index:1;pointer-events:none;";
trailCanvas.id = "trail-canvas";
document.body.appendChild(trailCanvas);
const tCtx = trailCanvas.getContext("2d");
trailCanvas.width = window.innerWidth;
trailCanvas.height = window.innerHeight;
window.addEventListener("resize", () => {
  trailCanvas.width = window.innerWidth;
  trailCanvas.height = window.innerHeight;
});

let trailParts = [];
document.addEventListener("mousemove", e => {
  for (let i = 0; i < 2; i++) {
    trailParts.push({
      x: e.clientX + (Math.random() - 0.5) * 10,
      y: e.clientY + (Math.random() - 0.5) * 10,
      r: Math.random() * 3 + 1,
      alpha: 0.5,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -Math.random() * 1.5 - 0.5,
    });
  }
});

(function animTrail() {
  tCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  trailParts = trailParts.filter(p => p.alpha > 0.01);
  trailParts.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    p.alpha -= 0.025;
    tCtx.beginPath();
    tCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    tCtx.fillStyle = `rgba(255, 80, 140, ${p.alpha})`;
    tCtx.fill();
  });
  requestAnimationFrame(animTrail);
})();

// ── REVEAL AO SCROLL (fade-in de elementos) ────────
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = "1";
      e.target.style.transform = "translateY(0)";
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll(".section-header, .stat-card, .polaroid, .roulette-wheel-wrapper").forEach(el => {
  el.style.opacity = "0";
  el.style.transform = "translateY(30px)";
  el.style.transition = "opacity 0.7s var(--ease-out-expo), transform 0.7s var(--ease-out-expo)";
  revealObs.observe(el);
});

// ── EFEITO DE PROFUNDIDADE 3D no hover da headline ──
const headline = document.querySelector(".intro-headline");
if (headline) {
  document.addEventListener("mousemove", e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const rx_h = ((e.clientY - cy) / cy) * 6;
    const ry_h = ((e.clientX - cx) / cx) * -6;
    headline.style.transform = `perspective(600px) rotateX(${rx_h}deg) rotateY(${ry_h}deg)`;
  });
}

// ── CUPONS DE AMOR INTERATIVOS ──────────────────
let unlockedCoupons = {};

function initCoupons() {
  // Botão de resetar cupons
  const btnReset = document.getElementById("btn-reset-coupons");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      // Limpa o estado local
      for (const key in unlockedCoupons) {
        delete unlockedCoupons[key];
      }
      // Tranca novamente todos os cupons na tela
      document.querySelectorAll(".coupon-card").forEach(card => {
        card.classList.remove("unlocked");
        card.classList.add("locked");
        const overlay = card.querySelector(".coupon-overlay");
        if (overlay) overlay.style.display = "";
      });
      spawnEmojiExplosion();
    });
  }

  document.querySelectorAll(".coupon-card").forEach(card => {
    const id = card.id;
    const overlay = card.querySelector(".coupon-overlay");

    if (overlay) {
      overlay.addEventListener("click", () => {
        if (!unlockedCoupons[id]) {
          unlockedCoupons[id] = true;
          card.classList.add("unlocked");
          card.classList.remove("locked");
          spawnEmojiExplosion();

          // Oculta o overlay após a animação de fade-out acabar (400ms)
          setTimeout(() => {
            overlay.style.display = "none";
          }, 400);
        }
      });
    }
  });
}

initCoupons();

/* ── FIM DO SCRIPT ── */
console.log("%c❤️ Feito com muito amor.", "color:#ff2d78;font-size:18px;font-weight:bold;");
console.log("%cSe você encontrou isso, saiba que alguém se dedicou muito pra te fazer sorrir hoje.", "color:#ff9aaa;font-size:13px;");