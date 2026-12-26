// 여러 모듈이 함께 보는 판(서로 부르는 함수는 game.js 가 채운다)
export const X = { S: null, lv: 1, mode: 'free', hour: 7, fast: 0, sel: null, work: null, test: /[?&]t=1/.test(location.search), on: [], emit(e, d) { for (const f of X.on) f(e, d); } };
