/* 영어판 ③ 이름표: 포켓몬·기술의 공식 영어 이름 (데이터의 key/id 에서 만든다). 다른 도구가 함께 쓴다. */
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(GAME, 'data', f + '.json'), 'utf8'));
const SP = { NidoranF: 'Nidoran♀', NidoranM: 'Nidoran♂', MrMime: 'Mr. Mime', Farfetchd: "Farfetch'd" };
const MV = { Solarbeam: 'Solar Beam', Poisonpowder: 'Poison Powder', Thundershock: 'Thunder Shock', Thunderpunch: 'Thunder Punch', Bubblebeam: 'Bubble Beam', Sonicboom: 'Sonic Boom',
  Selfdestruct: 'Self-Destruct', Softboiled: 'Soft-Boiled', DoubleEdge: 'Double-Edge', Vicegrip: 'Vise Grip', ViceGrip: 'Vise Grip', HiJumpKick: 'High Jump Kick', SandAttack: 'Sand Attack',
  Doubleslap: 'Double Slap', DoubleSlap: 'Double Slap', Smokescreen: 'Smokescreen', Acidarmor: 'Acid Armor', PsychicM: 'Psychic', Psychic: 'Psychic', Psybeam: 'Psybeam', Bonemerang: 'Bonemerang', Dreameater: 'Dream Eater' };
const split = (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2');
export const speciesEn = () => Object.fromEntries(read('species').map((s) => [s.name, SP[s.key] || split(s.key)]));
export const movesEn = () => Object.fromEntries(Object.values(read('moves')).map((m) => [m.name, MV[m.id] || split(m.id)]));
if (process.argv[1] && process.argv[1].endsWith('names.mjs')) {
  console.log(Object.entries(speciesEn()).map(([a, b]) => `${a}=${b}`).join(', '));
  console.log(); console.log(Object.entries(movesEn()).map(([a, b]) => `${a}=${b}`).join(', '));
}
