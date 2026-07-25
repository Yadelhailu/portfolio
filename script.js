/* ==========================================================================
   YADEL HAILU PORTFOLIO — MASTER SCRIPT
   Particle canvas · Custom cursor · Scroll animations · Skill filters
   Project filters · Timeline · Dark/Light mode · AI Chat bot
   Command palette (Ctrl+K) · Counter animations · Toast notifications
   ========================================================================== */

'use strict';

// ─── DOM References ─────────────────────────────────────────────────────────
const scrollProgress   = document.getElementById('scroll-progress');
const cursor           = document.getElementById('cursor');
const cursorFollower   = document.getElementById('cursor-follower');
const navbar           = document.getElementById('navbar');
const hamburgerBtn     = document.getElementById('hamburger-btn');
const navLinks         = document.getElementById('nav-links');
const themeToggle      = document.getElementById('theme-toggle');
const themeIcon        = document.getElementById('theme-icon');
const toastContainer   = document.getElementById('toast-container');
const cmdPaletteModal  = document.getElementById('cmd-palette-modal');
const cmdInput         = document.getElementById('cmd-input');
const cmdResults       = document.getElementById('cmd-results');
const cmdPaletteBtn    = document.getElementById('cmd-palette-btn');
const aiTrigger        = document.getElementById('ai-trigger');
const aiChatWindow     = document.getElementById('ai-chat-window');
const closeAiChat      = document.getElementById('close-ai-chat');
const chatMessages     = document.getElementById('chat-messages');
const chatInput        = document.getElementById('chat-input');
const skillsSearch     = document.getElementById('skills-search');
const skillGrid        = document.getElementById('skills-grid');
const skillsTabsCont   = document.getElementById('skill-tabs');
const projectFilterBar = document.getElementById('project-filter-bar');

// ─── State ───────────────────────────────────────────────────────────────────
let cursorX = 0, cursorY = 0, followerX = 0, followerY = 0;
let cmdSelectedIndex = -1;
let cmdItems = [];
let isChatOpen = false;
let currentTheme = 'dark';

// ═══════════════════════════════════════════════════════════════════════════
// 1. PARTICLE CANVAS BACKGROUND
// ═══════════════════════════════════════════════════════════════════════════
const canvas = document.getElementById('canvas-background');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrameId;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

class Particle {
  constructor() { this.reset(true); }

  reset(initial = false) {
    this.x = Math.random() * canvas.width;
    this.y = initial ? Math.random() * canvas.height : canvas.height + 10;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = -Math.random() * 0.6 - 0.1;
    this.radius = Math.random() * 1.5 + 0.5;
    this.alpha = Math.random() * 0.5 + 0.1;
    this.decay = Math.random() * 0.001 + 0.0005;
    // Alternate colors: indigo, purple, cyan
    const colors = ['99,102,241', '168,85,247', '6,182,212', '255,255,255'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
    if (this.alpha <= 0 || this.y < -10) this.reset();
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color}, 1)`;
    ctx.fill();
    ctx.restore();
  }
}

function initParticles(count = 120) {
  particles = [];
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  animationFrameId = requestAnimationFrame(animateParticles);
}

function initCanvas() {
  resizeCanvas();
  initParticles(100);
  animateParticles();
}

window.addEventListener('resize', () => {
  resizeCanvas();
  initParticles(100);
});

// ═══════════════════════════════════════════════════════════════════════════
// 2. CUSTOM CURSOR
// ═══════════════════════════════════════════════════════════════════════════
let lastCursorX = 0, lastCursorY = 0;

document.addEventListener('mousemove', (e) => {
  cursorX = e.clientX;
  cursorY = e.clientY;
  cursor.style.left = cursorX + 'px';
  cursor.style.top  = cursorY + 'px';
});

(function animateCursorFollower() {
  followerX += (cursorX - followerX) * 0.12;
  followerY += (cursorY - followerY) * 0.12;
  cursorFollower.style.left = followerX + 'px';
  cursorFollower.style.top  = followerY + 'px';
  requestAnimationFrame(animateCursorFollower);
})();

// Add hover class to body on interactive elements
document.addEventListener('mouseover', (e) => {
  if (e.target.closest('a, button, .skill-card, .project-card, .blog-card, .testimonial-card, .highlight-item')) {
    document.body.classList.add('hovering');
  }
});
document.addEventListener('mouseout', (e) => {
  if (e.target.closest('a, button, .skill-card, .project-card, .blog-card, .testimonial-card, .highlight-item')) {
    document.body.classList.remove('hovering');
  }
});

// Hide cursor on mobile
if ('ontouchstart' in window) {
  cursor.style.display = 'none';
  cursorFollower.style.display = 'none';
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. SCROLL PROGRESS BAR
// ═══════════════════════════════════════════════════════════════════════════
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  const total = document.body.scrollHeight - window.innerHeight;
  const pct = Math.min((scrolled / total) * 100, 100);
  scrollProgress.style.width = pct + '%';
}, { passive: true });

// ═══════════════════════════════════════════════════════════════════════════
// 4. FLOATING NAVBAR — scroll behavior & active section tracking
// ═══════════════════════════════════════════════════════════════════════════
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link[data-section]');

window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active link tracking
  let current = 'hero';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) current = sec.getAttribute('id');
  });

  allNavLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.section === current);
  });
}, { passive: true });

// Mobile hamburger
hamburgerBtn.addEventListener('click', () => {
  navLinks.classList.toggle('mobile-open');
});

document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    navLinks.classList.remove('mobile-open');
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 5. DARK / LIGHT THEME TOGGLE
// ═══════════════════════════════════════════════════════════════════════════
function setTheme(theme) {
  currentTheme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  themeIcon.className = theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  localStorage.setItem('portfolio-theme', theme);
}

themeToggle.addEventListener('click', () => {
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

// Load saved theme
const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
setTheme(savedTheme);

// ═══════════════════════════════════════════════════════════════════════════
// 6. SCROLL-TRIGGERED ANIMATIONS (Intersection Observer)
// ═══════════════════════════════════════════════════════════════════════════
const animatedEls = document.querySelectorAll('[data-animate]');

// Inject CSS for animations dynamically
const animCSS = `
  [data-animate] {
    opacity: 0;
    transform: translateY(30px);
    transition: opacity 0.65s ease, transform 0.65s ease;
  }
  [data-animate="fade-left"] { transform: translateX(40px); }
  [data-animate="fade-right"] { transform: translateX(-40px); }
  [data-animate="pop-in"] { transform: scale(0.85); }
  [data-animate].animated {
    opacity: 1;
    transform: translateY(0) translateX(0) scale(1);
  }
`;

const styleTag = document.createElement('style');
styleTag.textContent = animCSS;
document.head.appendChild(styleTag);

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Cascade delay for grid children
      const siblings = entry.target.parentElement.querySelectorAll('[data-animate]');
      let delay = 0;
      siblings.forEach((el, i) => {
        if (el === entry.target) delay = i * 0.08;
      });
      entry.target.style.transitionDelay = `${delay}s`;
      entry.target.classList.add('animated');
      scrollObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

animatedEls.forEach(el => scrollObserver.observe(el));

// ═══════════════════════════════════════════════════════════════════════════
// 7. COUNTER ANIMATIONS (Hero stats)
// ═══════════════════════════════════════════════════════════════════════════
const counterEls = document.querySelectorAll('[data-target]');

function animateCounter(el) {
  const target = parseFloat(el.getAttribute('data-target'));
  const isDecimal = target % 1 !== 0;
  const duration = 1400;
  const startTime = performance.now();
  const startVal = 0;

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = startVal + (target - startVal) * eased;
    el.textContent = isDecimal ? current.toFixed(2) : Math.floor(current);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = isDecimal ? target.toFixed(2) : target;
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counterEls.forEach(el => counterObserver.observe(el));

// ═══════════════════════════════════════════════════════════════════════════
// 8. SKILL PROGRESS BAR ANIMATIONS
// ═══════════════════════════════════════════════════════════════════════════
const skillBars = document.querySelectorAll('.skill-progress-fill');

const skillBarObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bar = entry.target;
      const targetWidth = bar.getAttribute('data-width');
      setTimeout(() => {
        bar.style.width = targetWidth;
      }, 200);
      skillBarObserver.unobserve(bar);
    }
  });
}, { threshold: 0.3 });

skillBars.forEach(bar => skillBarObserver.observe(bar));

// ═══════════════════════════════════════════════════════════════════════════
// 9. SKILLS FILTER & SEARCH
// ═══════════════════════════════════════════════════════════════════════════
let currentSkillFilter = 'all';
let currentSkillSearch = '';

function applySkillFilters() {
  const cards = skillGrid.querySelectorAll('.skill-card');
  cards.forEach(card => {
    const category = card.dataset.category || '';
    const titleEl = card.querySelector('.skill-title-box h4');
    const title = (titleEl ? titleEl.textContent : '').toLowerCase();
    const matchFilter = currentSkillFilter === 'all' || category === currentSkillFilter;
    const matchSearch = !currentSkillSearch || title.includes(currentSkillSearch.toLowerCase());

    card.style.display = matchFilter && matchSearch ? 'flex' : 'none';
  });
}

skillsTabsCont.addEventListener('click', (e) => {
  const tab = e.target.closest('.filter-tab');
  if (!tab) return;
  skillsTabsCont.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  currentSkillFilter = tab.dataset.filter;
  applySkillFilters();
});

skillsSearch.addEventListener('input', (e) => {
  currentSkillSearch = e.target.value.trim();
  applySkillFilters();
});

// ═══════════════════════════════════════════════════════════════════════════
// 10. PROJECT FILTER
// ═══════════════════════════════════════════════════════════════════════════
let currentProjectFilter = 'all';

projectFilterBar.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pfilter]');
  if (!btn) return;

  projectFilterBar.querySelectorAll('[data-pfilter]').forEach(b => {
    b.className = 'btn btn-secondary btn-sm';
  });
  btn.className = 'btn btn-primary btn-sm';
  currentProjectFilter = btn.dataset.pfilter;

  const cards = document.querySelectorAll('.project-card');
  cards.forEach(card => {
    const tags = (card.dataset.ptag || '').split(' ');
    const match = currentProjectFilter === 'all' || tags.includes(currentProjectFilter);
    card.style.display = match ? 'flex' : 'none';
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 11. TOAST NOTIFICATION
// ═══════════════════════════════════════════════════════════════════════════
function showToast(message, icon = 'fa-solid fa-circle-check', duration = 3500) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="${icon}" style="color:var(--accent-emerald);"></i> ${message}`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ═══════════════════════════════════════════════════════════════════════════
// 12. CONTACT FORM
// ═══════════════════════════════════════════════════════════════════════════
function handleFormSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('contact-submit-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Message Sent!';
    btn.style.background = 'linear-gradient(135deg, #10b981, #06b6d4)';
    showToast("Message sent successfully! I'll reply within 24 hours. 🚀");
    e.target.reset();
    setTimeout(() => {
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send Message';
      btn.style.background = '';
      btn.disabled = false;
    }, 3500);
  }, 1800);
}

// ═══════════════════════════════════════════════════════════════════════════
// 13. AI CHAT ASSISTANT
// ═══════════════════════════════════════════════════════════════════════════
const AI_KNOWLEDGE = {
  skills: "Yadel's core skills include React Native, React.js, Node.js, Express.js, MongoDB (certified), MySQL, JavaScript, Python, Docker, Git, and REST API design. He excels especially in mobile development with React Native.",
  projects: "Yadel has built 4 main projects: 1) ExpenseTracker App — React Native mobile finance tracker with real-time analytics. 2) MY-RIDE Share — Full ride-sharing app with GPS tracking. 3) FitnessTracker App — Cross-platform workout logging app. 4) Simple Media App — Lightweight audio/video player.",
  experience: "Yadel interned as a Mobile App Development Intern at CODTECH IT Solutions (Jun–Aug 2025), where he built 10+ reusable mobile components and collaborated using Agile/Git workflows.",
  education: "He graduated with a B.Sc. in Computer Science from SRM University AP, India (2023–2026) with a GPA of 8.14/10. Relevant coursework includes Data Structures, OS, DBMS, Networks, and Software Engineering.",
  hiring: "Yes! Yadel is actively looking for full-time opportunities as a Full-Stack or Mobile Developer. He's open to remote work and relocation. You can reach him at yadel.hailu23@gmail.com.",
  contact: "You can reach Yadel at yadel.hailu23@gmail.com or call +251-098-066-0706. He's based in Addis Ababa, Ethiopia and is available for remote work worldwide.",
  certification: "Yadel holds a MongoDB Associate Developer certification, validating his expertise in NoSQL schema design, aggregation pipelines, and database performance.",
  location: "Yadel is based in Addis Ababa, Ethiopia and is open to remote roles or relocation opportunities globally.",
};

function getAIResponse(message) {
  const msg = message.toLowerCase();
  if (msg.includes('skill') || msg.includes('tech') || msg.includes('stack') || msg.includes('language')) return AI_KNOWLEDGE.skills;
  if (msg.includes('project') || msg.includes('built') || msg.includes('portfolio')) return AI_KNOWLEDGE.projects;
  if (msg.includes('experienc') || msg.includes('intern') || msg.includes('codtech') || msg.includes('work')) return AI_KNOWLEDGE.experience;
  if (msg.includes('educat') || msg.includes('school') || msg.includes('university') || msg.includes('degree') || msg.includes('gpa')) return AI_KNOWLEDGE.education;
  if (msg.includes('hire') || msg.includes('available') || msg.includes('job') || msg.includes('opportunit')) return AI_KNOWLEDGE.hiring;
  if (msg.includes('contact') || msg.includes('email') || msg.includes('phone') || msg.includes('reach')) return AI_KNOWLEDGE.contact;
  if (msg.includes('certif') || msg.includes('mongo')) return AI_KNOWLEDGE.certification;
  if (msg.includes('locat') || msg.includes('where') || msg.includes('ethiopia') || msg.includes('addis')) return AI_KNOWLEDGE.location;
  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) return "Hi there! 👋 I'm Yadel's portfolio assistant. Ask me about his skills, projects, experience, or whether he's available for hire!";
  return "Great question! For more details about Yadel, you can explore the sections on this page or contact him directly at yadel.hailu23@gmail.com. He'd love to chat!";
}

function appendChatMessage(text, role = 'bot') {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble chat-bubble-${role}`;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  appendChatMessage(text, 'user');
  chatInput.value = '';

  // Typing indicator
  const typing = document.createElement('div');
  typing.className = 'chat-bubble chat-bubble-bot';
  typing.innerHTML = '<span style="display:flex;gap:4px;"><span class="typing-dot"></span><span class="typing-dot" style="animation-delay:0.15s"></span><span class="typing-dot" style="animation-delay:0.3s"></span></span>';
  chatMessages.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  // Add typing dot CSS if needed
  if (!document.getElementById('typing-style')) {
    const s = document.createElement('style');
    s.id = 'typing-style';
    s.textContent = `.typing-dot{width:7px;height:7px;border-radius:50%;background:var(--accent-primary);animation:bounce-dot 0.6s infinite alternate;} @keyframes bounce-dot{from{transform:translateY(0)}to{transform:translateY(-5px)}}`;
    document.head.appendChild(s);
  }

  setTimeout(() => {
    typing.remove();
    appendChatMessage(getAIResponse(text), 'bot');
  }, 1000 + Math.random() * 500);
}

window.sendChipMessage = function(msg) {
  chatInput.value = msg;
  sendChatMessage();
};

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') sendChatMessage();
});

aiTrigger.addEventListener('click', () => {
  isChatOpen = !isChatOpen;
  aiChatWindow.classList.toggle('active', isChatOpen);
});

closeAiChat.addEventListener('click', () => {
  isChatOpen = false;
  aiChatWindow.classList.remove('active');
});

document.getElementById('chat-send-btn').addEventListener('click', sendChatMessage);

// ═══════════════════════════════════════════════════════════════════════════
// 14. COMMAND PALETTE (Ctrl+K)
// ═══════════════════════════════════════════════════════════════════════════
const COMMANDS = [
  { icon: 'fa-solid fa-house', label: 'Go to Home', kbd: 'H', action: () => scrollTo('hero') },
  { icon: 'fa-solid fa-user', label: 'Go to About', kbd: 'A', action: () => scrollTo('about') },
  { icon: 'fa-solid fa-code', label: 'Go to Skills', kbd: 'S', action: () => scrollTo('skills') },
  { icon: 'fa-solid fa-folder-open', label: 'Go to Projects', kbd: 'P', action: () => scrollTo('projects') },
  { icon: 'fa-solid fa-map', label: 'Go to Journey/Experience', kbd: 'J', action: () => scrollTo('experience') },
  { icon: 'fa-solid fa-pen-nib', label: 'Go to Blog', kbd: 'B', action: () => scrollTo('blog') },
  { icon: 'fa-solid fa-paper-plane', label: 'Go to Contact', kbd: 'C', action: () => scrollTo('contact') },
  { icon: 'fa-solid fa-file-arrow-down', label: 'Open Resume', kbd: 'R', action: () => window.open('Yadel_Yonas_Hailu_Resume.html', '_blank') },
  { icon: 'fa-brands fa-github', label: 'Open GitHub', action: () => window.open('https://github.com/yadelhailu', '_blank') },
  { icon: 'fa-brands fa-linkedin', label: 'Open LinkedIn', action: () => window.open('https://linkedin.com/in/yadel-yonas-4404b4301', '_blank') },
  { icon: 'fa-solid fa-envelope', label: 'Send Email', action: () => window.location.href = 'mailto:yadel.hailu23@gmail.com' },
  { icon: 'fa-solid fa-moon', label: 'Toggle Theme', action: () => { setTheme(currentTheme === 'dark' ? 'light' : 'dark'); showToast(`Switched to ${currentTheme} mode`); } },
  { icon: 'fa-solid fa-robot', label: 'Open AI Assistant', action: () => { isChatOpen = true; aiChatWindow.classList.add('active'); } },
];

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

function renderCmdItems(query = '') {
  const filtered = COMMANDS.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));
  cmdItems = filtered;
  cmdSelectedIndex = -1;
  cmdResults.innerHTML = filtered.map((cmd, i) => `
    <li class="cmd-item" data-cmd-index="${i}">
      <div class="cmd-item-info">
        <i class="${cmd.icon}" style="color:var(--accent-primary);width:18px;text-align:center;"></i>
        <span>${cmd.label}</span>
      </div>
      ${cmd.kbd ? `<kbd style="background:var(--bg-tertiary);border:1px solid var(--border-color);padding:0.1rem 0.45rem;border-radius:4px;font-size:0.75rem;color:var(--text-muted);">${cmd.kbd}</kbd>` : ''}
    </li>
  `).join('');
}

function openCmdPalette() {
  cmdPaletteModal.classList.add('active');
  cmdInput.value = '';
  renderCmdItems();
  setTimeout(() => cmdInput.focus(), 50);
}

function closeCmdPalette() {
  cmdPaletteModal.classList.remove('active');
}

function executeCmd(index) {
  if (index < 0 || index >= cmdItems.length) return;
  closeCmdPalette();
  setTimeout(() => cmdItems[index].action(), 50);
}

cmdPaletteBtn.addEventListener('click', openCmdPalette);

cmdInput.addEventListener('input', () => renderCmdItems(cmdInput.value));

cmdInput.addEventListener('keydown', (e) => {
  const items = cmdResults.querySelectorAll('.cmd-item');
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    cmdSelectedIndex = Math.min(cmdSelectedIndex + 1, items.length - 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    cmdSelectedIndex = Math.max(cmdSelectedIndex - 1, 0);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    executeCmd(cmdSelectedIndex >= 0 ? cmdSelectedIndex : 0);
    return;
  } else if (e.key === 'Escape') {
    closeCmdPalette();
    return;
  }
  items.forEach((item, i) => item.classList.toggle('selected', i === cmdSelectedIndex));
  if (cmdSelectedIndex >= 0) items[cmdSelectedIndex]?.scrollIntoView({ block: 'nearest' });
});

cmdResults.addEventListener('click', (e) => {
  const item = e.target.closest('[data-cmd-index]');
  if (item) executeCmd(parseInt(item.dataset.cmdIndex));
});

cmdPaletteModal.addEventListener('click', (e) => {
  if (e.target === cmdPaletteModal) closeCmdPalette();
});

// ═══════════════════════════════════════════════════════════════════════════
// 15. GLOBAL KEYBOARD SHORTCUTS
// ═══════════════════════════════════════════════════════════════════════════
document.addEventListener('keydown', (e) => {
  // Ctrl+K = Command Palette
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    cmdPaletteModal.classList.contains('active') ? closeCmdPalette() : openCmdPalette();
    return;
  }

  // Escape = close any open modal/chat
  if (e.key === 'Escape') {
    closeCmdPalette();
    isChatOpen = false;
    aiChatWindow.classList.remove('active');
    return;
  }

  // Single letter shortcuts (only when not typing in an input)
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  switch (e.key.toLowerCase()) {
    case 'h': scrollTo('hero'); break;
    case 'a': scrollTo('about'); break;
    case 's': scrollTo('skills'); break;
    case 'p': scrollTo('projects'); break;
    case 'j': scrollTo('experience'); break;
    case 'b': scrollTo('blog'); break;
    case 'c': scrollTo('contact'); break;
    case 't': setTheme(currentTheme === 'dark' ? 'light' : 'dark'); showToast(`Switched to ${currentTheme} mode`); break;
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 16. SMOOTH ACTIVE NAV HIGHLIGHT (pill underline animation)
// ═══════════════════════════════════════════════════════════════════════════
allNavLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    allNavLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    navLinks.classList.remove('mobile-open');
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 17. TYPED HERO SUBTITLE (Rotating taglines)
// ═══════════════════════════════════════════════════════════════════════════
const heroSubtitle = document.querySelector('.hero-subtitle');
const taglines = [
  "I build fast, beautiful web & mobile applications that solve real-world problems.",
  "Computer Science graduate passionate about turning ideas into polished products.",
  "Mobile-first developer. React Native · Node.js · MongoDB · REST APIs.",
  "Open to full-time roles, remote work, and exciting collaborations worldwide."
];
let taglineIndex = 0;

function cycleTagline() {
  heroSubtitle.style.opacity = '0';
  heroSubtitle.style.transform = 'translateY(8px)';
  heroSubtitle.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
  setTimeout(() => {
    taglineIndex = (taglineIndex + 1) % taglines.length;
    heroSubtitle.textContent = taglines[taglineIndex];
    heroSubtitle.style.opacity = '1';
    heroSubtitle.style.transform = 'translateY(0)';
  }, 400);
}

setInterval(cycleTagline, 5000);

// ═══════════════════════════════════════════════════════════════════════════
// 18. PROJECT CARD 3D TILT EFFECT
// ═══════════════════════════════════════════════════════════════════════════
document.querySelectorAll('.project-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-6px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`;
    card.style.transition = 'transform 0.1s ease';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0) rotateY(0) rotateX(0)';
    card.style.transition = 'transform 0.5s ease';
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 19. INITIALISE ALL
// ═══════════════════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  initCanvas();
  showToast('Welcome to Yadel\'s portfolio! Press Ctrl+K for quick navigation. 🚀', 'fa-solid fa-rocket', 4000);
});

// Handle window loaded
window.addEventListener('load', () => {
  // Remove loading state if any
  document.body.style.visibility = 'visible';

  // Re-observe skill bars in case they are visible
  skillBars.forEach(bar => {
    const rect = bar.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setTimeout(() => { bar.style.width = bar.getAttribute('data-width'); }, 300);
    }
  });
});

console.log(`%c
  ██╗   ██╗ █████╗ ██████╗ ███████╗██╗
  ╚██╗ ██╔╝██╔══██╗██╔══██╗██╔════╝██║
   ╚████╔╝ ███████║██║  ██║█████╗  ██║
    ╚██╔╝  ██╔══██║██║  ██║██╔══╝  ██║
     ██║   ██║  ██║██████╔╝███████╗███████╗
     ╚═╝   ╚═╝  ╚═╝╚═════╝ ╚══════╝╚══════╝

  👋 Hey developer! Nice to meet you.
  🚀 Portfolio built with passion, vanilla JS & great vibes.
  📧 yadel.hailu23@gmail.com
`, 'color: #818cf8; font-family: monospace; font-size: 11px;');
