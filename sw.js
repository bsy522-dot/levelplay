// LevelPlay Service Worker - 오프라인 캐시 지원
const CACHE_NAME = 'levelplay-v117-20270102';

// 즉시 새 SW로 전환 메시지
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './v3_patch.js',
  './v4_patch.js',
  './v5_patch.js',
  './v6_patch.js',
  './v7_patch.js',
  './v8_patch.js',
  './v9_patch.js',
  './v10_patch.js',
  './v11_patch.js',
  './v12_patch.js',
  './v13_patch.js',
  './v14_patch.js',
  './nav_unify.js',
  './home_tidy.js',
  './ia_hub.js',
  './nav_route.js',
  './tree_home.js',
  './san.css',
  './san_data.js',
  './san.js',
  './iosu.js',
  './ieo.js',
  './assets/san/tall.webp',
  './assets/san/wide.webp',
  './assets/san/me.webp',
  './assets/san/flag.webp',
  './assets/san/cloud1.webp',
  './assets/san/cloud2.webp',
  './assets/san/cloud3.webp',
  './assets/san/semi.woff2',
  './assets/san/black.woff2',
  './assets/san/m_lang.webp',
  './assets/san/m_math.webp',
  './assets/san/m_sci.webp',
  './assets/san/m_soc.webp',
  './assets/san/m_music.webp',
  './assets/san/m_art.webp',
  './assets/san/m_pe.webp',
  './assets/san/m_code.webp',
  './assets/san/s_lang.webp',
  './assets/san/s_math.webp',
  './assets/san/s_sci.webp',
  './assets/san/s_soc.webp',
  './assets/san/s_music.webp',
  './assets/san/s_art.webp',
  './assets/san/s_pe.webp',
  './assets/san/s_code.webp',
  './games/golf-tracker-v3.html',
  // 고품질 SVG 초상 barrel (2026-07-17 전면 개편)
  // ── 공유 벤더 라이브러리 (오프라인 3D · P2P) ──
  './games/_vendor/three-0.160.0/build/three.module.min.js',
  './games/_vendor/three-0.160.0/build/three.module.js',
  './games/_vendor/three-0.160.0/LICENSE',
  './games/_vendor/three-0.160.0/examples/jsm/controls/OrbitControls.js',
  './games/_vendor/three-0.160.0/examples/jsm/environments/RoomEnvironment.js',
  './games/_vendor/three-0.160.0/examples/jsm/libs/ktx-parse.module.js',
  './games/_vendor/three-0.160.0/examples/jsm/libs/zstddec.module.js',
  './games/_vendor/three-0.160.0/examples/jsm/loaders/DRACOLoader.js',
  './games/_vendor/three-0.160.0/examples/jsm/loaders/GLTFLoader.js',
  './games/_vendor/three-0.160.0/examples/jsm/loaders/KTX2Loader.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/EffectComposer.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/MaskPass.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/OutlinePass.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/OutputPass.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/Pass.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/RenderPass.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/ShaderPass.js',
  './games/_vendor/three-0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js',
  './games/_vendor/three-0.160.0/examples/jsm/shaders/CopyShader.js',
  './games/_vendor/three-0.160.0/examples/jsm/shaders/FXAAShader.js',
  './games/_vendor/three-0.160.0/examples/jsm/shaders/LuminosityHighPassShader.js',
  './games/_vendor/three-0.160.0/examples/jsm/shaders/OutputShader.js',
  './games/_vendor/three-0.160.0/examples/jsm/utils/BufferGeometryUtils.js',
  './games/_vendor/three-0.160.0/examples/jsm/utils/SkeletonUtils.js',
  './games/_vendor/three-0.160.0/examples/jsm/utils/WorkerPool.js'
];

// v2_patch.js 주입 (메인 앱 HTML에 스크립트 태그 삽입)
async function injectV2Patch(response) {
  if (!response || !response.ok) return response;
  const ct = response.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return response;
  let html = await response.text();
  // 최신 패치(v7)가 이미 포함된 정상 HTML이면 추가 주입하지 않는다 (중복 주입 버그 방지).
  // v7이 없는 옛 HTML일 때만 누락 패치(v3~v7)를 한 번만 주입한다.
  if (html.includes('</body>') && !html.includes('v7_patch.js')) {
    html = html.replace('</body>', '<script src="v3_patch.js" defer><\/script>\n<script src="v4_patch.js" defer><\/script>\n<script src="v5_patch.js" defer><\/script>\n<script src="v6_patch.js" defer><\/script>\n<script src="v7_patch.js" defer><\/script>\n</body>');
  }
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

// 설치: 정적 자산 캐시
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(STATIC_ASSETS).catch(err => {
        console.warn('일부 정적 자산 캐시 실패:', err);
        // 개별 파일 캐시 시도 (일부 게임 파일이 없을 수 있음)
        return Promise.allSettled(STATIC_ASSETS.map(url => cache.add(url)));
      });
    })
  );
  self.skipWaiting();
});

// 활성화: 이전 캐시 삭제
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

// 가져오기: 코드·문서는 네트워크 우선(no-cache), 그림·소리·영상은 캐시 먼저+뒤에서 새로 받기
/* ★2026-08-31: 패치 JS(_patch.js·ia_hub.js 등)가 캐시 우선이라, 앱을 설치한 사람은
   새로 고쳐도 옛 코드를 계속 받았다. 이번 감사 수정(가짜 성적표 제거 등)이 안 닿는다는
   뜻이라 앱 코드 파일 전부를 네트워크 우선으로 올린다. 오프라인이면 그때 캐시로 떨어진다. */
const NETWORK_FIRST_PATHS = ['/data/', 'index.html', '/sw.js',
  '_patch.js', 'ia_hub.js', 'nav_unify.js', 'nav_route.js', 'home_tidy.js'];
const NEVER_CACHE_PATHS = [];
/* ★2026-09-26: "LevelPlay 가 바뀌면 원허브든 APK 든 전부 반영". 네트워크 요청은 브라우저의
   10분 임시저장을 건너뛰고 서버에 새 판이 있는지 묻는다(no-cache: 안 바뀌었으면 304 로 가볍게).
   코드(js·css·json·manifest)는 네트워크 우선, 그림·소리·영상·글꼴은 캐시로 바로 보여 주고
   뒤에서 새 판을 받아 둔다(다음에 열 때 반영). CACHE_NAME 을 더 올리지 않아도 된다. */
const FRESH = { cache: 'no-cache' };
const CODE_EXT = /\.(?:js|mjs|css|json|webmanifest|txt|html?)$/i;
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // 절대 캐시 금지 — 항상 네트워크에서, 캐시도 저장 안 함
  if (NEVER_CACHE_PATHS.some(p => url.pathname.includes(p))) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }).catch(() => new Response('Network error', { status: 504 })));
    return;
  }

  // 메인 앱 Navigation (게임 페이지 제외): v2_patch.js 자동 주입
  if (event.request.mode === 'navigate' && !url.pathname.includes('/games/')) {
    event.respondWith(
      fetch(event.request, FRESH).then(response => {
        if (response.ok && !url.search.includes('ieo=1')) {   // 원허브에서 기록을 싣고 온 긴 주소는 남기지 않는다
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
        }
        return injectV2Patch(response);
      }).catch(() =>
        caches.match(event.request).then(cached =>
          cached ? injectV2Patch(cached) : caches.match('./index.html').then(fb => fb ? injectV2Patch(fb) : undefined)
        )
      )
    );
    return;
  }

  // 게임 HTML 문서는 항상 네트워크 우선 → 새 배포가 즉시 반영(캐시우선이면 옛 게임코드가 계속 나옴).
  // 오프라인일 때만 캐시로 폴백. (게임 폴더의 js·css·json 은 아래 코드 규칙, 그림·소리는 캐시+뒤에서 새로 받기)
  if (url.pathname.includes('/games/') && url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(event.request, FRESH).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  const isNetworkFirst = NETWORK_FIRST_PATHS.some(p => url.pathname.includes(p));

  // Network First 대상 - 항상 네트워크 우선, fallback to cache
  if (isNetworkFirst) {
    event.respondWith(
      fetch(event.request, FRESH).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  // 같은 오리진의 요청만 캐시 (외부 CDN, YouTube 등 제외)
  if (url.origin !== location.origin) {
    return;
  }

  if (event.request.method !== 'GET') return;

  // 나머지 코드 파일(게임 폴더 js·css·json, manifest 등) - 네트워크 우선, 오프라인이면 캐시
  if (CODE_EXT.test(url.pathname)) {
    event.respondWith(
      fetch(event.request, FRESH).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  // 나머지(그림·소리·영상·글꼴·모델) - 캐시로 바로, 뒤에서 새 판 받아 두기
  event.respondWith(
    caches.match(event.request).then(cached => {
      const refresh = fetch(event.request, FRESH).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      });
      if (cached) {
        event.waitUntil(refresh.catch(() => {}));
        return cached;
      }
      return refresh;
    }).catch(() => {
      // 오프라인 fallback: HTML 요청이면 index.html 반환
      if (event.request.headers.get('accept')?.includes('text/html')) {
        return caches.match('./index.html');
      }
    })
  );
});
