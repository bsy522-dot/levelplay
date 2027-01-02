// 전체 이야기를 나누는 틀: 다섯 권 → 스물한 시대 → 마당 → 사건(한 판 5~8분). 시대 하나 = 따로 받는 묶음 하나
import { ERA } from './atlas_data.js';
/* 권: [이름, 시대 수, 크게 노는 방식] — 세 나라가 태어날 때까지는 영웅과 다니는 이야기, 그 뒤로는 나라를 이끄는 전략(회장님 26-03-31) */
export const BOOK = [['나라가 열리다', 7, '영웅과 함께 다니기'], ['세 나라', 4, '나라를 이끌고 맞서기'], ['발해와 고려', 4, '나라를 잇고 지키기'], ['조선', 3, '만들고 다스리기'], ['지키고 세우다', 3, '사람들 곁에 서기']];
/* 사건마다 노는 방식 한 가지. 싸움만 되풀이하지 않게 이웃한 사건은 되도록 다르게 */
export const PLAY = { F: '싸움', D: '겨루기', M: '만들기', B: '짓기', S: '바다', T: '말로 풀기', G: '나랏일', X: '찾아가기', Y: '이야기' };
/* 시대마다: 노는 방식 줄 | 마당 이름과 사건 수 | 옷 묶음 | 집 묶음 */
const P = [
  ['FYGFFXYFY', '하늘에서 내려오다3 두 부족2 단군이 오기까지4', 'bronze', 'umjip'],
  ['YFFBBMGXMTF', '힘을 물려받다4 청동기 마을5 연나라와 맞서다2', 'bronze', 'umjip'],
  ['YGFYMTFFFYX', '왕이 바뀌다4 쇠와 장사2 왕검성의 일 년5', 'iron', 'earthfort'],
  ['YFGMGXMTTXMM', '부여의 겨울5 옥저와 동예3 삼한의 마을4', 'iron', 'earthfort'],
  ['YYXFYFDBXBTFFXG', '알에서 나온 아이5 졸본의 나라4 넓히고 돌보다6', 'mural', 'stonefort'],
  ['TBXYFTG', '한강에 닿다4 백제의 틀3', 'mural', 'earthfort'],
  ['TYYGXYMSMY', '여섯 마을의 임금4 탈해와 알지2 가야와 바다4', 'mural', 'umjip'],
  ['FFFMGFSFMBTFBGX', '부딪치는 두 나라5 광개토대왕5 한성의 끝과 웅진5', 'three', 'tile1'],
  ['MSGYTBFFXDMF', '신라가 커지다5 한강을 두고4 화랑과 가야의 끝3', 'three', 'tile1'],
  ['DFFYBF', '온달과 수나라3 당나라를 막다3', 'three', 'stonefort'],
  ['BBFTFYFSFFSY', '선덕여왕4 두 나라가 무너지다5 당나라를 몰아내다3', 'three', 'tile1'],
  ['FBSMGXYXBMSTY', '발해5 신라의 빛5 바다와 저무는 신라3', 'silla', 'tile2'],
  ['FGSYFFTF', '세 나라가 다시4 하나가 되다4', 'goryeo', 'tile2'],
  ['GMGTFFXMFBTMYYY', '나라의 틀3 거란을 막다3 벽란도와 청자2 여진과 아홉 성2 흔들리는 고려5', 'goryeo', 'tile2'],
  ['FBDFMFXGMMFSFTY', '몽골과 맞서다7 다시 일어서다3 고려의 끝5', 'goryeo', 'tile2'],
  ['BYGMFMMMMXYGTTMF', '새 나라3 세종의 밤7 선비의 나라6', 'joseon1', 'hanok'],
  ['FFSMSFFFFSSSM', '무너진 봄2 바다를 지키다3 땅을 지키다4 마지막 바다4', 'joseon1', 'hanok'],
  ['GTFFXTGGYMBSXMFMXY', '전쟁이 지나간 뒤4 바다 건너2 영조와 정조6 새로운 눈6', 'joseon2', 'hanok'],
  ['GFFTYYFGYMGTYXGFX', '열리는 문4 뒤집으려는 사람들5 대한제국3 나라를 잃지 않으려고5', 'open', 'port'],
  ['DXYGFFXMYTYYYMFY', '만세4 산에서 싸우다3 거리와 교실4 마지막 힘5', 'colony', 'port'],
  ['GYSTYBYYXYDGTM', '전쟁4 일하는 사람들과 거리6 함께4', 'modern', 'city']];
/* 폰에서 가볍게: 시대 하나를 처음 받을 때의 한도(메가바이트)와 한 화면에 서는 서로 다른 사람 수 */
export const LIMIT = { base: 6, era: 14, person: .45, people: 12 };
export const PLAN = ERA.map(([name, when, , pals, evs], i) => { const [pl, ms, wear, home] = P[i]; let n = 0; const madang = [...ms.matchAll(/([^\d]+?)(\d+)(?:\s|$)/g)].map(m => { const a = n; n += +m[2]; return { name: m[1].trim(), from: a, n: +m[2] }; }); if (pl.length != evs.length || n != evs.length) throw Error(`틀이 안 맞음: ${name} 사건 ${evs.length} 놀이 ${pl.length} 마당 ${n}`); let b = 0, c = i; while (c >= BOOK[b][1]) c -= BOOK[b++][1]; return { i, name, when, pals, book: b, wear, home, madang, play: pl, evs }; });
