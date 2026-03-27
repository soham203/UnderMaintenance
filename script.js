/* =============================================
   UNDER MAINTENANCE — Interactive Script
   ============================================= */

// ——————————————————————————————————————
// 1. Particle System (Background)
// ——————————————————————————————————————
const particleCanvas = document.getElementById('particleCanvas');
const pCtx = particleCanvas.getContext('2d');
let particles = [];
let gravityMode = false;
let mousePos = { x: -1000, y: -1000 };
const PARTICLE_COUNT = 80;

function resizeCanvas(canvas) {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas(particleCanvas);

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * particleCanvas.width;
    this.y = Math.random() * particleCanvas.height;
    this.size = Math.random() * 3 + 1;
    this.speedX = (Math.random() - 0.5) * 0.8;
    this.speedY = (Math.random() - 0.5) * 0.8;
    this.opacity = Math.random() * 0.5 + 0.1;
    this.hue = Math.random() * 60 + 240; // purple-blue range
  }

  update() {
    if (gravityMode) {
      const dx = mousePos.x - this.x;
      const dy = mousePos.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 300) {
        this.speedX += (dx / dist) * 0.15;
        this.speedY += (dy / dist) * 0.15;
      }
      this.speedX *= 0.98;
      this.speedY *= 0.98;
    }

    this.x += this.speedX;
    this.y += this.speedY;

    // Wrap around edges
    if (this.x < 0) this.x = particleCanvas.width;
    if (this.x > particleCanvas.width) this.x = 0;
    if (this.y < 0) this.y = particleCanvas.height;
    if (this.y > particleCanvas.height) this.y = 0;
  }

  draw() {
    pCtx.beginPath();
    pCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    pCtx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
    pCtx.fill();
  }
}

function initParticles() {
  particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
  }
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        pCtx.beginPath();
        pCtx.moveTo(particles[i].x, particles[i].y);
        pCtx.lineTo(particles[j].x, particles[j].y);
        pCtx.strokeStyle = `rgba(108, 99, 255, ${0.08 * (1 - dist / 150)})`;
        pCtx.lineWidth = 0.5;
        pCtx.stroke();
      }
    }
  }
}

function animateParticles() {
  pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  drawConnections();
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// ——————————————————————————————————————
// 2. Mouse Trail
// ——————————————————————————————————————
const trailCanvas = document.getElementById('trailCanvas');
const tCtx = trailCanvas.getContext('2d');
resizeCanvas(trailCanvas);

let trail = [];
const MAX_TRAIL = 30;

document.addEventListener('mousemove', (e) => {
  mousePos.x = e.clientX;
  mousePos.y = e.clientY;
  trail.push({ x: e.clientX, y: e.clientY, life: 1 });
  if (trail.length > MAX_TRAIL) trail.shift();
});

function animateTrail() {
  tCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  for (let i = 1; i < trail.length; i++) {
    const t = trail[i];
    t.life -= 0.025;
    if (t.life <= 0) continue;

    tCtx.beginPath();
    tCtx.moveTo(trail[i - 1].x, trail[i - 1].y);
    tCtx.lineTo(t.x, t.y);
    tCtx.strokeStyle = `hsla(${260 + i * 3}, 80%, 70%, ${t.life * 0.6})`;
    tCtx.lineWidth = t.life * 4;
    tCtx.lineCap = 'round';
    tCtx.stroke();
  }
  trail = trail.filter(t => t.life > 0);
  requestAnimationFrame(animateTrail);
}

animateTrail();

// ——————————————————————————————————————
// 3. Interactive Progress Bar (Draggable)
// ——————————————————————————————————————
const progressTrack = document.getElementById('progressTrack');
const progressBar = document.getElementById('progressBar');
const progressGlow = document.getElementById('progressGlow');
const progressPercent = document.getElementById('progressPercent');
let isDragging = false;
let autoProgress = 0;

// Auto-animate to ~73% on load
function autoAnimateProgress() {
  const target = 73;
  const step = () => {
    if (autoProgress < target && !isDragging) {
      autoProgress += 0.5;
      setProgress(autoProgress);
      requestAnimationFrame(step);
    }
  };
  setTimeout(step, 1200);
}

function setProgress(value) {
  value = Math.max(0, Math.min(100, value));
  progressBar.style.width = value + '%';
  progressGlow.style.width = value + '%';
  progressPercent.textContent = Math.round(value) + '%';
}

function getProgressFromEvent(e) {
  const rect = progressTrack.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  return ((clientX - rect.left) / rect.width) * 100;
}

progressTrack.addEventListener('mousedown', (e) => {
  isDragging = true;
  autoProgress = getProgressFromEvent(e);
  setProgress(autoProgress);
});

progressTrack.addEventListener('touchstart', (e) => {
  isDragging = true;
  autoProgress = getProgressFromEvent(e);
  setProgress(autoProgress);
}, { passive: true });

document.addEventListener('mousemove', (e) => {
  if (isDragging) {
    autoProgress = getProgressFromEvent(e);
    setProgress(autoProgress);
  }
});

document.addEventListener('touchmove', (e) => {
  if (isDragging) {
    autoProgress = getProgressFromEvent(e);
    setProgress(autoProgress);
  }
}, { passive: true });

document.addEventListener('mouseup', () => { isDragging = false; });
document.addEventListener('touchend', () => { isDragging = false; });

autoAnimateProgress();

// ——————————————————————————————————————
// 4. Countdown Timer
// ——————————————————————————————————————
function setCountdown() {
  // Set maintenance end to 2 weeks from now
  const endTime = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  function tick() {
    const now = new Date();
    let diff = endTime - now;
    if (diff < 0) diff = 0;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const dEl = document.querySelector('#countDays .countdown-value');
    const hEl = document.querySelector('#countHours .countdown-value');
    const mEl = document.querySelector('#countMinutes .countdown-value');
    const sEl = document.querySelector('#countSeconds .countdown-value');

    // Animate change
    updateCountdownCard(dEl, String(days).padStart(2, '0'));
    updateCountdownCard(hEl, String(hours).padStart(2, '0'));
    updateCountdownCard(mEl, String(minutes).padStart(2, '0'));
    updateCountdownCard(sEl, String(seconds).padStart(2, '0'));
  }

  function updateCountdownCard(el, value) {
    if (el.textContent !== value) {
      el.style.transform = 'scale(1.15)';
      el.textContent = value;
      setTimeout(() => {
        el.style.transform = 'scale(1)';
      }, 150);
    }
  }

  tick();
  setInterval(tick, 1000);
}

setCountdown();

// ——————————————————————————————————————
// 5. Notify Form
// ——————————————————————————————————————
const notifyForm = document.getElementById('notifyForm');
const notifySuccess = document.getElementById('notifySuccess');
const notifyBtn = document.getElementById('notifyBtn');

notifyForm.addEventListener('submit', (e) => {
  e.preventDefault();
  // Simulate submission
  notifyBtn.innerHTML = '<span class="btn-text">Sending...</span>';
  notifyBtn.disabled = true;

  setTimeout(() => {
    notifyForm.style.display = 'none';
    notifySuccess.classList.add('show');
    spawnConfetti();
  }, 800);
});

// Mini confetti burst on success
function spawnConfetti() {
  const colors = ['#6c63ff', '#ff6584', '#43e97b', '#38f9d7', '#feca57'];
  for (let i = 0; i < 40; i++) {
    const conf = document.createElement('div');
    conf.style.cssText = `
      position: fixed;
      width: ${Math.random() * 8 + 4}px;
      height: ${Math.random() * 8 + 4}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      left: 50%;
      top: 50%;
      z-index: 100;
      pointer-events: none;
      animation: confettiBurst ${Math.random() * 1 + 0.8}s ease forwards;
      --dx: ${(Math.random() - 0.5) * 400}px;
      --dy: ${(Math.random() - 0.5) * 400}px;
    `;
    document.body.appendChild(conf);
    setTimeout(() => conf.remove(), 2000);
  }

  // Add confetti keyframes if not already
  if (!document.getElementById('confettiStyle')) {
    const style = document.createElement('style');
    style.id = 'confettiStyle';
    style.textContent = `
      @keyframes confettiBurst {
        0% { transform: translate(0, 0) rotate(0deg) scale(1); opacity: 1; }
        100% { transform: translate(var(--dx), var(--dy)) rotate(720deg) scale(0); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

// ——————————————————————————————————————
// 6. Fun Interactive Buttons
// ——————————————————————————————————————

// 🎨 Color Shift
const themes = ['', 'theme-cyberpunk', 'theme-ocean', 'theme-sunset', 'theme-matrix'];
let themeIndex = 0;
const colorBtn = document.getElementById('colorBtn');

colorBtn.addEventListener('click', () => {
  document.body.classList.remove(...themes.filter(t => t));
  themeIndex = (themeIndex + 1) % themes.length;
  if (themes[themeIndex]) {
    document.body.classList.add(themes[themeIndex]);
  }

  // Update particle colors
  particles.forEach(p => {
    p.hue = Math.random() * 360;
  });

  // Quick flash effect
  const flash = document.createElement('div');
  flash.style.cssText = `
    position: fixed; inset: 0; z-index: 999;
    background: white; opacity: 0.1;
    pointer-events: none;
    animation: flashOut 0.3s ease forwards;
  `;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 300);

  if (!document.getElementById('flashStyle')) {
    const style = document.createElement('style');
    style.id = 'flashStyle';
    style.textContent = `@keyframes flashOut { to { opacity: 0; } }`;
    document.head.appendChild(style);
  }
});

// 🌀 Gravity Toggle
const gravityBtn = document.getElementById('gravityBtn');

gravityBtn.addEventListener('click', () => {
  gravityMode = !gravityMode;
  gravityBtn.classList.toggle('active', gravityMode);
});

// 🚀 Rockets
const rocketBtn = document.getElementById('rocketBtn');
const rocketContainer = document.getElementById('rocketContainer');

rocketBtn.addEventListener('click', () => {
  for (let i = 0; i < 8; i++) {
    setTimeout(() => {
      const rocket = document.createElement('div');
      rocket.className = 'rocket';
      rocket.textContent = '🚀';
      rocket.style.left = Math.random() * 80 + 10 + '%';
      rocket.style.bottom = '-40px';
      rocket.style.animationDuration = (Math.random() * 1.5 + 1) + 's';
      rocketContainer.appendChild(rocket);
      setTimeout(() => rocket.remove(), 3000);
    }, i * 120);
  }
});

// 🎵 Beats (Web Audio API ambient tone)
const musicBtn = document.getElementById('musicBtn');
let audioCtx = null;
let isPlaying = false;
let oscillators = [];

musicBtn.addEventListener('click', () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (isPlaying) {
    oscillators.forEach(o => {
      o.gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
      setTimeout(() => o.osc.stop(), 600);
    });
    oscillators = [];
    isPlaying = false;
    musicBtn.classList.remove('active');
  } else {
    // Create ambient chord
    const freqs = [130.81, 164.81, 196.00, 261.63]; // C chord
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.03, audioCtx.currentTime + 1);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();

      // Slow wobble
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.setValueAtTime(0.5 + i * 0.3, audioCtx.currentTime);
      lfoGain.gain.setValueAtTime(2, audioCtx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();

      oscillators.push({ osc, gain, lfo });
    });
    isPlaying = true;
    musicBtn.classList.add('active');
  }
});

// ——————————————————————————————————————
// 7. Resize Handling
// ——————————————————————————————————————
window.addEventListener('resize', () => {
  resizeCanvas(particleCanvas);
  resizeCanvas(trailCanvas);
});

// ——————————————————————————————————————
// 8. Easter Egg: Konami Code
// ——————————————————————————————————————
const konamiCode = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
  if (e.keyCode === konamiCode[konamiIndex]) {
    konamiIndex++;
    if (konamiIndex === konamiCode.length) {
      konamiIndex = 0;
      activateEasterEgg();
    }
  } else {
    konamiIndex = 0;
  }
});

function activateEasterEgg() {
  // Rainbow mode!
  document.body.style.animation = 'rainbowBg 3s linear infinite';

  if (!document.getElementById('rainbowStyle')) {
    const style = document.createElement('style');
    style.id = 'rainbowStyle';
    style.textContent = `
      @keyframes rainbowBg {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  // Spawn tons of rockets
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const rocket = document.createElement('div');
      rocket.className = 'rocket';
      rocket.textContent = ['🚀', '⭐', '🎉', '✨', '🌟'][Math.floor(Math.random() * 5)];
      rocket.style.left = Math.random() * 90 + 5 + '%';
      rocket.style.bottom = '-40px';
      rocket.style.fontSize = Math.random() * 20 + 20 + 'px';
      rocket.style.animationDuration = (Math.random() * 2 + 1) + 's';
      rocketContainer.appendChild(rocket);
      setTimeout(() => rocket.remove(), 4000);
    }, i * 100);
  }

  spawnConfetti();

  // Stop rainbow after a while
  setTimeout(() => {
    document.body.style.animation = '';
  }, 8000);
}

// ——————————————————————————————————————
// 9. Parallax tilt on main content
// ——————————————————————————————————————
const mainContent = document.getElementById('mainContent');

document.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 2;
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  mainContent.style.transform = `perspective(1000px) rotateY(${x * 1.5}deg) rotateX(${-y * 1.5}deg)`;
});

// ——————————————————————————————————————
// 10. Touch support for mobile trail
// ——————————————————————————————————————
document.addEventListener('touchmove', (e) => {
  const touch = e.touches[0];
  mousePos.x = touch.clientX;
  mousePos.y = touch.clientY;
  trail.push({ x: touch.clientX, y: touch.clientY, life: 1 });
  if (trail.length > MAX_TRAIL) trail.shift();
}, { passive: true });
