// Bốn chủ đề khởi đầu và truyện mở đầu của mỗi chủ đề. Từ vựng và các truyện còn lại nằm trong units.js.
// 35 chủ đề từ vựng khác nằm trong thư mục words/.
const TOPICS = [
  {
    id: 'animals', en: 'Animals', vi: 'Động vật', cover: ['dog', 'cat', 'duck'],
    story: {
      en: 'Where is the cat?', vi: 'Chú mèo ở đâu?',
      pages: [
        { t: 'Moo looks for the cat.', vi: 'Moo đi tìm chú mèo.', bg: 'day', s: [['moo', 150, 118, 100]] },
        { t: 'Is the cat with the dog? No!', vi: 'Mèo ở cùng chó à? Không phải!', bg: 'day', s: [['moo', 70, 118, 100], ['dog', 235, 125, 90]] },
        { t: 'Is the cat with the duck? No!', vi: 'Mèo ở cùng vịt à? Không phải!', bg: 'river', s: [['moo', 45, 90, 95], ['duck', 240, 140, 85]] },
        { t: 'Look! A bird is in the tree.', vi: 'Nhìn kìa! Có con chim trên cây.', bg: 'day', s: [['tree', 190, 18, 195], ['bird', 235, 40, 55], ['moo', 60, 120, 100]] },
        { t: 'The cat is in the tree, too!', vi: 'Chú mèo cũng ở trên cây!', bg: 'day', s: [['tree', 190, 18, 195], ['bird', 222, 32, 50], ['cat', 280, 58, 66], ['moo:happy', 60, 120, 100]] }
      ],
      ask: { q: 'Where is the cat?', vi: 'Chú mèo ở đâu?', o: ['house', 'tree', 'boat'], a: 'tree' }
    }
  },
  {
    id: 'fruits', en: 'Food', vi: 'Món ngon', cover: ['mango', 'apple', 'grapes'],
    story: {
      en: 'Moo is hungry', vi: 'Moo đói bụng',
      pages: [
        { t: 'Moo is hungry.', vi: 'Moo đói bụng rồi.', bg: 'day', s: [['moo', 150, 115, 105]] },
        { t: 'Moo eats an apple. Yum!', vi: 'Moo ăn một quả táo. Ngon quá!', bg: 'day', s: [['moo:happy', 80, 115, 105], ['apple', 225, 140, 72]] },
        { t: 'Moo eats a banana. Yum, yum!', vi: 'Moo ăn một quả chuối. Ngon, ngon!', bg: 'day', s: [['moo:happy', 80, 115, 105], ['banana', 220, 132, 82]] },
        { t: 'Moo eats a big mango.', vi: 'Moo ăn một quả xoài to.', bg: 'day', s: [['moo:happy', 60, 115, 105], ['mango', 200, 92, 130]] },
        { t: 'Now Moo is full. Good night, Moo!', vi: 'Giờ thì Moo no rồi. Chúc Moo ngủ ngon!', bg: 'night', s: [['moon', 290, 18, 66], ['moo:sleep', 150, 115, 105]] }
      ],
      ask: { q: 'What does Moo eat first?', vi: 'Moo ăn gì đầu tiên?', o: ['banana', 'mango', 'apple'], a: 'apple' }
    }
  },
  {
    id: 'colors', en: 'Colors and things', vi: 'Màu sắc và đồ vật', cover: ['blue', 'red', 'yellow'],
    story: {
      en: 'Moo paints a house', vi: 'Moo sơn nhà',
      pages: [
        { t: 'Moo has a white house.', vi: 'Moo có một ngôi nhà trắng.', bg: 'day', s: [['house:white', 185, 50, 165], ['moo', 60, 118, 100]] },
        { t: 'Moo paints the door red.', vi: 'Moo sơn cánh cửa màu đỏ.', bg: 'day', s: [['house:door', 185, 50, 165], ['moo', 60, 118, 100], ['red', 20, 178, 46]] },
        { t: 'Moo paints the roof blue.', vi: 'Moo sơn mái nhà màu xanh dương.', bg: 'day', s: [['house:roof', 185, 50, 165], ['moo', 60, 118, 100], ['blue', 20, 178, 46]] },
        { t: 'Moo paints the walls yellow.', vi: 'Moo sơn tường màu vàng.', bg: 'day', s: [['house:all', 185, 50, 165], ['moo', 60, 118, 100], ['yellow', 20, 178, 46]] },
        { t: 'What a happy house!', vi: 'Ngôi nhà vui quá!', bg: 'day', s: [['house:all', 185, 50, 165], ['moo:happy', 60, 118, 100], ['bird', 330, 60, 48]] }
      ],
      ask: { q: 'What color is the roof?', vi: 'Mái nhà màu gì?', o: ['blue', 'red', 'green'], a: 'blue' }
    }
  },
  {
    id: 'nature', en: 'Around me', vi: 'Quanh em', cover: ['tree', 'house', 'sun'],
    story: {
      en: 'Good night, river', vi: 'Dòng sông ngủ ngon',
      pages: [
        { t: 'The sun is up. Moo gets in the boat.', vi: 'Mặt trời lên. Moo bước vào thuyền.', bg: 'river', s: [['sun', 290, 12, 70], ['moo', 146, 124, 88], ['boat:row', 115, 108, 150]] },
        { t: 'The boat goes past a tree.', vi: 'Thuyền đi ngang một cái cây.', bg: 'river', s: [['tree', 255, 20, 140], ['moo', 81, 124, 88], ['boat:row', 50, 108, 150]] },
        { t: 'The boat goes past a house.', vi: 'Thuyền đi ngang một ngôi nhà.', bg: 'river', s: [['house', 30, 38, 120], ['moo:happy', 221, 124, 88], ['boat:row', 190, 108, 150]] },
        { t: 'The sun goes down. Hello, moon!', vi: 'Mặt trời lặn. Chào mặt trăng!', bg: 'nightriver', s: [['moon', 280, 14, 74], ['moo', 106, 124, 88], ['boat:row', 75, 108, 150]] },
        { t: 'One star, two stars, three stars. Good night!', vi: 'Một ngôi sao, hai ngôi sao, ba ngôi sao. Chúc ngủ ngon!', bg: 'nightriver', s: [['star', 60, 26, 42], ['star', 180, 12, 42], ['star', 300, 34, 42], ['moo:sleep', 146, 124, 88], ['boat:row', 115, 108, 150]] }
      ],
      ask: { q: 'What does Moo see at night?', vi: 'Buổi tối Moo thấy gì?', o: ['sun', 'moon', 'house'], a: 'moon' }
    }
  }
];

// Ba nhóm tuổi. Muốn chỉnh độ khó thì sửa số ở đây.
// pop: số bong bóng; speed: tốc độ rơi/bay; twin: lật thẻ hình với hình; ghost: hiện sẵn chữ mờ khi đánh vần;
// extra: số chữ cái gây nhiễu; spell: số cây cầu; rate: tốc độ giọng đọc.
const AGES = [
  { id: 'a3', vi: '3–4 tuổi', note: 'Nhìn và nghe, chưa cần biết chữ', size: 62, pop: 3, speed: .7, twin: true, ghost: true, extra: 0, spell: 3, rate: .6 },
  { id: 'a5', vi: '5–6 tuổi', note: 'Bắt đầu đọc và đánh vần', size: 80, pop: 4, speed: 1, extra: 2, spell: 5, rate: .8 },
  { id: 'a7', vi: '7–9 tuổi', note: 'Đánh vần nhanh hơn và xếp câu', size: 100, pop: 5, speed: 1.35, extra: 4, spell: 6, rate: .95 }
];

// Các hoạt động. how: cách chơi; small: cách chơi cho bé 3–4 tuổi nếu khác.
const ACTS = [
  { id: 'learn', vi: 'Học từ mới', art: 'cards' },
  { id: 'story', vi: 'Truyện', art: 'bookIcon' },
  { id: 'pop', vi: 'Chọc bong bóng', art: 'a:bubble', how: 'Xem đề bài rồi chọc đúng bong bóng trước khi nó bay đi.' },
  { id: 'shadow', vi: 'Đoán bóng', art: 'e:🔦', how: 'Mỗi cái bóng là của hình nào? Chạm hình, rồi chạm bóng của nó.' },
  { id: 'match', vi: 'Lật thẻ', art: 'pair', how: 'Lật hai thẻ: một thẻ hình, một thẻ chữ. Ghép cho đúng đôi.', small: 'Lật hai thẻ để tìm hai hình giống nhau.' },
  { id: 'mole', vi: 'Trốn tìm', art: 'e:🐹', how: 'Các bạn ló ra khỏi hang rồi trốn ngay. Chạm nhanh vào đúng bạn nhé.' },
  { id: 'puzzle', vi: 'Ghép tranh', art: 'e:🧩', how: 'Chạm hai mảnh để đổi chỗ cho nhau, đến khi bức tranh hoàn chỉnh.' },
  { id: 'find', vi: 'Tìm trong tranh', art: 'e:🔍', how: 'Bức tranh rất đông vui. Tìm cho đủ số lượng nhé.' },
  { id: 'catch', vi: 'Hứng quà', art: 'a:basket', how: 'Kéo Moo sang trái, sang phải để hứng đúng món. Trên máy tính có thể dùng phím mũi tên.' },
  { id: 'gone', vi: 'Ai biến mất?', art: 'e:🎩', how: 'Nhìn kỹ và nhớ hết các hình. Màn đóng lại, một hình sẽ biến mất!' },
  { id: 'run', vi: 'Moo chạy đua', art: 'e:🏃', how: 'Chạm vào làn đường để Moo chạy qua cổng đúng. Trên máy tính có thể dùng phím mũi tên.' },
  { id: 'maze', vi: 'Mê cung', art: 'e:🧭', how: 'Dắt Moo đi qua hàng rào tới đúng hình. Vuốt, bấm nút hoặc dùng phím mũi tên.' },
  { id: 'fish', vi: 'Câu cá', art: 'e:🎣', how: 'Chạm vào chỗ muốn thả câu. Canh đúng lúc con cá cần tìm bơi qua!' },
  { id: 'truth', vi: 'Đúng hay sai', art: 'e:⚖️', how: 'Từ tiếng Anh có đúng với hình không? Chọn Đúng hoặc Sai.' },
  { id: 'simon', vi: 'Đèn lồng trí nhớ', art: 'e:🏮', how: 'Đèn lồng sáng lên theo thứ tự. Nhớ rồi chạm lại đúng thứ tự đó.' },
  { id: 'sling', vi: 'Bắn ná', art: 'e:🎯', how: 'Kéo xuống rồi thả để bắn, hoặc chạm thẳng vào mục tiêu. Bắn đúng hình nhé!' },
  { id: 'spell', vi: 'Xây cầu chữ', art: 'bridgeIcon', how: 'Chạm các chữ cái theo đúng thứ tự để xây cầu cho Moo qua sông.', small: 'Trên cầu có chữ mờ. Chạm chữ cái giống như vậy để xây cầu cho Moo.' },
  { id: 'frog', vi: 'Ếch qua sông', art: 'e:🐸', how: 'Mỗi lần nhảy, chọn lá sen có chữ cái tiếp theo của từ.' },
  { id: 'snake', vi: 'Rồng rắn lên mây', art: 'e:🐲', how: 'Lái rồng ăn các chữ cái theo đúng thứ tự. Vuốt, bấm nút hoặc dùng phím mũi tên.' },
  { id: 'search', vi: 'Tìm chữ', art: 'e:🔎', how: 'Từ nằm ngang, dọc, có khi chéo. Kéo từ chữ đầu đến chữ cuối để khoanh lại.' },
  { id: 'order', vi: 'Xếp câu', art: 'chips', how: 'Đọc nghĩa tiếng Việt rồi chạm các từ theo đúng thứ tự để thành câu tiếng Anh.' },
  { id: 'read', vi: 'Đọc câu cùng Moo', art: 'bookIcon' },
  { id: 'bingo', vi: 'Lô tô', art: 'e:🎱', how: 'Nghe từ rồi đánh dấu đúng ô. Đủ một hàng ngang, dọc hoặc chéo là được điểm!' },
  { id: 'sort', vi: 'Về đúng nhà', art: 'e:🏘️', how: 'Mỗi từ thuộc một ngôi nhà. Chạm vào nhà, hoặc gạt từ sang trái, sang phải.' },
  { id: 'tower', vi: 'Xây tháp', art: 'e:🏗️', how: 'Chọn đúng để có viên gạch. Gạch đung đưa trên cần cẩu, canh đúng lúc rồi thả xuống!' },
  { id: 'hang', vi: 'Khinh khí cầu', art: 'e:🎈', how: 'Đoán từng chữ cái của từ. Mỗi lần sai, một quả bóng nổ. Giữ cho Moo bay nhé!' },
  { id: 'gap', vi: 'Điền từ', art: 'e:✏️', how: 'Câu tiếng Anh bị thiếu một từ. Đọc nghĩa rồi chọn từ đúng để điền vào.' },
  { id: 'link', vi: 'Nối dây', art: 'e:🪢', how: 'Chạm một từ bên trái, rồi chạm hình hoặc nghĩa của nó bên phải để nối dây.', small: 'Chạm loa để nghe, rồi chạm vào hình đúng để nối dây.' },
  { id: 'drum', vi: 'Nhịp trống', art: 'e:🥁', how: 'Các từ chạy vào vòng tròn theo nhịp. Đánh trống đúng lúc từ cần tìm nằm trong vòng!' },
  { id: 'torch', vi: 'Hang tối', art: 'e:🕯️', how: 'Trong hang tối om. Rê ngón tay để rọi đèn, tìm và chạm vào đúng đồ vật.' },
  { id: 'goal', vi: 'Sút bóng', art: 'e:⚽', how: 'Chạm vào khung thành có từ đúng để sút. Canh lúc thủ môn chạy ra chỗ khác nhé!' },
  { id: 'feed', vi: 'Cho quái vật ăn', art: 'e:👾', how: 'Bạn quái vật đói lắm! Kéo đúng món vào miệng bạn ấy, hoặc chạm vào món đó.' },
  { id: 'mystery', vi: 'Bức tranh bí ẩn', art: 'e:🖼️', how: 'Mỗi câu đúng mở một ô của bức tranh. Đoán được tranh vẽ gì càng sớm càng giỏi!' },
  { id: 'wheel', vi: 'Vòng chữ', art: 'e:🎡', how: 'Vuốt qua các chữ cái theo đúng thứ tự để ghép thành từ. Chạm từng chữ cũng được.' },
  { id: 'cross', vi: 'Ô chữ', art: 'e:🔠', how: 'Chọn một gợi ý, rồi bấm các chữ cái để điền từ vào ô chữ. Các từ cắt nhau nên dùng chung chữ!' },
  { id: 'letter', vi: 'Chữ còn thiếu', art: 'e:🔤', how: 'Từ bị mất một chữ cái. Nhìn hình, nghe từ rồi chọn chữ còn thiếu.' },
  { id: 'train', vi: 'Toa tàu chữ', art: 'e:🚂', how: 'Các toa tàu bị xếp lộn xộn. Chạm hai toa để đổi chỗ cho đến khi thành từ đúng.' },
  { id: 'fly', vi: 'Bay qua cổng', art: 'e:🪁', how: 'Chạm màn hình để Moo bay lên, thả tay để Moo hạ xuống. Bay qua cổng có từ đúng!' },
  { id: 'cups', vi: 'Úp ly', art: 'e:🥤', how: 'Nhớ ly nào giấu từ cần tìm. Các ly sẽ đổi chỗ thật nhanh, nhìn theo rồi chạm đúng ly!' },
  { id: 'dice', vi: 'Cờ thang', art: 'e:🎲', how: 'Trả lời đúng thì được đổ xúc xắc. Moo đi trên bàn cờ, gặp thang thì leo lên. Về đích là thắng!' },
  { id: 'duel', vi: 'Thi tài hai bạn', art: 'e:🤝', how: 'Hai bạn chơi chung một máy: mỗi bạn một nửa màn hình. Ai chạm đúng trước được một điểm!' },
  { id: 'write', vi: 'Nghe viết', art: 'e:📝', how: 'Nghe Moo đọc một từ rồi gõ lại từng chữ cái. Gõ sai thì Moo giữ lại các chữ đúng.' },
  { id: 'lock', vi: 'Ổ khóa chữ', art: 'e:🔐', how: 'Xoay từng bánh chữ cho đúng từ của hình, rồi bấm Mở khóa.' },
  { id: 'scratch', vi: 'Cào thẻ', art: 'e:🪙', how: 'Dùng ngón tay cào lớp bạc để xem hình bên dưới. Đoán được rồi thì chọn ngay!', small: 'Dùng ngón tay cào lớp bạc để xem hình, rồi chạm vào hình giống vậy.' },
  { id: 'zoom', vi: 'Phóng to thu nhỏ', art: 'e:🔭', how: 'Hình được phóng thật to rồi nhỏ dần. Nhìn ra là hình gì thì chọn ngay, càng sớm càng giỏi!' },
  { id: 'flash', vi: 'Chớp mắt', art: 'e:📸', how: 'Vài hình lóe lên rồi biến mất. Nhớ thật kỹ rồi chọn lại đủ các hình vừa thấy.' },
  { id: 'firefly', vi: 'Bắt đom đóm', art: 'e:🪲', how: 'Đom đóm bay khắp nơi trong đêm. Chạm đúng con đom đóm mang từ cần tìm!' },
  { id: 'rocket', vi: 'Phóng tên lửa', art: 'e:🚀', how: 'Trả lời trước khi ngòi cháy hết. Mỗi câu đúng đổ thêm nhiên liệu, đủ là tên lửa bay!' },
  { id: 'conveyor', vi: 'Băng chuyền', art: 'e:📦', how: 'Các món chạy trên băng chuyền. Kéo đúng món vào thùng, hoặc chạm vào nó.' },
  { id: 'spot', vi: 'Tìm điểm khác', art: 'e:🧐', how: 'Hai bức tranh khác nhau đúng một ô. Tìm ra ô đó rồi gọi tên hình.', small: 'Hai bức tranh khác nhau đúng một ô. Bé tìm ra không?' },
  { id: 'label', vi: 'Dán nhãn', art: 'e:🏷️', how: 'Kéo nhãn tên dán vào đúng hình. Có thể chạm nhãn rồi chạm hình.' },
  { id: 'rain', vi: 'Mưa chữ cái', art: 'e:🌧️', how: 'Chữ cái rơi như mưa. Kéo Moo hứng các chữ theo đúng thứ tự của từ.' },
  { id: 'pot', vi: 'Đập niêu', art: 'e:🏺', how: 'Cây gậy lướt qua lại dưới các niêu. Bấm Đập đúng lúc gậy ở dưới niêu có từ cần tìm!' },
  { id: 'bowling', vi: 'Bowling', art: 'e:🎳', how: 'Kéo quả bóng sang trái, sang phải rồi thả tay để lăn vào đúng ki. Trên máy tính dùng phím mũi tên và phím cách.' },
  { id: 'market', vi: 'Đi chợ', art: 'e:🛒', how: 'Đọc danh sách đi chợ rồi lấy đủ các món trên kệ. Đừng lấy nhầm nhé!', small: 'Chạm loa để nghe danh sách, rồi lấy đủ các món trên kệ.' },
  { id: 'initial', vi: 'Chữ cái đầu', art: 'e:🧺', how: 'Nghe tên hình rồi thả vào giỏ có chữ cái đầu tiên của từ.' },
  { id: 'count', vi: 'Đếm số', art: 'e:🔢', how: 'Đếm xem có bao nhiêu hình rồi chọn số bằng tiếng Anh.', small: 'Đếm xem có bao nhiêu hình rồi chọn số. Moo sẽ đọc số bằng tiếng Anh.' },
  { id: 'hop', vi: 'Nhảy lò cò', art: 'e:🦘', how: 'Nghe Moo đọc mấy từ, nhớ thứ tự rồi nhảy vào các ô cho đúng.', small: 'Nhìn các hình hiện lên theo thứ tự, rồi nhảy vào các ô cho đúng.' },
  { id: 'climb', vi: 'Nước dâng', art: 'e:🌊', how: 'Nước đang dâng lên! Trả lời đúng để Moo leo cao hơn mực nước.' },
  { id: 'swipe', vi: 'Quẹt thẻ', art: 'e:👉', how: 'Hình và chữ có khớp nhau không? Quẹt phải nếu Đúng, quẹt trái nếu Sai.', small: 'Nghe Moo đọc tên hình. Đúng thì quẹt phải, sai thì quẹt trái.' },
  { id: 'domino', vi: 'Đô-mi-nô', art: 'e:🁫', how: 'Nối quân đô-mi-nô: chọn quân có chữ đúng với hình ở cuối hàng.' },
  { id: 'tictac', vi: 'Cờ ca-rô', art: 'e:❌', how: 'Chơi cờ ca-rô với Moo. Chạm đúng ô có hình của từ để đánh dấu. Ba ô thẳng hàng là thắng!' },
  { id: 'where', vi: 'Nhớ vị trí', art: 'e:🗂️', how: 'Nhìn thật kỹ các hình trước khi úp lại, rồi chạm đúng chỗ của từ được hỏi.' },
  { id: 'spinner', vi: 'Vòng quay', art: 'e:🎡', how: 'Vòng quay đang quay. Bấm Dừng để kim chỉ đúng ô có từ cần tìm!' },
  { id: 'paint', vi: 'Tô màu', art: 'e:🎨', how: 'Đọc hoặc nghe tên màu tiếng Anh rồi chọn màu để tô bức tranh.', small: 'Nghe Moo nói tên màu bằng tiếng Anh rồi chọn màu để tô tranh.' },
  { id: 'trace', vi: 'Tô chữ', art: 'e:✍️', how: 'Dùng ngón tay tô theo nét chữ cái mờ. Tô kín chữ là sang chữ tiếp theo.' },
  { id: 'garden', vi: 'Tưới cây', art: 'e:🌱', how: 'Kéo giọt nước vào chậu có đúng từ. Tưới nhiều lần cây sẽ nở hoa!' },
  { id: 'allof', vi: 'Tìm tất cả', art: 'e:👀', how: 'Từ cần tìm nằm ở nhiều ô. Chạm hết các ô đó nhé!' },
  { id: 'photo', vi: 'Chụp ảnh', art: 'e:📷', how: 'Kéo khung máy ảnh tới đúng con vật hay đồ vật rồi bấm Chụp.' },
  { id: 'vowel', vi: 'Điền nguyên âm', art: 'e:🅰️', how: 'Từ bị mất các nguyên âm. Chọn a, e, i, o hoặc u để điền vào chỗ trống.' },
  { id: 'ears', vi: 'Đếm tiếng', art: 'e:👂', how: 'Moo đọc một dãy từ. Đếm xem từ cần tìm xuất hiện mấy lần.' },
  { id: 'halves', vi: 'Nửa kia', art: 'e:✂️', how: 'Bức hình bị cắt đôi. Tìm nửa còn lại cho đúng.' },
  { id: 'show', vi: 'Đố vui truyền hình', art: 'e:📺', how: 'Trả lời để leo thang điểm. Mỗi ván có một lần 50:50 và một lần Hỏi Moo.' },
  { id: 'typefall', vi: 'Gõ chữ rơi', art: 'e:⌨️', how: 'Các từ rơi từ trên trời xuống. Gõ thật nhanh từng từ trước khi nó chạm đất!' },
  { id: 'snap', vi: 'Snap!', art: 'e:👏', how: 'Thẻ lật liên tục. Bấm Snap ngay khi thẻ đúng với từ cần tìm!' },
  { id: 'echo', vi: 'Cặp tiếng', art: 'e:🔊', how: 'Lật thẻ để nghe. Tìm hai thẻ đọc cùng một từ, như lật thẻ nhưng bằng tai!' },
  { id: 'caps', vi: 'Chữ in hoa', art: 'e:🔠', how: 'Từ được viết bằng CHỮ IN HOA. Bé chọn đúng cách viết chữ thường của nó.' },
  { id: 'howlong', vi: 'Đếm chữ cái', art: 'e:🔢', how: 'Từ này có mấy chữ cái? Chạm từng chữ để đếm, rồi chọn số đúng.' },
  { id: 'abc', vi: 'Xếp ABC', art: 'e:🔤', how: 'Chạm các từ theo thứ tự bảng chữ cái: từ có chữ đầu đứng trước trong bảng thì chạm trước.' },
  { id: 'correct', vi: 'Chữ nào đúng?', art: 'e:✅', how: 'Có mấy chữ trông rất giống nhau. Bé tìm chữ viết đúng tên hình nhé!' },
  { id: 'meaning', vi: 'Nghĩa là gì?', art: 'e:💬', how: 'Đọc và nghe một từ tiếng Anh, rồi chọn nghĩa tiếng Việt của nó.' },
  { id: 'join', vi: 'Ghép nửa chữ', art: 'e:🧩', how: 'Từ bị cắt làm đôi. Bé chọn nửa sau để ghép thành tên hình.' },
  { id: 'last', vi: 'Chữ cái cuối', art: 'e:🔚', how: 'Nghe kỹ âm cuối của từ, rồi chọn chữ cái đứng cuối cùng.' },
  { id: 'odd', vi: 'Ai lạc nhóm?', art: 'e:🙈', how: 'Ba hình cùng một nhóm, có một hình đi lạc. Bé tìm hình lạc nhóm nhé!', small: 'Có một hình không cùng nhóm. Bé chạm vào hình đó nhé!' },
  { id: 'reveal', vi: 'Chữ hiện dần', art: 'e:🔍', how: 'Các chữ cái hiện ra từng chữ một. Đoán ra là hình nào thì chọn ngay!' },
  { id: 'chef', vi: 'Bếp của Moo', art: 'e:🍳', how: 'Bạn gấu gọi món. Nghe kỹ rồi mang đúng các món theo đúng thứ tự.', small: 'Bạn gấu gọi hai món. Bé nghe rồi chạm đúng món, món nào gọi trước thì mang trước.' },
  { id: 'dive', vi: 'Lặn biển', art: 'e:🤿', how: 'Điều khiển Moo bơi tới đúng vỏ sò. Dùng phím mũi tên, vuốt, hoặc chạm vào ô muốn tới.' },
  { id: 'tug', vi: 'Kéo co', art: 'e:🪢', how: 'Bạn gấu đang kéo dây! Trả lời đúng thật nhanh để kéo dây về phía Moo.' },
  { id: 'crowd', vi: 'Đếm đàn', art: 'e:🐑', how: 'Trong tranh có bao nhiêu con này? Đếm rồi chọn số bằng tiếng Anh.', small: 'Có mấy hình giống hình mẫu? Bé chạm để đếm rồi chọn số.' },
  { id: 'piano', vi: 'Đàn piano', art: 'e:🎹', how: 'Chạm đúng phím đàn để chơi tiếp bài hát. Đủ phím đúng là xong cả bài!' },
  { id: 'snowman', vi: 'Người tuyết', art: 'e:☃️', how: 'Mỗi câu đúng đắp thêm một phần cho người tuyết. Đắp xong người tuyết sẽ vẫy tay!' },
  { id: 'junction', vi: 'Bẻ ghi', art: 'e:🚂', how: 'Đoàn tàu sắp tới ngã rẽ. Chọn đúng ga để tàu chạy vào.' },
  { id: 'elevator', vi: 'Thang máy', art: 'e:🛗', how: 'Mỗi tầng có một thứ. Bấm đúng tầng để thang máy đưa Moo tới.' },
  { id: 'spellout', vi: 'Moo đánh vần', art: 'e:🗣️', how: 'Moo đọc từng chữ cái của một từ. Bé đoán xem đó là từ nào!' },
  { id: 'hear', vi: 'Nghe câu tìm từ', art: 'e:👂', how: 'Moo đọc một câu. Bé chọn hình có nhắc tới trong câu.' },
  { id: 'riddle', vi: 'Thám tử chữ', art: 'e:🕵️', how: 'Đọc từng gợi ý: số chữ cái, câu ví dụ, nghĩa tiếng Việt. Đoán ra từ bí mật càng sớm càng giỏi!' },
  { id: 'pair', vi: 'Bên nào?', art: 'e:↔️', how: 'Hai thẻ lớn hai bên. Chọn bên trái hay bên phải, bấm được cả phím mũi tên.' },
  { id: 'fireworks', vi: 'Pháo hoa', art: 'e:🎆', how: 'Pháo hoa đang bay lên! Chạm đúng quả pháo mang từ cần tìm để nó nổ tung.' },
  { id: 'doors', vi: 'Ba cánh cửa', art: 'e:🚪', how: 'Sau một cánh cửa có quà. Mở đúng cửa mang từ cần tìm nhé!' },
  { id: 'ring', vi: 'Ném vòng', art: 'e:⭕', how: 'Chạm vào cọc, hoặc kéo chiếc vòng thả vào cọc mang từ cần tìm.' },
  { id: 'orchard', vi: 'Hái táo', art: 'e:🍎', how: 'Chạm đúng quả táo để nó rơi vào giỏ.' },
  { id: 'cake', vi: 'Thổi nến', art: 'e:🎂', how: 'Mỗi cây nến mang một từ. Thổi tắt đúng cây nến Moo gọi tên!' },
  { id: 'race', vi: 'Đua ghe', art: 'e:🚣', how: 'Thử thách cuối chặng! Trả lời thật nhanh để Moo về đích trước cá sấu.' }
];
