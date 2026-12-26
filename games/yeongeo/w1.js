// 수준 1~3 낱말: 영어|품사|뜻|발음(비움)|예문|예문 뜻|어원|그림
export const W1 = [`
apple|n|사과||I eat an apple.|나는 사과를 먹어요.||apple
banana|n|바나나||The monkey has a banana.|원숭이가 바나나를 가졌어요.||banana
orange|n|오렌지||This orange is sweet.|이 오렌지는 달아요.||orange
lemon|n|레몬||A lemon is sour.|레몬은 시어요.||lemon
pear|n|배(과일)||I want a pear.|배를 먹고 싶어요.||pear
grapes|n|포도||Grapes are purple.|포도는 보라색이에요.||grapes
strawberry|n|딸기||The strawberry is red.|딸기는 빨개요.||strawberry
watermelon|n|수박||We eat watermelon in summer.|여름에 수박을 먹어요.||watermelon
carrot|n|당근||Rabbits like carrots.|토끼는 당근을 좋아해요.||carrot
tomato|n|토마토||The tomato is round.|토마토는 둥글어요.||tomato
egg|n|달걀||The hen has an egg.|암탉에게 달걀이 있어요.||egg
milk|n|우유||I drink milk.|나는 우유를 마셔요.||milk
bread|n|빵||Mom bakes bread.|엄마가 빵을 구워요.||bread
cake|n|케이크||Happy birthday! Here is a cake.|생일 축하해요! 케이크예요.||cake
cookie|n|쿠키||Can I have a cookie?|쿠키 하나 먹어도 돼요?||cookie
donut|n|도넛||The donut has a hole.|도넛에는 구멍이 있어요.||donut
cat|n|고양이||The cat says meow.|고양이가 야옹 해요.||cat
dog|n|개, 강아지||My dog can run.|우리 개는 달릴 수 있어요.||dog
duck|n|오리||The duck can swim.|오리는 헤엄칠 수 있어요.||duck
rabbit|n|토끼||The rabbit hops.|토끼가 깡충 뛰어요.||rabbit
fish|n|물고기||A fish lives in water.|물고기는 물에 살아요.||fish
bird|n|새||The bird can fly.|새는 날 수 있어요.||bird
frog|n|개구리||The frog jumps.|개구리가 뛰어요.||frog
pig|n|돼지||The pig is pink.|돼지는 분홍색이에요.||pig
bear|n|곰||The bear is big.|곰은 커요.||bear
ball|n|공||Kick the ball!|공을 차요!||ball
box|n|상자||The box is empty.|상자가 비어 있어요.||box
hat|n|모자||I like your hat.|네 모자가 마음에 들어.||hat
cup|n|컵||The cup is yellow.|컵이 노래요.||cup
book|n|책||Read a book with me.|나랑 책 읽자.||book
shoe|n|신발 (한 짝)||Where is my shoe?|내 신발 어디 있지?||shoe
key|n|열쇠||Open the door with the key.|열쇠로 문을 열어요.||key
bed|n|침대||Go to bed.|자러 가요.||bed
chair|n|의자||Sit on the chair.|의자에 앉아요.||chair
table|n|탁자, 식탁||The cake is on the table.|케이크가 식탁 위에 있어요.||table
bag|n|가방||My bag is green.|내 가방은 초록색이에요.||bag
car|n|자동차||The car is fast.|자동차는 빨라요.||car
boat|n|배(타는 것)||The boat is on the sea.|배가 바다 위에 있어요.||boat
house|n|집||This is my house.|여기가 우리 집이에요.||house
tree|n|나무||The bird is in the tree.|새가 나무에 있어요.||tree
flower|n|꽃||The flower smells nice.|꽃 냄새가 좋아요.||flower
sun|n|해, 태양||The sun is hot.|해는 뜨거워요.||sun
moon|n|달||I see the moon at night.|밤에 달이 보여요.||moon
star|n|별||Look at the star!|저 별 좀 봐요!||star
umbrella|n|우산||Take an umbrella.|우산을 챙겨요.||umbrella
clock|n|시계(벽·탁상)||The clock says three.|시계가 세 시를 가리켜요.||clock
pencil|n|연필||I write with a pencil.|나는 연필로 써요.||pencil
red|a|빨간||The apple is red.|사과가 빨개요.||c:#e8433a
blue|a|파란||The sky is blue.|하늘이 파래요.||c:#2d6cdf
yellow|a|노란||The banana is yellow.|바나나가 노래요.||c:#ffd23f
green|a|초록의||The frog is green.|개구리는 초록색이에요.||c:#4caf50
pink|a|분홍의||The pig is pink.|돼지는 분홍색이에요.||c:#ff8fb3
purple|a|보라의||Grapes are purple.|포도는 보라색이에요.||c:#8e4db5
white|a|흰||Snow is white.|눈은 하얘요.||c:#fbfbf7
black|a|검은||My shoes are black.|내 신발은 까매요.||c:#26262b
brown|a|갈색의||The bear is brown.|곰은 갈색이에요.||c:#8a5a32
one|u|하나, 1||I have one nose.|코는 하나예요.||n:1
two|u|둘, 2||I have two eyes.|눈은 두 개예요.||n:2
three|u|셋, 3||Three little pigs.|아기 돼지 세 마리.||n:3
four|u|넷, 4||A cat has four legs.|고양이는 다리가 넷이에요.||n:4
five|u|다섯, 5||I have five fingers.|손가락이 다섯 개예요.||n:5
six|u|여섯, 6||Six eggs, please.|달걀 여섯 개 주세요.||n:6
seven|u|일곱, 7||A week has seven days.|한 주는 칠 일이에요.||n:7
eight|u|여덟, 8||An octopus has eight arms.|문어는 팔이 여덟 개예요.||n:8
nine|u|아홉, 9||I go to bed at nine.|나는 아홉 시에 자요.||n:9
ten|u|열, 10||Count to ten!|열까지 세어 봐요!||n:10
`, `
head|n|머리||Touch your head.|머리를 만져 봐요.||
hand|n|손||Raise your hand.|손을 들어요.||
foot|n|발||My foot hurts.|발이 아파요.||
eye|n|눈(몸)||Close your eyes.|눈을 감아요.||
ear|n|귀||A rabbit has long ears.|토끼는 귀가 길어요.||
nose|n|코||The dog has a wet nose.|강아지 코가 촉촉해요.||
mouth|n|입||Open your mouth.|입을 벌려요.||
arm|n|팔||Hold out your arms.|팔을 쭉 뻗어요.||
leg|n|다리||A bird has two legs.|새는 다리가 둘이에요.||
hair|n|머리카락||Her hair is long.|그녀는 머리카락이 길어요.||
mom|n|엄마||I love my mom.|나는 엄마를 사랑해요.||
dad|n|아빠||My dad is tall.|우리 아빠는 키가 커요.||
baby|n|아기||The baby is sleeping.|아기가 자고 있어요.||
sister|n|언니, 누나, 여동생||My sister likes cats.|우리 언니는 고양이를 좋아해요.||
brother|n|형, 오빠, 남동생||My brother plays soccer.|우리 형은 축구를 해요.||
friend|n|친구||You are my friend.|너는 내 친구야.||
teacher|n|선생님||Our teacher is kind.|우리 선생님은 친절해요.||
boy|n|소년, 남자아이||The boy has a ball.|남자아이가 공을 가졌어요.||
girl|n|소녀, 여자아이||The girl has a hat.|여자아이가 모자를 썼어요.||
run|v|달리다||Run to the tree!|나무까지 달려요!||
jump|v|뛰어오르다||Can you jump high?|높이 뛸 수 있어요?||
swim|v|헤엄치다||Fish swim in the sea.|물고기는 바다에서 헤엄쳐요.||
fly|v|날다||Birds fly in the sky.|새는 하늘을 날아요.||
eat|v|먹다||Let's eat lunch.|점심 먹자.||
drink|v|마시다||Drink some water.|물 좀 마셔요.||
sleep|v|자다||Cats sleep a lot.|고양이는 잠을 많이 자요.||
sing|v|노래하다||Let's sing a song.|노래 부르자.||
dance|v|춤추다||The duck can dance.|오리가 춤출 수 있어요.||
walk|v|걷다||We walk to school.|우리는 학교에 걸어가요.||
sit|v|앉다||Sit down, please.|앉으세요.||
stand|v|서다||Stand up, please.|일어서세요.||
open|v|열다||Open the box.|상자를 열어요.||
close|v|닫다||Close the door, please.|문 좀 닫아 주세요.||
read|v|읽다||I read every night.|나는 매일 밤 책을 읽어요.||
play|v|놀다, (운동을) 하다||Let's play outside.|밖에서 놀자.||
big|a|큰||The elephant is big.|코끼리는 커요.||
small|a|작은||The mouse is small.|생쥐는 작아요.||
hot|a|뜨거운, 더운||The soup is hot.|수프가 뜨거워요.||
cold|a|차가운, 추운||It is cold today.|오늘은 추워요.||
happy|a|행복한||I am happy today.|나는 오늘 행복해요.||
sad|a|슬픈||Why are you sad?|왜 슬퍼요?||
fast|a|빠른||The car is fast.|차가 빨라요.||
slow|a|느린||The turtle is slow.|거북이는 느려요.||
tall|a|키가 큰||The giraffe is tall.|기린은 키가 커요.||
short|a|짧은, 키가 작은||The pencil is short.|연필이 짧아요.||
new|a|새로운||I have a new bag.|나는 새 가방이 있어요.||
old|a|늙은, 오래된||This book is old.|이 책은 오래됐어요.||
good|a|좋은||Good job!|잘했어요!||
long|a|긴||The snake is long.|뱀은 길어요.||
hello|i|안녕(만날 때)||Hello! How are you?|안녕! 잘 지내?||
goodbye|i|안녕(헤어질 때)||Goodbye! See you tomorrow.|잘 가! 내일 봐.||
yes|i|네, 응||Yes, I can.|네, 할 수 있어요.||
no|i|아니요||No, thank you.|아니요, 괜찮아요.||
please|d|부디, ~해 주세요||Two apples, please.|사과 두 개 주세요.||
sorry|a|미안한||I am sorry.|미안해요.||
thank you|h|고마워요||Thank you for the gift.|선물 고마워요.||
school|n|학교||I go to school.|나는 학교에 가요.||
park|n|공원||Let's go to the park.|공원에 가자.||
home|n|집, 가정||I am home!|집에 왔어요!||
door|n|문||Knock on the door.|문을 두드려요.||
window|n|창문||Open the window.|창문을 열어요.||
water|n|물||Fish live in water.|물고기는 물에 살아요.||
juice|n|주스||Orange juice, please.|오렌지 주스 주세요.||juice
toy|n|장난감||This is my favorite toy.|이게 내가 제일 좋아하는 장난감이에요.||
`, `
breakfast|n|아침밥||I eat breakfast at seven.|나는 일곱 시에 아침을 먹어요.||
lunch|n|점심||What's for lunch?|점심은 뭐예요?||
dinner|n|저녁밥||We eat dinner together.|우리는 함께 저녁을 먹어요.||
kitchen|n|부엌||Mom is in the kitchen.|엄마는 부엌에 있어요.||
bathroom|n|욕실, 화장실||Where is the bathroom?|화장실이 어디예요?||
bedroom|n|침실||My bedroom is small.|내 방은 작아요.||
garden|n|정원||Flowers grow in the garden.|정원에 꽃이 자라요.||
desk|n|책상||My book is on the desk.|내 책은 책상 위에 있어요.||
eraser|n|지우개||Can I borrow your eraser?|지우개 좀 빌려도 돼?||
ruler|n|자||Draw a line with a ruler.|자로 선을 그어요.||ruler
rain|n|비||I like the sound of rain.|나는 빗소리가 좋아요.||
snow|n|눈(하늘에서 오는)||Snow is falling!|눈이 와요!||
wind|n|바람||The wind is strong.|바람이 세요.||
cloud|n|구름||That cloud looks like a sheep.|저 구름은 양처럼 생겼어요.||
rainbow|n|무지개||Look! A rainbow!|봐요! 무지개예요!||
weather|n|날씨||How is the weather?|날씨가 어때요?||
spring|n|봄||Flowers bloom in spring.|봄에 꽃이 피어요.||
summer|n|여름||Summer is hot.|여름은 더워요.||
fall|n|가을||Leaves turn red in fall.|가을에 잎이 빨갛게 물들어요.||
winter|n|겨울||We make a snowman in winter.|겨울에 눈사람을 만들어요.||
morning|n|아침||Good morning!|좋은 아침이에요!||
night|n|밤||Good night!|잘 자요!||
today|n|오늘||Today is Monday.|오늘은 월요일이에요.||
tomorrow|n|내일||See you tomorrow.|내일 봐요.||
yesterday|n|어제||I was sick yesterday.|나는 어제 아팠어요.||
week|n|주, 일주일||I swim twice a week.|나는 일주일에 두 번 수영해요.||
wash|v|씻다||Wash your hands.|손을 씻어요.||
cook|v|요리하다||Dad cooks dinner.|아빠가 저녁을 요리해요.||
clean|v|청소하다||Let's clean the room.|방을 청소하자.||
draw|v|그리다||Draw a cat.|고양이를 그려요.||
write|v|쓰다||Write your name here.|여기에 이름을 써요.||
listen|v|듣다||Listen to the teacher.|선생님 말씀을 들어요.||
speak|v|말하다||Can you speak English?|영어를 할 줄 알아요?||
help|v|돕다||Can you help me?|나 좀 도와줄래?||
buy|v|사다||I want to buy a hat.|모자를 사고 싶어요.||
sell|v|팔다||They sell fruit here.|여기서 과일을 팔아요.||
watch|v|보다, 지켜보다||We watch a movie.|우리는 영화를 봐요.||
wait|v|기다리다||Wait for me!|나 기다려!||
come|v|오다||Come here, please.|이리 오세요.||
go|v|가다||Let's go home.|집에 가자.||
give|v|주다||Give me the ball.|그 공 줘.||
take|v|가져가다, 잡다||Take one cookie.|쿠키 하나 가져가요.||
hungry|a|배고픈||I am hungry.|배고파요.||
thirsty|a|목마른||The dog is thirsty.|강아지가 목말라요.||
tired|a|피곤한||I am tired after school.|학교 끝나면 피곤해요.||
sleepy|a|졸린||The baby is sleepy.|아기가 졸려요.||
angry|a|화난||Don't be angry.|화내지 마요.||
kind|a|친절한||She is kind to everyone.|그녀는 모두에게 친절해요.||
busy|a|바쁜||Dad is busy today.|아빠는 오늘 바빠요.||
quiet|a|조용한||Be quiet in the library.|도서관에서는 조용히 해요.||
loud|a|시끄러운, 큰 소리의||The music is too loud.|음악이 너무 시끄러워요.||
dirty|a|더러운||My shoes are dirty.|내 신발이 더러워요.||
easy|a|쉬운||This game is easy.|이 게임은 쉬워요.||
pretty|a|예쁜||What a pretty flower!|정말 예쁜 꽃이네요!||
funny|a|웃기는||The clown is funny.|광대가 웃겨요.||
family|n|가족||I love my family.|나는 우리 가족을 사랑해요.||
money|n|돈||I save my money.|나는 돈을 모아요.||
bus|n|버스||I take the bus to school.|나는 버스를 타고 학교에 가요.||
train|n|기차||The train is long.|기차가 길어요.||
bike|n|자전거||I ride my bike.|나는 자전거를 타요.||
farm|n|농장||Cows live on the farm.|소는 농장에 살아요.||
zoo|n|동물원||We saw lions at the zoo.|우리는 동물원에서 사자를 봤어요.||
store|n|가게||The store opens at nine.|가게는 아홉 시에 열어요.||
sandwich|n|샌드위치||I made a sandwich.|나는 샌드위치를 만들었어요.||sandwich
coffee|n|커피||Dad drinks coffee.|아빠는 커피를 마셔요.||coffee
muffin|n|머핀||A muffin and milk, please.|머핀이랑 우유 주세요.||muffin
pie|n|파이||Grandma makes apple pie.|할머니는 사과 파이를 만들어요.||pie
`];
