// Bốn chủ đề mới và các từ bổ sung cho chủ đề cũ.
// Cách viết giống các tệp khác: "# Tên chặng|cảnh nền", rồi mỗi dòng một từ: từ|loại|phiên âm|nghĩa|câu mẫu|nghĩa câu|hình.

// Thêm từ vào một chặng có sẵn (tìm chặng theo tên). Từ đã có trong chủ đề thì bỏ qua.
function moreWords(id, text) {
  const t = TOPICS.find(x => x.id === id); if (!t) return;
  const have = new Set(t.units.flatMap(u => u.words.map(r => r[0].toLowerCase())));
  let unit = null;
  for (const line of text.split('\n')) {
    const s = line.trim(); if (!s) continue;
    if (s[0] === '#') { unit = t.units.find(u => u.vi === s.slice(1).trim()) || null; continue; }
    const [w, pos, ipa, mean, ex, exVi, art] = s.split('|');
    if (!unit || have.has(w.toLowerCase())) continue;
    const row = [w, mean, ex, exVi, ipa, pos, art || '']; row.group = t.group;
    unit.words.push(row); have.add(w.toLowerCase());
  }
}

addTopic('dinosaurs', 'Dinosaurs & Prehistory', 'Khủng long và thời tiền sử', 3, '🦖🦕🌋', `
# Khủng long nổi tiếng|forest
dinosaur|n|ˈdaɪnəsɔːr|khủng long|The dinosaur is very big.|Con khủng long rất to.|🦕
T. rex|n|ˌtiː ˈreks|khủng long bạo chúa|The T. rex has short arms.|Khủng long bạo chúa có tay ngắn.|🦖
triceratops|n|traɪˈserətɑːps|khủng long ba sừng|A triceratops has three horns.|Khủng long ba sừng có ba cái sừng.|
stegosaurus|n|ˌsteɡəˈsɔːrəs|khủng long phiến sừng|The stegosaurus has plates on its back.|Khủng long phiến sừng có những tấm xương trên lưng.|
brachiosaurus|n|ˌbrækiəˈsɔːrəs|khủng long cổ dài|The brachiosaurus eats leaves from tall trees.|Khủng long cổ dài ăn lá trên cây cao.|
velociraptor|n|vəˈlɑːsɪræptər|khủng long săn mồi|The velociraptor runs very fast.|Khủng long săn mồi chạy rất nhanh.|
pterodactyl|n|ˌterəˈdæktɪl|thằn lằn bay|The pterodactyl flies over the sea.|Thằn lằn bay bay trên biển.|
ankylosaurus|n|ˌæŋkɪləˈsɔːrəs|khủng long bọc giáp|The ankylosaurus has a club on its tail.|Khủng long bọc giáp có cái chùy ở đuôi.|
# Thân hình khủng long|forest
horn|n|hɔːrn|sừng|Look at its long horns!|Nhìn cặp sừng dài của nó kìa!|🦏
claw|n|klɔː|móng vuốt|The dinosaur has sharp claws.|Khủng long có móng vuốt sắc.|🐾
tail|n|teɪl|đuôi|Its tail is very long.|Đuôi của nó rất dài.|
tooth|n|tuːθ|răng|Look at this big tooth!|Nhìn cái răng to này!|🦷
spike|n|spaɪk|gai nhọn|It has spikes on its tail.|Đuôi nó có gai nhọn.|🌵
neck|n|nek|cổ|This dinosaur has a long neck.|Con khủng long này có cổ dài.|🦒
wing|n|wɪŋ|cánh|The pterodactyl has big wings.|Thằn lằn bay có đôi cánh to.|🪽
scaly|adj|ˈskeɪli|có vảy|Its skin is scaly.|Da nó có vảy.|🐊
# Ăn gì, sống ra sao|forest
meat-eater|n|ˈmiːt iːtər|loài ăn thịt|The T. rex is a meat-eater.|Khủng long bạo chúa là loài ăn thịt.|🍖
plant-eater|n|ˈplænt iːtər|loài ăn cỏ|The stegosaurus is a plant-eater.|Khủng long phiến sừng là loài ăn cỏ.|🌿
hunt|v|hʌnt|săn mồi|Raptors hunt in groups.|Khủng long săn mồi đi săn theo bầy.|🏹
herd|n|hɜːrd|bầy đàn|They live in a herd.|Chúng sống thành bầy.|
nest|n|nest|tổ|The mother dinosaur makes a nest.|Khủng long mẹ làm tổ.|🪺
egg|n|eɡ|quả trứng|There are five eggs in the nest.|Trong tổ có năm quả trứng.|🥚
hatch|v|hætʃ|nở ra|The baby dinosaur hatches from the egg.|Khủng long con nở ra từ quả trứng.|🐣
swamp|n|swɑːmp|đầm lầy|Some dinosaurs lived near swamps.|Vài loài khủng long sống gần đầm lầy.|🐸
# Khủng long làm gì|forest
roar|v|rɔːr|gầm|The T. rex roars loudly.|Khủng long bạo chúa gầm thật to.|🗣️
stomp|v|stɑːmp|dậm chân thình thịch|The dinosaur stomps through the forest.|Khủng long dậm chân thình thịch qua khu rừng.|👣
chase|v|tʃeɪs|đuổi theo|The raptor chases a lizard.|Khủng long săn mồi đuổi theo con thằn lằn.|🦎
bite|v|baɪt|cắn|It can bite very hard.|Nó có thể cắn rất mạnh.|😬
stretch|v|stretʃ|vươn ra|It stretches its neck to eat leaves.|Nó vươn cổ ra để ăn lá.|🍃
swing|v|swɪŋ|vung|It swings its tail.|Nó vung đuôi.|
fight|v|faɪt|đánh nhau|Two dinosaurs fight over food.|Hai con khủng long đánh nhau giành thức ăn.|🥊
fly|v|flaɪ|bay|The pterodactyl can fly.|Thằn lằn bay biết bay.|🕊️
# Hóa thạch|sunset
fossil|n|ˈfɑːsl|hóa thạch|We found a fossil in the rock.|Chúng mình tìm thấy hóa thạch trong đá.|🐚
bone|n|boʊn|xương|This bone is very old.|Cái xương này rất cũ.|🦴
skeleton|n|ˈskelɪtn|bộ xương|We saw a dinosaur skeleton.|Chúng mình xem bộ xương khủng long.|
skull|n|skʌl|hộp sọ|The skull is as big as a car.|Hộp sọ to bằng chiếc ô tô.|💀
footprint|n|ˈfʊtprɪnt|dấu chân|Look at this giant footprint!|Nhìn dấu chân khổng lồ này!|🦶
dig|v|dɪɡ|đào|Let's dig for bones.|Mình cùng đào tìm xương nào.|⛏️
brush|v|brʌʃ|quét nhẹ|Brush the sand off slowly.|Quét nhẹ cát đi thật chậm.|🖌️
scientist|n|ˈsaɪəntɪst|nhà khoa học|The scientist studies dinosaurs.|Nhà khoa học nghiên cứu khủng long.|🧑‍🔬
# Bảo tàng khủng long|room
museum|n|mjuˈziːəm|bảo tàng|We visit the dinosaur museum.|Chúng mình đi bảo tàng khủng long.|🏛️
model|n|ˈmɑːdl|mô hình|This dinosaur model can move.|Mô hình khủng long này cử động được.|🧩
guide|n|ɡaɪd|hướng dẫn viên|The guide tells us about dinosaurs.|Hướng dẫn viên kể cho chúng mình về khủng long.|🧑‍🏫
sign|n|saɪn|biển chỉ dẫn|Read the sign, please.|Con đọc biển chỉ dẫn nhé.|🪧
glass case|n|ˌɡlæs ˈkeɪs|tủ kính|The eggs are in a glass case.|Những quả trứng nằm trong tủ kính.|
real|adj|ˈriːəl|thật|Is this bone real?|Cái xương này là thật à?|
fake|adj|feɪk|giả|This tooth is fake.|Cái răng này là đồ giả.|
photo|n|ˈfoʊtoʊ|bức ảnh|Take a photo with the T. rex!|Chụp ảnh với khủng long bạo chúa nào!|📸
# Thời tiền sử|sunset
long ago|phr|ˌlɔːŋ əˈɡoʊ|từ rất lâu rồi|Dinosaurs lived long ago.|Khủng long sống từ rất lâu rồi.|⏳
million|num|ˈmɪljən|triệu|They lived millions of years ago.|Chúng sống cách đây hàng triệu năm.|
extinct|adj|ɪkˈstɪŋkt|tuyệt chủng|Dinosaurs are extinct now.|Giờ khủng long đã tuyệt chủng.|
meteor|n|ˈmiːtiər|thiên thạch|A big meteor hit the Earth.|Một thiên thạch lớn đâm vào Trái Đất.|☄️
volcano|n|vɑːlˈkeɪnoʊ|núi lửa|The volcano is smoking.|Núi lửa đang bốc khói.|🌋
ice age|n|ˈaɪs eɪdʒ|kỷ băng hà|It was very cold in the ice age.|Kỷ băng hà rất lạnh.|🧊
mammoth|n|ˈmæməθ|voi ma mút|A mammoth has long hair.|Voi ma mút có lông dài.|🦣
saber-toothed tiger|n|ˌseɪbər tuːθt ˈtaɪɡər|hổ răng kiếm|The saber-toothed tiger has long teeth.|Hổ răng kiếm có răng dài.|🐅
# Người tiền sử|sunset
caveman|n|ˈkeɪvmæn|người tiền sử|The caveman lives in a cave.|Người tiền sử sống trong hang.|🧔
cave|n|keɪv|hang động|It is dark in the cave.|Trong hang tối om.|🕳️
cave painting|n|ˌkeɪv ˈpeɪntɪŋ|tranh hang động|Look at the cave painting!|Nhìn bức tranh hang động kìa!|🖼️
spear|n|spɪr|ngọn giáo|He hunts with a spear.|Ông ấy săn bằng ngọn giáo.|🔱
fire|n|ˈfaɪər|lửa|The fire keeps them warm.|Đống lửa giữ ấm cho họ.|🔥
stone tool|n|ˌstoʊn ˈtuːl|công cụ bằng đá|They made stone tools.|Họ làm công cụ bằng đá.|🪨
fur|n|fɜːr|bộ lông thú|They wear fur to stay warm.|Họ mặc lông thú cho ấm.|
wheel|n|wiːl|bánh xe|Who made the first wheel?|Ai làm ra chiếc bánh xe đầu tiên?|🛞
# Tả khủng long|day
huge|adj|hjuːdʒ|khổng lồ|The brachiosaurus is huge.|Khủng long cổ dài to khổng lồ.|
tiny|adj|ˈtaɪni|bé xíu|Some dinosaurs were tiny.|Có loài khủng long bé xíu.|
fierce|adj|fɪrs|hung dữ|The T. rex looks fierce.|Khủng long bạo chúa trông hung dữ.|😠
gentle|adj|ˈdʒentl|hiền lành|Plant-eaters are gentle.|Loài ăn cỏ thì hiền lành.|😊
sharp|adj|ʃɑːrp|sắc nhọn|Its teeth are sharp.|Răng nó sắc nhọn.|
heavy|adj|ˈhevi|nặng|A dinosaur is as heavy as a truck.|Khủng long nặng như xe tải.|🏋️
scary|adj|ˈskeri|đáng sợ|That roar is scary!|Tiếng gầm đó đáng sợ quá!|😱
fast|adj|fæst|nhanh|Raptors are fast.|Khủng long săn mồi rất nhanh.|💨
# Chơi trò khủng long|day
dinosaur toy|n|ˈdaɪnəsɔːr tɔɪ|khủng long đồ chơi|I have ten dinosaur toys.|Con có mười con khủng long đồ chơi.|🧸
dino park|n|ˈdaɪnoʊ pɑːrk|công viên khủng long|We went to a dino park.|Chúng mình đã đi công viên khủng long.|🏞️
pretend|v|prɪˈtend|giả vờ|Let's pretend we are dinosaurs!|Mình giả vờ làm khủng long nhé!|🎭
explore|v|ɪkˈsplɔːr|khám phá|Let's explore the jungle.|Mình cùng khám phá rừng rậm.|🧭
discover|v|dɪˈskʌvər|phát hiện|I discovered a new fossil!|Con phát hiện một hóa thạch mới!|✨
hide|v|haɪd|trốn|The baby dinosaur hides behind a rock.|Khủng long con trốn sau tảng đá.|🫣
magnifying glass|n|ˈmæɡnɪfaɪɪŋ ɡlæs|kính lúp|Look through the magnifying glass.|Nhìn qua kính lúp nào.|🔍
adventure|n|ədˈventʃər|chuyến phiêu lưu|What a great adventure!|Thật là một chuyến phiêu lưu tuyệt vời!|🗺️
`);

addTopic('environment', 'Environment', 'Bảo vệ môi trường', 3, '🌍♻️🌱', `
# Trái Đất của chúng mình|day
Earth|n|ɜːrθ|Trái Đất|We live on the Earth.|Chúng mình sống trên Trái Đất.|🌍
nature|n|ˈneɪtʃər|thiên nhiên|I love nature.|Con yêu thiên nhiên.|🍃
environment|n|ɪnˈvaɪrənmənt|môi trường|Keep the environment clean.|Hãy giữ môi trường sạch sẽ.|🌳
air|n|er|không khí|Fresh air is good for us.|Không khí trong lành tốt cho chúng mình.|🌬️
clean water|n|ˌkliːn ˈwɔːtər|nước sạch|We need clean water.|Chúng mình cần nước sạch.|🚰
habitat|n|ˈhæbɪtæt|nơi sống của muôn loài|The forest is a habitat for animals.|Khu rừng là nơi sống của các con vật.|🦉
sunlight|n|ˈsʌnlaɪt|ánh nắng|Plants need sunlight.|Cây cần ánh nắng.|☀️
green|adj|ɡriːn|xanh, thân thiện với thiên nhiên|Let's make our city green.|Mình cùng làm thành phố xanh hơn.|🟢
# Rác ở đâu ra|sunset
rubbish|n|ˈrʌbɪʃ|rác|Don't drop rubbish on the street.|Đừng vứt rác ra đường.|🗑️
litter|v|ˈlɪtər|xả rác|Please don't litter.|Làm ơn đừng xả rác.|🚯
plastic bottle|n|ˌplæstɪk ˈbɑːtl|chai nhựa|Put the plastic bottle in the bin.|Bỏ chai nhựa vào thùng rác.|🧴
can|n|kæn|cái lon|This can is empty.|Cái lon này rỗng.|🥫
wrapper|n|ˈræpər|vỏ kẹo, vỏ bánh|Where is the candy wrapper?|Vỏ kẹo đâu rồi?|🍬
straw|n|strɔː|ống hút|I don't need a straw.|Con không cần ống hút.|🥤
plastic bag|n|ˌplæstɪk ˈbæɡ|túi ni lông|Plastic bags hurt sea animals.|Túi ni lông làm hại động vật biển.|🛍️
food waste|n|ˈfuːd weɪst|thức ăn thừa|We make compost from food waste.|Mình ủ phân từ thức ăn thừa.|🍌
# Phân loại rác|room
bin|n|bɪn|thùng rác|Put it in the bin, please.|Con bỏ vào thùng rác nhé.|
recycling bin|n|riːˈsaɪklɪŋ bɪn|thùng rác tái chế|Bottles go in the recycling bin.|Chai lọ bỏ vào thùng tái chế.|
sort|v|sɔːrt|phân loại|Let's sort the rubbish.|Mình cùng phân loại rác nhé.|🧺
newspaper|n|ˈnuːzpeɪpər|giấy báo|Old newspapers can be recycled.|Giấy báo cũ có thể tái chế.|📰
glass jar|n|ˌɡlæs ˈdʒɑːr|lọ thủy tinh|Wash the glass jar first.|Rửa lọ thủy tinh trước đã.|🫙
battery|n|ˈbætəri|pin|Old batteries need a special bin.|Pin cũ cần bỏ vào thùng riêng.|🔋
compost|n|ˈkɑːmpoʊst|phân ủ|Compost helps plants grow.|Phân ủ giúp cây lớn.|🪱
collect|v|kəˈlekt|thu gom|They collect rubbish every morning.|Sáng nào họ cũng thu gom rác.|🚛
# Ba chữ R|day
reduce|v|rɪˈduːs|giảm bớt|Reduce plastic, please.|Hãy giảm bớt đồ nhựa.|
reuse|v|ˌriːˈjuːz|dùng lại|Reuse your shopping bag.|Hãy dùng lại túi đi chợ.|🔁
recycle|v|ˌriːˈsaɪkl|tái chế|We recycle cans and bottles.|Chúng mình tái chế lon và chai.|♻️
cloth bag|n|ˈklɔːθ bæɡ|túi vải|Mom takes a cloth bag to the market.|Mẹ mang túi vải đi chợ.|👜
refill|v|ˌriːˈfɪl|đổ đầy lại|I refill my water bottle.|Con đổ đầy lại bình nước của mình.|
repair|v|rɪˈper|sửa lại|Let's repair the old toy.|Mình sửa lại món đồ chơi cũ nhé.|🔧
give away|phr|ˌɡɪv əˈweɪ|cho đi|I give away my old clothes.|Con cho đi quần áo cũ.|🎁
waste|v|weɪst|lãng phí|Don't waste food.|Đừng lãng phí thức ăn.|
# Tiết kiệm điện nước|room
energy|n|ˈenərdʒi|năng lượng|Save energy at home.|Tiết kiệm năng lượng ở nhà.|⚡
electricity|n|ɪˌlekˈtrɪsəti|điện|We use electricity to watch TV.|Chúng mình dùng điện để xem ti vi.|
save|v|seɪv|tiết kiệm|Save water when you brush your teeth.|Tiết kiệm nước khi đánh răng.|💧
turn off|phr|ˌtɜːrn ˈɔːf|tắt|Turn off the light, please.|Con tắt đèn nhé.|💡
tap|n|tæp|vòi nước|Close the tap.|Khóa vòi nước lại.|
solar panel|n|ˌsoʊlər ˈpænl|tấm pin mặt trời|The solar panel uses sunlight.|Tấm pin mặt trời dùng ánh nắng.|
wind turbine|n|ˈwɪnd tɜːrbaɪn|tua-bin gió|Wind turbines make electricity.|Tua-bin gió tạo ra điện.|
plug|n|plʌɡ|phích cắm|Pull out the plug.|Rút phích cắm ra.|🔌
# Ô nhiễm|sunset
pollution|n|pəˈluːʃn|ô nhiễm|Pollution makes the river dirty.|Ô nhiễm làm dòng sông bẩn.|🏭
smog|n|smɑːɡ|khói bụi|The city has smog today.|Hôm nay thành phố đầy khói bụi.|🌫️
oil spill|n|ˈɔɪl spɪl|dầu tràn|An oil spill hurts birds.|Dầu tràn làm hại chim chóc.|🛢️
noise|n|nɔɪz|tiếng ồn|There is too much noise.|Ồn ào quá.|📢
polluted|adj|pəˈluːtɪd|bị ô nhiễm|The lake is polluted.|Hồ nước bị ô nhiễm.|
harm|v|hɑːrm|gây hại|Plastic can harm fish.|Đồ nhựa có thể gây hại cho cá.|🐟
climate change|n|ˈklaɪmət tʃeɪndʒ|biến đổi khí hậu|Climate change makes the Earth hotter.|Biến đổi khí hậu làm Trái Đất nóng hơn.|🌡️
flood|n|flʌd|lũ lụt|The flood covered the road.|Lũ lụt ngập cả con đường.|🌊
# Cứu lấy động vật|forest
protect|v|prəˈtekt|bảo vệ|Let's protect wild animals.|Mình cùng bảo vệ động vật hoang dã.|🛡️
endangered|adj|ɪnˈdeɪndʒərd|có nguy cơ tuyệt chủng|Tigers are endangered.|Hổ đang có nguy cơ tuyệt chủng.|🐅
sea turtle|n|ˈsiː tɜːrtl|rùa biển|The sea turtle eats jellyfish.|Rùa biển ăn sứa.|🐢
polar bear|n|ˈpoʊlər ber|gấu bắc cực|The polar bear needs ice.|Gấu bắc cực cần băng.|🐻‍❄️
orangutan|n|əˈræŋətæn|đười ươi|The orangutan lives in the rainforest.|Đười ươi sống trong rừng mưa.|🦧
rainforest|n|ˈreɪnfɔːrɪst|rừng mưa nhiệt đới|The rainforest is home to many animals.|Rừng mưa là nhà của nhiều loài vật.|🌴
national park|n|ˌnæʃnəl ˈpɑːrk|vườn quốc gia|We visited a national park.|Chúng mình đã đến vườn quốc gia.|🏞️
safe|adj|seɪf|an toàn|The animals are safe here.|Ở đây các con vật được an toàn.|✅
# Trồng cây gây rừng|forest
plant|v|plænt|trồng|Let's plant a tree.|Mình cùng trồng cây nhé.|🌱
seedling|n|ˈsiːdlɪŋ|cây non|Water the seedling every day.|Tưới cây non mỗi ngày.|🪴
watering can|n|ˈwɔːtərɪŋ kæn|bình tưới|Fill the watering can.|Đổ đầy bình tưới.|
spade|n|speɪd|cái xẻng|Dig a hole with the spade.|Đào hố bằng cái xẻng.|
oxygen|n|ˈɑːksɪdʒən|khí ô-xi|Trees give us oxygen.|Cây cho chúng mình khí ô-xi.|🫁
school garden|n|ˌskuːl ˈɡɑːrdn|vườn trường|Our class has a school garden.|Lớp con có vườn trường.|🏫
sprout|v|spraʊt|nảy mầm|The seed sprouts after three days.|Hạt nảy mầm sau ba ngày.|🌰
clean up|phr|ˌkliːn ˈʌp|dọn sạch|We clean up the beach.|Chúng mình dọn sạch bãi biển.|🧹
# Bé làm người hùng xanh|day
eco-friendly|adj|ˌiːkoʊ ˈfrendli|thân thiện với môi trường|Bamboo straws are eco-friendly.|Ống hút tre thân thiện với môi trường.|🎋
walk to school|phr|ˌwɔːk tə ˈskuːl|đi bộ đến trường|I walk to school with my dad.|Con đi bộ đến trường với ba.|🚶
ride a bike|phr|ˌraɪd ə ˈbaɪk|đạp xe|Ride a bike, not a car.|Đạp xe thay vì đi ô tô.|🚲
pick up|phr|ˌpɪk ˈʌp|nhặt lên|Pick up the rubbish, please.|Con nhặt rác lên nhé.|🫳
poster|n|ˈpoʊstər|áp phích|We made a poster: Save the Earth!|Chúng mình làm áp phích: Cứu Trái Đất!|🪧
Earth Day|n|ˈɜːrθ deɪ|Ngày Trái Đất|Earth Day is in April.|Ngày Trái Đất vào tháng Tư.|🌎
care|v|ker|quan tâm, chăm sóc|We care about the Earth.|Chúng mình quan tâm đến Trái Đất.|💚
promise|v|ˈprɑːmɪs|hứa|I promise to save water.|Con hứa sẽ tiết kiệm nước.|🤞
# Biển xanh sạch|beach
ocean|n|ˈoʊʃn|đại dương|The ocean is big and blue.|Đại dương rộng lớn và xanh thẳm.|
beach|n|biːtʃ|bãi biển|Keep the beach clean.|Hãy giữ bãi biển sạch.|🏖️
shell|n|ʃel|vỏ sò|I found a pretty shell.|Con nhặt được vỏ sò đẹp.|🐚
fishing net|n|ˈfɪʃɪŋ net|lưới đánh cá|Old fishing nets trap turtles.|Lưới cá cũ làm mắc kẹt rùa biển.|🎣
whale|n|weɪl|cá voi|The whale swallowed plastic.|Con cá voi nuốt phải đồ nhựa.|🐋
coral reef|n|ˈkɔːrəl riːf|rạn san hô|The coral reef is like a rainbow.|Rạn san hô đẹp như cầu vồng.|🪸
jellyfish|n|ˈdʒelifɪʃ|con sứa|A plastic bag looks like a jellyfish.|Túi ni lông trông giống con sứa.|🪼
clean|adj|kliːn|sạch|The water is clean now.|Giờ nước đã sạch rồi.|✨
`);

addTopic('farm', 'Farm life', 'Nông trại vui vẻ', 3, '🚜🐄🌾', `
# Con vật trong trại|day
cow|n|kaʊ|con bò|The cow eats grass.|Con bò ăn cỏ.|🐄
pig|n|pɪɡ|con lợn|The pig is pink.|Con lợn màu hồng.|🐖
sheep|n|ʃiːp|con cừu|The sheep has soft wool.|Con cừu có bộ lông mềm.|🐑
goat|n|ɡoʊt|con dê|The goat climbs the hill.|Con dê leo lên đồi.|🐐
horse|n|hɔːrs|con ngựa|The horse runs fast.|Con ngựa chạy nhanh.|🐎
hen|n|hen|gà mái|The hen lays an egg.|Gà mái đẻ trứng.|🐔
rooster|n|ˈruːstər|gà trống|The rooster crows in the morning.|Gà trống gáy buổi sáng.|🐓
duck|n|dʌk|con vịt|The duck swims in the pond.|Con vịt bơi trong ao.|🦆
# Con vật con|day
calf|n|kæf|bê con|The calf drinks milk.|Bê con uống sữa.|🐮
piglet|n|ˈpɪɡlət|lợn con|The piglets are sleeping.|Lũ lợn con đang ngủ.|🐷
lamb|n|læm|cừu non|The lamb jumps and plays.|Cừu non nhảy nhót vui đùa.|
foal|n|foʊl|ngựa con|The foal stands up.|Ngựa con đứng dậy.|🐴
chick|n|tʃɪk|gà con|The chick is yellow.|Gà con màu vàng.|🐥
duckling|n|ˈdʌklɪŋ|vịt con|The ducklings follow their mother.|Đàn vịt con đi theo mẹ.|🐤
kitten|n|ˈkɪtn|mèo con|The kitten sleeps in the hay.|Mèo con ngủ trong đống cỏ khô.|🐱
puppy|n|ˈpʌpi|chó con|The farm puppy is friendly.|Chú chó con ở trại rất thân thiện.|🐶
# Nơi ở trong trại|sunset
farm|n|fɑːrm|nông trại|My grandpa has a farm.|Ông con có một nông trại.|🏡
barn|n|bɑːrn|nhà kho, chuồng lớn|The cows sleep in the barn.|Bò ngủ trong chuồng lớn.|🛖
farmhouse|n|ˈfɑːrmhaʊs|nhà ở nông trại|We stay in the farmhouse.|Chúng mình ở trong ngôi nhà nông trại.|🏠
pigsty|n|ˈpɪɡstaɪ|chuồng lợn|The pigsty is muddy.|Chuồng lợn lầy lội.|🐽
henhouse|n|ˈhenhaʊs|chuồng gà|The hens are in the henhouse.|Đàn gà ở trong chuồng gà.|🪺
pond|n|pɑːnd|cái ao|Ducks swim in the pond.|Vịt bơi trong ao.|🪷
fence|n|fens|hàng rào|The horse jumps over the fence.|Con ngựa nhảy qua hàng rào.|🚧
field|n|fiːld|cánh đồng|The field is full of corn.|Cánh đồng đầy ngô.|
# Máy móc và đồ dùng|sunset
tractor|n|ˈtræktər|máy kéo|The farmer drives a tractor.|Bác nông dân lái máy kéo.|🚜
wheelbarrow|n|ˈwiːlbæroʊ|xe cút kít|Push the wheelbarrow.|Đẩy xe cút kít nào.|
bucket|n|ˈbʌkɪt|cái xô|Fill the bucket with water.|Đổ đầy nước vào xô.|🪣
hay|n|heɪ|cỏ khô|Horses eat hay.|Ngựa ăn cỏ khô.|🌾
scarecrow|n|ˈskerkroʊ|bù nhìn|The scarecrow keeps birds away.|Bù nhìn đuổi chim đi.|
pitchfork|n|ˈpɪtʃfɔːrk|cái chĩa|He lifts the hay with a pitchfork.|Bác ấy xúc cỏ khô bằng cái chĩa.|🔱
hoe|n|hoʊ|cái cuốc|Grandma uses a hoe in the garden.|Bà dùng cuốc làm vườn.|
rope|n|roʊp|dây thừng|Tie the goat with a rope.|Buộc con dê bằng dây thừng.|🪢
# Việc nhà nông|day
feed|v|fiːd|cho ăn|Let's feed the chickens.|Mình cho gà ăn nhé.|
milk|v|mɪlk|vắt sữa|The farmer milks the cow.|Bác nông dân vắt sữa bò.|
collect eggs|phr|kəˌlekt ˈeɡz|nhặt trứng|I collect eggs every morning.|Sáng nào con cũng nhặt trứng.|🥚
water|v|ˈwɔːtər|tưới nước|Water the plants, please.|Con tưới cây nhé.|💧
pick|v|pɪk|hái|We pick tomatoes.|Chúng mình hái cà chua.|🍅
harvest|v|ˈhɑːrvɪst|thu hoạch|We harvest rice in autumn.|Chúng mình gặt lúa vào mùa thu.|🧺
ride|v|raɪd|cưỡi|Can I ride the pony?|Con cưỡi ngựa nhỏ được không?|🏇
wake up early|phr|ˌweɪk ʌp ˈɜːrli|dậy sớm|Farmers wake up early.|Nông dân dậy sớm.|⏰
# Ruộng vườn|day
rice field|n|ˈraɪs fiːld|ruộng lúa|The rice field is green.|Ruộng lúa xanh mướt.|🍚
vegetable patch|n|ˈvedʒtəbl pætʃ|luống rau|We grow carrots in the vegetable patch.|Chúng mình trồng cà rốt trong luống rau.|🥕
orchard|n|ˈɔːrtʃərd|vườn cây ăn quả|There are many apples in the orchard.|Vườn cây có rất nhiều táo.|🍎
pumpkin|n|ˈpʌmpkɪn|quả bí ngô|This pumpkin is huge!|Quả bí ngô này to quá!|🎃
corn|n|kɔːrn|ngô|The corn is tall.|Cây ngô cao.|🌽
sunflower|n|ˈsʌnflaʊər|hoa hướng dương|The sunflower follows the sun.|Hoa hướng dương hướng theo mặt trời.|🌻
mud|n|mʌd|bùn|The pig plays in the mud.|Con lợn nghịch bùn.|🟫
seed|n|siːd|hạt giống|Put the seed in the soil.|Đặt hạt giống xuống đất.|🌰
# Tiếng kêu con vật|sunset
moo|v|muː|kêu ò ò (bò)|The cow goes moo.|Con bò kêu ò ò.|
oink|v|ɔɪŋk|kêu ụt ịt (lợn)|The pig says oink.|Con lợn kêu ụt ịt.|
baa|v|bɑː|kêu be be (cừu)|The sheep says baa.|Con cừu kêu be be.|
neigh|v|neɪ|hí (ngựa)|The horse neighs.|Con ngựa hí.|
cluck|v|klʌk|cục tác (gà)|The hen clucks.|Con gà mái cục tác.|
quack|v|kwæk|cạp cạp (vịt)|The duck says quack.|Con vịt kêu cạp cạp.|
cock-a-doodle-doo|n|ˌkɑːk ə ˌduːdl ˈduː|ò ó o (gà trống)|The rooster says cock-a-doodle-doo!|Gà trống gáy ò ó o!|
loud|adj|laʊd|to, ồn ào|The farm is loud in the morning.|Buổi sáng nông trại ồn ào lắm.|📢
# Sản phẩm nông trại|room
fresh milk|n|ˌfreʃ ˈmɪlk|sữa tươi|I drink fresh milk.|Con uống sữa tươi.|🥛
egg|n|eɡ|quả trứng|This egg is still warm.|Quả trứng này còn ấm.|🍳
butter|n|ˈbʌtər|bơ|We make butter from milk.|Mình làm bơ từ sữa.|🧈
cheese|n|tʃiːz|phô mai|Goat cheese is yummy.|Phô mai sữa dê ngon lắm.|🧀
wool|n|wʊl|len|Sheep give us wool.|Cừu cho chúng mình len.|🧶
honey|n|ˈhʌni|mật ong|Bees make honey.|Ong làm ra mật ong.|🍯
basket|n|ˈbæskɪt|cái giỏ|Put the eggs in the basket.|Bỏ trứng vào giỏ.|
market|n|ˈmɑːrkɪt|chợ|We sell vegetables at the market.|Chúng mình bán rau ở chợ.|🏪
# Bốn mùa ở nông trại|day
spring|n|sprɪŋ|mùa xuân|Farmers plant seeds in spring.|Nông dân gieo hạt vào mùa xuân.|🌸
summer|n|ˈsʌmər|mùa hè|It is hot in summer.|Mùa hè trời nóng.|☀️
autumn|n|ˈɔːtəm|mùa thu|We harvest in autumn.|Chúng mình thu hoạch vào mùa thu.|🍂
winter|n|ˈwɪntər|mùa đông|The animals stay inside in winter.|Mùa đông các con vật ở trong chuồng.|❄️
rain|n|reɪn|mưa|Rain helps the plants grow.|Mưa giúp cây lớn.|🌧️
dry|adj|draɪ|khô hạn|The field is too dry.|Cánh đồng khô quá.|🏜️
season|n|ˈsiːzn|mùa|What season is it?|Bây giờ là mùa gì?|🗓️
weather|n|ˈweðər|thời tiết|Farmers watch the weather.|Nông dân theo dõi thời tiết.|🌦️
# Một ngày ở nông trại|sunset
farmer|n|ˈfɑːrmər|nông dân|The farmer works hard.|Bác nông dân làm việc chăm chỉ.|🧑‍🌾
sunrise|n|ˈsʌnraɪz|bình minh|The rooster crows at sunrise.|Gà trống gáy lúc bình minh.|🌅
boots|n|buːts|đôi ủng|Wear your boots in the mud.|Đi ủng khi lội bùn nhé.|👢
straw hat|n|ˌstrɔː ˈhæt|mũ rơm|Grandpa wears a straw hat.|Ông đội mũ rơm.|👒
sheepdog|n|ˈʃiːpdɔːɡ|chó chăn cừu|The sheepdog watches the sheep.|Chó chăn cừu trông đàn cừu.|🐕
picnic|n|ˈpɪknɪk|chuyến dã ngoại|We have a picnic by the pond.|Chúng mình đi dã ngoại bên ao.|🥪
busy|adj|ˈbɪzi|bận rộn|Farm life is busy.|Cuộc sống ở trại rất bận rộn.|
sunset|n|ˈsʌnset|hoàng hôn|The animals go home at sunset.|Các con vật về chuồng lúc hoàng hôn.|🌇
`);

addTopic('funpark', 'Playground & Theme park', 'Công viên và khu vui chơi', 3, '🎢🎠🎡', `
# Sân chơi|day
playground|n|ˈpleɪɡraʊnd|sân chơi|Let's go to the playground!|Mình ra sân chơi nhé!|🏞️
slide|n|slaɪd|cầu trượt|I go down the slide.|Con trượt xuống cầu trượt.|🛝
swing|n|swɪŋ|xích đu|Push me on the swing, please.|Đẩy xích đu cho con với.|
seesaw|n|ˈsiːsɔː|bập bênh|We play on the seesaw.|Chúng mình chơi bập bênh.|
sandbox|n|ˈsændbɑːks|hố cát|I build a castle in the sandbox.|Con xây lâu đài trong hố cát.|🏖️
monkey bars|n|ˈmʌŋki bɑːrz|xà đu|Can you climb the monkey bars?|Bạn leo được xà đu không?|🐒
climbing frame|n|ˈklaɪmɪŋ freɪm|khung leo trèo|The climbing frame is high.|Khung leo trèo cao lắm.|🪜
bench|n|bentʃ|ghế đá|Grandma sits on the bench.|Bà ngồi trên ghế đá.|🪑
# Khu vui chơi|sunset
theme park|n|ˈθiːm pɑːrk|công viên giải trí|We went to a theme park.|Chúng mình đã đi công viên giải trí.|🎪
roller coaster|n|ˈroʊlər koʊstər|tàu lượn siêu tốc|The roller coaster is so fast!|Tàu lượn siêu tốc nhanh quá!|🎢
Ferris wheel|n|ˈferɪs wiːl|vòng đu quay|We can see the city from the Ferris wheel.|Từ vòng đu quay nhìn thấy cả thành phố.|🎡
merry-go-round|n|ˈmeri ɡoʊ raʊnd|vòng ngựa gỗ|I ride a horse on the merry-go-round.|Con cưỡi ngựa trên vòng ngựa gỗ.|🎠
bumper car|n|ˈbʌmpər kɑːr|xe điện đụng|Bumper cars are so fun!|Xe điện đụng vui quá!|🚗
water slide|n|ˈwɔːtər slaɪd|cầu trượt nước|Splash! Down the water slide!|Ùm! Trượt xuống cầu trượt nước!|💦
haunted house|n|ˌhɔːntɪd ˈhaʊs|nhà ma|The haunted house is scary.|Nhà ma đáng sợ lắm.|👻
ride|n|raɪd|trò chơi cảm giác|Which ride do you like?|Bạn thích trò nào?|🎟️
# Chơi gì nào|day
trampoline|n|ˈtræmpəliːn|đệm nhún|I jump on the trampoline.|Con nhảy trên đệm nhún.|🤸
ball pit|n|ˈbɔːl pɪt|hồ bóng|The ball pit has many colors.|Hồ bóng có nhiều màu.|🔴
bouncy castle|n|ˌbaʊnsi ˈkæsl|lâu đài hơi|Let's jump in the bouncy castle!|Mình nhảy trong lâu đài hơi nhé!|🏰
maze|n|meɪz|mê cung|Can you find the way out of the maze?|Bạn tìm được lối ra khỏi mê cung không?|🧩
tunnel|n|ˈtʌnl|đường hầm|Crawl through the tunnel.|Bò qua đường hầm.|🕳️
splash pad|n|ˈsplæʃ pæd|sân phun nước|Kids play at the splash pad.|Các bạn nhỏ chơi ở sân phun nước.|💧
zip line|n|ˈzɪp laɪn|đu dây|The zip line goes so fast!|Đu dây đi nhanh quá!|
face painting|n|ˈfeɪs peɪntɪŋ|vẽ mặt|I want a tiger face painting.|Con muốn được vẽ mặt hổ.|🎨
# Vận động khi chơi|day
climb|v|klaɪm|leo, trèo|I climb up the ladder.|Con leo lên thang.|🧗
go down|phr|ˌɡoʊ ˈdaʊn|đi xuống|Go down the slide slowly.|Trượt xuống từ từ nhé.|⬇️
push|v|pʊʃ|đẩy|Can you push me, please?|Bạn đẩy mình với?|🫸
jump|v|dʒʌmp|nhảy|Jump, jump, jump!|Nhảy, nhảy, nhảy!|🦘
spin|v|spɪn|quay vòng|The teacups spin around.|Những chiếc tách quay vòng vòng.|🌀
crawl|v|krɔːl|bò|Babies crawl on the floor.|Em bé bò trên sàn.|👶
hold on|phr|ˌhoʊld ˈɑːn|bám chặt|Hold on tight!|Bám chặt vào nhé!|✊
take turns|phr|ˌteɪk ˈtɜːrnz|lần lượt|Let's take turns on the swing.|Mình lần lượt chơi xích đu nhé.|🔄
# Mua vé, xếp hàng|sunset
ticket|n|ˈtɪkɪt|vé|Two tickets, please.|Cho cháu hai vé ạ.|🎫
line|n|laɪn|hàng người xếp|Wait in line, please.|Xin hãy xếp hàng.|🧍
wait|v|weɪt|chờ|We wait for our turn.|Chúng mình chờ đến lượt.|⏳
turn|n|tɜːrn|lượt|It's my turn!|Đến lượt con rồi!|☝️
height|n|haɪt|chiều cao|Check your height first.|Đo chiều cao trước đã.|📏
tall enough|phr|ˌtɔːl ɪˈnʌf|đủ cao|Am I tall enough for this ride?|Con có đủ cao để chơi trò này không?|
wristband|n|ˈrɪstbænd|vòng đeo tay|Show your wristband.|Cho xem vòng đeo tay nhé.|
map|n|mæp|bản đồ|Let's look at the park map.|Mình xem bản đồ công viên nhé.|🗺️
# Ăn vặt ở công viên|room
cotton candy|n|ˌkɑːtn ˈkændi|kẹo bông gòn|Pink cotton candy, please!|Cho con kẹo bông màu hồng!|
popcorn|n|ˈpɑːpkɔːrn|bỏng ngô|I share my popcorn.|Con chia bỏng ngô cho bạn.|🍿
ice cream|n|ˌaɪs ˈkriːm|kem|My ice cream is melting!|Kem của con đang chảy!|🍦
hot dog|n|ˈhɑːt dɔːɡ|bánh mì xúc xích|Dad buys a hot dog.|Ba mua một bánh mì xúc xích.|🌭
lemonade|n|ˌleməˈneɪd|nước chanh|A cold lemonade is nice.|Một ly nước chanh mát thật tuyệt.|🍋
pretzel|n|ˈpretsl|bánh quy xoắn|The pretzel is salty.|Bánh quy xoắn mặn mặn.|🥨
candy apple|n|ˌkændi ˈæpl|táo bọc đường|I want a red candy apple.|Con muốn một quả táo bọc đường đỏ.|🍎
snack stand|n|ˈsnæk stænd|quầy ăn vặt|Let's go to the snack stand.|Mình ra quầy ăn vặt nhé.|🏪
# Thú vui khác|sunset
balloon|n|bəˈluːn|bóng bay|Hold your balloon tight.|Cầm chặt bóng bay nhé.|🎈
prize|n|praɪz|giải thưởng|I won a prize!|Con thắng một giải thưởng!|🏆
stuffed animal|n|ˌstʌft ˈænɪml|thú nhồi bông|The prize is a stuffed animal.|Giải thưởng là một con thú nhồi bông.|🧸
game booth|n|ˈɡeɪm buːθ|gian trò chơi|Throw the ball at the game booth.|Ném bóng ở gian trò chơi.|🎯
magic show|n|ˈmædʒɪk ʃoʊ|buổi ảo thuật|The magic show starts at three.|Buổi ảo thuật bắt đầu lúc ba giờ.|🎩
clown|n|klaʊn|chú hề|The clown makes us laugh.|Chú hề làm chúng mình cười.|🤡
parade|n|pəˈreɪd|đoàn diễu hành|Look at the parade!|Nhìn đoàn diễu hành kìa!|🎉
fireworks|n|ˈfaɪərwɜːrks|pháo hoa|We watch the fireworks at night.|Tối chúng mình xem pháo hoa.|🎆
# Giữ an toàn|day
careful|adj|ˈkerfl|cẩn thận|Be careful on the stairs.|Cẩn thận ở cầu thang nhé.|⚠️
safety bar|n|ˈseɪfti bɑːr|thanh chắn an toàn|Pull down the safety bar.|Kéo thanh chắn an toàn xuống.|
lost|adj|lɔːst|bị lạc|I'm lost. Can you help me?|Con bị lạc. Cô giúp con được không?|😟
hold hands|phr|ˌhoʊld ˈhændz|nắm tay|Hold my hand in the crowd.|Nắm tay mẹ ở chỗ đông người nhé.|🤝
stay close|phr|ˌsteɪ ˈkloʊs|ở gần|Stay close to me.|Ở gần mẹ nhé.|👨‍👧
meeting point|n|ˈmiːtɪŋ pɔɪnt|điểm hẹn|Meet me at the meeting point.|Gặp mẹ ở điểm hẹn nhé.|📍
first aid|n|ˌfɜːrst ˈeɪd|sơ cứu|The first aid room is over there.|Phòng sơ cứu ở đằng kia.|⛑️
sunhat|n|ˈsʌnhæt|mũ che nắng|Wear your sunhat.|Đội mũ che nắng vào.|👒
# Cảm giác khi chơi|sunset
fun|adj|fʌn|vui|This is so much fun!|Vui quá đi!|😄
exciting|adj|ɪkˈsaɪtɪŋ|hồi hộp, thú vị|The roller coaster is exciting.|Tàu lượn thật hồi hộp.|🤩
scared|adj|skerd|sợ|I'm a little scared.|Con hơi sợ.|😨
dizzy|adj|ˈdɪzi|chóng mặt|I feel dizzy after spinning.|Quay xong con thấy chóng mặt.|😵‍💫
brave|adj|breɪv|dũng cảm|You are so brave!|Con dũng cảm quá!|🦁
tired|adj|ˈtaɪərd|mệt|I'm tired. Let's go home.|Con mệt rồi. Mình về nhà thôi.|🥱
again|adv|əˈɡen|lần nữa|Again! Again!|Nữa! Nữa đi!|🔁
best day|phr|ˌbest ˈdeɪ|ngày tuyệt nhất|Today is the best day ever!|Hôm nay là ngày tuyệt nhất!|🌟
# Ở công viên|forest
park|n|pɑːrk|công viên|We have a picnic in the park.|Chúng mình đi dã ngoại ở công viên.|🌳
kite|n|kaɪt|con diều|My kite flies high.|Diều của con bay cao.|🪁
bubbles|n|ˈbʌblz|bong bóng xà phòng|Let's blow bubbles!|Mình thổi bong bóng nhé!|🫧
paddle boat|n|ˈpædl boʊt|thuyền đạp vịt|Let's ride a paddle boat on the lake.|Mình đi thuyền đạp vịt trên hồ nhé.|🚣
scooter|n|ˈskuːtər|xe trượt scooter|I ride my scooter in the park.|Con đi xe trượt ở công viên.|🛴
picnic blanket|n|ˈpɪknɪk blæŋkɪt|thảm dã ngoại|Sit on the picnic blanket.|Ngồi lên thảm dã ngoại nào.|🧺
fountain|n|ˈfaʊntn|đài phun nước|Throw a coin in the fountain.|Thả đồng xu vào đài phun nước.|⛲
squirrel|n|ˈskwɜːrəl|con sóc|A squirrel runs up the tree.|Con sóc chạy lên cây.|🐿️
`);

/* ---------- Từ bổ sung cho các chủ đề cũ ---------- */
moreWords('people', `
# Gia đình nhỏ
mom|n|mɑːm|mẹ|Mom, I love you!|Mẹ ơi, con yêu mẹ!|🤱
dad|n|dæd|ba, bố|Dad reads me a story.|Ba đọc truyện cho con.|👨‍🍼
# Họ hàng
grandma|n|ˈɡrænmɑː|bà|Grandma cooks the best soup.|Bà nấu canh ngon nhất.|
grandpa|n|ˈɡrænpɑː|ông|Grandpa tells funny stories.|Ông kể chuyện vui.|
`);
moreWords('kitchen', `
# Việc trong bếp
stir|v|stɜːr|khuấy|Stir the soup slowly.|Khuấy canh từ từ.|
chop|v|tʃɑːp|thái, băm|Mom chops the onions.|Mẹ thái hành.|
bake|v|beɪk|nướng bánh|Let's bake a cake!|Mình nướng bánh nhé!|🧁
`);
moreWords('plants', `
# Trồng cây
plant|v|plænt|trồng|Let's plant a tree.|Mình cùng trồng cây nhé.|🌱
watering can|n|ˈwɔːtərɪŋ kæn|bình tưới|Fill the watering can.|Đổ đầy bình tưới.|
`);
moreWords('geography', `
# Biển cả
sandcastle|n|ˈsændkæsl|lâu đài cát|We build a sandcastle on the beach.|Chúng mình xây lâu đài cát trên bãi biển.|🏰
seaweed|n|ˈsiːwiːd|rong biển|Seaweed grows in the sea.|Rong biển mọc dưới biển.|
coral|n|ˈkɔːrəl|san hô|Fish swim around the coral.|Cá bơi quanh rạn san hô.|🪸
# Vùng đất
iceberg|n|ˈaɪsbɜːrɡ|tảng băng trôi|The iceberg is huge.|Tảng băng trôi rất lớn.|🧊
# Hành tinh
Neptune|n|ˈneptuːn|sao Hải Vương|Neptune is very cold.|Sao Hải Vương rất lạnh.|
Uranus|n|ˈjʊrənəs|sao Thiên Vương|Uranus is blue-green.|Sao Thiên Vương màu xanh lục lam.|
`);
moreWords('stories', `
# Nhân vật trong truyện
superhero|n|ˈsuːpərhɪroʊ|siêu anh hùng|The superhero can fly.|Siêu anh hùng biết bay.|
`);
moreWords('hobbies', `
# Ngoài trời
campfire|n|ˈkæmpfaɪər|lửa trại|We sing around the campfire.|Chúng mình hát quanh lửa trại.|🔥
`);
moreWords('festivals', `
# Tiệc sinh nhật
present|n|ˈpreznt|món quà|Open your present!|Con mở quà đi!|
birthday cake|n|ˈbɜːrθdeɪ keɪk|bánh sinh nhật|Blow out the candles on the birthday cake!|Thổi nến trên bánh sinh nhật nào!|
`);
moreWords('food', `
# Rau củ khác
lettuce|n|ˈletɪs|xà lách|Rabbits like lettuce.|Thỏ thích xà lách.|
`);
moreWords('school', `
# Chữ và câu
vowel|n|ˈvaʊəl|nguyên âm|A, E, I, O, U are vowels.|A, E, I, O, U là nguyên âm.|
capital letter|n|ˌkæpɪtl ˈletər|chữ in hoa|Start with a capital letter.|Bắt đầu bằng chữ in hoa.|
`);
moreWords('places', `
# Mua sắm
toy store|n|ˈtɔɪ stɔːr|cửa hàng đồ chơi|Let's go to the toy store.|Mình đi cửa hàng đồ chơi nhé.|🧸
flower shop|n|ˈflaʊər ʃɑːp|cửa hàng hoa|Dad buys roses at the flower shop.|Ba mua hoa hồng ở cửa hàng hoa.|💐
# Ăn uống
noodle shop|n|ˈnuːdl ʃɑːp|quán phở, quán mì|We eat pho at the noodle shop.|Chúng mình ăn phở ở quán.|
bubble tea shop|n|ˈbʌbl tiː ʃɑːp|quán trà sữa|My sister likes the bubble tea shop.|Chị con thích quán trà sữa.|🧋
# Nơi vui chơi
aquarium|n|əˈkweriəm|thủy cung|We saw sharks at the aquarium.|Chúng mình xem cá mập ở thủy cung.|🐠
water park|n|ˈwɔːtər pɑːrk|công viên nước|The water park is fun in summer.|Mùa hè đi công viên nước vui lắm.|🛟
`);
moreWords('countries', `
# Châu lục
Oceania|n|ˌoʊʃiˈæniə|châu Đại Dương|Australia is in Oceania.|Úc nằm ở châu Đại Dương.|
# Ngôn ngữ và người
German|n|ˈdʒɜːrmən|tiếng Đức|He speaks German.|Anh ấy nói tiếng Đức.|
Spanish|n|ˈspænɪʃ|tiếng Tây Ban Nha|"Hola" means hello in Spanish.|"Hola" là "xin chào" trong tiếng Tây Ban Nha.|
`);
moreWords('vehicles', `
# Trên trời
spaceship|n|ˈspeɪsʃɪp|tàu vũ trụ|The spaceship flies to the moon.|Tàu vũ trụ bay lên mặt trăng.|🛸
jet|n|dʒet|máy bay phản lực|The jet is very loud.|Máy bay phản lực rất ồn.|
`);
moreWords('materials', `
# Chất liệu thường gặp
ice|n|aɪs|nước đá|Ice is cold and hard.|Nước đá vừa lạnh vừa cứng.|🧊
chalk|n|tʃɔːk|phấn|Write with chalk on the board.|Viết bằng phấn lên bảng.|
`);
moreWords('personal', `
# Tắm gội
rubber duck|n|ˌrʌbər ˈdʌk|vịt cao su|My rubber duck floats in the bath.|Con vịt cao su nổi trong bồn tắm.|🦆
# Đồ cho bé
rattle|n|ˈrætl|cái lúc lắc|The baby shakes the rattle.|Em bé lắc cái lúc lắc.|🪇
crib|n|krɪb|cũi em bé|The baby sleeps in the crib.|Em bé ngủ trong cũi.|
`);
moreWords('jobs', `
# Chăm sóc sức khỏe và pháp luật
zookeeper|n|ˈzuːkiːpər|người chăm sóc thú|The zookeeper feeds the lions.|Người chăm sóc thú cho sư tử ăn.|
`);
moreWords('wildlife', `
# Côn trùng
spider web|n|ˈspaɪdər web|mạng nhện|The spider web is wet.|Mạng nhện ướt sương.|🕸️
beehive|n|ˈbiːhaɪv|tổ ong|Don't touch the beehive!|Đừng chạm vào tổ ong!|
`);
