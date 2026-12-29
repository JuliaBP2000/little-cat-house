let ctx;
const ink = '#643840', fur = '#ff9a43', cream = '#fff3d6';

function box(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 8, y, w, h);
}

function draw(frame) {
  box(0, 0, 96, 72, '#ffcfbd');
  for (let x = 0; x < 96; x += 8) box(x, 0, 2, 49, '#ffc2b2');
  box(0, 49, 96, 31, '#d99270');
  box(0, 50, 96, 2, '#f3b989');
  box(9, 6, 32, 31, cream);
  box(11, 8, 28, 27, '#87bedb');
  box(15, 12, 6, 6, '#ffe57c');
  box(28, 26, 11, 3, cream);
  box(31, 24, 5, 2, cream);
  box(24, 8, 2, 27, cream);
  box(11, 21, 28, 2, cream);
  box(6, 37, 38, 3, '#ad6351');
  box(17, 55, 64, 9, '#f37987');
  box(22, 53, 54, 13, '#f37987');
  box(24, 55, 50, 9, '#ffa1a3');

  const swing = [0, 1, 2, 1, 0, -1, -2, -1][frame % 8];
  for (let i = 0; i < 12; i++) {
    const x = 61 + Math.min(i, 9) + Math.round(swing * i / 11);
    const y = 50 - Math.max(0, i - 5) * 2;
    box(x, y, 8, 8, ink);
  }
  for (let i = 0; i < 12; i++) {
    const x = 61 + Math.min(i, 9) + Math.round(swing * i / 11);
    box(x + 2, 52 - Math.max(0, i - 5) * 2, 4, 4, i > 9 ? cream : fur);
  }
  box(38, 39, 28, 20, ink);
  box(40, 41, 24, 16, fur);
  box(45, 46, 10, 11, cream);
  for (const x of [33, 53]) {
    box(x, 24, 8, 11, ink);
    box(x + 2, 26, 4, 9, '#ff918e');
  }
  box(30, 32, 34, 17, ink);
  box(32, 34, 30, 13, fur);
  for (const x of [42, 46, 50]) box(x, 34, 2, 3, '#d56730');
  for (const x of [38, 54]) {
    const blink = frame % 24 === 0;
    box(x, blink ? 41 : 38, 2, blink ? 1 : 4, ink);
    box(x - 1, 43, 4, 2, '#ff7977');
    box(x, 55, 7, 3, cream);
  }
  box(46, 42, 2, 2, ink);
  box(45, 44, 4, 1, ink);
}

if (typeof module !== 'undefined') {
  module.exports = (context, frame) => {
    ctx = context;
    draw(frame);
  };
} else {
  ctx = document.querySelector('canvas').getContext('2d');
  ctx.scale(3, 3);
  let frame = 1;
  draw(frame);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => draw(++frame), 150);
  }
}
