// A layered pine with glowing bulbs
(() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  let out = '<defs><radialGradient id="h"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="#ffc85a" stop-opacity=".6"/><stop offset="1" stop-color="#ffb030" stop-opacity="0"/></radialGradient></defs><rect x="90" y="200" width="20" height="34" fill="#4a2c18"/>';
  for (let i = 0; i < 650; i++) { // needles
    const y = rnd(28, 212), tier = ((y - 28) % 37) / 37, w = (y - 20) * .42 * (.55 + tier * .55), x = 100 + rnd(-w, w);
    out += `<path d="M${x} ${y}l${(x - 100) * .12 + rnd(-6, 6)} ${rnd(5, 13)}" stroke="hsl(${rnd(135, 160)},${rnd(40, 60)}%,${rnd(14, 34)}%)" stroke-width="${rnd(3, 6)}" stroke-linecap="round"/>`;
  }
  for (let i = 0; i < 34; i++) {
    const y = rnd(45, 205), x = 100 + rnd(-1, 1) * (y - 25) * .4, col = ['#ffd66b', '#ff5a52', '#7ec8ff', '#fff3d0'][i % 4];
    out += `<g style="animation:glow ${rnd(.8, 2.2)}s infinite alternate"><circle cx="${x}" cy="${y}" r="10" fill="url(#h)"/><circle cx="${x}" cy="${y}" r="2.8" fill="${col}"/></g>`;
  }
  document.querySelector('.tree').innerHTML = out + '<path d="M100 6l6 14h15l-12 9 5 15-14-9-14 9 5-15-12-9h15z" fill="#ffdc7a" style="filter:drop-shadow(0 0 8px #ffc84a)"/>';
})();
