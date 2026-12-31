// Hướng dẫn chơi trên web (Tra cứu → Hướng dẫn, #codex/guide), khách chưa đăng nhập cũng đọc được.
// Chữ thuần: app.js (guideText) tự escape, `chữ` thành lệnh chat, **chữ** thành đậm.
// Mỗi chủ đề: type = hệ lấy màu; mon = dex (hoặc dạng '6:mega_x') hay img = ảnh; need = cờ window phải bật mới hiện.
// Phần (sections): h, text, steps [[tên, chữ]], chat [[lệnh, chữ]], nums [[số, chữ]], list [], rows [[ảnh, tên, chữ]], table {head, rows},
//   show = khối vẽ sẵn: map, gyms, tiers, shop, rocket. Nút (go): guide / cx / tab / open. Đừng đổi id: tips.js dẫn tới đây.
(function (global) {
  'use strict';

  const categories = [
    { id: 'start', name: 'Bắt đầu' },
    { id: 'live', name: 'Chơi trên live' },
    { id: 'web', name: 'Dùng trang web' },
    { id: 'power', name: 'Nuôi Pokémon mạnh' },
  ];

  const entries = [
    // ---- Bắt đầu
    {
      id: 'quick-start', cat: 'start', type: 'electric', mon: 25, title: 'Người mới',
      short: 'Từ lần đầu vào live tới lúc có đội hình trên web.',
      tags: ['tân thủ', 'bắt đầu', 'vào sân', '3 bước'],
      sections: [
        { h: '3 bước', steps: [
          ['Vào live, chat `vao`', 'Lần đầu bạn nhận 3 Pokémon khởi đầu, rồi ra sân đánh Boss cùng cả phòng.'],
          ['Boss gục, chat `bat`', 'Mỗi Boss bạn có 1 lần ném bóng miễn phí. Ném trúng là Boss về đội của bạn.'],
          ['Tạo tài khoản web', 'Nhập ID TikTok, đặt mật khẩu, rồi chat mã xác minh lên live.'],
        ] },
        { h: 'Sau đó', list: [
          'Xếp 6 con mạnh và khác hệ vào Đội hình.',
          'Chọn sẵn bóng sẽ ném ở Túi đồ, để dành bóng xịn cho Boss hiếm.',
          'Gom mảnh bí kíp, rồi thử sức ở PvP và Hội Quán.',
        ] },
      ],
      go: [{ label: 'Các lệnh chat', guide: 'chat-commands' }, { label: 'Tạo tài khoản', guide: 'account-sync' }],
    },
    {
      id: 'chat-commands', cat: 'start', type: 'flying', mon: 441, title: 'Lệnh chat',
      short: 'Gõ vào bình luận của buổi live. Không cần dấu, chữ hoa hay thường đều được.',
      tags: ['lệnh', 'bình luận', 'vao', 'bat', 'doi', 'balo', 'xep', 'trungsinh', 'thamgia', 'nem', 'quang', 'tui', 'rank'],
      sections: [
        { h: 'Đánh Boss', chat: [
          ['vao', 'Ra sân đánh Boss.'],
          ['doi 2', 'Đưa Pokémon ở ô 2 ra thay. Chỉ gõ `doi` thì đổi sang con còn sống kế tiếp.'],
          ['bat', 'Ném bóng khi Boss gục. `nem` và `quang` cũng được.'],
        ] },
        { h: 'Bỏ phiếu', chat: [
          ['4', 'Bản đồ hành trình: gõ số vùng, từ `1` đến `9`.'],
          ['2', 'Bảng PvP: gõ số kiểu đấu, từ `1` đến `5`.'],
        ] },
        { h: 'PvP, Hội Quán, Champions', chat: [
          ['vao', 'Đăng ký vào vòng đấu đang mở.'],
          ['chon 2 3 1', 'Chọn Pokémon ra sân, theo đúng thứ tự.'],
          ['dau 2', 'Chỉ chọn con ra đầu.'],
          ['ghep 2', 'Rủ người số 2 làm đồng đội. Được rủ thì gõ `ok` để nhận lời.'],
          ['doi 2', 'Đổi Pokémon trong trận. PvP chỉ gõ số cũng được.'],
          ['mega', 'Cho con đang đánh hoá Mega.'],
        ] },
        { h: 'Xem và sắp xếp', chat: [
          ['balo', 'Hiện đội hình của bạn trên live. Gõ `box` để xem Box.'],
          ['xep 1 9', 'Đổi chỗ 2 ô. Ô 1–6 là Đội hình, từ ô 7 là Box 1.'],
          ['bikip', 'Xem mảnh bí kíp đang có.'],
          ['rank', 'Xem điểm Rank tuần này.'],
          ['trungsinh 3', 'Trùng sinh con ở ô 3, rồi gõ `trungsinh 3 ok` để xác nhận.'],
        ] },
      ],
      note: 'TikTok hay giấu 2 bình luận giống hệt nhau. Vì vậy lúc xác nhận phải có thêm chữ ở cuối, như `trungsinh 3 ok`.',
    },
    {
      id: 'account-sync', cat: 'start', type: 'grass', mon: 137, title: 'Tài khoản web',
      short: 'Tạo tài khoản, xác minh, quên mật khẩu.',
      tags: ['đăng ký', 'đăng nhập', 'xác minh', 'mã', 'mật khẩu', 'đồng bộ', 'lấy lại id', 'liên kết'],
      sections: [
        { h: 'Tạo tài khoản', steps: [
          ['Vào live chơi trước 1 lần', 'Chat `vao` là được. Web mới tìm thấy ID TikTok của bạn.'],
          ['Nhập ID và đặt mật khẩu', 'ID là phần sau dấu @. Mật khẩu này chỉ dùng cho web, đừng lấy mật khẩu TikTok.'],
          ['Chat mã lên live', 'Dán đúng mã web đưa vào bình luận. Hồ sơ tự mở sau vài giây.'],
        ] },
        { h: 'Cần biết', list: [
          'Quên mật khẩu: ở trang đăng nhập bấm **Quên mật khẩu?**, đặt mật khẩu mới, rồi chat mã bằng đúng tài khoản TikTok đó.',
          'Live tắt vẫn mua đồ, dùng kẹo, đổi chiêu, xếp Box và đi Chợ được. Live bật lên thì mọi thứ tự khớp.',
        ] },
      ],
    },
    {
      id: 'tiktok-gifts', cat: 'start', type: 'ice', mon: 225, title: 'Quà TikTok',
      short: 'Mỗi món quà trên live đổi được gì.',
      tags: ['gift', 'bắn tim', 'bánh vòng', 'súng bắn tiền', 'logo tiktok', 'hoa hồng', 'donut'],
      sections: [
        { rows: [
          ['assets/gift/heart.webp', 'Bắn tim', 'Ultra Ball'],
          ['assets/gift/doughnut.webp', 'Bánh vòng', 'Premier Ball'],
          ['assets/gift/money-gun.webp', 'Súng bắn tiền', 'Master Ball, chắc chắn bắt được'],
          ['assets/gift/tiktok.webp', 'Logo TikTok', 'Tiến hoá 1 bậc. Hết bậc thì hoá Mega hoặc phóng to 30 giây'],
          ['assets/gift/rose.webp', 'Hoa hồng', 'Cổ vũ cả phòng'],
        ] },
        { h: 'Bóng đi đâu?', list: [
          'Tặng đúng lúc đang bắt Boss thì bóng được ném ngay.',
          'Tặng lúc khác, hoặc Boss đã có người bắt, thì bóng vào Túi đồ để dành.',
          'Trong trận Champions và Hội Quán, quà không có tác dụng.',
        ] },
      ],
    },

    // ---- Chơi trên live
    {
      id: 'boss-raid', cat: 'live', type: 'ground', mon: 383, title: 'Đánh và bắt Boss',
      short: 'Cả phòng cùng đánh 1 Boss, ai ném trúng trước thì được Boss.',
      tags: ['boss', 'raid', 'bắt', 'thu phục', 'ném bóng', 'exp'],
      sections: [
        { steps: [
          ['Chat `vao` để ra sân', 'Đánh Boss thì Pokémon của bạn nhận EXP.'],
          ['Đổi con khắc hệ', 'Chat `doi 2` để đưa con ở ô 2 ra. Con đang đánh ngất thì con kế tự ra thay.'],
          ['Boss gục thì chat `bat`', 'Ai ném trúng trước thì Boss về đội người đó.'],
        ] },
        { nums: [['1', 'lần ném miễn phí mỗi Boss'], ['38 giây', 'để ném bóng'], ['60 giây', 'con ngất hồi lại']] },
        { h: 'Mẹo', list: [
          'Bóng mạnh dần: Bóng thường, Ultra, Premier, Master. Master Ball luôn bắt được.',
          'Boss có dạng Mega có thể biến hình khi còn nửa máu.',
          'Kho đầy thì không ném được bóng, nhớ dọn Box trước.',
        ] },
      ],
      go: [{ label: 'Chọn bóng', tab: 'bag' }, { label: 'Khắc hệ', guide: 'types' }],
    },
    {
      id: 'boss-journey', cat: 'live', type: 'dragon', mon: 384, title: 'Hành trình',
      short: 'Cả phòng chọn vùng trên bản đồ Việt Nam để săn Boss.',
      tags: ['journey', 'bản đồ', 'việt nam', 'vùng', 'vote', 'bỏ phiếu', 'trùm vùng', 'biển đảo', 'hoàng sa', 'trường sa'],
      sections: [
        { steps: [
          ['Chọn vùng', 'Bản đồ hiện 35 giây. Chat số từ `1` đến `9`, gõ số khác nếu muốn đổi.'],
          ['Đi qua 5 địa danh', 'Mỗi nơi có 1 Boss. Con cuối là trùm vùng, mạnh và hiếm nhất.'],
          ['Sang vùng khác', 'Vùng đi rồi thì khoá lại. Đi đủ 9 vùng thì mở lại hết, Boss mới.'],
        ] },
        { h: '9 vùng và hệ hay gặp', show: 'map' },
        { h: 'Cần biết', list: [
          'Khoảng một nửa số vùng có bí kíp, tên ghi ngay trên thẻ của vùng.',
          'Bắt Boss ở vùng đó thường được 1 mảnh. Bắt trùm vùng thì chắc chắn có.',
          'Cứ 3 hành trình, cả phòng ghé đấu trường PvP một lần.',
          'Đội Rocket có thể chen ngang. Đánh xong thì đi tiếp đúng chỗ cũ.',
        ] },
      ],
      go: [{ label: 'Bí kíp', guide: 'bikip-system' }, { label: 'Đội Rocket', guide: 'rocket-shadow' }],
    },
    {
      id: 'pvp-rank', cat: 'live', type: 'fighting', mon: 448, title: 'PvP và Rank',
      short: '5 kiểu đấu giữa người chơi, và điểm Rank tính theo tuần.',
      tags: ['pvp', 'rank', 'xếp hạng', 'tuần', '2v2', '3v3', 'đồng đội', 'bá chủ', 'điểm'],
      sections: [
        { h: 'Vào trận', steps: [
          ['Bỏ phiếu kiểu đấu', 'Chat số `1` đến `5` trong 40 giây.'],
          ['Chat `vao` để đăng ký', 'Có 60 giây. Chọn đội bằng `chon 2 3 1`, hoặc chỉ chọn con ra đầu bằng `dau 2`.'],
          ['Đấu', 'Pokémon tự ra chiêu. Bạn đổi con bằng `doi 2`, 8 giây một lần. Con đang đánh ngất thì đổi được ngay.'],
        ] },
        { h: '5 kiểu đấu', table: { head: ['', 'Kiểu đấu', 'Cách đấu'], rows: [
          ['1', 'Hội Quán', 'Đấu với chủ Gym, 6 chọi 6'],
          ['2', '2v2 cùng sân', '2 người, mỗi người 2 con cùng ra sân'],
          ['3', 'Đồng đội 2v2', '4 người, mỗi người 1 con ra sân và 1 con dự bị'],
          ['4', 'Rank 3v3', '2 người, mỗi người 3 con, tối đa 1 huyền thoại'],
          ['5', 'Rank đồng đội 2v2', '4 người, chia 2 đội'],
        ] } },
        { h: 'Điểm Rank', text: 'Trận Rank đưa mọi Pokémon về Lv.50. Điểm không xuống dưới 0.', nums: [['+2', 'thắng'], ['+1', 'hoà'], ['−1', 'thua']] },
        { h: '6 bậc hạng', show: 'tiers' },
        { h: 'Phần thưởng', list: [
          'Điểm về 0 lúc 0 giờ Chủ nhật. Top 1, 2, 3 của tuần nhận 1 bí kíp.',
          'Thắng trận thường: thêm 1 lần ném bóng và +1 cấp cho mỗi Pokémon đã đấu.',
        ] },
      ],
      go: [{ label: 'Bảng xếp hạng', tab: 'board' }],
    },
    {
      id: 'gym', cat: 'live', type: 'steel', img: 'assets/gym/huy-hieu/dien.webp', title: 'Hội Quán', need: 'PKM_GYM_ON',
      short: 'Đánh bại chủ Gym, giữ Gym của vùng và nhận quà mỗi ngày.',
      tags: ['gym', 'chủ gym', 'huy hiệu', '6v6', 'nhà thi đấu'],
      sections: [
        { h: '8 Gym, mỗi Gym 1 hệ', show: 'gyms' },
        { h: 'Cách thách đấu', steps: [
          ['Chọn Gym trên web', 'Trang chủ, bấm **Hội Quán**, rồi bấm một Gym trên bản đồ.'],
          ['Gửi 6 Pokémon', '6 loài khác nhau, đều có hệ của Gym, tối đa 1 huyền thoại hoặc huyền ảo. Bạn phải còn ít nhất 3 con khác.'],
          ['Đấu trên live', 'Khi phòng chọn Hội Quán ở bảng PvP, chat `vao` trong 60 giây. Vắng mặt thì vẫn giữ lượt.'],
          ['Thắng thì làm chủ Gym', '6 con đó ở lại giữ Gym, tới khi bị đánh bại mới về.'],
        ] },
        { h: 'Trong trận', chat: [
          ['doi 2', 'Đổi Pokémon.'],
          ['mega', 'Hoá Mega, không giới hạn số con. Không gõ thì không hoá.'],
        ] },
        { nums: [['6 phút', 'mỗi trận. Hoà hay hết giờ thì chủ Gym giữ Gym'], ['24 giờ', 'giữ Gym: 1 Premier Ball và 1 Kẹo EXP Lớn'], ['48 giờ', 'chờ nếu thua, mới đấu lại Gym đó']] },
        { h: 'Cần biết', list: [
          'Đấu đúng cấp hiện tại, không đưa về Lv.50.',
          'Pokémon nhận EXP theo từng đòn, có thể lên cấp và tiến hoá ngay trong trận.',
          'Mỗi người chỉ đăng ký 1 Gym một lúc.',
        ] },
      ],
      go: [{ label: 'Mở Hội Quán', open: 'gym' }],
    },
    {
      id: 'rocket-shadow', cat: 'live', type: 'poison', img: 'assets/rocket-shadow/thumb-94.png', title: 'Đội Rocket',
      short: 'Cả phòng thả đủ 3.000 tim thì Đội Rocket kéo tới.',
      tags: ['rocket', 'shadow', 'project rx', 'radar', 'tim', 'huyết thanh', 'đòn cuối'],
      sections: [
        { steps: [
          ['Thả tim', 'Đủ 3.000 tim thì một Boss Rocket xuất hiện.'],
          ['Cả phòng cùng đánh', 'Boss to gấp đôi và đánh đau hơn. Hết 4 phút chưa hạ thì nó bỏ đi. Boss này không bắt được.'],
          ['Ra đòn cuối', 'Người hạ gục Boss nhận 1 ống huyết thanh của loài đó.'],
        ] },
        { nums: [['3.000', 'tim để gọi Boss'], ['200.000', 'máu, riêng Tyranitar 300.000'], ['4 phút', 'để hạ Boss']] },
        { h: 'Cần biết', list: [
          'Đang bắt Boss, PvP hay Champions thì Rocket chờ xong mới tới.',
          'Đủ 10 ống cùng loài thì ghép được 1 cỗ máy, biến Pokémon thường thành dạng Rocket.',
        ] },
        { h: '10 Boss Rocket', show: 'rocket' },
      ],
      go: [{ label: 'Dạng Rocket', guide: 'serum-machine' }, { label: 'Xem huyết thanh', open: 'serum' }],
    },
    {
      id: 'champions', cat: 'live', type: 'flying', mon: 6, title: 'Champions',
      short: 'Giải đấu loại trực tiếp trên live. Lịch và nút đăng ký ở thẻ Champions trên trang chủ.',
      tags: ['cup', 'giải đấu', 'nhánh đấu', 'đăng ký', 'loại trực tiếp', 'quà giải'],
      sections: [
        { h: 'Đăng ký', list: [
          'Có ít nhất 10 Pokémon, chọn 6 con khác loài, tối đa 1 huyền thoại hoặc huyền ảo.',
          'Nhận tối đa 32 người, ai đăng ký trước có suất trước.',
          'Đổi đội hình, hoặc huỷ rồi đăng ký lại, thì xuống cuối danh sách.',
          '6 con đã gửi tạm rời kho, tự về khi bạn bị loại hoặc giải kết thúc.',
        ] },
        { h: 'Cách đấu', list: [
          'Mọi Pokémon về Lv.50 và không tiến hoá. Sao trùng sinh và bí kíp vẫn tính.',
          'Vòng 32: 3 chọi 3, trong 2 phút. Từ vòng 16: 6 chọi 6, trong 4 phút 30 giây.',
          'Vắng mặt thì Pokémon tự đánh thay bạn.',
        ] },
        { h: 'Lệnh chat', chat: [
          ['chon 2 3 1', 'Chọn con ra sân và thứ tự, trước trận.'],
          ['dau 2', 'Chỉ chọn con ra đầu.'],
          ['doi 2', 'Đổi Pokémon trong trận.'],
          ['mega', 'Hoá Mega, mỗi trận 1 con.'],
        ] },
        { h: 'Quà', list: [
          '**Top 1:** 1 Master Ball, 1 Premier Ball, 5 Đá Đổi Tính Cách, 2 Kẹo EXP Lớn.',
          '**Top 2:** 2 Premier Ball, 3 Đá Đổi Tính Cách, 1 Kẹo EXP Lớn.',
          '**Top 3, 4:** 1 Premier Ball, 1 Ultra Ball, 2 Đá Đổi Tính Cách, 1 Kẹo EXP Vừa.',
          '**Top 8:** 1 Premier Ball, 1 Đá Đổi Tính Cách.',
          'Tham gia (các tuyển thủ còn lại): 1 Premier Ball.',
        ] },
      ],
      go: [{ label: 'Mở Champions', open: 'champions' }],
    },
    {
      id: 'challenge', cat: 'live', type: 'water', mon: 257, title: 'Thách đấu',
      short: 'Tự mở phòng đấu 1 chọi 1 trên web với luật của bạn, rồi đấu trên live.',
      tags: ['phòng đấu', 'cược', 'xu', '1v1', 'solo', 'kèo'],
      sections: [
        { steps: [
          ['Tạo phòng hoặc vào phòng', 'Chủ phòng chọn 1 tới 6 Pokémon mỗi bên, đấu Lv.50 hay cấp thật, số lần hoá Mega và số xu cược.'],
          ['Chủ phòng xác nhận', 'Hai bên đủ đội hình thì trận vào hàng chờ của live.'],
          ['Xem trận trên live', 'Thắng thì nhận cả hai phần cược.'],
        ] },
        { h: 'Cần biết', list: [
          'Cược được 0, 5, 10, 20, 50 hoặc 100 xu.',
          'Rút khỏi phòng thì xu được trả lại. Phòng để quá 3 ngày sẽ tự huỷ.',
          'Pokémon vẫn nằm trong đội của bạn. Trận này không tính Rank và không có EXP.',
          'Mỗi người chỉ có 1 phòng chưa đấu xong.',
        ] },
      ],
      go: [{ label: 'Mở Thách đấu', open: 'challenge' }],
    },

    // ---- Dùng trang web
    {
      id: 'team-box', cat: 'web', type: 'normal', mon: 133, title: 'Đội hình và Box',
      short: 'Xếp chỗ, bỏ bớt, mở thêm Box, đổi con ở trang chủ, giao diện tối.',
      tags: ['đội hình', 'box', 'hộp chứa', 'kho', 'xếp pkm', 'bỏ pkm', 'mở rộng', '150 xu', 'trang chủ', 'giao diện tối', 'nền tối', 'cài đặt'],
      sections: [
        { nums: [['6', 'con trong Đội hình'], ['16', 'ô mỗi Box'], ['8', 'Box là tối đa']] },
        { h: 'Làm gì ở đây?', list: [
          '**Xếp PKM:** bấm một con, rồi bấm ô muốn đặt. Đội hình và Box nằm chung một trang nên đổi qua lại được ngay.',
          '**Bỏ PKM:** bỏ hẳn một con. Đã bỏ thì không lấy lại được, và Đội hình phải còn ít nhất 2 con.',
          'Bấm vào một con để xem chỉ số, đổi chiêu, gắn bí kíp, trùng sinh hoặc dung hợp.',
          'Trang chủ: bấm **Chọn Pokémon** để đổi con đứng ở sân nhà. Màu cả trang đổi theo hệ của nó.',
          'Muốn nền tối: ở trang chủ bấm **Thêm**, vào **Cài đặt**, chọn **Tối**.',
        ] },
        { h: 'Khi kho đầy', list: [
          'Bạn không ném được bóng, nhưng không mất bóng và không mất lượt.',
          'Có sẵn 2 Box. Mở thêm ở Cửa hàng, 150 xu mỗi Box.',
          'Pokémon đang ở giải, trên Chợ, đi khảo sát hoặc giữ Gym vẫn giữ ô, để lúc về luôn có chỗ.',
        ] },
      ],
      go: [{ label: 'Mở Đội hình', tab: 'team' }],
    },
    {
      id: 'pokeballs', cat: 'web', type: 'rock', img: 'assets/shop/master-ball.svg', title: 'Chọn bóng',
      short: 'Chọn loại bóng sẽ ném khi chat `bat`.',
      tags: ['bóng', 'ball', 'master ball', 'premier ball', 'premium ball', 'ultra ball', 'poke ball', 'ngẫu nhiên'],
      sections: [
        { h: 'Từ yếu tới mạnh', rows: [
          ['assets/shop/poke-ball.svg', 'Bóng thường', 'Miễn phí, mỗi Boss 1 lần'],
          ['assets/shop/ultra-ball.svg', 'Ultra Ball', '10 quả giá 10 xu, hoặc quà Bắn tim'],
          ['assets/shop/premier-ball.svg', 'Premier Ball', '5 quả giá 30 xu, hoặc quà Bánh vòng'],
          ['assets/shop/master-ball.svg', 'Master Ball', 'Luôn bắt được. 1 quả giá 100 xu, hoặc quà Súng bắn tiền'],
        ] },
        { h: 'Game ném quả nào?', list: [
          'Chưa chọn gì thì game ném quả mạnh nhất trước.',
          'Đã chọn 1 loại thì chỉ ném loại đó. Hết thì ném Bóng thường.',
          'Muốn để dành Master Ball cho Boss hiếm thì chọn Bóng thường.',
        ] },
      ],
      go: [{ label: 'Chọn bóng', tab: 'bag' }],
    },
    {
      id: 'shop-items', cat: 'web', type: 'electric', mon: 1000, title: 'Cửa hàng và xu',
      short: '1 xu = 1.000đ. Mua xong dùng được ngay, không cần chờ live.',
      tags: ['cửa hàng', 'shop', 'vật phẩm', 'kẹo exp', 'đá tính cách', 'thẻ đổi chiêu', 'rương bí kíp', 'box', 'xu', 'nạp', 'quyên góp', 'giá'],
      sections: [
        { h: 'Đang bán', show: 'shop' },
        { h: 'Dùng ở đâu?', list: [
          'Kẹo EXP và Đá Đổi Tính Cách: vào Túi đồ, bấm vật phẩm, rồi chọn Pokémon.',
          'Thẻ Đổi Chiêu: mở một Pokémon, bấm **Đổi chiêu**.',
          'Bóng: vào thẳng ngăn Bóng của Túi đồ.',
        ] },
        { h: 'Thêm xu', text: 'Vào **Quyên góp**, chuyển khoản đúng số tiền và nội dung. Tiền về là xu tự vào ví.' },
      ],
      go: [{ label: 'Mở Cửa hàng', tab: 'shop' }, { label: 'Mở Túi đồ', tab: 'bag' }],
    },
    {
      id: 'market-checkin', cat: 'web', type: 'ghost', mon: 52, title: 'Chợ',
      short: 'Mua bán với người chơi khác. Đăng bán miễn phí, bán được trừ 5 xu.',
      tags: ['chợ', 'sàn trao đổi', 'lịch sử trao đổi', 'market', 'phí', '5 xu', '7 ngày', 'bán', 'mua'],
      sections: [
        { nums: [['0 xu', 'để đăng bán'], ['5 xu', 'trừ khi bán được'], ['7 ngày', 'treo bán']] },
        { h: 'Bán', list: [
          'Bán được 3 thứ: Pokémon, mảnh bí kíp và ống huyết thanh.',
          'Giá bán tối thiểu: 10 xu.',
          'Bán được mới trừ 5 xu phí vào tiền bán. Ví dụ bán 10 xu thì nhận 5 xu.',
          'Thu hồi, hoặc hết 7 ngày chưa ai mua, thì đồ về kho và không mất phí.',
        ] },
        { h: 'Mua', list: [
          'Bấm vào Pokémon để xem cấp, tính cách, số sao và đủ 6 chỉ số trước khi mua.',
          'Người mua không trả phí. Kho phải còn ô trống mới mua được Pokémon.',
          '**Lịch sử trao đổi** ghi mọi món đã bán: giá, người bán, người mua và giờ bán.',
        ] },
      ],
      go: [{ label: 'Mở Chợ', open: 'market' }],
    },
    {
      id: 'research', cat: 'web', type: 'psychic', mon: 65, title: 'Nghiên cứu', need: 'PKM_RESEARCH_ON',
      short: 'Cho Pokémon đi khảo sát lấy Tinh thể, đổi ra Kẹo EXP và Đá Mega.',
      tags: ['khảo sát', 'tinh thể', 'đá mega', 'thức tỉnh', 'kẹo exp', 'phòng thí nghiệm', 'nhiệm vụ'],
      sections: [
        { steps: [
          ['Gửi Pokémon đi', 'Chọn khu vực, rồi gửi tối đa 3 con trong Box đi 2, 4 hoặc 8 giờ. Con cùng hệ với khu vực thì được nhiều hơn.'],
          ['Nhận Tinh thể', 'Đủ 3 con thì khoảng 1 Tinh thể mỗi giờ. Pokémon đi cũng nhận EXP.'],
          ['Đổi ra đồ', '10, 50 hoặc 100 Tinh thể đổi 1 Kẹo EXP Nhỏ, Vừa hoặc Lớn.'],
        ] },
        { h: 'Đánh thức Mega', list: [
          'Chọn một loài có dạng Mega, làm xong các nhiệm vụ của nó, rồi trả Tinh thể để lấy Đá Mega.',
          'Có đá rồi thì chat `mega` khi đánh Boss hoặc PvP là hoá Mega, không cần quà.',
        ] },
        { h: 'Cần biết', list: [
          'Phải có 10 Pokémon và đã chơi ít nhất 2 buổi live.',
          'Trên đường gặp sự cố thì chuyến đi dừng lại, chờ bạn xử lý.',
          'Muốn về sớm: 1 xu bớt 15 phút.',
          'Đi đủ 10 chuyến thì mở đội thứ 2. Mỗi ngày nhận tối đa 30 Tinh thể.',
        ] },
      ],
      go: [{ label: 'Mở Nghiên cứu', open: 'research' }],
    },
    {
      id: 'notices', cat: 'web', type: 'fairy', mon: 113, title: 'Quà và thông báo',
      short: 'Chuông ở góc trên, quà tặng và điểm danh.',
      tags: ['chuông', 'thông báo', 'quà tặng', 'điểm danh', 'nhận quà', 'mẹo'],
      sections: [
        { list: [
          'Bấm chuông để xem tin mới. Tin có quà thì bấm **Nhận quà**, đồ mới vào túi.',
          'Khi có đợt điểm danh: ở trang chủ bấm nút Poké Ball, chọn **Điểm danh**, mỗi ngày nhận 1 lần.',
          'Cứ 3 giờ, chuông có thêm 1 mẹo chơi mới.',
        ] },
      ],
      go: [{ label: 'Mở chuông', open: 'bell' }],
    },

    // ---- Nuôi Pokémon mạnh
    {
      id: 'types', cat: 'power', type: 'water', mon: 658, title: 'Khắc hệ',
      short: 'Dùng chiêu khắc hệ của đối thủ thì đánh đau hơn hẳn.',
      tags: ['khắc hệ', 'hệ', 'hiệu quả', 'miễn nhiễm', 'khắc chế'],
      sections: [
        { nums: [['+40%', 'PvP, khắc 1 hệ'], ['+72%', 'PvP, khắc cả 2 hệ'], ['+35–65%', 'khi đánh Boss']] },
        { list: [
          'Tính theo hệ của **chiêu**, không phải hệ của Pokémon ra chiêu.',
          'Pokémon dùng chiêu cùng hệ với mình thì mạnh thêm 20%.',
          'Cặp ghi ×0 trong bảng thì đánh không có tác dụng, như Điện vào Đất, Tâm Linh vào Bóng Tối, Rồng vào Tiên, Độc vào Thép.',
        ] },
      ],
      go: [{ label: 'Mở bảng khắc hệ', cx: 'types' }],
    },
    {
      id: 'nature-moves-types', cat: 'power', type: 'grass', img: 'assets/shop/nature-stone.webp', title: 'Chiêu và tính cách',
      short: 'Bộ chiêu, tính cách và đặc tính của từng con.',
      tags: ['tính cách', 'nature', 'đổi chiêu', 'đặc tính', 'ability', 'đặc tính ẩn', 'thời tiết', 'air lock', 'rayquaza', 'thẻ đổi chiêu'],
      sections: [
        { h: 'Chiêu', list: [
          'Mỗi con có 4 chiêu: 3 chiêu tấn công và 1 chiêu hỗ trợ. Chiêu thứ 5 là bí kíp.',
          'Thẻ Đổi Chiêu thay 1 chiêu bằng chiêu cùng loại mà loài đó học được. Quay lại chiêu cũ thì không mất thẻ.',
        ] },
        { h: 'Tính cách', list: [
          '25 tính cách. 20 loại cộng 10% một chỉ số và trừ 10% một chỉ số khác, 5 loại không đổi gì.',
          'Đá Đổi Tính Cách quay ra một tính cách khác, ngẫu nhiên.',
        ] },
        { h: 'Đặc tính', list: [
          'Tự có tác dụng trong trận. Cùng một loài, mỗi con có thể mang đặc tính khác nhau.',
          'Khoảng 10 con mới có 1 con mang đặc tính ẩn, có nhãn tím **Ẩn**.',
          'Tiến hoá vẫn giữ kiểu đặc tính đó. Dạng Mega và dung hợp có đặc tính riêng, cố định.',
          'Rayquaza có Air Lock: còn nó trên sân thì mưa, nắng, bão cát và tuyết mất tác dụng với cả hai bên.',
        ] },
      ],
      go: [{ label: 'Tra chiêu thức', cx: 'moves' }, { label: 'Tra đặc tính', cx: 'abilities' }],
    },
    {
      id: 'evolution-mega', cat: 'power', type: 'bug', img: 'assets/shop/mega-stone.webp', title: 'Tiến hoá và Mega',
      short: 'Hai cách tiến hoá, và ba cách hoá Mega.',
      tags: ['tiến hóa', 'tiến hoá', 'mega', 'phóng to', 'gigantamax', 'logo tiktok', 'đá mega', 'nguyên thủy'],
      sections: [
        { h: 'Tiến hoá', list: [
          'Đủ cấp thì tự tiến hoá. Lên cấp nhờ đánh Boss, PvP hoặc ăn Kẹo EXP.',
          'Tặng Logo TikTok lúc đánh Boss: lên ngay 1 bậc.',
        ] },
        { h: 'Hoá Mega', list: [
          'Đánh Boss: tặng Logo TikTok. Con đã hết bậc thì hoá Mega hoặc phóng to trong 30 giây.',
          'Có Đá Mega từ Nghiên cứu: chat `mega` khi đánh Boss hoặc PvP.',
          'Champions và Hội Quán: chat `mega`, không cần đá.',
          'Loài có 2 dạng Mega như Charizard: mở nó trên web để chọn dạng muốn dùng.',
        ] },
      ],
      note: 'Pokémon dạng Rocket không hoá Mega được.',
      go: [{ label: 'Nghiên cứu', guide: 'research' }],
    },
    {
      id: 'bikip-system', cat: 'power', type: 'dark', img: 'assets/shop/bikip-chest.webp', title: 'Bí kíp',
      short: 'Gom đủ mảnh để mở chiêu thứ 5, mạnh nhất của Pokémon.',
      tags: ['bí kíp', 'bikip', 'mảnh', '5 mảnh', '10 mảnh', 'mảnh thừa', 'chiêu cuối', 'rương'],
      sections: [
        { nums: [['5 mảnh', 'mở bí kíp thường'], ['10 mảnh', 'mở bí kíp huyền thoại'], ['Mãi mãi', 'mở rồi là của bạn']] },
        { h: 'Kiếm mảnh', list: [
          'Bắt Boss ở vùng có bí kíp trong Hành trình.',
          'Mở Rương Mảnh Bí Kíp, 30 xu được 3 mảnh ngẫu nhiên.',
          'Mua lại ở Chợ, hoặc vào Top 3 Rank tuần để nhận cả bí kíp.',
        ] },
        { h: 'Dùng', list: [
          'Mở một Pokémon hợp với bí kíp, rồi gắn vào ô chiêu thứ 5.',
          'Mở xong mà nhận thêm thì thành mảnh thừa, đem bán ở Chợ được. Bán mảnh thừa không làm mất bí kíp.',
          'Trên live, chat `bikip` để xem mảnh đang có.',
        ] },
      ],
      go: [{ label: 'Mở kho bí kíp', tab: 'bikip' }],
    },
    {
      id: 'rebirth', cat: 'power', type: 'fire', mon: 250, title: 'Trùng sinh',
      short: 'Đưa Pokémon Lv.100 về Lv.1 để nhận 1 sao, mạnh hơn mãi mãi.',
      tags: ['trùng sinh', 'chuyển sinh', 'sao', 'star', 'lv100', '+5%', '5 sao'],
      sections: [
        { nums: [['Lv.100', 'và đã hết bậc tiến hoá'], ['+5%', 'mọi chỉ số mỗi sao'], ['5★', 'là tối đa']] },
        { h: 'Cách làm', list: [
          'Trên web: mở con đó trong Đội hình hoặc Box, bấm **Trùng sinh**.',
          'Trên live: chat `trungsinh 3` cho con ở ô 3, rồi `trungsinh 3 ok` trong 30 giây.',
        ] },
        { h: 'Cần biết', list: [
          'Sao vẫn tính ở Rank và Champions, dù mọi con về Lv.50.',
          'Đang trong vòng PvP thì chưa trùng sinh được.',
          'Dạng Rocket không trùng sinh được, nhưng giữ sao cũ. Hãy lên sao trước rồi mới tiêm huyết thanh.',
        ] },
      ],
    },
    {
      id: 'fusion', cat: 'power', type: 'ice', mon: '646:black', title: 'Dung hợp',
      short: 'Ghép 2 huyền thoại thành 1 con mạnh hơn, mãi mãi.',
      tags: ['dung hợp', 'fusion', 'hợp thể', 'calyrex', 'necrozma', 'kyurem', 'spectrier', 'glastrier', 'solgaleo', 'lunala', 'zekrom', 'reshiram'],
      sections: [
        { h: '6 cặp', table: { head: ['Con chính', 'Con ghép', 'Thành'], rows: [
          ['Kyurem', 'Zekrom', 'Black Kyurem'],
          ['Kyurem', 'Reshiram', 'White Kyurem'],
          ['Necrozma', 'Solgaleo', 'Dusk Mane Necrozma'],
          ['Necrozma', 'Lunala', 'Dawn Wings Necrozma'],
          ['Calyrex', 'Glastrier', 'Calyrex Ice Rider'],
          ['Calyrex', 'Spectrier', 'Calyrex Shadow Rider'],
        ] } },
        { h: 'Cách làm', text: 'Có đủ cặp thì mở 1 trong 2 con trên web, bấm **Dung hợp**.' },
        { h: 'Cần biết', list: [
          'Dùng được bí kíp của cả hai con, và có kho chiêu riêng để đổi.',
          'Cả hai con Shiny thì chắc chắn ra Shiny. Một con Shiny thì 50%.',
        ] },
      ],
      note: 'Dung hợp rồi không tách lại được.',
    },
    {
      id: 'serum-machine', cat: 'power', type: 'poison', img: 'assets/rocket-shadow/serum-machine.png', title: 'Dạng Rocket',
      short: 'Gom huyết thanh, ghép cỗ máy, biến Pokémon thường thành dạng Rocket.',
      tags: ['huyết thanh', 'ống', 'cỗ máy', 'ghép máy', 'tiêm', 'biến đổi', 'rocket shadow', 'cuồng loạn'],
      sections: [
        { steps: [
          ['Gom 10 ống cùng loài', 'Ra đòn cuối hạ Boss Rocket, hoặc mua ống ở Chợ.'],
          ['Ghép cỗ máy', 'Túi đồ, ngăn Huyết thanh, bấm **Ghép máy**.'],
          ['Tiêm cho Pokémon', 'Phải đúng loài, dạng thường và không phải Shiny. Cấp, EXP, sao và bí kíp giữ nguyên.'],
        ] },
        { h: 'Mạnh hơn bao nhiêu?', nums: [['+28%', 'máu'], ['+25%', 'công'], ['+20%', 'thủ'], ['+12%', 'tốc độ']] },
        { h: 'Đổi lại', list: [
          'Trong PvP, mỗi đòn có 20% nổi loạn, tự đánh mình. Còn đồng đội trên sân thì thêm 20% đánh nhầm đồng đội. Đánh Boss thì không bị.',
          'Không hoá Mega và không trùng sinh thêm được.',
          'Ống lẻ bán được ở Chợ, cỗ máy đã ghép thì không.',
        ] },
      ],
      go: [{ label: 'Xem huyết thanh', open: 'serum' }, { label: 'Đội Rocket', guide: 'rocket-shadow' }],
    },
  ];

  global.PKM_GAME_GUIDE = Object.freeze({ categories, entries });
})(typeof window !== 'undefined' ? window : globalThis);
