const assert = require('node:assert/strict');
const draw = require('./scene');
assert.equal(draw.brasilia.format(new Date('2026-12-29T14:45:00Z')), '11:45');
assert.equal(draw.brasilia.format(new Date('2026-12-29T03:00:00Z')), '00:00');
assert.equal(draw.schedule.length,24);
assert.equal(draw.schedule.join(''),'333333355666166666770233');
for (const [hour,minute,mode] of [[11,44,6],[11,45,8],[11,59,8],[12,0,1],[13,0,6]])
  assert.equal(draw.activityAt(hour,minute),mode);
const all = new Set();
for (let mode=0;mode<draw.modes.length;mode++) {
  const frames = new Set();
  for (let f=1;f<=24;f++) {
    const pixels = Array(6400).fill(null);
    draw({fillRect(x,y,w,h){
      assert.ok(y>=0 && y+h<=80 && w>0 && h>0);
      for(let i=y;i<y+h;i++)
        pixels.fill(this.fillStyle,i*80+Math.max(0,x),i*80+Math.min(80,x+w));
    }},f,mode);
    assert.ok(!pixels.includes(null));
    frames.add(pixels.join(''));
  }
  assert.ok(frames.size>1);
  for(const frame of frames) all.add(frame);
}
assert.ok(all.size<=256);
console.log('24 horários e 216 quadros verificados');
