import { visitorDefaults, preferredLanguage } from './locale.js';

const copy = {
  en: {
    taglineStart: 'A tiny studio made with care,', taglineEnd: 'pulled by curiosity.',
    three: 'Three', humans: 'humans', andTwo: 'and two', projects: 'Projects', contact: 'Contact',
    origin: 'Made in southern Brazil.', skip: 'Skip to projects', email: 'Email',
    aboutProject: ' — about this project, in development', newTab: ' (opens in a new tab)', raulOnX: ' — Raul on X (opens in a new tab)',
    directory: 'Studio directory', mascot: 'Our two-husky studio mascot', close: 'Close project details',
    status: 'In development. Not publicly available yet.', getInTouch: 'Get in touch',
    engine: 'Game engine', engineLabel: '(game engine)', game: 'Game', gameLabel: '(game)',
    awoo: 'Our own engine for making 2D and 3D games, with a native editor and water, light, and smoke that react to the world.',
    mountainHeart: 'A mining adventure in pixel art. Dig your way through the mountain, gather gold, and watch out for bats, slimes, and lava.',
    languageLabel: 'Language: English. Mudar para português',
    description: 'An independent creative studio by Raul de Avila Júnior. Three humans and two huskies. Made in southern Brazil.',
    imageAlt: 'Trenó, an independent studio. Two huskies in black and white with the original Trenó lettering.'
  },
  pt: {
    taglineStart: 'Um pequeno estúdio feito com carinho,', taglineEnd: 'puxado pela curiosidade.',
    three: 'Três', humans: 'humanos', andTwo: 'e dois', projects: 'Projetos', contact: 'Contato',
    origin: 'Feito no sul do Brasil.', skip: 'Ir para os projetos', email: 'E-mail',
    aboutProject: ' — sobre este projeto, em desenvolvimento', newTab: ' (abre em uma nova aba)', raulOnX: ' — Raul no X (abre em uma nova aba)',
    directory: 'Diretório do estúdio', mascot: 'Mascote do estúdio com nossos dois huskies', close: 'Fechar detalhes do projeto',
    status: 'Em desenvolvimento. Ainda não disponível ao público.', getInTouch: 'Entre em contato',
    engine: 'Engine de jogos', engineLabel: '(engine de jogos)', game: 'Jogo', gameLabel: '(jogo)',
    awoo: 'Nossa própria engine para criar jogos 2D e 3D, com editor nativo e água, luz e fumaça que reagem ao mundo.',
    mountainHeart: 'Uma aventura de mineração em pixel art. Cave pela montanha, junte ouro e cuidado com os morcegos, as slimes e a lava.',
    languageLabel: 'Idioma: Português. Switch to English',
    description: 'Um estúdio criativo independente de Raul de Avila Júnior. Três humanos e dois huskies. Feito no sul do Brasil.',
    imageAlt: 'Trenó, um estúdio independente. Dois huskies em preto e branco com o lettering original de Trenó.'
  }
};
const root = document.documentElement;
const visitor = visitorDefaults(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language);
let language = visitor.language;
try { language = preferredLanguage(localStorage.getItem('treno-language'), visitor.language); } catch { /* Use the automatic language. */ }
const contactUrl = `mailto:${visitor.email}`;
document.querySelector('[data-contact-email]').href = contactUrl;
const languageToggle = document.querySelector('[data-language-toggle]');
const system = matchMedia('(prefers-color-scheme: dark)');
let preference = root.dataset.preference || 'system';
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeChoices = ['system', 'light', 'dark'];
const themeNames = { en: { system: 'System', light: 'Light', dark: 'Dark' }, pt: { system: 'automático', light: 'claro', dark: 'escuro' } };
const nextTheme = () => themeChoices[(themeChoices.indexOf(preference) + 1) % themeChoices.length];

function applyTheme() {
  const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
  root.dataset.theme = theme;
  root.dataset.preference = preference;
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#1c1c1e' : '#fafaf9';
  const names = themeNames[language];
  const label = language === 'pt'
    ? `Tema: ${names[preference]}. Mudar para ${names[nextTheme()]}`
    : `Theme: ${names[preference]}. Switch to ${nextTheme()} theme`;
  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let themeTransition = null;
const brand = document.querySelector('.brand-mark');
const revealDuration = 1600;
// Keep the original paths intact and deform their control points in SVG space.
const brandPaths = [...brand.querySelectorAll('path')].map(element => {
  const original = element.getAttribute('d');
  const tokens = original.match(/[MCZ]|-?(?:\d*\.)?\d+/g).map(token => /[MCZ]/.test(token) ? token : Number(token));
  return { element, original, tokens };
});
function resetBrandWave() {
  brandPaths.forEach(({ element, original }) => element.setAttribute('d', original));
}

// Match the radius of the CSS circle, including its easing curve.
function revealProgressAt(time) {
  let low = 0, high = 1;
  for (let i = 0; i < 24; i++) {
    const t = (low + high) / 2;
    const x = 3 * (1 - t) ** 2 * t * .45 + 3 * (1 - t) * t * t * .25 + t ** 3;
    if (x < time) low = t; else high = t;
  }
  const t = (low + high) / 2;
  return 3 * (1 - t) * t * t + t ** 3;
}

// One narrow ring follows the color boundary. Each point is pushed left once,
// then settles as the ring passes; the rest of the artwork remains still.
function rippleBrand(originX, originY, width, fullRadius) {
  const start = performance.now();
  const svgScale = width / 1254;
  const bandWidth = 130;
  const push = 14;
  return new Promise(resolve => {
    function frame(now) {
      const progress = Math.max(0, (now - start) / revealDuration);
      if (progress >= 1 || reducedMotion.matches || document.hidden) {
        resetBrandWave();
        resolve();
        return;
      }
      const radius = revealProgressAt(progress) * fullRadius;
      for (const { element, tokens } of brandPaths) {
        const shape = [];
        for (let i = 0; i < tokens.length; i++) {
          if (typeof tokens[i] === 'string') { shape.push(tokens[i]); continue; }
          const x = tokens[i], y = tokens[++i];
          const behind = radius - Math.hypot(originX - x * svgScale, originY - y * svgScale);
          const strength = behind > 0 && behind < bandWidth ? Math.sin(Math.PI * behind / bandWidth) ** 2 : 0;
          shape.push((x - push * strength / svgScale).toFixed(3), y);
        }
        element.setAttribute('d', shape.join(' '));
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

themeToggle.addEventListener('click', async () => {
  // Keep repeated clicks from overlapping snapshots or skipping a preference.
  if (themeTransition) return;
  const previousTheme = root.dataset.theme;
  preference = nextTheme();
  try { localStorage.setItem('treno-theme', preference); } catch { /* Theme still works when storage is unavailable. */ }
  const nextResolvedTheme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
  if (!document.startViewTransition || reducedMotion.matches || previousTheme === nextResolvedTheme) {
    applyTheme();
    return;
  }

  // Viewport coordinates keep the reveal anchored to the icon, even after scrolling.
  const bounds = themeToggle.getBoundingClientRect();
  const x = bounds.left + bounds.width / 2;
  const y = bounds.top + bounds.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty('--theme-reveal-x', `${x}px`);
  root.style.setProperty('--theme-reveal-y', `${y}px`);
  const fullRadius = Math.ceil(radius) + 2;
  root.style.setProperty('--theme-reveal-radius', `${fullRadius}px`);
  root.style.setProperty('--theme-reveal-duration', `${revealDuration}ms`);
  const brandBounds = brand.getBoundingClientRect();
  const brandVisible = brandBounds.bottom > 0 && brandBounds.top < innerHeight && brandBounds.right > 0 && brandBounds.left < innerWidth;
  if (brandVisible) {
    root.style.setProperty('--brand-reveal-x', `${x - brandBounds.left}px`);
    root.style.setProperty('--brand-reveal-y', `${y - brandBounds.top}px`);
    brand.style.viewTransitionName = 'brand';
  }

  try {
    themeTransition = document.startViewTransition(applyTheme);
    // A hidden tab or interrupted snapshot can skip the effect without losing the theme.
    await themeTransition.ready;
    await Promise.all([themeTransition.finished, brandVisible ? rippleBrand(x - brandBounds.left, y - brandBounds.top, brandBounds.width, fullRadius) : Promise.resolve()]);
  } catch {
    themeTransition?.skipTransition();
    applyTheme();
  } finally {
    brand.style.removeProperty('view-transition-name');
    resetBrandWave();
    themeTransition = null;
  }
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) themeTransition?.skipTransition();
});
system.addEventListener('change', applyTheme);
window.addEventListener('storage', event => {
  if (event.key === 'treno-language' || event.key === null) {
    language = preferredLanguage(event.newValue, visitor.language);
    applyLanguage();
  }
  if (event.key !== 'treno-theme' && event.key !== null) return;
  preference = ['light', 'dark'].includes(event.newValue) ? event.newValue : 'system';
  applyTheme();
});
applyTheme();

const projects = {
  awoo: { name: 'Awoo Engine', kindKey: 'engine', icon: '#icon-awoo', descriptionKey: 'awoo' },
  'mountain-heart': { name: 'Mountain Heart', kindKey: 'game', icon: '#icon-mountain-heart', descriptionKey: 'mountainHeart' }
};
const dialog = document.querySelector('#project-dialog');
let opener;
let activeProject = 'awoo';
function updateProject() {
  const project = projects[activeProject];
  document.querySelector('#project-name').textContent = project.name;
  document.querySelector('#project-image').setAttribute('href', project.icon);
  document.querySelector('#project-platform').textContent = copy[language][project.kindKey];
  document.querySelector('#project-description').textContent = copy[language][project.descriptionKey];
  document.querySelector('#project-contact').href = `${contactUrl}?subject=${encodeURIComponent(project.name)}`;
}
function applyLanguage() {
  const text = copy[language];
  root.lang = language === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = text[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-label]').forEach(el => { el.setAttribute('aria-label', text[el.dataset.i18nLabel]); });
  languageToggle.setAttribute('aria-label', text.languageLabel);
  languageToggle.title = text.languageLabel;
  document.querySelector('[data-language-code]').textContent = language === 'pt' ? 'BR' : 'EN';
  updateProject();
  const shareTitle = `Trenó — ${text.taglineStart} ${text.taglineEnd}`;
  document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(el => { el.content = shareTitle; });
  document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(el => { el.content = text.description; });
  document.querySelector('meta[property="og:image:alt"]').content = text.imageAlt;
  applyTheme();
}
languageToggle.addEventListener('click', () => {
  language = language === 'en' ? 'pt' : 'en';
  try { localStorage.setItem('treno-language', language); } catch { /* Switching still works without storage. */ }
  applyLanguage();
});
applyLanguage();
document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    activeProject = button.dataset.project;
    opener = button;
    updateProject();
    dialog.showModal();
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
dialog.addEventListener('close', () => opener?.focus());
