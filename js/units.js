// Mỗi chủ đề có 10 chặng, mỗi chặng 5 từ và 1 truyện.
// Từ:     tiếng Anh | nghĩa | câu mẫu | nghĩa câu mẫu | hình (emoji; bỏ trống nếu đã vẽ trong art.js)
// Truyện: dòng 1: tên | nghĩa; dòng 2: câu hỏi | nghĩa | đáp án đúng, sai, sai; các dòng sau: câu | nghĩa | hình | phong cảnh (nếu đổi)
const UNITS = {
  animals: [
    ['Sân nhà Moo', 'day', `cat|con mèo|The cat is sleeping.|Con mèo đang ngủ.
dog|con chó|The dog can run.|Con chó biết chạy.
fish|con cá|The fish can swim.|Con cá biết bơi.
bird|con chim|The bird can fly.|Con chim biết bay.
duck|con vịt|The duck is yellow.|Con vịt màu vàng.`],
    ['Nông trại', 'sunset', `pig|con heo|The pig is pink.|Con heo màu hồng.
cow|con bò|The cow eats grass.|Con bò ăn cỏ.|🐄
chicken|con gà|The chicken has an egg.|Con gà có một quả trứng.|🐔
horse|con ngựa|The horse runs fast.|Con ngựa chạy nhanh.|🐴
goat|con dê|The goat is on the hill.|Con dê ở trên đồi.|🐐`,
      `Wake up, farm!|Nông trại ơi, dậy thôi!
Who wakes Moo up?|Ai đánh thức Moo?|chicken,cow,horse
The farm is sleeping.|Cả nông trại đang ngủ.|moon,cow,pig,horse|night
"Wake up!" says the chicken.|“Dậy thôi!” cô gà gọi.|sun,chicken
The cow wakes up. The horse wakes up.|Bò dậy rồi. Ngựa dậy rồi.|cow,horse
But the pig is still sleeping. Shh!|Nhưng heo vẫn còn ngủ. Suỵt!|pig,moo:happy,chicken`],
    ['Rừng xanh', 'forest', `monkey|con khỉ|The monkey likes bananas.|Con khỉ thích chuối.|🐒
tiger|con hổ|The tiger is strong.|Con hổ khỏe mạnh.|🐯
lion|sư tử|The lion is the king.|Sư tử là vua.|🦁
elephant|con voi|The elephant is very big.|Con voi rất to.|🐘
bear|con gấu|The bear likes honey.|Con gấu thích mật ong.|🐻`,
      `The banana thief|Kẻ trộm chuối
Who has the banana?|Ai cầm quả chuối?|monkey,tiger,bear
Moo has a banana. Then it is gone!|Moo có một quả chuối. Rồi nó biến mất!|moo,banana
"Is it you, tiger?" "No, not me!"|“Cậu lấy à, hổ?” “Không phải tớ!”|moo,tiger
"Is it you, bear?" "No, I like honey!"|“Cậu lấy à, gấu?” “Không, tớ thích mật ong!”|moo,bear
Ha ha! The monkey has the banana.|Ha ha! Khỉ đang cầm quả chuối.|monkey,banana,moo:happy`],
    ['Biển sâu', 'sea', `shark|cá mập|The shark has big teeth.|Cá mập có răng to.|🦈
whale|cá voi|The whale is blue.|Cá voi màu xanh dương.|🐳
octopus|bạch tuộc|The octopus has eight arms.|Bạch tuộc có tám tay.|🐙
crab|con cua|The crab walks on sand.|Con cua đi trên cát.|🦀
dolphin|cá heo|The dolphin can jump.|Cá heo biết nhảy.|🐬`,
      `The little lost fish|Chú cá nhỏ đi lạc
Who helps the fish?|Ai giúp chú cá?|whale,shark,crab
A little fish is lost.|Một chú cá nhỏ bị lạc.|fish
The crab says, "Go left!"|Cua nói: “Rẽ trái!”|crab,fish
The octopus says, "Go right!"|Bạch tuộc nói: “Rẽ phải!”|fish,octopus
The big whale says, "Come with me!"|Cá voi to nói: “Đi với bác nào!”|whale,fish`],
    ['Khu vườn tí hon', 'day', `bee|con ong|The bee makes honey.|Con ong làm mật.|🐝
ant|con kiến|The ant is very small.|Con kiến rất nhỏ.|🐜
butterfly|con bướm|The butterfly is pretty.|Con bướm rất đẹp.|🦋
snail|ốc sên|The snail is slow.|Ốc sên chậm chạp.|🐌
spider|con nhện|The spider makes a web.|Con nhện giăng tơ.|🕷️`,
      `The slow, slow race|Cuộc đua chậm ơi là chậm
Who wins the race?|Ai thắng cuộc đua?|snail,ant,spider
The ant and the snail have a race.|Kiến và ốc sên chạy đua.|ant,snail
The ant runs fast. Then he stops to eat.|Kiến chạy nhanh. Rồi dừng lại để ăn.|apple,ant
The snail is slow, but he does not stop.|Ốc sên chậm, nhưng không hề dừng lại.|butterfly,snail
The snail wins! Good job, snail!|Ốc sên thắng! Giỏi lắm, ốc sên!|snail,moo:happy`],
    ['Đầm sen', 'river', `frog|con ếch|The frog can jump.|Con ếch biết nhảy.|🐸
turtle|con rùa|The turtle is old.|Con rùa đã già.|🐢
snake|con rắn|The snake is long.|Con rắn dài.|🐍
crocodile|cá sấu|The crocodile is hungry.|Cá sấu đang đói.|🐊
swan|thiên nga|The swan is white.|Thiên nga màu trắng.|🦢`,
      `Crocodile has a toothache|Cá sấu bị đau răng
Who helps the crocodile?|Ai giúp cá sấu?|frog,snake,swan
The crocodile is crying.|Cá sấu đang khóc.|crocodile
"My tooth hurts!" he says.|“Răng tớ đau quá!” cá sấu nói.|crocodile,turtle
The little frog looks in his mouth.|Ếch nhỏ nhìn vào miệng cá sấu.|frog,crocodile
"It is only a leaf!" Now he is happy.|“Chỉ là chiếc lá thôi!” Giờ cá sấu vui rồi.|leaf,crocodile,frog`],
    ['Thảo nguyên', 'sunset', `giraffe|hươu cao cổ|The giraffe is tall.|Hươu cao cổ rất cao.|🦒
zebra|ngựa vằn|The zebra is black and white.|Ngựa vằn màu đen trắng.|🦓
kangaroo|chuột túi|The kangaroo has a baby.|Chuột túi có một em bé.|🦘
rhino|tê giác|The rhino has a horn.|Tê giác có một cái sừng.|🦏
camel|lạc đà|The camel drinks water.|Lạc đà uống nước.|🐫`,
      `The kite in the tree|Con diều trên cây
Who gets the kite?|Ai lấy được con diều?|giraffe,zebra,rhino
Moo's kite is in the tall tree.|Diều của Moo mắc trên cây cao.|kite,tree,moo
The kangaroo jumps. No!|Chuột túi nhảy lên. Không tới!|kangaroo,tree
The rhino pushes. No!|Tê giác đẩy cây. Không được!|rhino,tree
The giraffe is tall. Here is your kite!|Hươu cao cổ cao lắm. Diều của cậu đây!|kite,giraffe,moo:happy`],
    ['Rừng đêm', 'night', `owl|con cú|The owl can see at night.|Con cú nhìn được ban đêm.|🦉
fox|con cáo|The fox is orange.|Con cáo màu cam.|🦊
wolf|chó sói|The wolf sings to the moon.|Chó sói hát cho mặt trăng.|🐺
bat|con dơi|The bat sleeps in the day.|Con dơi ngủ ban ngày.|🦇
hedgehog|con nhím|The hedgehog is a ball.|Con nhím cuộn như quả bóng.|🦔`,
      `The wolf cannot sleep|Sói không ngủ được
What does the wolf sing to?|Sói hát cho ai nghe?|moon,sun,star
The wolf cannot sleep.|Sói không ngủ được.|moon,wolf
The bat says, "Fly with me!" Wolves cannot fly.|Dơi rủ: “Bay với tớ!” Sói đâu biết bay.|bat,wolf
The owl says, "Sing a song."|Cú bảo: “Hát một bài đi.”|owl,wolf
The wolf sings to the moon. Now he can sleep.|Sói hát cho mặt trăng nghe. Giờ sói ngủ được rồi.|moon,wolf,hedgehog`],
    ['Đồi tuyết', 'snow', `penguin|chim cánh cụt|The penguin cannot fly.|Chim cánh cụt không biết bay.|🐧
seal|hải cẩu|The seal plays with a ball.|Hải cẩu chơi với quả bóng.|🦭
deer|con hươu|The deer runs in the snow.|Con hươu chạy trong tuyết.|🦌
rabbit|con thỏ|The rabbit has long ears.|Con thỏ có tai dài.|🐰
sheep|con cừu|The sheep is warm.|Con cừu thật ấm.|🐑`,
      `The cold penguin|Chim cánh cụt bị lạnh
Who is very warm?|Ai rất ấm?|sheep,deer,seal
Brr! The little penguin is cold.|Brr! Chim cánh cụt nhỏ bị lạnh.|penguin
The rabbit gives her a hat.|Thỏ tặng một chiếc mũ.|rabbit,hat,penguin
The sheep is big and warm.|Cừu to và ấm áp.|sheep,penguin
They sleep together. Good night!|Các bạn ngủ cùng nhau. Chúc ngủ ngon!|star,rabbit,sheep,penguin|night`],
    ['Xứ sở kỳ diệu', 'space', `dragon|con rồng|The dragon can fly.|Con rồng biết bay.|🐉
unicorn|kỳ lân|The unicorn has one horn.|Kỳ lân có một cái sừng.|🦄
dinosaur|khủng long|The dinosaur is very old.|Khủng long sống rất lâu rồi.|🦕
peacock|con công|The peacock has a big tail.|Con công có cái đuôi to.|🦚
panda|gấu trúc|The panda eats bamboo.|Gấu trúc ăn tre.|🐼`,
      `The dragon's birthday|Sinh nhật của rồng
What does the dragon burn?|Rồng làm cháy thứ gì?|cake,gift,balloon
Today is the dragon's birthday.|Hôm nay là sinh nhật rồng.|balloon,dragon
The panda brings a big cake.|Gấu trúc mang đến một chiếc bánh to.|panda,cake,dragon
"Blow!" says the unicorn. Oh no, fire!|“Thổi đi!” kỳ lân nói. Ối, lửa!|unicorn,fire,dragon
The cake is black, but they all laugh.|Bánh đen thui, nhưng ai cũng cười.|panda,cake,unicorn,moo:happy`]
  ],
  fruits: [
    ['Vườn cây của Moo', 'day', `apple|quả táo|The apple is red.|Quả táo màu đỏ.
banana|quả chuối|I like this banana.|Mình thích quả chuối này.
orange|quả cam|The orange is sweet.|Quả cam ngọt.
mango|quả xoài|This mango is big.|Quả xoài này to.
grapes|chùm nho|I eat purple grapes.|Mình ăn nho tím.`],
    ['Bãi biển mùa hè', 'beach', `coconut|quả dừa|The coconut is hard.|Quả dừa cứng.
pineapple|quả dứa|The pineapple is yellow.|Quả dứa màu vàng.|🍍
watermelon|dưa hấu|The watermelon is red inside.|Dưa hấu bên trong màu đỏ.|🍉
strawberry|dâu tây|The strawberry is small.|Quả dâu tây nhỏ xíu.|🍓
lemon|quả chanh|The lemon is sour.|Quả chanh chua.|🍋`,
      `The watermelon ball|Quả bóng dưa hấu
What is the ball?|Quả bóng là gì?|watermelon,coconut,lemon
Moo is at the beach with the crab.|Moo ở bãi biển với cua.|moo,crab
They play with a big green ball.|Hai bạn chơi với quả bóng xanh to.|moo:happy,watermelon,crab
Oh no! The ball is broken.|Ôi không! Quả bóng vỡ rồi.|watermelon,crab
It is a watermelon! Yum, yum!|Thì ra là dưa hấu! Ngon quá!|moo:happy,watermelon`],
    ['Vườn trên đồi', 'forest', `cherry|quả anh đào|I have a red cherry.|Mình có quả anh đào đỏ.|🍒
peach|quả đào|The peach is soft.|Quả đào mềm.|🍑
pear|quả lê|The pear is green.|Quả lê màu xanh.|🍐
kiwi|quả kiwi|The kiwi is green inside.|Quả kiwi bên trong màu xanh.|🥝
melon|dưa lưới|The melon is round.|Quả dưa lưới tròn.|🍈`,
      `One pear for two|Một quả lê cho hai bạn
What do they share?|Hai bạn chia nhau quả gì?|pear,peach,cherry
There is one pear in the tree.|Trên cây có một quả lê.|pear,tree
"It is mine!" says the fox.|“Của tớ!” cáo nói.|fox,pear
"It is mine!" says the rabbit.|“Của tớ!” thỏ nói.|pear,rabbit
Moo cuts the pear. One for you, one for you!|Moo cắt quả lê ra. Của cậu, và của cậu!|fox,moo:happy,rabbit`],
    ['Ruộng rau', 'sunset', `carrot|cà rốt|The rabbit eats a carrot.|Con thỏ ăn cà rốt.|🥕
corn|bắp ngô|The corn is yellow.|Bắp ngô màu vàng.|🌽
tomato|cà chua|The tomato is red.|Quả cà chua màu đỏ.|🍅
potato|khoai tây|The potato is brown.|Củ khoai tây màu nâu.|🥔
onion|hành tây|The onion makes me cry.|Củ hành tây làm mình khóc.|🧅`,
      `The giant carrot|Củ cà rốt khổng lồ
Who helps last?|Ai giúp sau cùng?|ant,rabbit,pig
Moo finds a giant carrot.|Moo tìm thấy củ cà rốt khổng lồ.|moo,carrot
Moo pulls. The rabbit pulls. No!|Moo kéo. Thỏ kéo. Không được!|carrot,moo,rabbit
The pig pulls, too. No!|Heo cũng kéo. Không được!|carrot,moo,rabbit,pig
The little ant helps. Pop! Thank you, ant!|Chú kiến nhỏ giúp một tay. Bụp! Cảm ơn kiến!|moo:happy,carrot,ant`],
    ['Giàn rau xanh', 'day', `cucumber|dưa chuột|The cucumber is long.|Quả dưa chuột dài.|🥒
eggplant|cà tím|The eggplant is purple.|Quả cà tím màu tím.|🍆
broccoli|súp lơ xanh|The broccoli is a small tree.|Súp lơ xanh như cái cây nhỏ.|🥦
mushroom|cây nấm|The mushroom has a red hat.|Cây nấm đội mũ đỏ.|🍄
chili|quả ớt|The chili is very hot.|Quả ớt rất cay.|🌶️`,
      `Dragon eats a chili|Rồng ăn ớt
What makes the dragon hot?|Cái gì làm rồng thấy cay?|chili,cucumber,mushroom
The dragon is hungry.|Rồng đói bụng.|dragon
He sees a small red chili.|Rồng thấy một quả ớt đỏ nhỏ.|dragon,chili
One bite. Hot, hot, hot!|Cắn một miếng. Cay, cay, cay!|fire,dragon
Moo gives him a cucumber. Better now!|Moo đưa rồng quả dưa chuột. Đỡ rồi!|moo:happy,cucumber,dragon`],
    ['Bữa sáng', 'room', `bread|bánh mì|I eat bread in the morning.|Buổi sáng mình ăn bánh mì.|🍞
egg|quả trứng|The egg is white.|Quả trứng màu trắng.|🥚
milk|sữa|I drink milk.|Mình uống sữa.|🥛
cheese|phô mai|The mouse likes cheese.|Con chuột thích phô mai.|🧀
honey|mật ong|The honey is sweet.|Mật ong ngọt.|🍯`,
      `The egg that jumps|Quả trứng biết nhảy
What is in the egg?|Trong quả trứng có gì?|duck,frog,cat
Moo wants an egg for breakfast.|Moo muốn ăn trứng buổi sáng.|moo,egg
The egg jumps! Hop, hop!|Quả trứng nhảy! Tưng, tưng!|egg
Crack! It is a little duck!|Rắc! Là một chú vịt con!|duck
Moo and the duck eat bread and milk.|Moo và vịt con ăn bánh mì với sữa.|moo:happy,bread,milk,duck`],
    ['Bữa cơm nhà', 'room', `rice|cơm|We eat rice every day.|Nhà mình ăn cơm mỗi ngày.|🍚
noodles|mì|The noodles are hot.|Bát mì nóng.|🍜
soup|món canh|Mom makes good soup.|Mẹ nấu canh ngon.|🍲
shrimp|con tôm|The shrimp is in the soup.|Con tôm ở trong canh.|🦐
salad|rau trộn|The salad is green.|Món rau trộn màu xanh.|🥗`,
      `Moo makes soup|Moo nấu canh
What does the frog bring?|Ếch mang đến cái gì?|carrot,tomato,shrimp
Moo makes hot soup.|Moo nấu canh nóng.|moo,soup
The cat brings a shrimp.|Mèo mang đến một con tôm.|cat,shrimp,soup
The frog brings a carrot.|Ếch mang đến một củ cà rốt.|frog,carrot,soup
Now the soup is for everyone!|Giờ thì nồi canh dành cho tất cả!|cat,soup,moo:happy,frog`],
    ['Tiệc ăn vặt', 'sunset', `pizza|bánh pizza|This pizza is for you.|Bánh pizza này cho bạn.|🍕
burger|bánh burger|The burger is big.|Cái burger to.|🍔
fries|khoai tây chiên|I like hot fries.|Mình thích khoai chiên nóng.|🍟
sandwich|bánh kẹp|I make a sandwich.|Mình làm một cái bánh kẹp.|🥪
popcorn|bắp rang|We eat popcorn together.|Chúng mình cùng ăn bắp rang.|🍿`,
      `Too much popcorn|Quá nhiều bắp rang
Where is the popcorn?|Bắp rang ở đâu?|house,boat,tree
Moo wants some popcorn.|Moo muốn ăn bắp rang.|moo,popcorn
Pop, pop, pop! It does not stop.|Bụp, bụp, bụp! Nó không chịu dừng.|popcorn,popcorn,popcorn
The house is full of popcorn!|Cả nhà đầy bắp rang!|house,popcorn,popcorn
"Come and eat, friends!" says Moo.|“Các bạn ơi, đến ăn nào!” Moo gọi.|dog,moo:happy,popcorn,pig`],
    ['Xứ sở bánh kẹo', 'space', `cake|bánh kem|The cake is for my mom.|Bánh kem này cho mẹ.|🍰
cookie|bánh quy|I have one cookie.|Mình có một cái bánh quy.|🍪
candy|cái kẹo|The candy is sweet.|Cái kẹo ngọt.|🍬
chocolate|sô cô la|The chocolate is brown.|Sô cô la màu nâu.|🍫
donut|bánh vòng|The donut has a hole.|Bánh vòng có một cái lỗ.|🍩`,
      `Who ate the cookies?|Ai đã ăn bánh quy?
Who ate the cookies?|Ai đã ăn bánh quy?|moo,cat,dog
Five cookies are on the table. Now, one!|Năm cái bánh quy trên bàn. Giờ còn một!|cookie
"Not me," says the cat.|“Không phải tớ,” mèo nói.|cat,cookie
"Not me," says the dog.|“Không phải tớ,” chó nói.|cookie,dog
Look at Moo's face. "Sorry!" says Moo.|Nhìn mặt Moo kìa. “Tớ xin lỗi!” Moo nói.|cat,moo:happy,dog`],
    ['Quán nước vui vẻ', 'beach', `tea|trà|The tea is hot.|Trà nóng.|🍵
juice|nước ép|I want orange juice.|Mình muốn nước cam.|🧃
water|nước|I drink water every day.|Mình uống nước mỗi ngày.|💧
pie|bánh nướng|The pie is for you.|Bánh nướng này cho bạn.|🥧
lollipop|kẹo mút|The lollipop is big and round.|Kẹo mút to và tròn.|🍭`,
      `Moo's little shop|Cửa hàng nhỏ của Moo
What does the camel want?|Lạc đà muốn gì?|water,tea,pie
Moo has a little shop.|Moo có một cửa hàng nhỏ.|juice,moo:happy,pie
The snail wants hot tea.|Ốc sên muốn trà nóng.|moo,tea,snail
The camel wants water. A lot of water!|Lạc đà muốn nước. Thật nhiều nước!|moo,water,camel
No more water! Moo goes home happy.|Hết sạch nước rồi! Moo vui vẻ về nhà.|moon,moo:happy,house|night`]
  ],
  colors: [
    ['Cầu vồng nhỏ', 'day', `red|màu đỏ|The apple is red.|Quả táo màu đỏ.
blue|màu xanh dương|The bird is blue.|Con chim màu xanh dương.
yellow|màu vàng|The sun is yellow.|Mặt trời màu vàng.
green|màu xanh lá|The tree is green.|Cái cây màu xanh lá.
pink|màu hồng|The pig is pink.|Con heo màu hồng.`],
    ['Hộp màu bí mật', 'forest', `purple|màu tím|The grapes are purple.|Chùm nho màu tím.
black|màu đen|The night is black.|Đêm màu đen.
white|màu trắng|The snow is white.|Tuyết màu trắng.
brown|màu nâu|The bear is brown.|Con gấu màu nâu.
gray|màu xám|The elephant is gray.|Con voi màu xám.`,
      `The gray elephant|Chú voi xám
What color is the elephant at the end?|Cuối truyện voi màu gì?|gray,pink,blue
"I do not like gray," says the elephant.|“Tớ không thích màu xám,” voi nói.|elephant,gray
He jumps in pink paint!|Voi nhảy vào sơn màu hồng!|pink,elephant
"Who are you?" ask his friends.|“Cậu là ai?” các bạn hỏi.|moo,elephant,monkey
Rain comes. Gray again! "I like me," he says.|Mưa xuống. Lại màu xám! “Tớ thích chính tớ,” voi nói.|rain,elephant,moo:happy`],
    ['Thành phố hình khối', 'sunset', `circle|hình tròn|The circle is round.|Hình tròn thì tròn.
square|hình vuông|The square has four sides.|Hình vuông có bốn cạnh.
triangle|hình tam giác|The triangle has three sides.|Tam giác có ba cạnh.
heart|hình trái tim|I draw a red heart.|Mình vẽ trái tim đỏ.
diamond|hình thoi|The kite is a diamond.|Con diều là hình thoi.`,
      `The circle wants a friend|Hình tròn muốn có bạn
What do they make?|Các bạn ghép thành cái gì?|house,car,boat
The circle rolls and rolls. He is alone.|Hình tròn lăn mãi, lăn mãi. Bạn ấy chỉ có một mình.|circle
"Hello!" says the square.|“Xin chào!” hình vuông nói.|circle,square
"Can I play?" says the triangle.|“Cho tớ chơi với!” tam giác nói.|square,triangle,circle
Together they make a house!|Cùng nhau, các bạn ghép thành ngôi nhà!|house,moo:happy`],
    ['Đếm cùng Moo', 'river', `one|số một|I have one nose.|Mình có một cái mũi.
two|số hai|I have two eyes.|Mình có hai con mắt.
three|số ba|I see three ducks.|Mình thấy ba con vịt.
four|số bốn|The dog has four legs.|Con chó có bốn chân.
five|số năm|I have five fingers.|Mình có năm ngón tay.`,
      `Three little ducks|Ba chú vịt con
How many ducks come home?|Mấy chú vịt về nhà?|three,one,two
One, two, three ducks go to swim.|Một, hai, ba chú vịt đi bơi.|duck,duck,duck
One duck sees a frog. Bye-bye!|Một chú vịt thấy ếch. Tạm biệt nhé!|frog,duck
Two ducks are sad. Quack, quack!|Hai chú vịt buồn. Quạc, quạc!|duck,duck
"Here I am!" Three ducks come home.|“Tớ đây!” Ba chú vịt cùng về nhà.|duck,duck,duck,house`],
    ['Đếm tới mười', 'sea', `six|số sáu|The ant has six legs.|Con kiến có sáu chân.
seven|số bảy|A week has seven days.|Một tuần có bảy ngày.
eight|số tám|The spider has eight legs.|Con nhện có tám chân.
nine|số chín|I can see nine fish.|Mình thấy chín con cá.
ten|số mười|I have ten toes.|Mình có mười ngón chân.`,
      `Octopus has eight shoes|Bạch tuộc có tám chiếc giày
How many shoes does he need?|Bạch tuộc cần mấy chiếc giày?|eight,six,ten
The octopus wants new shoes.|Bạch tuộc muốn giày mới.|octopus,shoes
"How many?" asks the crab.|“Mấy chiếc?” cua hỏi.|crab,octopus
"Eight, please!" says the octopus.|“Cho tớ tám chiếc!” bạch tuộc nói.|octopus,eight
Now he dances. Tap, tap, tap!|Giờ bạch tuộc nhảy múa. Cộp, cộp, cộp!|shoes,octopus,crab`],
    ['Tủ đồ sắc màu', 'room', `hat|cái mũ|I wear a yellow hat.|Mình đội mũ vàng.|👒
shirt|cái áo|My shirt is blue.|Áo của mình màu xanh dương.|👕
dress|cái váy|The dress is pretty.|Cái váy đẹp.|👗
shoes|đôi giày|My shoes are new.|Đôi giày của mình mới.|👟
socks|đôi tất|The socks are warm.|Đôi tất ấm.|🧦`,
      `Where is my sock?|Chiếc tất của tớ đâu?
Who has the sock?|Ai giữ chiếc tất?|dog,bird,snail
Moo has one sock. Where is two?|Moo có một chiếc tất. Chiếc thứ hai đâu?|moo,socks
Is it in the hat? No.|Ở trong mũ à? Không.|hat,moo
Is it in the shoes? No.|Ở trong giày à? Không.|shoes,moo
The dog is sleeping on it. Shh!|Chó đang nằm ngủ trên chiếc tất. Suỵt!|dog,socks,moo:happy`],
    ['Bàn vẽ', 'room', `pencil|bút chì|I write with a pencil.|Mình viết bằng bút chì.|✏️
crayon|bút sáp|The crayon is red.|Bút sáp màu đỏ.|🖍️
brush|cọ vẽ|I paint with a brush.|Mình vẽ bằng cọ.|🖌️
scissors|cái kéo|The scissors cut paper.|Cái kéo cắt giấy.|✂️
paper|tờ giấy|I need white paper.|Mình cần giấy trắng.|📄`,
      `The magic pencil|Cây bút chì thần
What does Moo draw first?|Moo vẽ gì đầu tiên?|fish,cake,bird
Moo finds a magic pencil.|Moo tìm thấy cây bút chì thần.|moo,pencil
He draws a fish. It swims away!|Moo vẽ con cá. Nó bơi đi mất!|pencil,fish
He draws a cake. Yum!|Moo vẽ bánh kem. Ngon quá!|moo:happy,cake
He draws a bed, and he sleeps.|Moo vẽ cái giường, rồi đi ngủ.|moon,bed,moo:sleep|night`],
    ['Ban nhạc đồng quê', 'sunset', `drum|cái trống|The drum is loud.|Cái trống kêu to.|🥁
guitar|đàn ghi ta|I play the guitar.|Mình chơi đàn ghi ta.|🎸
piano|đàn piano|The piano is black and white.|Đàn piano màu đen trắng.|🎹
violin|đàn vĩ cầm|She plays the violin.|Chị ấy chơi vĩ cầm.|🎻
trumpet|kèn trum-pét|The trumpet is yellow.|Cây kèn màu vàng.|🎺`,
      `The animal band|Ban nhạc muông thú
Who plays the drum?|Ai chơi trống?|bear,cat,fox
The bear plays the drum. Boom, boom!|Gấu chơi trống. Bùm, bùm!|drum,bear
The cat plays the guitar.|Mèo chơi đàn ghi ta.|cat,guitar
The elephant is the trumpet!|Voi chính là cây kèn!|elephant
Moo dances. What a happy band!|Moo nhảy múa. Ban nhạc vui quá!|bear,drum,moo:happy,cat`],
    ['Hộp đồ chơi', 'beach', `ball|quả bóng|The ball is round.|Quả bóng tròn.|⚽
kite|con diều|The kite is in the sky.|Con diều ở trên trời.|🪁
doll|búp bê|The doll has a red dress.|Búp bê có váy đỏ.|🪆
robot|người máy|The robot can walk.|Người máy biết đi.|🤖
balloon|bóng bay|My balloon flies away.|Bóng bay của mình bay mất.|🎈`,
      `The robot wants to play|Người máy muốn chơi
What does the robot like best?|Người máy thích gì nhất?|ball,doll,kite
Moo has a new robot.|Moo có một người máy mới.|moo:happy,robot
"What is fun?" asks the robot.|“Vui là gì?” người máy hỏi.|robot,doll
Moo kicks a ball. The robot kicks, too!|Moo đá bóng. Người máy cũng đá!|moo,ball,robot
"Fun is a ball and a friend!" it says.|“Vui là có bóng và có bạn!” nó nói.|robot,ball,moo:happy`],
    ['Lễ hội', 'night', `gift|món quà|This gift is for you.|Món quà này cho bạn.|🎁
crown|vương miện|The king has a crown.|Nhà vua có vương miện.|👑
ring|chiếc nhẫn|The ring is small.|Chiếc nhẫn nhỏ.|💍
flag|lá cờ|The flag is red.|Lá cờ màu đỏ.|🚩
mask|mặt nạ|I wear a funny mask.|Mình đeo mặt nạ ngộ nghĩnh.|🎭`,
      `The smallest gift|Món quà nhỏ nhất
What is in the small box?|Trong hộp nhỏ có gì?|star,ring,crown
It is the moon festival.|Hôm nay là hội trăng rằm.|moon,mask,flag
The lion gives a crown. So big!|Sư tử tặng vương miện. To quá!|lion,crown
The ant gives a very small box.|Kiến tặng chiếc hộp tí xíu.|ant,gift
In the box is a star for Moo!|Trong hộp là một ngôi sao cho Moo!|star,moo:happy,ant`]
  ],
  nature: [
    ['Bến sông quê', 'river', `sun|mặt trời|The sun is hot.|Mặt trời nóng.
moon|mặt trăng|I see the moon.|Mình thấy mặt trăng.
star|ngôi sao|The star is bright.|Ngôi sao sáng.
tree|cái cây|The tree is tall.|Cái cây cao.
house|ngôi nhà|This is my house.|Đây là nhà mình.`],
    ['Trên đường', 'day', `boat|chiếc thuyền|The boat is on the river.|Chiếc thuyền ở trên sông.
car|ô tô|The car is red.|Ô tô màu đỏ.|🚗
bus|xe buýt|I go to school by bus.|Mình đi học bằng xe buýt.|🚌
bike|xe đạp|I ride my bike.|Mình đạp xe.|🚲
train|tàu hỏa|The train is very long.|Tàu hỏa rất dài.|🚆`,
      `The bus is full|Xe buýt chật rồi
Who is too big for the bus?|Ai quá to so với xe buýt?|elephant,cat,duck
Moo drives a bus.|Moo lái xe buýt.|moo,bus
"Can I come?" says the cat. "Yes!"|“Cho tớ đi với?” mèo hỏi. “Được chứ!”|cat,bus
"Can I come?" says the elephant. Oh!|“Cho tớ đi với?” voi hỏi. Ôi!|elephant,bus
Now the elephant pulls the bus!|Giờ thì voi kéo xe buýt!|elephant,bus,moo:happy`],
    ['Bầu trời', 'sunset', `plane|máy bay|The plane is in the sky.|Máy bay ở trên trời.|✈️
ship|tàu thủy|The ship is on the sea.|Tàu thủy ở trên biển.|🚢
truck|xe tải|The truck is big.|Xe tải to.|🚚
rocket|tên lửa|The rocket goes to the moon.|Tên lửa bay tới mặt trăng.|🚀
helicopter|trực thăng|The helicopter is loud.|Trực thăng kêu to.|🚁`,
      `Moo goes to the moon|Moo lên mặt trăng
What does Moo eat on the moon?|Moo ăn gì trên mặt trăng?|cheese,bread,apple
Moo gets in a rocket. Three, two, one!|Moo vào tên lửa. Ba, hai, một!|rocket,moo
Hello, stars! Hello, moon!|Chào các vì sao! Chào mặt trăng!|star,moon,rocket|space
Is the moon cheese? Yum, it is!|Mặt trăng là phô mai à? Ngon, đúng rồi!|moo:happy,cheese|space
Good morning, Moo. It was a dream!|Chào buổi sáng, Moo. Chỉ là giấc mơ thôi!|sun,bed,moo|room`],
    ['Thời tiết', 'river', `cloud|đám mây|The cloud is white.|Đám mây màu trắng.|☁️
rain|mưa|I like the rain.|Mình thích mưa.|🌧️
snow|tuyết|The snow is cold.|Tuyết lạnh.|❄️
rainbow|cầu vồng|The rainbow has many colors.|Cầu vồng có nhiều màu.|🌈
umbrella|cái ô|I have a purple umbrella.|Mình có cái ô màu tím.|☂️`,
      `One small umbrella|Chiếc ô nhỏ
What comes after the rain?|Sau cơn mưa có gì?|rainbow,snow,moon
Rain, rain! Moo has an umbrella.|Mưa, mưa! Moo có một cái ô.|rain,moo,umbrella
The cat is wet. "Come here, cat!"|Mèo bị ướt. “Lại đây, mèo ơi!”|rain,cat,umbrella,moo
The dog is wet. "Come here, dog!"|Chó bị ướt. “Lại đây, chó ơi!”|rain,cat,umbrella,dog
The rain stops. Look, a rainbow!|Mưa tạnh. Nhìn kìa, cầu vồng!|rainbow,cat,moo:happy,dog`],
    ['Thiên nhiên', 'forest', `flower|bông hoa|The flower is pink.|Bông hoa màu hồng.|🌸
leaf|chiếc lá|The leaf is green.|Chiếc lá màu xanh.|🍃
mountain|ngọn núi|The mountain is high.|Ngọn núi cao.|⛰️
beach|bãi biển|We play on the beach.|Chúng mình chơi ở bãi biển.|🏖️
fire|ngọn lửa|The fire is hot.|Ngọn lửa nóng.|🔥`,
      `The flower on the mountain|Bông hoa trên núi
What does Moo give the flower?|Moo cho bông hoa cái gì?|water,fire,leaf
Moo walks up the mountain.|Moo leo lên núi.|mountain,moo
He sees one small flower. It is sad.|Moo thấy một bông hoa nhỏ. Nó buồn.|flower,moo
Moo gives it water every day.|Ngày nào Moo cũng tưới nước.|moo,water,flower
Now the mountain is full of flowers!|Giờ cả ngọn núi đầy hoa!|flower,flower,moo:happy,flower`],
    ['Trong nhà', 'room', `bed|cái giường|My bed is soft.|Giường của mình êm.|🛏️
chair|cái ghế|The cat is on the chair.|Con mèo ở trên ghế.|🪑
door|cánh cửa|Please open the door.|Mở cửa giúp mình nhé.|🚪
clock|đồng hồ|The clock says seven.|Đồng hồ chỉ bảy giờ.|⏰
window|cửa sổ|I look out the window.|Mình nhìn ra cửa sổ.|🪟`,
      `Knock, knock!|Cốc, cốc!
Who is at the door?|Ai ở ngoài cửa?|dog,wolf,owl
Moo is in bed. Knock, knock!|Moo đang trên giường. Cốc, cốc!|bed,moo
Is it a wolf? Moo hides!|Là chó sói à? Moo trốn!|door,chair
Moo looks out the window.|Moo nhìn ra cửa sổ.|window,moo
It is the dog, with a cake!|Là bạn chó, mang theo bánh kem!|door,dog,cake,moo:happy`],
    ['Nhà bếp', 'room', `cup|cái cốc|The cup is on the table.|Cái cốc ở trên bàn.|☕
spoon|cái thìa|I eat with a spoon.|Mình ăn bằng thìa.|🥄
plate|cái đĩa|The plate is round.|Cái đĩa tròn.|🍽️
key|chìa khóa|I have the key.|Mình có chìa khóa.|🔑
soap|xà phòng|Wash your hands with soap.|Rửa tay bằng xà phòng nhé.|🧼`,
      `The soap monster|Quái vật xà phòng
Who is the monster?|Quái vật là ai?|pig,cat,fox
The plate is dirty. The cup is dirty.|Cái đĩa bẩn. Cái cốc bẩn.|plate,cup
Moo uses soap. Too much soap!|Moo dùng xà phòng. Nhiều quá!|moo,soap
A white monster comes out!|Một con quái vật trắng xuất hiện!|cloud,soap,spoon
Splash! It is only the pig.|Ào! Hóa ra chỉ là bạn heo.|pig,water,moo:happy`],
    ['Đi học', 'day', `book|quyển sách|I read a book.|Mình đọc sách.|📖
bag|cái cặp|My bag is heavy.|Cặp của mình nặng.|🎒
ruler|thước kẻ|The ruler is long.|Thước kẻ dài.|📏
computer|máy tính|The computer is on the desk.|Máy tính ở trên bàn.|💻
school|trường học|I love my school.|Mình yêu trường mình.|🏫`,
      `The heavy bag|Chiếc cặp nặng
What is in the bag?|Trong cặp có gì?|cat,book,robot
Moo goes to school. His bag is heavy.|Moo đi học. Cặp của bạn ấy nặng quá.|bag,moo,school
Is it the book? No.|Do quyển sách à? Không.|moo,book,bag
Is it the ruler? No.|Do thước kẻ à? Không.|moo,ruler,bag
Meow! The cat wants to go to school, too.|Meo! Mèo cũng muốn đi học.|bag,cat,moo:happy`],
    ['Cơ thể', 'beach', `eye|con mắt|I see with my eye.|Mình nhìn bằng mắt.|👁️
ear|cái tai|I hear with my ear.|Mình nghe bằng tai.|👂
nose|cái mũi|My nose is small.|Mũi của mình nhỏ.|👃
hand|bàn tay|Give me your hand.|Đưa tay cho mình nào.|✋
foot|bàn chân|My foot is on the sand.|Bàn chân mình ở trên cát.|🦶`,
      `Who is this?|Ai đây nhỉ?
Who is it?|Đó là ai?|elephant,rabbit,mouse
Moo closes his eyes. Who is this?|Moo nhắm mắt lại. Ai đây nhỉ?|moo:sleep
A very big ear. A rabbit?|Cái tai rất to. Là thỏ à?|ear,moo:sleep
A very, very long nose. A snake?|Cái mũi rất, rất dài. Là rắn à?|nose,moo:sleep
Moo opens his eyes. Hello, elephant!|Moo mở mắt ra. Chào bạn voi!|elephant,moo:happy`],
    ['Những người quanh em', 'sunset', `baby|em bé|The baby is sleeping.|Em bé đang ngủ.|👶
boy|bạn trai|The boy can swim.|Bạn trai biết bơi.|👦
girl|bạn gái|The girl has a kite.|Bạn gái có con diều.|👧
doctor|bác sĩ|The doctor helps me.|Bác sĩ giúp mình.|🧑‍⚕️
farmer|bác nông dân|The farmer has a cow.|Bác nông dân có con bò.|🧑‍🌾`,
      `The baby is crying|Em bé khóc
Who makes the baby happy?|Ai làm em bé vui?|moo,doctor,farmer
The baby is crying. Waa, waa!|Em bé đang khóc. Oa, oa!|baby
The girl sings. The boy dances. No!|Bạn gái hát. Bạn trai nhảy múa. Vẫn khóc!|girl,baby,boy
The doctor looks. "The baby is fine."|Bác sĩ khám. “Em bé không sao.”|doctor,baby
"Moo!" says Moo. Ha ha! The baby laughs.|“Moo!” Moo kêu lên. Ha ha! Em bé cười.|baby,moo:happy`]
  ]
};

const EMOJI = { mouse: '🐭', grass: '🌿' };
const WORD = {};
const NOTE_BIG = new Set(['house', 'tree', 'elephant', 'whale', 'dinosaur', 'giraffe', 'bus', 'school', 'mountain', 'dragon']);
const NOTE_SKY = new Set(['sun', 'moon', 'star', 'cloud', 'rain', 'rainbow', 'bird', 'bee', 'butterfly', 'bat', 'kite', 'balloon', 'plane', 'helicopter', 'owl']);

// Xếp các hình vào tranh truyện: thứ bay ở trên trời, còn lại đứng trên mặt đất.
function arrange(names) {
  const sky = names.filter(n => NOTE_SKY.has(n)), land = names.filter(n => !NOTE_SKY.has(n));
  const step = 400 / land.length, base = land.length < 3 ? 104 : land.length === 3 ? 92 : 80;
  return [
    ...sky.map((n, i) => [n, (i + .5) * 400 / sky.length - 33 + (sky.length === 1 ? 110 : 0), 12, 66]),
    ...land.map((n, i) => { const s = NOTE_BIG.has(n) ? Math.min(150, step * 1.05) : base; return [n, (i + .5) * step - s / 2, 226 - s, s]; })
  ];
}

TOPICS.forEach(t => {
  t.units = UNITS[t.id].map(([vi, bg, words, story], i) => {
    const list = words.split('\n').map(row => {
      const [w, v, s, sv, pic] = row.split('|');
      if (pic) EMOJI[w] = pic;
      return WORD[w] = [w, v, s, sv];
    });
    if (!story) return { vi, bg, words: list, story: t.story };
    const [head, q, ...pages] = story.split('\n').map(x => x.split('|'));
    const o = q[2].split(',');
    return { vi, bg, words: list, story: {
      en: head[0], vi: head[1],
      pages: pages.map(([text, v, names, b]) => ({ t: text, vi: v, bg: b || bg, s: arrange(names.split(',')) })),
      ask: { q: q[0], vi: q[1], o, a: o[0] }
    } };
  });
});
