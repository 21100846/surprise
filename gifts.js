// One tap on the box: the messages come out. If music/love.mp3 exists, it plays too.
const love = new Audio('music/love.mp3'); // optional: your copy of the song
love.loop = true; love.preload = 'auto';
let opened = false;

function playLove() {
  love.play().then(() => {
    hold = true; playing = false; clearTimeout(timer); song?.pause(); label();
    $('#player').hidden = false;
  }).catch(() => {}); // no file: the background music just carries on
}
function closeSong() { love.pause(); hold = false; }

$('#gift').onclick = () => {
  $('#gift').classList.add('open'); burst();
  if (opened) { if (!hold) playLove(); return; }
  opened = true;
  $('#tap').hidden = true; $('#inside').hidden = false;
  $('#giftText').textContent = CONFIG.gift;
  $('#wishText').textContent = '⭐ ' + (CONFIG.wish || '');
  playLove();
};
