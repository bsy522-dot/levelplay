# 번역 일감 공통 지시 (영어판)
게임 폴더에서 실행한다. 게임 파일(js·css·data) 수정과 git 작업은 하지 않고 출력 파일만 쓴다.

1. `_tools/i18n/GUIDE.md` 를 끝까지 읽는다(말투·이름·모양·`voc`). 포켓몬·기술 영어 이름표는 `node _tools/i18n/names.mjs`.
2. 한국어 조각은 `node _tools/i18n/extract_data.mjs <임시 폴더>/ko` 로 다시 뽑는다(data 가 그대로면 늘 같은 조각). 출력은 `_tools/i18n/en/<같은 이름>.json`.
3. 한 조각씩: 읽기 → 직접 번역(자동 번역·기계 치환 금지, 빈칸 금지) → 쓰기 → `node _tools/i18n/check_data.mjs <한국어> <영어>` 오류 0 → '살펴볼 것' 눈으로 확인 → 다음 조각. JSON 은 sed 말고 편집 도구로 고친다.
4. 정답(c번)은 영어로도 정답, 틀린 보기는 영어로도 틀림, 보기끼리 뜻이 겹치지 않음. 쉬운 문장.
5. 강의(lectures_*)는 `voc` 없이 title·why·slides(h·text·tip·steps·그림 글)·key·video.t 까지 모두.
6. 보고는 12줄 이하: 조각별 항목 수·검사 결과, 원문 오류로 보인 id, 영어로 풀 수 없게 된 id.
