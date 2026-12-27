// 사람이 하는 일상 문장(문장 무대 안): 수준마다 문법 하나. '*' 는 낱말장 예문(ex·exk) 그대로, 나머지는 예문에 없는 문법이라 새로 지은 문장
// 줄 모양: 수준|조각/조각/>고정 꼬리.|한국어 뜻(예문은 비움)|무대 소품·함께 설 사람(@mom)|이 문장만의 '왜'|같은 사실을 말하는 다른 맞는 차례(조각/조각)
// 조각 나누기 규칙: 앞뒤로 옮겨도 뜻이 같은 말(today·here·first·for ten years …)은 조각이 아니라 고정 꼬리(>)로 둔다. 그래서 맞는 차례는 하나뿐이다
// 예외: 관계절은 'He gave a reply that surprised everyone' 과 'A reply that he gave surprised everyone' 처럼 같은 조각으로 같은 사실을 말할 수 있어 둘 다 정답(마지막 칸)
import { WD } from './words.js';
const RAW = `
1|*I/eat/an apple.||apple
1|*I/want/a pear.||pear
1|*I/drink/milk.||milk
1|*Mom/bakes/bread.||bread
1|*I/like/your hat.||hat
1|*I/love/my mom.||@mom
1|*My sister/likes/cats.||cat
1|*My brother/plays/soccer.||ball
1|*I/have/a new bag.||bag
1|*We/watch/a movie.||
1|*I/ride/my bike.||
1|*They/sell/fruit/>here.||orange
1|*She/speaks/three languages.||globe
1|*I/save/my money.||
2|*My bag/is/green.||bag
2|*My shoes/are/black.||shoe
2|*Our teacher/is/kind.||book
2|*I/am/happy/>today.||sun
2|*I/am/hungry.||sandwich
2|*I/am/tired/>after school.||bag
2|*She/is/kind/>to everyone.||flower
2|*My bedroom/is/small.||bed
2|*I/am/sorry.||
2|*I/was/sick/>yesterday.||thermometer
2|*Are/you/ready?||ball
2|*She/is/confident/>on stage.||star
2|*He/is/generous/>with his time.||clock
3|*Can/I/have/a cookie?||cookie
3|*Can/you/jump high?||
3|*Can/I/borrow/your eraser?||pencil
3|*Can/you/speak/English?||globe
3|*Can/you/help/me?||@boy
3|*Can/I/borrow/your pen?||pencil
3|*Can/I/ask/a question?||book
3|*Can/you/explain/the rules?||book
3|*Can/you/solve/this puzzle?||box
3|*You/can/achieve/your dream.||star
3|*Can/you/identify/this bird?||bird
4|I/am/reading/a book.|나는 책을 읽고 있어요.|book
4|She/is/eating/a banana.|그녀는 바나나를 먹고 있어요.|banana
4|We/are/playing/soccer.|우리는 축구를 하고 있어요.|ball
4|They/are/making/a cake.|그들은 케이크를 만들고 있어요.|cake
4|Mom/is/drinking/coffee.|엄마는 커피를 마시고 있어요.|coffee
4|My brother/is/doing/his homework.|우리 형은 숙제를 하고 있어요.|pencil
4|He/is/riding/a bike.|그는 자전거를 타고 있어요.|
4|We/are/waiting/for the bus.|우리는 버스를 기다리고 있어요.|clock
4|Are/you/listening/to music?|너 음악 듣고 있어?|
4|Is/she/sleeping?|그녀는 자고 있어요?|bed
4|I/am/looking/for my key.|나는 열쇠를 찾고 있어요.|key
4|She/is/holding/an umbrella.|그녀는 우산을 들고 있어요.|umbrella
5|I/am/going to/visit/my grandma.|나는 할머니를 뵈러 갈 거예요.|house
5|We/are/going to/have/a party.|우리는 파티를 할 거예요.|cake
5|She/is/going to/bake/cookies.|그녀는 쿠키를 구울 거예요.|cookie
5|They/are/going to/play/tennis.|그들은 테니스를 칠 거예요.|ball
5|I/am/going to/buy/a new hat.|나는 새 모자를 살 거예요.|hat
5|Mom/is/going to/cook/dinner.|엄마는 저녁을 지을 거예요.|pie
5|We/are/going to/climb/the mountain.|우리는 그 산에 오를 거예요.|tree
5|He/is/going to/learn/the guitar.|그는 기타를 배울 거예요.|
5|Are/you/going to/join/the club?|너 그 동아리에 들어갈 거야?|
5|I/am/going to/write/a letter.|나는 편지를 쓸 거예요.|pencil
5|She/is/going to/visit/London.|그녀는 런던에 갈 거예요.|globe
5|We/are/going to/plant/a tree.|우리는 나무를 심을 거예요.|plant
6|My brother/is/taller/than/me.|우리 형은 나보다 키가 커요.|@girl
6|She/runs/faster/than/her brother.|그녀는 남동생보다 빨리 달려요.|@boy
6|I/am/older/than/my sister.|나는 여동생보다 나이가 많아요.|@girl
6|My sister/sings/better/than/me.|우리 언니는 나보다 노래를 잘해요.|
6|They/arrived/earlier/than/us.|그들은 우리보다 일찍 도착했어요.|clock
6|I/like/summer/more than/winter.|나는 겨울보다 여름이 더 좋아요.|sun
6|You/are/faster/than/me.|너는 나보다 빨라.|@boy
6|I/can/jump/higher/than/my brother.|나는 형보다 높이 뛸 수 있어요.|
6|She/swims/better/than/me.|그녀는 나보다 수영을 잘해요.|fish
6|We/got up/earlier/than/Mom.|우리는 엄마보다 일찍 일어났어요.|clock @mom
6|Mom/drives/more carefully/than/Dad.|엄마는 아빠보다 조심해서 운전해요.|car
6|He/eats/more slowly/than/his dog.|그는 자기 개보다 천천히 먹어요.|dog
7|*We/must/protect/the environment.||tree
7|*You/must/obtain/permission/>first.||key
7|You/should/wear/a helmet.|헬멧을 써야 해요.|
7|I/should/go to bed/>early.|나는 일찍 자야 해요.|bed
7|She/must/finish/her homework.|그녀는 숙제를 끝내야 해요.|book
7|They/should/drink/more water.|그들은 물을 더 마셔야 해요.|glass
7|Should/I/call/my mom?|엄마한테 전화해야 할까요?|
7|We/must/not/run/>in the hall.|우리는 복도에서 뛰면 안 돼요.||not 은 must 바로 뒤, 그다음에 동사가 와요.
7|You/should/wash/your hands.|손을 씻어야 해요.|
7|He/must/take/the medicine.|그는 약을 먹어야 해요.|cup
7|We/should/save/water.|우리는 물을 아껴야 해요.|glass
7|You/should/not/eat/too much candy.|사탕을 너무 많이 먹으면 안 돼요.||not 은 should 바로 뒤, 그다음에 동사가 와요.
8|I/have/finished/my homework.|나는 숙제를 다 했어요.|book
8|She/has/lost/her key.|그녀는 열쇠를 잃어버렸어요.|key
8|We/have/visited/that museum/>twice.|우리는 그 박물관에 두 번 가 봤어요.|
8|They/have/lived/>in Seoul for ten years.|그들은 서울에서 십 년째 살고 있어요.|house
8|Have/you/ever/seen/a whale?|고래를 본 적 있어요?|fish|묻는 말은 have 가 맨 앞, ever 는 seen 바로 앞에 와요.
8|He/has/climbed/Mount Halla.|그는 한라산에 올라 봤어요.|tree
8|I/have/eaten/all the cookies.|내가 쿠키를 다 먹었어요.|cookie
8|Mom/has/made/a pie.|엄마가 파이를 만들었어요.|pie
8|We/have/known/each other/>for five years.|우리는 오 년째 알고 지내요.|
8|Has/she/finished/the book?|그녀는 그 책을 다 읽었어요?|book
8|I/have/broken/the cup.|내가 컵을 깨뜨렸어요.|cup
8|My sister/has/read/this book.|우리 언니는 이 책을 읽었어요.|book
9|*We/concluded/that/plants/need/light.||plant
9|*He/conceded/that/he/was/wrong.||
9|I/think/that/your plan/is/feasible.|네 계획은 실현할 수 있다고 생각해요.|
9|She/said/that/the speech/was/eloquent.|그녀는 그 연설이 설득력 있었다고 말했어요.|
9|We/agreed/that/the idea/was/novel.|우리는 그 생각이 참신하다는 데 동의했어요.|star
9|They/know/that/we/need/help.|그들은 우리에게 도움이 필요하다는 걸 알아요.|
9|I/hope/that/you/feel/better.|네가 나아지면 좋겠어요.|@girl
9|Mom/says/that/dinner/is/ready.|엄마가 저녁이 다 됐대요.|pie
9|He/is/skeptical/that/the story/is/true.|그는 그 이야기가 사실인지 의심스러워해요.|book
9|We/must/ascertain/that/the facts/are/correct.|우리는 사실이 맞는지 확인해야 해요.|magnifier
9|She/noticed/that/the door/was/open.|그녀는 문이 열려 있다는 걸 알아챘어요.|house
9|They/realized/that/the plan/was/not feasible.|그들은 그 계획이 실현할 수 없다는 걸 깨달았어요.|
10|We/met/a loquacious guide/who/talked/>all day.|우리는 하루 종일 이야기하는 말 많은 안내자를 만났어요.|||a loquacious guide/who/We/met/talked
10|He/wore/an ostentatious watch/that/cost/a fortune.|그는 엄청나게 비싼 과시용 시계를 찼어요.|clock||an ostentatious watch/that/He/wore/cost/a fortune
10|He/tried to placate/the customer/who/was/angry.|그는 화가 난 손님을 달래려 했어요.|@mom||the customer/who/He/tried to placate/was/angry
10|She/has/a penchant/for books/that/make her laugh.|그녀는 자기를 웃게 하는 책을 무척 좋아해요.|book
10|We/admire/tenacious people/who/never give up.|우리는 끝까지 포기하지 않는 끈질긴 사람을 존경해요.|||tenacious people/who/We/admire/never give up
10|I/read/an abstruse book/that/nobody/understood.|나는 아무도 이해하지 못한 난해한 책을 읽었어요.|book
10|They/thanked/the munificent donor/who/built/the library.|그들은 도서관을 지어 준 너그러운 기부자에게 감사했어요.|house||the munificent donor/who/They/thanked/built/the library
10|We/listened to/an erudite professor/who/knew/everything.|우리는 모르는 것이 없는 박식한 교수님의 말씀을 들었어요.|||an erudite professor/who/We/listened to/knew/everything
10|He/gave/a laconic reply/that/surprised/everyone.|그는 모두를 놀라게 한 짧은 대답을 했어요.|||a laconic reply/that/He/gave/surprised/everyone
10|I/have/a gregarious friend/who/loves/parties.|나에게는 파티를 무척 좋아하는 사교적인 친구가 있어요.|cake||a gregarious friend/who/I/have/loves/parties
10|She/ignored/the sycophants/who/praised/her.|그녀는 자기를 치켜세우는 아첨꾼들을 못 본 척했어요.|||the sycophants/who/She/ignored/praised/her
10|We/cheered for/the magnanimous winner/who/helped/the loser.|우리는 진 사람을 도와준 너그러운 승자를 응원했어요.|star||the magnanimous winner/who/We/cheered for/helped/the loser`;
/* 수준마다 문법 하나와 '왜 이 순서인지' 한 줄(y 평서문, q 묻는 말). 수준 6부터는 진짜 문법 이름도 함께 */
export const LG = ['', { t: '누가 + 한다', y: "영어는 '누가' 바로 뒤에 '한다'가 와요." },
  { t: '누가 + am·is·are + 어떤지', y: "'어떤지'는 am·is·are 뒤에 와요.", q: '묻는 말은 are 가 맨 앞으로 나가요.' },
  { t: 'can 할 수 있어요', y: 'can 바로 뒤에 할 수 있는 일이 와요.', q: '묻는 말은 can 이 맨 앞으로 나가요.' },
  { t: '하는 중이에요(~ing)', y: '지금 하는 중이면 am·is·are 뒤에 ~ing 가 와요.', q: '묻는 말은 am·is·are 가 맨 앞, ~ing 는 그 뒤에 와요.' },
  { t: '할 거예요(be going to)', y: '할 일은 am·is·are going to 바로 뒤에 와요.', q: '묻는 말은 are 가 맨 앞으로 나가요.' },
  { t: '비교급', y: '비교급(더 ~한) 다음에 than, 그 뒤에 견주는 사람이나 것이 와요.' },
  { t: '조동사 should·must', y: 'should·must 바로 뒤에 동사 원래 꼴이 와요.', q: '묻는 말은 should 가 맨 앞으로 나가요.' },
  { t: '현재완료', y: 'have·has 바로 뒤에 과거분사(finished 같은 꼴)가 와요.', q: '묻는 말은 has 가 맨 앞, 과거분사는 그 뒤에 와요.' },
  { t: '접속사 that', y: "that 뒤에 '누가 + 한다'가 한 번 더 와요." },
  { t: '관계대명사 who·that', y: 'who·that 은 바로 앞 말을 뒤에서 꾸며요. 사람은 who, 물건은 that.' }];
/* 묻는 말에서 맨 앞으로 나가는 말(이 말을 둘째로 미루면 '말로는 그렇게도 묻는' 꼴) */
export const AUX = ['can', 'are', 'is', 'am', 'have', 'has', 'should', 'must', 'do', 'does'];
const KEEP = /^(I|Mom|Dad|English|London|Seoul|Mount)\b/;
const EX = {}; for (const k in WD) { const w = WD[k]; if (w.ex) EX[w.ex] = w; }
export const LIFE = RAW.trim().split('\n').map(s => { const [lv, t0, ko0, ex = '', why = '', alt = ''] = s.split('|'), star = t0[0] == '*', t = star ? t0.slice(1) : t0, p = t.slice(-1), parts = t.slice(0, -1).split('/'), post = parts[0] && parts[parts.length - 1][0] == '>' ? parts.pop().slice(1) : '';
  const en = parts.join(' ') + (post ? ' ' + post : '') + p, src = star ? EX[en] : null, c = parts.map((x, i) => i || KEEP.test(x) ? x : x[0].toLowerCase() + x.slice(1));
  const ws = ex.split(' ').filter(Boolean), g = LG[+lv], ords = [c, ...alt.split(';').filter(Boolean).map(a => a.split('/').map(x => c.find(y => y.toLowerCase() == x.toLowerCase()) ?? '?' + x))];
  return { id: en, lv: +lv, en, c, post, p, ko: src ? src.exk : ko0, w: src ? src.en : '', ex: star, src: star && !src ? 'missing' : '', o: ws.find(x => x[0] != '@') || '', with: ws.filter(x => x[0] == '@').map(x => x.slice(1)), why: why || (p == '?' && g.q) || g.y, gram: g.t, ords, oks: ords.map(o => o.join(' ')) }; });
/* 주어(묻는 말이면 둘째 조각)로 무대에 설 사람: 나·그 = 남자아이, 너·그녀 = 여자아이, 우리 = 둘, 그들 = 셋 */
export const whoOf = s => { const a = AUX.includes(s.c[0]) && s.p == '?' ? s.c[1] : s.c[0], k = a.toLowerCase(), L = k == 'we' ? ['boy', 'girl'] : k == 'they' ? ['mom', 'girl', 'boy'] : /^(mom|our teacher)/.test(k) ? ['mom'] : /^(she|you|my sister)/.test(k) ? ['girl'] : ['boy']; for (const x of s.with) if (!L.includes(x)) L.push(x); return L; };
/* 이 차례가 맞는지: ok 정답 · soft 말로는 되는 묻는 꼴(틀림으로 세지 않음) · no 틀림 */
export const judge = (q, words) => { const A = q.tk.map(x => x.t), s = words.join(' '); if ((q.oks || [A.join(' ')]).includes(s)) return 'ok'; if (q.p == '?' && AUX.includes(A[0]) && s == [A[1], A[0], ...A.slice(2)].join(' ')) return 'soft'; return 'no'; };
