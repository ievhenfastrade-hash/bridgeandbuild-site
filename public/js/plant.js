// Solar plant diagram: what still reaches the grid when a part fails.
(function () {
  var plant = document.getElementById('plant'); if (!plant) return;
  var pv = document.getElementById('pvs'), off = { 5: 1, 11: 1, 18: 1, 19: 1, 26: 1, 33: 1, 40: 1, 44: 1 }, h = '';
  for (var r = 0; r < 6; r++) for (var c = 0; c < 8; c++) h += '<path class="pv" d="M' + (c * 50 + (5 - r) * 6 + 4) + ' ' + (r * 38 + 8) + 'h42l-6 28h-42z"/>';
  pv.innerHTML = h;
  var pct = { ok: '100%', pv: '83%', tr: '0%', sp: '100%' }, buttons = plant.querySelectorAll('.modes button'), says = plant.querySelectorAll('[data-say]');
  function set(m) {
    plant.setAttribute('data-s', m);
    for (var i = 0; i < pv.children.length; i++) pv.children[i].classList.toggle('off', m === 'pv' && off[i] === 1);
    document.getElementById('pct').textContent = pct[m];
    for (var j = 0; j < says.length; j++) says[j].hidden = says[j].getAttribute('data-say') !== m;
    for (var k = 0; k < buttons.length; k++) buttons[k].setAttribute('aria-pressed', String(buttons[k].getAttribute('data-m') === m));
  }
  for (var b = 0; b < buttons.length; b++) buttons[b].addEventListener('click', function () { set(this.getAttribute('data-m')); });
  set('ok');
})();
