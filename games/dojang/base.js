// 도장 바탕: 화면·빛은 여러 게임이 함께 쓰는 것(munmyeong/core.js)을 쓰고, 도장에만 필요한 것을 얹는다.
// 길이 1 = 사람 키의 1/1.36 (어른이면 약 1.28m). 사람 몸 자료가 그 크기라 도장 전체를 그 자로 잰다.
export * from '../munmyeong/core.js';
import { T, S, cam, ren, C } from '../munmyeong/core.js';
export let W = 1, H = 1; export const onsize = [];
const size = () => { W = innerWidth; H = innerHeight; ren.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); onsize.forEach(f => f()); }; addEventListener('resize', size); size();
export const phy = (c, r, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
export const D = Math.PI / 180, UM = 1 / 1.28, GV = 9.8 * UM;   // 도 → 라디안, 1m 가 몇 칸인가, 중력
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export { S, cam, ren, C };
