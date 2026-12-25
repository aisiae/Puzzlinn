// Deterministic original geometric artwork, with a different seed for every puzzle.
const fs = require('fs');
const path = require('path');
module.exports = function append(count, stages) {
  if (!Number.isInteger(count) || count < 1) throw new Error('Invalid count');
  const file = path.join(__dirname, '..', 'stages.js');
  let source = fs.readFileSync(file, 'utf8');
  const start = Math.max(...stages.map(stage => stage.preKey)) + 1;
  const additions = [];
  const colors = ['#E63946', '#E87E26', '#F2BE22', '#2D9C4A', '#3A7BD5', '#8352B5'];
  const levels = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3];
  for (let offset = 0; offset < count; offset++) {
    const id = start + offset;
    const diff = levels[offset % 10];
    const points = [];
    const petals = 5 + id % 8;
    for (let point = 0; point < petals * 2; point++) {
      const angle = point * Math.PI / petals + id * 0.137;
      const radius = point % 2 ? 27 + id % 9 : 46;
      points.push([+(50 + Math.cos(angle) * radius).toFixed(2), +(50 + Math.sin(angle) * radius).toFixed(2)]);
    }
    const shape = [
      { t: 'p', pts: points, fill: colors[id % colors.length], z: 'petals' },
      { t: 'c', x: 50, y: 50, r: 10 + id % 7, fill: '#FCD43C', z: 'center' }
    ];
    additions.push(`    {\n      id: ${id}, name: '별꽃 ${id}', diff: ${diff}, targetLines: ${[85, 135, 210, 290][diff]}, seed: ${700000 + id * 101}, isNew: true, boss: ${offset % 10 === 9},\n      shape: ${JSON.stringify(shape)}\n    }`);
  }
  const begin = source.indexOf('  const STAGE_DEFS = [');
  const end = source.indexOf('\n  ];', begin);
  if (begin < 0 || end < 0) throw new Error('Stage definitions missing');
  const prefix = source.slice(0, end).replace(/isNew: true,?\s*/g, '');
  source = prefix + ',\n' + additions.join(',\n') + source.slice(end);
  fs.writeFileSync(file, source);
};
