const $ = s => document.querySelector(s);
$('#hello').textContent = `${CONFIG.to}, this is for you`;
$('#msg').textContent = CONFIG.message;

// Gallery and full-size viewer
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .2 });
const viewer = $('#viewer');
CONFIG.photos.forEach(p => {
  const fig = document.createElement('figure'), img = new Image(), cap = document.createElement('figcaption');
  img.src = p.file; img.alt = cap.textContent = p.caption; img.loading = 'lazy';
  img.onerror = () => cap.textContent = 'Missing: ' + p.file;
  fig.tabIndex = 0; fig.append(img, cap);
  fig.onclick = () => { viewer.querySelector('img').src = p.file; viewer.querySelector('p').textContent = p.caption; viewer.showModal(); };
  fig.onkeydown = e => e.key === 'Enter' && fig.click();
  $('#gallery').append(fig); seen.observe(fig);
});
viewer.onclick = e => { if (e.target === viewer || e.target.tagName === 'BUTTON') viewer.close(); };

// Snow and confetti on one canvas
const cv = $('#fx'), c = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
resize(); addEventListener('resize', resize);
const snow = Array.from({ length: calm ? 0 : 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.5 }));
let bits = [], rockets = [], sparks = [];
function burst(x = innerWidth / 2, y = innerHeight / 2) {
  if (calm) return;
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * 7, v = 2 + Math.random() * 7;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, life: 110, col: ['#e8bd63', '#e5484d', '#fff6e4', '#5fbf8f'][i % 4] });
  }
}
(function draw(t) {
  c.clearRect(0, 0, cv.width, cv.height);
  c.fillStyle = '#fffc';
  snow.forEach(f => {
    f.y = (f.y + f.r / 2200) % 1;
    c.beginPath(); c.arc(f.x * cv.width + Math.sin((t || 0) / 900 + f.r * 9) * 12, f.y * cv.height, f.r, 0, 7); c.fill();
  });
  bits = bits.filter(b => b.life-- > 0);
  bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += .14; b.vx *= .98; c.fillStyle = b.col; c.fillRect(b.x, b.y, 6, 6); });
  drawFireworks();
  requestAnimationFrame(draw);
})();
// Realistic fireworks with sound
function noise(dur, freq, vol, delay = 0) {
  if (!audio || audio.state !== 'running') return;
  const n = audio.sampleRate * dur, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
  src.connect(f).connect(g).connect(audio.destination); src.start(audio.currentTime + delay);
}
function launch() {
  const x = cv.width * (.15 + Math.random() * .7);
  rockets.push({ x, y: cv.height, ty: cv.height * (.12 + Math.random() * .35), hue: Math.random() * 360 });
  noise(.5, 2500, .08);
}
function explode(r) {
  for (let i = 0; i < 110; i++) {
    const a = Math.random() * 6.283, v = Math.sqrt(Math.random()) * 5.5;
    sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 60 + Math.random() * 35, hue: r.hue });
  }
  noise(1.4, 500, .9);
  for (let i = 0; i < 8; i++) noise(.05, 6000, .12, .25 + Math.random() * .8); // crackle
}
function drawFireworks() {
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  const line = (x, y, dx, dy, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x - dx, y - dy); c.stroke(); };
  rockets = rockets.filter(r => { r.y -= 9; line(r.x, r.y, 0, -28, '#ffd98a', 2); if (r.y > r.ty) return true; explode(r); return false; });
  sparks = sparks.filter(p => p.life-- > 0);
  sparks.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .05;
    const a = Math.min(1, p.life / 45);
    line(p.x, p.y, p.vx * 4, p.vy * 4 + 1, `hsla(${p.hue},100%,65%,${a})`, 2.2);
  });
  c.restore();
}
let showTimer;
function fireworks(ms = 2500) {
  if (calm) return;
  clearInterval(showTimer);
  const end = Date.now() + ms;
  launch();
  showTimer = setInterval(() => { if (Date.now() > end) return clearInterval(showTimer); launch(); if (Math.random() < .3) launch(); }, 650);
}

$('#open').onclick = () => {
  $('#intro').classList.add('gone'); document.body.classList.remove('locked');
  $('main').inert = false; fireworks(); tick();
};
$('#letterBtn').onclick = e => {
  e.target.hidden = true; const env = $('#envelope'); env.hidden = false;
  setTimeout(() => env.classList.add('open'), 50);
};
$('#gift').onclick = () => { $('#gift').classList.add('open'); $('#giftText').textContent = CONFIG.gift; burst(); };
$('#party').onclick = () => burst();
$('#again').onclick = () => fireworks(8000);
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !$('main').inert) { fireworks(); o.disconnect(); } }, { threshold: .6 }).observe($('#final'));

const target = new URLSearchParams(location.search).has('test') ? Date.now() + 10000 : new Date(CONFIG.newYear).getTime();
let showDone = false;
function tick() {
  const s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
  if (!s) {
    $('#countTitle').textContent = 'The New Year is here! 🥂'; $('#count').hidden = true;
    if (!showDone && !$('main').inert) {
      showDone = true; $('#banner').hidden = false; fireworks(60000);
      setTimeout(() => $('#banner').hidden = true, 60000);
    }
    return;
  }
  const parts = { days: s / 86400, hours: s / 3600 % 24, mins: s / 60 % 60, secs: s % 60 };
  $('#count').innerHTML = Object.entries(parts).map(([k, v]) => `<div><b>${Math.floor(v)}</b>${k}</div>`).join('');
}
setInterval(tick, 1000);

// Music: Jingle Bells (public domain), played by the browser, so no audio file is needed
const D=294,E=330,Fs=370,G=392,A=440,B=494,C=523, q=1.3,h=.65;
const tune=[[D,q],[G,q],[G,h],[A,h],[G,h],[Fs,h],[E,q],[E,q],[E,q],[A,q],[A,h],[B,h],[A,h],[G,h],[Fs,q],[D,q],[D,q],[B,q],[B,h],[C,h],[B,h],[A,h],[G,q],[E,q],[D,h],[D,h],[E,q],[A,q],[Fs,q],[G,2.6]];
let audio, timer, n = 0, wanted = true, playing = false, song, hold = false;
function note() {
  if (audio.state !== 'running') { timer = setTimeout(note, 200); return; }
  const [f, len] = tune[n++ % tune.length], o = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
  o.frequency.value = f * 2; g.gain.setValueAtTime(.08, now); g.gain.exponentialRampToValueAtTime(.001, now + len * .4);
  o.connect(g).connect(audio.destination); o.start(); o.stop(now + len * .4);
  timer = setTimeout(note, len * 280);
}
const label = () => { $('#music').setAttribute('aria-pressed', playing); $('#music').textContent = playing ? '❚❚ Pause music' : '♫ Play music'; };
function unlock() {
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume().then(() => { if (wanted && !song && !hold) { playing = true; label(); } });
}
function synth() { song = null; clearTimeout(timer); unlock(); note(); }
function start() {
  if (hold) return;
  unlock();
  if (playing) return;
  if (song) song.play().then(() => { playing = true; label(); }).catch(() => {});
  else { clearTimeout(timer); note(); }
}
if (CONFIG.song !== '') {
  song = new Audio(CONFIG.song || 'music/song.mp3'); song.loop = true; song.volume = .6;
  song.onerror = () => { synth(); }; // no song file: use the built-in Jingle Bells
}
$('#music').onclick = () => {
  if (playing) { wanted = false; playing = false; clearTimeout(timer); song?.pause(); label(); }
  else { if (hold) closeSong(); wanted = true; start(); }
};
// Try right away; phones that block this start on the first tap
document.addEventListener('click', e => { if (!e.target.closest('#music, #gift')) { unlock(); if (wanted) start(); } }, true);
start();
