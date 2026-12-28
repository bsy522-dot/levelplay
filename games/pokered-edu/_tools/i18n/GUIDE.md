# 영어판 번역 지침 (포켓몬 공부 모험, 2026-12-29)

읽는 사람: **영어를 배우는 한국 초등학생**이 수학·과학·교양 문제를 영어로 푼다. 부모가 옆에서 볼 수도 있다.
그래서 영어는 정확하면서도 **아주 쉬워야** 한다. 미국 초등 2~4학년 교과서 말투.

## 1. 말투
- Short sentences. One idea per sentence. Common words. Active voice. Friendly, never scolding.
- 설명하는 사람은 오박사(Professor Oak). "You picked…", "Think of it this way…", "Good try!" 처럼 다정하게. 존칭·반말 구분은 영어에 없으니 신경 쓰지 않는다.
- **학문 용어는 살린다** (friction, evaporation, denominator, photosynthesis …). 그게 배울 것이다. 어려운 말은 `help`에서 쉬운 영어로 풀어 준다.
- 직역투 금지. "뽀송뽀송", "쑥쑥" 같은 말은 뜻만 살린다. 억지 농담은 뺀다.
- 미국식 철자(color, center, meter). 단위는 원문 그대로 cm, kg, °C.
- 숫자는 그대로. 만·억 단위는 영어식으로 바꿔 쓴다(3만 → 30,000 / 1억 → 100 million). 돈 "원"은 won (예: 500 won).

## 2. 뜻이 바뀌면 안 되는 것 (가장 중요)
- **정답(`c`번 보기)은 여전히 정답이고, 틀린 보기는 여전히 틀려야 한다.** 번역 때문에 보기 둘이 같은 뜻이 되거나, 틀린 보기가 맞는 말이 되거나, 정답이 문제 글에 드러나면 실패다.
- 정답 보기만 유난히 길거나 자세하게 만들지 않는다.
- `wrong`의 번호는 보기 번호(0부터)다. 각 설명은 그 보기를 고른 아이에게 하는 말이다.
- 사실을 바꾸지 않는다. **한국어 원문에 사실 오류나 정답 오류가 보이면 원문 뜻대로 번역하되, 보고에 id와 까닭을 적는다.**

## 3. 이름
- 오박사 Professor Oak · 포켓몬 Pokémon · 몬스터볼 Poké Ball · 상처약 Potion · 포켓몬센터 Pokémon Center · 체육관 Gym · 배지 Badge · 트레이너 Trainer · 라이벌 rival
- 관장: 웅 Brock · 이슬 Misty · 마티스 Lt. Surge · 민화 Erika · 독수 Koga · 초련 Sabrina · 강연 Blaine · 비주기 Giovanni. 로켓단 Team Rocket
- 포켓몬·기술 이름은 `node _tools/i18n/names.mjs` 가 찍어 주는 공식 영어 이름만 쓴다 (꼬부기=Squirtle, 백만볼트=Thunderbolt …).
- 우리나라 사람·땅·유물 이름은 국립국어원 로마자 표기 + 처음 한 번 짧은 뜻: `Sejong the Great`, `Hangeul (the Korean alphabet)`, `Gyeongbokgung Palace`, `kimchi`, `hanbok (traditional clothes)`.
- 외국 인물·지명은 영어에서 쓰는 이름(뉴턴 Newton, 장영실 Jang Yeong-sil).
- **한글·속담·우리말 자체를 묻는 문제**: 한국어를 모르면 풀 수 없는 부분만 한글을 남기고 바로 뒤에 로마자와 뜻을 붙인다. 예: `가는 말이 고와야 오는 말이 곱다 ("Speak kindly and you will hear kind words back")`.

## 4. 모양 (기계가 검사한다)
- 입력 JSON과 **똑같은 모양**으로 돌려준다: 같은 순서, 같은 id, 같은 칸, 같은 개수. 숫자·true/false·이모지·type·색 이름은 그대로 복사.
- **한글이 한 글자도 없는 글은 그대로 둔다** (예: `"10 + 3 = 13"`, `"🍎"`).
- 한글이 있는 글은 모두 영어로. 빠뜨리지 않는다: q, help, a[], why, wrong{}, steps[], need, pic/viz 안의 모든 글(t, cap, head, rows, items, label, say, note, total, cnt, unit …), 강의의 title·why·h·text·tip·steps·key·video.t.
- `help`는 "낱말 = 쉬운 풀이" 꼴. 예: `"friction = the force that slows things down when they rub"`. 원문 `help`가 영어로는 뻔한 말이면(예: "일주일 = 7일") 그대로 옮겨도 된다.
- **그림(pic·viz) 안의 글은 짧게**: 칸이 좁다. scene의 t, table 칸, chart 이름표는 되도록 20자 이하, flow·timeline 글은 40자 이하, cap·total은 45자 이하.
- 길이: q 260자, 보기 60자, why 380자, wrong 260자, steps 한 줄 90자, tip 120자 안쪽.
- 올바른 JSON: 큰따옴표 안의 큰따옴표는 `\"`, 줄바꿈은 `\n`.

## 5. 새로 붙이는 칸: `voc` (문제은행만, 강의에는 붙이지 않는다)
한국 아이가 막힐 만한 **영어 낱말 2~5개**를 한국어 뜻과 함께 붙인다. 문제 글과 보기에 실제로 나온 낱말만.
`"voc": [["friction","마찰"],["sled","썰매"],["push","밀다"]]`  — 이 칸에만 한글을 쓴다. 쉬운 말(cat, big)은 넣지 않는다. 정답을 알려 주는 뜻풀이도 안 된다.

## 6. 일하는 순서
1. 조각을 읽는다 → 번역해서 정해 준 폴더에 같은 파일 이름으로 쓴다 (한 줄에 항목 하나, 맨 앞 `[` 맨 끝 `]`).
2. 검사: `node _tools/i18n/check_data.mjs <한국어 조각> <영어 조각>` → **오류 0**이 될 때까지 고친다.
3. "살펴볼 것"은 하나씩 눈으로 본다. 숫자가 다르다고 나온 것은 만·억, "두 배→2 times", "한 개→1" 같은 정당한 까닭이 아니면 고친다.
4. 다 쓴 뒤 처음 5개와 무작위 5개를 다시 읽는다: 정답이 여전히 정답인가? 영어가 자연스러운가? 아이가 알아듣나?
