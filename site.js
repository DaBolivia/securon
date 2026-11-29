const services = [
  {
    "slug": "alarme",
    "name": "Alarmes",
    "title": "Detecte o que foge da rotina.",
    "alt": "Sensores e central de alarme"
  },
  {
    "slug": "cerca",
    "name": "Cercas elétricas",
    "title": "Proteção desde o perímetro.",
    "alt": "Cerca elétrica sobre o muro"
  },
  {
    "slug": "automacao",
    "name": "Automação residencial",
    "title": "Sua casa acompanha seu ritmo.",
    "alt": "Controle de iluminação e portão pelo celular"
  },
  {
    "slug": "porteiro",
    "name": "Vídeo porteiros",
    "title": "Veja quem chegou antes de abrir.",
    "alt": "Monitor de vídeo porteiro e unidade externa"
  },
  {
    "slug": "cftv",
    "name": "CFTV",
    "title": "Acompanhe seu imóvel de onde estiver.",
    "alt": "Câmera de segurança tipo dome"
  }
];

const tour = document.querySelector('.tour');
const stage = tour.querySelector('.stage');
const film = tour.querySelector('.film-track');
const still = tour.querySelector('.film-still');
const heading = document.querySelector('#headline');
const intro = document.querySelector('#intro');
const link = document.querySelector('#hero-link');
const buttons = [...tour.querySelectorAll('[data-step]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const initial = { heading: heading.innerHTML, intro: intro.textContent, url: link.href };
const secondsPerScene = 2;
const filmLength = services.length * secondsPerScene + secondsPerScene;
let targetTime = 0;
let filmFailed = false;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function syncFilm() {
  if (reduce.matches || filmFailed || film.readyState < 1 || film.seeking) return;
  if (Math.abs(film.currentTime - targetTime) > 1 / 30) {
    film.currentTime = targetTime;
  }
}
film.addEventListener('loadedmetadata', syncFilm);
film.addEventListener('loadeddata', () => {
  if (!reduce.matches) film.classList.add('show');
  syncFilm();
});
film.addEventListener('seeked', syncFilm);
film.addEventListener('error', () => {
  filmFailed = true;
  film.classList.remove('show');
});

const captions = [
  'Sensores acompanham portas, janelas e áreas de circulação.',
  'Uma barreira de proteção acompanha o contorno do terreno.',
  'Luzes, portões e acessos ao alcance da sua mão.',
  'Identifique o visitante e converse com ele ainda no portão.',
  'Veja as imagens das câmeras e acompanhe os acessos pelo celular.'
];
let selected = -1;
let pending = false;

function showScene(index) {
  if (selected === index) return;
  selected = index;
  const service = services[index - 1];
  still.style.backgroundImage = service
    ? 'url("imagens/cenas/' + service.slug + '.webp")'
    : 'url("imagens/residencia.webp")';
  stage.classList.toggle('active-scene', !!service);
  document.querySelector('#chapter').textContent = service ? index + ' / 5 · ' + service.name : 'Visão geral';
  document.querySelector('#category').textContent = service ? service.name : 'Segurança patrimonial';
  if (service) {
    heading.textContent = service.title;
    intro.textContent = captions[index - 1];
    link.textContent = 'Conhecer o serviço';
    link.href = '#' + service.slug;
  } else {
    heading.innerHTML = initial.heading;
    intro.textContent = initial.intro;
    link.textContent = 'Solicitar orçamento';
    link.href = initial.url;
  }
  buttons.forEach((button, i) => {
    if (i === index) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function stageStart() {
  return tour.offsetTop - document.querySelector('header').offsetHeight;
}
function stageLength() {
  return Math.max(1, tour.offsetHeight - stage.offsetHeight);
}
function onScroll() {
  if (pending || reduce.matches) return;
  pending = true;
  requestAnimationFrame(() => {
    const fraction = (window.scrollY - stageStart()) / stageLength();
    targetTime = clamp(fraction * filmLength, 0, filmLength - 1 / 24);
    showScene(Math.min(services.length, Math.floor((targetTime + 0.5) / secondsPerScene)));
    syncFilm();
    pending = false;
  });
}

buttons.forEach((button, index) => button.addEventListener('click', () => {
  if (!reduce.matches) {
    const fraction = index === 0 ? 0 : (index + 0.25) / buttons.length;
    window.scrollTo(0, stageStart() + stageLength() * fraction);
  }
  showScene(index);
}));
function refresh() {
  document.querySelector('.tour-caption span').lastChild.textContent =
    reduce.matches ? ' Selecione uma cena' : ' Role para explorar';
  if (reduce.matches) {
    film.classList.remove('show');
    showScene(0);
    return;
  }
  if (!film.hasAttribute('src')) {
    film.preload = 'auto';
    film.src = 'videos/visita-securon.mp4';
  } else if (film.readyState >= 2 && !filmFailed) {
    film.classList.add('show');
  }
  onScroll();
}
tour.classList.add('ready');
showScene(0);
refresh();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', refresh);
reduce.addEventListener('change', refresh);

const frequency = document.getElementById('frequencia');
const planLink = document.getElementById('consultar-plano');
const defaultPlanUrl = planLink.href;
function updatePlanLink() {
  const request = 'Olá, Securon! Gostaria de um orçamento para manutenção preventiva com frequência '
    + frequency.value.toLowerCase() + ' no meu imóvel.';
  planLink.href = frequency.value
    ? 'https://wa.me/5569992949194?text=' + encodeURIComponent(request)
    : defaultPlanUrl;
}
frequency.addEventListener('change', updatePlanLink);
window.addEventListener('pageshow', updatePlanLink);
