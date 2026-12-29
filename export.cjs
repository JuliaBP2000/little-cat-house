const { GIFEncoder } = require('gifenc');
const draw = require('./scene');
for (const [mode,name] of ["cat","eat","play","sleep","walk","coffee","work","gym","hungry"].entries()) {
const gif = GIFEncoder();
const pixels = new Uint8Array(240 * 240);
const colors = new Map();
const context = {
  fillRect(x, y, width, height) {
    if (!colors.has(this.fillStyle)) colors.set(this.fillStyle, colors.size);
    const left = Math.max(0, x * 3);
    const right = Math.min(240, (x + width) * 3);
    if (right <= left) return;
    for (let row = y * 3; row < (y + height) * 3; row++) {
      pixels.fill(colors.get(this.fillStyle), row * 240 + left, row * 240 + right);
    }
  }
};

for (let frame = 1; frame <= 24; frame++) {
  draw(context, frame, mode);
  const palette = Array.from(colors.keys(), hex =>
    hex.slice(1).match(/../g).map(channel => parseInt(channel, 16)));
  gif.writeFrame(pixels, 240, 240, { palette, delay: 150, repeat: 0 });
}
gif.finish();
require('node:fs').writeFileSync(name + '.gif', gif.bytes());
}
