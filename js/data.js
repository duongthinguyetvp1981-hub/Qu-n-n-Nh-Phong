/* data.js — bảng số liệu MVP: 50 cấp độ, 5 bậc nhiệm vụ, kinh tế cân bằng & ẩm thực 3 miền */
const MAX_LV = 50;
const ROOMS = [
  { id: 'room1', lv: 15, n: 'Phòng Cơm Gia Đình', d: 'Mở sảnh ngang bên phải, thêm 2 bàn gia đình (+8 chỗ) & vách treo tranh Tứ Phủ.' },
  { id: 'room2', lv: 30, n: 'Phòng Trà & Tiệc Nhỏ', d: 'Mở gian trà yên tĩnh phía đông, thêm 2 bàn (+8 chỗ) & kệ ấm chén gốm.' },
  { id: 'room3', lv: 50, n: 'Phòng VIP Di Sản', d: 'Mở sảnh gỗ lim thảm đỏ, thêm 2 bàn VIP (+8 chỗ) & nơi treo Công Đồng Tứ Phủ.' }
];
const TIERS = {
  1: { n: 'Phổ thông',   lv: 1,  cls: 't1', cost: 30 },
  2: { n: 'Ngon',        lv: 5,  cls: 't2', cost: 55 },
  3: { n: 'Hảo hạng',    lv: 25, cls: 't3', cost: 110 },
  4: { n: 'Thượng hạng', lv: 50, cls: 't4', cost: 200 }
};
const MIX_COST = 20, HINT_COST = 45;

const RANKS = [
  { n: 'Quán Nhỏ Đầu Làng',   lv: 1,  house: 'Nhà cấp 1: Cũ · Mộc mạc',     need: [0, 0, 0],    gift: 0,   open: 'Món Phổ thông, 5 bàn ăn, 6 ô đất vườn & chuồng gà' },
  { n: 'Quán Quê Quen Thuộc', lv: 5,  house: 'Nhà cấp 2: Mới · Khang trang', need: [18, 22, 15], gift: 100, open: 'Món cấp Ngon 3 miền & mở thêm phòng ở Lv.15' },
  { n: 'Quán Ăn Nổi Tiếng',   lv: 25, house: 'Nhà cấp 3: Sang trọng',        need: [42, 48, 32], gift: 220, open: 'Món cấp Hảo hạng & mở phòng trà ở Lv.30' },
  { n: 'Điểm Đến Văn Hóa',    lv: 50, house: 'Nhà cấp 4: Đỉnh cao · Di sản', need: [70, 82, 55], gift: 450, open: 'Món Thượng hạng & Phòng VIP Di Sản' }
];

const CROPS = {
  raumuong: { n: 'Rau muống',       cost: 6,  growSec: 300,  days: 1, maxH: 2, regrow: 0, yield: 5, lv: 1,  spd: 'Siêu nhanh (5 phút)' },
  caixanh:  { n: 'Cải xanh',        cost: 6,  growSec: 300,  days: 1, maxH: 2, regrow: 0, yield: 5, lv: 1,  spd: 'Siêu nhanh (5 phút)' },
  rauthom:  { n: 'Rau thơm & Hành', cost: 10, growSec: 1800, days: 1, maxH: 2, regrow: 0, yield: 6, lv: 3,  spd: 'Bình thường (30 phút)' },
  cachua:   { n: 'Cà chua',         cost: 14, growSec: 1800, days: 2, maxH: 2, regrow: 1, yield: 6, lv: 5,  spd: 'Bình thường (30 phút)' },
  cuqua:    { n: 'Củ quả vườn',     cost: 15, growSec: 1800, days: 2, maxH: 2, regrow: 0, yield: 6, lv: 5,  spd: 'Bình thường (30 phút)' },
  doxanh:   { n: 'Đỗ xanh',         cost: 22, growSec: 3600, days: 3, maxH: 2, regrow: 0, yield: 6, lv: 15, spd: 'Lâu (1 tiếng)' }
};
const PLOT_COSTS = [60, 90, 125, 165, 210, 260, 320, 390, 470];
const FEED_COST = 8;

/* Mở rộng Nông Trại (Khu 2: Vườn Cây Ăn Quả & Cổng Hàng Xóm · Khu 3: Chuồng Heo & Bò) */
const FARM_ZONES = {
  orchard: { n: 'Vườn Cây Ăn Quả & Cổng Hàng Xóm', lv: 12, cost: 400, d: 'Dọn hàng rào tre mở 3 hố trồng cây ăn quả lâu năm và cổng rào đón hàng xóm ghé xin gia vị, đáp lễ.' },
  barn:    { n: 'Chuồng Trại Heo & Bò Quê',       lv: 20, cost: 950, d: 'Mở rộng bãi cỏ phía đông dựng chuồng nuôi Heo Quê và Bò Vàng cung cấp thịt sạch, nấm và sữa tươi.' }
};
/* Cây ăn quả lâu năm (chu kỳ theo NGÀY trong game, cần tưới mỗi ngày & có tuổi thọ hái giới hạn — chống farm xu vô hạn) */
const FRUIT_TREES = {
  chanh: { n: 'Cây Chanh / Me', lv: 12, cost: 75,  days: 2, regrowDays: 1, maxH: 4, drop: 'duame',   yield: 3, col: '#D4DF38', d: 'Cần tưới mỗi ngày: lớn 2 ngày ra quả, sau đó mỗi ngày chín +3 Nước dừa & Me (tối đa 4 vụ thì cây già cần đào trồng mới).' },
  dua:   { n: 'Cây Dừa Xiêm',   lv: 16, cost: 95,  days: 2, regrowDays: 1, maxH: 4, drop: 'duame',   yield: 4, col: '#58A842', d: 'Cần tưới mỗi ngày: lớn 2 ngày, mỗi vụ hái +4 Nước dừa & Me cho bếp (tối đa 4 vụ, hết vụ đào gốc trồng lại).' },
  nhan:  { n: 'Cây Nhãn Lồng',  lv: 22, cost: 115, days: 3, regrowDays: 2, maxH: 4, drop: 'sentuoi', yield: 3, col: '#D9A441', d: 'Cần tưới mỗi ngày: lớn 3 ngày, mỗi vụ hái +3 Sen tươi & Long nhãn nấu chè (2 ngày/vụ kế, tối đa 4 vụ).' },
  buoi:  { n: 'Cây Bưởi Diễn',  lv: 30, cost: 125, days: 3, regrowDays: 2, maxH: 4, drop: 'nepthao', yield: 3, col: '#F2C94C', d: 'Cần tưới mỗi ngày: lớn 3 ngày, hái +3 Thảo mộc quý hoặc dâng Điện Thờ (+2 Công đức/ngày, tối đa 4 vụ).' }
};
/* Chăn nuôi Cozy: cho ăn theo ngày -> qua đêm sáng hôm sau thu hoạch nguyên liệu sạch (giới hạn 6 lứa/con, không bán lấy xu vô hạn) */
const LIVESTOCK = {
  pig: { n: 'Heo Quê',     lv: 20, max: 2, buy: 90,  feedCost: 8,  maxH: 6, drop: 'thit',   yield: 2, bonusDrop: 'nammien', d: 'Cho ăn 8 xu cám (hoặc 2 rau vườn). Qua đêm sáng mai thu +2 Thịt heo & +1 Nấm (tối đa 6 lứa/con).' },
  cow: { n: 'Bò Vàng Quê', lv: 24, max: 1, buy: 110, feedCost: 10, maxH: 6, drop: 'thitbo', yield: 2, d: 'Cho ăn 10 xu cỏ/rơm. Qua đêm sáng mai thu +2 Thịt bò & phụ tưới tối đa 6 luống rau khô (tối đa 6 lứa/con).' }
};
/* Hàng xóm ghé cổng rào tre xin gia vị / đồ lặt vặt */
const NEIGHBOR_REQS = [
  { reg: 'bacba',   item: 'rauthom',  line: 'Phong ơi, bác đang bắc nồi cá rô mà quên mất hành ngoài vườn. Có dư cho bác xin một ít Rau thơm & Hành nhé!' },
  { reg: 'culoi',   item: 'giavi',    line: 'Này cháu Phong, lão đang giở tay pha bát nước chấm mà lại hết mất mắm muối. Bên cháu còn dư không?' },
  { reg: 'belan',   item: 'trung',    line: 'Anh Phong ơi, chiều nay em định tráng cái bánh mà thiếu đúng một quả Trứng gà quê, anh cho em xin với nhé!' },
  { reg: 'chihanh', item: 'raumuong', line: 'Phong à, nhà chị sắp dọn cơm rồi mới nhớ quên hái rau. Em cho chị xin tạm một bó Rau muống vườn nhé.' },
  { reg: 'anhtuan', item: 'caixanh',  line: 'Này Phong, đi công trường về đói quá mà nồi mì chẳng có cọng rau. Cho anh xin nắm Cải xanh ngoài luống với!' }
];

const ITEMS = {
  raumuong: { n: 'Rau muống',        lv: 1,  src: 'Vườn & Chợ' },
  caixanh:  { n: 'Cải xanh',         lv: 1,  src: 'Vườn & Chợ' },
  rauthom:  { n: 'Rau thơm & Hành',  lv: 3,  src: 'Vườn & Chợ' },
  cachua:   { n: 'Cà chua',          lv: 5,  src: 'Vườn & Chợ' },
  cuqua:    { n: 'Củ quả vườn',      lv: 5,  src: 'Vườn & Chợ' },
  doxanh:   { n: 'Đỗ xanh',          lv: 15, src: 'Vườn & Chợ' },
  trung:    { n: 'Trứng gà quê',     lv: 1,  src: 'Nông trại & Chợ' },
  thit:     { n: 'Thịt heo',         lv: 1,  src: 'Chợ Quê' },
  giavi:    { n: 'Gia vị mắm muối',  lv: 1,  src: 'Chợ Quê' },
  bunpho:   { n: 'Bún & Phở',        lv: 5,  src: 'Chợ Quê' },
  botgao:   { n: 'Bột gạo & Bánh đa', lv: 5,  src: 'Chợ Quê' },
  tomca:    { n: 'Tôm & Cá đồng',    lv: 3,  src: 'Chợ Quê' },
  chacom:   { n: 'Chả cốm & Mắm tôm', lv: 6,  src: 'Chợ Quê' },
  duame:    { n: 'Nước dừa & Me',    lv: 10, src: 'Chợ Quê' },
  mangnui:  { n: 'Măng & Gia vị núi', lv: 10, src: 'Chợ Quê' },
  nammien:  { n: 'Nấm & Miến',       lv: 15, src: 'Chợ Quê' },
  thitbo:   { n: 'Thịt bò & Xương',  lv: 20, src: 'Chợ Quê' },
  nepthao:  { n: 'Gạo nếp & Thảo mộc', lv: 25, src: 'Chợ Quê' },
  sentuoi:  { n: 'Sen tươi & Cốt dừa', lv: 28, src: 'Ao sen & Chợ' }
};

/* Chợ Quê họp 06:00–18:00 · chia 3 nhóm sạp (rau trứng / thịt hải sản / đồ khô gia vị) */
const MARKET = {
  raumuong: { n: 'Rau muống',          stall: 'rau',  price: 3,  max: 6, restock: 15, rare: 0, lv: 1 },
  caixanh:  { n: 'Cải xanh',           stall: 'rau',  price: 3,  max: 6, restock: 15, rare: 0, lv: 1 },
  rauthom:  { n: 'Rau thơm & Hành',    stall: 'rau',  price: 4,  max: 5, restock: 15, rare: 0, lv: 3 },
  trung:    { n: 'Trứng gà quê',       stall: 'rau',  price: 5,  max: 6, restock: 15, rare: 0, lv: 1 },
  cachua:   { n: 'Cà chua',            stall: 'rau',  price: 5,  max: 4, restock: 15, rare: 0, lv: 5 },
  cuqua:    { n: 'Củ quả vườn',        stall: 'rau',  price: 6,  max: 4, restock: 15, rare: 0, lv: 5 },
  mangnui:  { n: 'Măng & Gia vị núi',  stall: 'rau',  price: 8,  max: 4, restock: 30, rare: 0, lv: 10 },
  thit:     { n: 'Thịt heo',           stall: 'thit', price: 8,  max: 4, restock: 60, rare: 1, lv: 1 },
  tomca:    { n: 'Tôm & Cá đồng',      stall: 'thit', price: 8,  max: 4, restock: 60, rare: 1, lv: 3 },
  chacom:   { n: 'Chả cốm & Mắm tôm',  stall: 'thit', price: 10, max: 4, restock: 60, rare: 1, lv: 6 },
  thitbo:   { n: 'Thịt bò & Xương',    stall: 'thit', price: 14, max: 3, restock: 60, rare: 1, lv: 20 },
  giavi:    { n: 'Gia vị mắm muối',    stall: 'kho',  price: 4,  max: 5, restock: 30, rare: 0, lv: 1 },
  bunpho:   { n: 'Bún & Phở',          stall: 'kho',  price: 6,  max: 5, restock: 30, rare: 0, lv: 5 },
  botgao:   { n: 'Bột gạo & Bánh đa',  stall: 'kho',  price: 6,  max: 5, restock: 30, rare: 0, lv: 5 },
  duame:    { n: 'Nước dừa & Me',      stall: 'kho',  price: 9,  max: 4, restock: 30, rare: 0, lv: 10 },
  nammien:  { n: 'Nấm & Miến',         stall: 'kho',  price: 10, max: 4, restock: 60, rare: 1, lv: 15 },
  doxanh:   { n: 'Đỗ xanh đặc sản',    stall: 'kho',  price: 11, max: 3, restock: 60, rare: 1, lv: 15 },
  nepthao:  { n: 'Gạo nếp & Thảo mộc', stall: 'kho',  price: 15, max: 3, restock: 60, rare: 1, lv: 25 },
  sentuoi:  { n: 'Sen tươi & Cốt dừa', stall: 'kho',  price: 14, max: 3, restock: 60, rare: 1, lv: 28 }
};

/* 30 món ăn (5 Phổ thông mở sẵn + 25 đặc sản vùng miền · bảo đảm biên lợi nhuận dương cân bằng qua giá chợ) */
const DISH = {
  // Cấp 1 — Phổ thông (Lv.1–3, giá gốc 12–26 xu)
  comque:        { n: 'Cơm quê',                   tier: 1, lv: 1,  reg: 'Quê nhà',    start: 1, need: {},                                                  price: 12,  pt: 4,  cook: 5 },
  xoilac:        { n: 'Xôi lạc muối vừng',         tier: 1, lv: 1,  reg: 'Bắc Bộ',     start: 1, need: { giavi: 1 },                                        price: 16,  pt: 4,  cook: 5 },
  raumuongxao:   { n: 'Rau muống xào tỏi',         tier: 1, lv: 1,  reg: 'Quê nhà',    start: 1, need: { raumuong: 1 },                                     price: 17,  pt: 4,  cook: 6 },
  canhcai:       { n: 'Canh cải xanh',             tier: 1, lv: 1,  reg: 'Quê nhà',    start: 1, stew: 1, need: { caixanh: 1 },                             price: 18,  pt: 4,  cook: 6 },
  trungchien:    { n: 'Trứng chiên mắm',           tier: 1, lv: 1,  reg: 'Quê nhà',    start: 1, need: { trung: 1 },                                        price: 20,  pt: 4,  cook: 6 },
  dauphusothanh: { n: 'Đậu phụ tẩm hành',          tier: 1, lv: 3,  reg: 'Quê nhà',    start: 0, need: { caixanh: 1, rauthom: 1, giavi: 1, trung: 1 },      price: 24,  pt: 4,  cook: 6, hint: 'Bữa chiều mộc mạc: chảo rán vàng thơm mùi hành hoa, mắm muối vừa tay, ăn kèm cải xanh và trứng.' },
  canhcua:       { n: 'Canh cua rau đay mồng tơi', tier: 1, lv: 3,  reg: 'Bắc Bộ',     start: 0, stew: 1, need: { raumuong: 1, rauthom: 1, tomca: 1, giavi: 1 }, price: 26,  pt: 5,  cook: 6, hint: 'Trưa hè nắng gắt chỉ mong bát canh mát từ tôm cua đồng, rau xanh ngoài bờ, thêm nhúm hành thơm và mắm muối.' },
  // Cấp 2 — Ngon (Lv.5–16, giá gốc 35–46 xu, lãi ròng +14..+20 xu)
  buncha:        { n: 'Bún chả Hà Nội',            tier: 2, lv: 5,  reg: 'Miền Bắc',   start: 0, need: { bunpho: 1, thit: 1, cuqua: 1, rauthom: 1 },        price: 40,  pt: 8,  cook: 7, hint: 'Khói than hoa bay góc phố cũ: sợi bún trắng, thịt nướng xém cạnh, ít nộm củ quả giòn và rổ rau thơm.' },
  comtam:        { n: 'Cơm tấm sườn trứng',        tier: 2, lv: 5,  reg: 'Miền Nam',   start: 0, need: { thit: 1, trung: 1, cachua: 1, giavi: 1 },        price: 38,  pt: 8,  cook: 7, hint: 'Đĩa cơm sáng Sài Gòn: miếng thịt nướng cạnh quả trứng ốp lòng đào, vài lát cà chua đỏ và chén mắm pha vừa.' },
  bundau:        { n: 'Bún đậu mắm tôm',           tier: 2, lv: 6,  reg: 'Miền Bắc',   start: 0, need: { bunpho: 1, thit: 1, chacom: 1, rauthom: 1 },       price: 44,  pt: 8,  cook: 7, hint: 'Cái mẹt lót lá chuối trưa Hà Nội: bún lá, thịt luộc thái mỏng, chả cốm thơm và mớ rau thơm chấm mắm tôm.' },
  banhbeo:       { n: 'Bánh bèo chén Huế',         tier: 2, lv: 8,  reg: 'Miền Trung', start: 0, need: { botgao: 1, tomca: 1, rauthom: 1, giavi: 1 },       price: 36,  pt: 7,  cook: 7, hint: 'Món quà chiều bên sông Hương: bột gạo đổ chén mỏng tang, rắc tôm cá chấy đỏ, mỡ hành và nước mắm ớt.' },
  comga:         { n: 'Cơm gà Hội An',             tier: 2, lv: 9,  reg: 'Miền Trung', start: 0, need: { cuqua: 1, rauthom: 1, trung: 1, giavi: 1 },        price: 35,  pt: 8,  cook: 7, hint: 'Hạt cơm nhuộm nghệ vàng ươm nơi phố cổ, trộn cùng củ quả giòn, rau thơm hành răm, trứng béo và chút gia vị.' },
  thitkhotau:    { n: 'Thịt kho tàu nước dừa',     tier: 2, lv: 10, reg: 'Miền Nam',   start: 0, stew: 1, need: { thit: 1, trung: 1, duame: 1, giavi: 1 }, price: 44,  pt: 9,  cook: 8, hint: 'Cứ đến dịp sum vầy là nghe mùi nồi thịt kho rục với trứng vịt, nước dừa sóng sánh và mắm tiêu đậm đà.' },
  menmen:        { n: 'Mèn mén măng núi Hà Giang', tier: 2, lv: 11, reg: 'Tây Bắc',    start: 0, need: { botgao: 1, mangnui: 1, caixanh: 1, giavi: 1 },     price: 38,  pt: 9,  cook: 8, hint: 'Bếp lửa vùng đá xám: bột hạt đồ tơi thơm mùi nương, ăn cùng cải xanh mướt, măng rừng chua dịu và chút muối.' },
  hutieu:        { n: 'Hủ tiếu Mỹ Tho',            tier: 2, lv: 13, reg: 'Miền Nam',   start: 0, stew: 1, need: { bunpho: 1, tomca: 1, thit: 1, rauthom: 1 }, price: 44, pt: 9, cook: 8, hint: 'Sáng sớm bến nước miền Tây: sợi bún dai chan nước ninh thịt ngọt, tôm cá tươi rói và nắm hẹ rau thơm.' },
  comlam:        { n: 'Cơm lam thịt nướng tiêu rừng', tier: 2, lv: 16, reg: 'Tây Nguyên', start: 0, need: { cuqua: 1, mangnui: 1, thit: 1, giavi: 1 },       price: 46,  pt: 10, cook: 8, hint: 'Mùi ống nứa cháy sém trên than hồng: thịt ướp gia vị măng núi, ăn kèm củ quả nướng thơm lừng.' },
  // Cấp 3 — Hảo hạng (Lv.25–36, giá gốc 58–78 xu, lãi ròng +29..+36 xu)
  nemran:        { n: 'Nem rán truyền thống',      tier: 3, lv: 25, reg: 'Miền Bắc',   start: 0, need: { botgao: 1, thit: 1, nammien: 1, trung: 1 },      price: 58,  pt: 12, cook: 8, hint: 'Cỗ quê chẳng thể thiếu đĩa nem giòn: vỏ bánh đa bột gạo gói thịt băm, nấm miến mềm và lòng đỏ trứng gà.' },
  miquang:       { n: 'Mì Quảng tôm thịt',         tier: 3, lv: 25, reg: 'Miền Trung', start: 0, need: { bunpho: 1, tomca: 1, thit: 1, trung: 1 },        price: 58,  pt: 13, cook: 8, hint: 'Tô mì xứ Quảng chan ít nước mà đậm tình: sợi mì dai, tôm cá đồng, lát thịt rim và nửa quả trứng.' },
  canhchua:      { n: 'Canh chua cá đồng',         tier: 3, lv: 25, reg: 'Miền Nam',   start: 0, stew: 1, need: { tomca: 1, cachua: 1, cuqua: 1, duame: 1 }, price: 60, pt: 13, cook: 8, hint: 'Chiều mưa bên rạch nước: cá đồng nấu cùng cà chua đỏ, củ quả giòn và chút vị me chua thanh ngọt.' },
  banhxeo:       { n: 'Bánh xèo giòn rụm',         tier: 3, lv: 25, reg: 'Miền Nam',   start: 0, need: { botgao: 1, tomca: 1, duame: 1, rauthom: 1 },     price: 60,  pt: 14, cook: 9, hint: 'Tiếng chảo kêu xèo vui tai: bột gạo hòa cốt dừa vàng ruộm ôm tôm đồng, gói ngập rau thơm vườn nhà.' },
  bunbohue:      { n: 'Bún bò Huế',                tier: 3, lv: 25, reg: 'Miền Trung', start: 0, stew: 1, need: { bunpho: 1, thitbo: 1, thit: 1, nepthao: 1 }, price: 78, pt: 15, cook: 9, hint: 'Nồi nước dùng đỏ au xứ cố đô: bún sợi to, thịt bò kèm thịt heo hầm kỹ, dậy mùi thảo mộc nếp thơm.' },
  chekho:        { n: 'Chè kho Phủ Dầy',           tier: 3, lv: 25, reg: 'Di sản',     start: 0, stew: 1, need: { doxanh: 2, duame: 1, giavi: 1 },          price: 70,  pt: 16, cook: 9, hint: 'Món dâng lễ quê Nam Định: hai phần đỗ xanh đãi sạch sên thật khéo cùng đường dừa và chút gia vị ấm.' },
  chacalavong:   { n: 'Chả cá Lã Vọng',            tier: 3, lv: 26, reg: 'Miền Bắc',   start: 0, need: { tomca: 1, rauthom: 1, bunpho: 1, chacom: 1 },    price: 62,  pt: 14, cook: 9, hint: 'Chảo nóng xèo trên bàn gỗ phố cổ: cá vàng thơm ngát thì là rau thơm, ăn kèm bún rối và chút mắm tôm chả cốm.' },
  comhen:        { n: 'Cơm Hến Cố Đô',             tier: 3, lv: 28, reg: 'Miền Trung', start: 0, need: { tomca: 1, sentuoi: 1, raumuong: 1, giavi: 1 },   price: 64,  pt: 13, cook: 8, hint: 'Quà dân dã mà cầu kỳ đất Huế: hến nhỏ xào cay, rau muống giòn, chút bùi cốt sen tươi và mắm muối vừa miệng.' },
  laumam:        { n: 'Lẩu mắm miền Tây',          tier: 3, lv: 32, reg: 'Miền Nam',   start: 0, stew: 1, need: { tomca: 1, cachua: 1, cuqua: 1, mangnui: 1 }, price: 62, pt: 15, cook: 9, hint: 'Nồi lẩu sôi sùng sục giữa hiên nhà: hương cá tôm sông nước hòa vị cà chua, củ quả đồng và măng non.' },
  banhit:        { n: 'Bánh ít lá gai',            tier: 3, lv: 36, reg: 'Miền Trung', start: 0, need: { botgao: 1, doxanh: 1, duame: 1, sentuoi: 1 },    price: 76,  pt: 15, cook: 9, hint: 'Chiếc bánh đen óng dẻo thơm đất Bình Định: bột gạo bọc nhân đỗ xanh sên dừa và hạt sen bùi ngọt.' },
  // Cấp 4 — Thượng hạng (Lv.46–50, giá gốc 96–115 xu, lãi ròng +50..+68 xu)
  chehatsen:     { n: 'Chè Hạt Sen Long Nhãn',     tier: 4, lv: 46, reg: 'Cung đình',  start: 0, stew: 1, need: { sentuoi: 2, duame: 1, nepthao: 1 },       price: 102, pt: 19, cook: 10, hint: 'Chén chè trong veo như sương sớm: hai phần sen tươi bùi bở, ngọt thanh đường dừa thoảng mùi thảo mộc.' },
  phobo:         { n: 'Phở bò Gia Truyền',         tier: 4, lv: 50, reg: 'Miền Bắc',   start: 0, stew: 1, need: { bunpho: 1, thitbo: 1, nepthao: 1, rauthom: 1 }, price: 96, pt: 18, cook: 10, hint: 'Sớm tinh mơ Hà Nội: bánh phở mềm, thịt bò tái nạm, nước xương thơm mùi thảo mộc quế hồi và nắm hành hoa.' },
  banhchung:     { n: 'Bánh chưng Cỗ Quê',         tier: 4, lv: 50, reg: 'Miền Bắc',   start: 0, need: { nepthao: 1, doxanh: 1, thit: 1, giavi: 1 },      price: 98,  pt: 20, cook: 11, hint: 'Bếp củi thức thâu đêm giáp Tết: nếp thơm ôm lớp đỗ xanh bở, thịt ba chỉ béo và hạt tiêu muối đậm.' },
  battran:       { n: 'Mâm Cỗ Bát Trân Di Sản',    tier: 4, lv: 50, reg: 'Di sản',     start: 0, need: { thitbo: 1, tomca: 1, nammien: 1, nepthao: 1 },   price: 115, pt: 22, cook: 11, hint: 'Mâm cỗ quý ngày trọng đại: hội tụ thịt bò ngon, tôm cá tươi, nấm miến thanh và gạo nếp hương thảo.' }
};

/* Nhịp khách ăn theo hạng quán 1–4 (giãn nhịp tự nhiên tránh dồn xu quá nhanh) */
const PACE = { seats: [5, 8, 12, 18], gap: [21, 15.5, 11.5, 8.5] };
const STAR_PT = 4, starCost = (d, s) => Math.round(DISH[d].price * (s === 1 ? 8 : 18) / 5) * 5;
const FLAV = { toiot: { n: 'Đậm đà tỏi ớt', s: 'Tỏi ớt' }, thanhchay: { n: 'Vị thanh chay', s: 'Thanh chay' }, vung: { n: 'Thơm bùi vừng', s: 'Vừng rang' } };

const STAFF = {
  waiter:   { n: 'Chị Tấm',     role: 'waiter',   r: 'Chạy bàn', lv: 1,  upLv: [1, 8, 25],   cost: [1000, 2200, 4000], pt: [12, 22, 34], home: [160, 112], d: 'Chị ít nói mà chu đáo, bưng bê chưa bao giờ đổ một giọt canh, bàn nào lau xong cũng sạch bong.', trait: 'Bền bỉ · Đúng giờ · Không làm phật ý ai' },
  cotu:     { n: 'Cô Tư',       role: 'waiter',   r: 'Chạy bàn', lv: 6,  upLv: [6, 16, 32],  cost: [1400, 2800, 4800], pt: [14, 24, 36], home: [188, 112], fast: 1.22, forget: .22, charm: 1, d: 'Chân nhanh như sóc, miệng cười ngọt làm khách vui hết sẩy (+12% tip), mỗi tội lắm lúc quay lại quên mất bàn nào gọi trước.', trait: 'Nhanh +22% & Khéo mồm (+12% tip) · Hơi đãng trí' },
  anhnam:   { n: 'Anh Năm',     role: 'waiter',   r: 'Chạy bàn', lv: 14, upLv: [14, 24, 40], cost: [1800, 3400, 5600], pt: [14, 24, 36], home: [132, 112], fast: 1.22, forget: .22, charm: 1, heartBonus: 1, d: 'Hay pha trò làm cả bàn cười rôm rả, khách quen cứ gặp là quý (+12% tip, +1 tim), chỉ tội đôi khi ham chuyện quên việc.', trait: 'Dẻo miệng (+12% tip, +1 tim) · Hơi ham chuyện' },
  gardener: { n: 'Lão Hạc',     role: 'gardener', r: 'Làm vườn', lv: 8,  upLv: [8, 20, 35],  cost: [1100, 2400, 4200], pt: [12, 20, 30], home: [176, 98], d: 'Sáng sớm đã ra vườn tưới từng gốc rau, nhặt từng quả trứng ấm. Xong việc lão lại ngồi gốc cau rì rầm cùng Cậu Vàng.', trait: 'Chăm chỉ · Rành đất cát · Bạn thân Cậu Vàng' },
  chef:     { n: 'Anh Tí',      role: 'chef',     r: 'Phụ bếp',  lv: 10, upLv: [10, 20, 36], cost: [1200, 2600, 4800], pt: [14, 25, 38], home: [88, 97], d: 'Ít màu mè nhưng chắc tay, nhớ kỹ từng bàn dặn cay hay nhạt, lửa bếp lúc nào cũng đều.', trait: 'Chắc tay · Nhớ kỹ khẩu vị khách' },
  bachai:   { n: 'Bác Hai',     role: 'chef',     r: 'Phụ bếp',  lv: 18, upLv: [18, 28, 44], cost: [1700, 3400, 5800], pt: [16, 28, 42], home: [110, 97], perfRate: .75, wrongFlav: .35, d: 'Tay nghề đảo chảo khét tiếng cả xóm (75% ra món Tuyệt hảo ★), chỉ có điều bác nấu theo cảm hứng nên thỉnh thoảng bỏ nhầm lọ gia vị (35%).', trait: '75% Tuyệt hảo · Hay nêm theo cảm hứng' },
  cudau:    { n: 'Cụ Dậu còng', role: 'chef',     r: 'Phụ bếp',  lv: 28, upLv: [28, 38, 50], cost: [2300, 4200, 6800], pt: [16, 28, 42], home: [130, 97], slow: 1.45, forget: .28, bonus50: .35, perfRate: .4, d: 'Cụ nấu chậm rãi kiểu cũ nhưng ai ăn cũng mê tít (35% khách thương boa thêm +35% xu), chỉ tội lưng còng nên hay nghỉ lấy hơi.', trait: '35% khách quý boa +35% xu · Chậm rãi & hay quên' }
};

const REG = {
  bacba:   { n: 'Bác Ba',   r: 'Nông dân',         like: 'raumuongxao', fl: 'toiot',     pa: 74 },
  culoi:   { n: 'Cụ Lợi',   r: 'Bô lão làng',      like: 'chekho',      fl: 'vung',      pa: 82 },
  belan:   { n: 'Bé Lan',   r: 'Sinh viên',        like: 'comtam',      fl: 'toiot',     pa: 68 },
  chihanh: { n: 'Chị Hạnh',       r: 'Khách hành hương',               like: 'chekho',      fl: 'thanhchay', pa: 72 },
  anhtuan: { n: 'Anh Tuấn',       r: 'Kỹ sư công trình',               like: 'comque',      fl: 'vung',      pa: 58 },
  hmong:   { n: 'Mẩy Súa',        r: "Cô gái H'Mông · Hà Giang",       like: 'buncha',      fl: 'toiot',     pa: 76 },
  thai:    { n: 'Lò Thị Ban',     r: 'Nghệ nhân Thái · Sơn La',        like: 'canhcai',     fl: 'vung',      pa: 78 },
  dao:     { n: 'Triệu Mùi Chài', r: 'Thầy thuốc Dao Đỏ · Lào Cai',    like: 'nemran',      fl: 'toiot',     pa: 74 },
  ede:     { n: 'Y Moan',         r: 'Nhạc công Ê Đê · Đắk Lắk',       like: 'bunbohue',    fl: 'toiot',     pa: 70 },
  cham:    { n: 'Thị Hani',       r: 'Nghệ nhân gốm Chăm · Ninh Thuận', like: 'banhbeo',     fl: 'thanhchay', pa: 76 },
  khmer:   { n: 'Sóc Kha',        r: 'Vũ công Khmer · Sóc Trăng',      like: 'banhxeo',     fl: 'vung',      pa: 72 }
};

const RARITY = {
  1: { n: 'Bình thường', cls: 'r1' },
  2: { n: 'Tinh xảo',    cls: 'r2' },
  3: { n: 'Quý hiếm',    cls: 'r3' },
  4: { n: 'Tuyệt sắc',   cls: 'r4' }
};
const REP_INIT = 65, REP_MIN_OPEN = 50, REP_FINE = 100;

/* 42 vật phẩm trang trí & tùy biến (thêm 6 Tranh Tứ Phủ Hàng Trống pixel art mới · tách rời khỏi EXP lên cấp) */
const DECOR = {
  // Đồ nội thất & bình hoa bày quán / Điện thờ
  ghenhua:        { n: 'Ghế nhựa đỏ quê nhà',           lv: 2,  c: 90,   pt: 8,  rarity: 1, slot: 'decor',      map: 'quan',    set: 'Nhà quê Bắc Bộ',   at: [38, 224],  d: 'Ghế nhựa đỏ mộc mạc góc hiên đón khách vãng lai.' },
  cucmamxoi:      { n: 'Chậu Cúc mâm xôi',              lv: 3,  c: 75,   pt: 6,  rarity: 1, slot: 'vase',       map: 'quan',    set: 'Lọ hoa & Gốm',     at: [168, 236], d: 'Cụm hoa cúc vàng rực tròn xoe đón nắng bậc hiên quán.' },
  cucvang:        { n: 'Bình hoa cúc vàng',             lv: 4,  c: 85,   pt: 7,  rarity: 1, slot: 'vase',       map: 'quan',    set: 'Nhà quê Bắc Bộ',   at: [264, 86],  d: 'Bình hoa cúc tươi đặt gọn trên quầy gỗ cùng Mẹ.' },
  chumnuoc:       { n: 'Chum nước gốm cổ',              lv: 7,  c: 130,  pt: 10, rarity: 1, slot: 'decor',      map: 'quan',    set: 'Nhà quê Bắc Bộ',   at: [62, 92],   d: 'Chum gốm sành men nâu giữ hơi mát bên gian bếp.' },
  daophat:        { n: 'Bình Đào Phai Nhật Tân',        lv: 11, c: 210,  pt: 10, rarity: 2, slot: 'vase',       map: 'quan',    set: 'Lọ hoa & Gốm',     at: [226, 94],  d: 'Cành đào phai dáng huyền nở hồng thanh tao cạnh quầy Mẹ.' },
  trauba:         { n: 'Chậu trầu bà xanh',             lv: 16, c: 180,  pt: 11, rarity: 2, slot: 'vase',       map: 'quan',    set: 'Hiện đại ấm cúng', at: [388, 94],  d: 'Chậu cây xanh mát đặt cạnh lối vào Điện thờ.' },
  maivang:        { n: 'Bình Mai Vàng Phương Nam',      lv: 16, c: 260,  pt: 12, rarity: 2, slot: 'vase',       map: 'quan',    set: 'Lọ hoa & Gốm',     at: [484, 92],  roomLv: 15, d: 'Bình mai vàng rực rỡ bày trên đôn gỗ Phòng Cơm Gia Đình.' },
  sen:            { n: 'Bình sen Bát Tràng',            lv: 22, c: 280,  pt: 16, rarity: 2, slot: 'vase',       map: 'quan',    set: 'Góc Văn hóa',      at: [368, 92],  d: 'Bình gốm men ngọc cắm hoa sen hồ Tịnh Tâm.' },
  sendong:        { n: 'Cặp Bình Sen Đồng Đỏ',          lv: 28, c: 580,  pt: 18, rarity: 3, slot: 'vase',       map: 'dientho', set: 'Lọ hoa & Gốm',     at: [143, 213], d: 'Đôi bình sen chạm đồng đặt trên đôn gỗ hai bên thảm Điện thờ.' },
  lucbinh_chudau: { n: 'Lục Bình Chu Đậu Vẽ Lam',       lv: 46, c: 1350, pt: 28, rarity: 4, slot: 'vase',       map: 'dientho', set: 'Lọ hoa & Gốm',     at: [82, 184],  d: 'Men trắng ngà họa tiết hoa sen xanh coban bày tại Điện Thờ.' },
  // Đèn lồng & Ánh sáng không gian
  den_maytre:     { n: 'Đèn Mây Tre Đan Mộc',           lv: 6,  c: 110,  pt: 8,  rarity: 1, slot: 'lamp',       map: 'quan',    set: 'Đèn & Ánh sáng',   at: [108, 46],  d: 'Treo phía trên gian bếp, tỏa ánh vàng dịu ấm áp.' },
  denlong:        { n: 'Đèn lồng giấy dó đỏ',          lv: 12, c: 200,  pt: 14, rarity: 2, slot: 'lamp',       map: 'quan',    set: 'Truyền thống Việt', at: [190, 46],  d: 'Đèn lồng đỏ giấy dó soi sáng khu bếp và sảnh chính.' },
  den_hoian:      { n: 'Cụm Đèn Lồng Hội An',           lv: 18, c: 310,  pt: 14, rarity: 2, slot: 'lamp',       map: 'quan',    set: 'Đèn & Ánh sáng',   at: [708, 46],  d: 'Đủ sắc lụa vàng – ngọc – gấm đung đưa soi Phòng Trà & sảnh.' },
  den_keoquan:    { n: 'Đèn Kéo Quân Cổ Truyền',        lv: 32, c: 680,  pt: 20, rarity: 3, slot: 'lamp',       map: 'quan',    set: 'Đèn & Ánh sáng',   at: [304, 46],  d: 'Có hoạt ảnh bóng ngựa/cá xoay tròn lung linh từ 16:40.' },
  den_cungdinh:   { n: 'Đèn Cung Đình Chạm Rồng',       lv: 48, c: 1600, pt: 30, rarity: 4, slot: 'lamp',       map: 'dientho', set: 'Đèn & Ánh sáng',   at: [240, 26],  d: 'Cặp đèn gỗ gụ viền vàng uy nghi chính giữa Điện thờ.' },
  // Tranh Truyền thống & Tranh Tứ Phủ (KHÔNG thay 3 tranh Điện thờ)
  tranh_dongho:      { n: 'Tranh Đông Hồ: Đàn Gà & Lợn',      lv: 5,  c: 105,  pt: 8,  rarity: 1, slot: 'art', map: 'quan', set: 'Tranh Nghệ thuật', at: [68, 52],   d: 'In giấy điệp vàng óng, biểu tượng sung túc no đủ ngày mùa.' },
  tranh_kimhoang:    { n: 'Tranh Kim Hoàng: Thần Kê Đỏ',      lv: 14, c: 250,  pt: 12, rarity: 2, slot: 'art', map: 'quan', set: 'Tranh Nghệ thuật', at: [246, 52],  d: 'Nền giấy điều đỏ rực vùng Hoài Đức, giữ cửa đón phúc.' },
  tranh_langsinh:    { n: 'Tranh Làng Sình xứ Huế',           lv: 20, c: 320,  pt: 14, rarity: 2, slot: 'art', map: 'quan', set: 'Tranh Nghệ thuật', at: [546, 52],  roomLv: 15, d: 'Nét khắc mộc Cố Đô thanh tao treo tại Phòng Cơm Gia Đình.' },
  hangtrong:         { n: 'Tranh dân gian Hàng Trống',        lv: 30, c: 420,  pt: 24, rarity: 3, slot: 'art', map: 'quan', set: 'Góc Văn hóa',      at: [345, 56],  d: 'Tranh khắc gỗ tô màu vờn thủ công bày tại Góc Văn hóa.' },
  tranh_tubinh:      { n: 'Bộ Tứ Bình Tùng–Cúc–Trúc–Mai',     lv: 34, c: 750,  pt: 22, rarity: 3, slot: 'art', map: 'quan', set: 'Tranh Nghệ thuật', at: [708, 52],  roomLv: 30, d: '4 bức tranh bốn mùa treo dọc vách Phòng Trà & Phòng Cơm.' },
  tranh_lieuhanh:    { n: 'Tranh Mẫu Liễu Hạnh (Vân Hương)',  lv: 36, c: 850,  pt: 24, rarity: 3, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [384, 54],  d: 'Treo riêng bên lối vào Điện Thờ — Mẫu Đệ Nhất áo đỏ ngự mây Phủ Dầy.' },
  tranh_tamtoa:      { n: 'Tam Tòa Thánh Mẫu Khảm Xà Cừ',     lv: 50, c: 2100, pt: 35, rarity: 4, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [888, 50],  roomLv: 50, d: 'Bức khảm trai 3 sắc Đỏ–Xanh–Trắng tuyệt mỹ treo tại Phòng VIP Di Sản.' },
  // 6 Tranh Tứ Phủ Pixel Art (Phong Cách Hàng Trống — ảnh gốc sắc nét 216×288)
  tranh_thuongthien: { n: 'Tranh Mẫu Đệ Nhất Thượng Thiên',   lv: 12, c: 280,  pt: 16, rarity: 2, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [282, 52],  artKey: 'tp_thuongthien', img: 'assets/shrine/tp_thuongthien.png', d: 'Thiên Phủ sắc đỏ son — Mẫu áo bào phượng, mũ tua ngọc, mây ngũ sắc phong cách Hàng Trống treo tại Sảnh Chính.' },
  tranh_diatien:     { n: 'Tranh Mẫu Đệ Nhị Địa Tiên',        lv: 18, c: 420,  pt: 18, rarity: 3, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [500, 52],  roomLv: 15, artKey: 'tp_diatien',     img: 'assets/shrine/tp_diatien.png',     d: 'Địa Phủ sắc vàng nghệ — Mẫu Liễu Hạnh cầm gậy như ý hoa sen ngọc, treo tại Phòng Cơm Gia Đình.' },
  tranh_mauthoai:    { n: 'Tranh Mẫu Đệ Tam Thoải Phủ',       lv: 24, c: 580,  pt: 20, rarity: 3, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [592, 52],  roomLv: 15, artKey: 'tp_mauthoai',    img: 'assets/shrine/tp_mauthoai.png',    d: 'Thoải Phủ sắc trắng ngọc — đôi Bạch Xà uốn lượn trên sóng thủy ba và sen trắng, treo tại Phòng Cơm Gia Đình.' },
  tranh_thuongngan:  { n: 'Tranh Mẫu Đệ Tứ Nhạc Phủ',         lv: 30, c: 720,  pt: 22, rarity: 3, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [662, 52],  roomLv: 30, artKey: 'tp_thuongngan',  img: 'assets/shrine/tp_thuongngan.png',  d: 'Nhạc Phủ sắc xanh ngọc bích — Mẫu Thượng Ngàn giữa núi non sơn trang tùng trúc, treo tại Phòng Trà.' },
  tranh_nguho:       { n: 'Tranh Ngũ Hổ Hàng Trống',          lv: 38, c: 980,  pt: 26, rarity: 4, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ',     at: [754, 52],  roomLv: 30, artKey: 'tp_nguho',       img: 'assets/shrine/tp_nguho.png',       d: 'Năm ông Hổ Ngũ Hành – Ngũ Phương cùng cờ ngũ kỳ, gươm báu và sao Thất Tinh trấn trạch tại Phòng Trà.' },
  tranh_congdong:    { n: 'Tranh Công Đồng Tứ Phủ (Hàng Trống)', lv: 50, c: 1750, pt: 34, rarity: 4, slot: 'art', map: 'quan', set: 'Tranh Tứ Phủ', at: [824, 52],  roomLv: 50, artKey: 'tp_congdong',    img: 'assets/shrine/tp_congdong.png',    d: 'Hội đồng Bốn Phủ sắc Đỏ–Vàng–Trắng–Xanh hội tụ đầy đủ ban thờ, cờ ngũ kỳ và đôi Ông Lốt tại Phòng VIP Di Sản.' },
  // Gạch lát sàn & Kiến trúc sàn (Trang bị thay đổi mặt sàn thực tế trong quán)
  san_datnung:    { n: 'Gạch Đất Nung Cổ Rêu Mờ',       lv: 1,  c: 80,   pt: 5,  rarity: 1, slot: 'floor',      set: 'Kiến trúc sàn',   perk: 'Thay mặt sàn gạch đất nung mộc Bắc Bộ', d: 'Viên gạch đỏ nung truyền thống thân quen.' },
  san_battrang:   { n: 'Gạch Bát Tràng Đỏ Son',         lv: 12, c: 290,  pt: 12, rarity: 2, slot: 'floor',      set: 'Kiến trúc sàn',   perk: 'Thay mặt sàn gạch Bát Tràng son sắc nét', d: 'Mặt sàn đỏ son trầm ấm, khang trang.' },
  san_gachbong:   { n: 'Gạch Bông Cổ Điển Đông Dương',  lv: 26, c: 620,  pt: 20, rarity: 3, slot: 'floor',      set: 'Kiến trúc sàn',   perk: 'Thay mặt sàn gạch bông hoa chanh 4 màu', d: 'Hoa văn Đông Dương cân xứng cổ điển.' },
  san_golim:      { n: 'Sàn Gỗ Lim Khảm Đồng',          lv: 42, c: 1450, pt: 28, rarity: 4, slot: 'floor',      set: 'Kiến trúc sàn',   perk: 'Thay mặt sàn ván gỗ lim chỉ đồng bóng đẹp', d: 'Ván gỗ lim sẫm ánh dầu kết hợp chỉ đồng tinh xảo.' },
  // Bếp & Bộ nồi (Trang bị đổi ngoại hình bếp + hiệu ứng nhẹ không EXP)
  noibot:         { n: 'Nồi Đất Kho Tộ Bát Tràng',      lv: 4,  c: 130,  pt: 6,  rarity: 1, slot: 'stove',      set: 'Bếp & Bộ nồi',    perk: '+2 xu cho các món kho / canh', d: 'Bộ nồi đất nung truyền thống giữ nhiệt ngọt vị.' },
  chaogang:       { n: 'Chảo Gang & Xửng Hấp Tre',      lv: 15, c: 380,  pt: 12, rarity: 2, slot: 'stove',      set: 'Bếp & Bộ nồi',    perk: 'Tốc độ nấu trên bếp nhanh +10%', d: 'Chảo gang dày kết hợp xửng tre thơm mùi lá.' },
  noidong:        { n: 'Nồi Đồng Đỏ Gò Thủ Công',       lv: 29, c: 820,  pt: 18, rarity: 3, slot: 'stove',      set: 'Bếp & Bộ nồi',    perk: 'Vạch vàng Đảo lửa rộng hơn +20%', d: 'Nồi đồng đỏ gò tay truyền nhiệt cực đều.' },
  noihoangtrieu:  { n: 'Bộ Nồi Hoàng Triều Men Ngọc',   lv: 45, c: 1850, pt: 26, rarity: 4, slot: 'stove',      set: 'Bếp & Bộ nồi',    perk: 'Nấu nhanh +18% & +25% tự Tuyệt hảo', d: 'Nồi men ngọc viền vàng cung đình quý hiếm.' },
  // Trang phục cho Phong & Mẹ (Trang bị đổi sprite nhân vật + chân dung hội thoại)
  ao_nausong:     { n: 'Áo Nâu Sồng Nhà Quê',           lv: 3,  c: 90,   pt: 5,  rarity: 1, slot: 'outfitP',    set: 'Trang phục',      perk: 'Phong đi ngoài Vườn nhanh hơn +8%', d: 'Bộ nâu sồng mộc mạc tiện chăm vườn, nuôi gà.' },
  ao_baba:        { n: 'Áo Bà Ba Xứ Dừa (Mẹ)',          lv: 10, c: 220,  pt: 10, rarity: 2, slot: 'outfitM',    set: 'Trang phục',      perk: 'Mẹ khoác áo bà ba tím/gụ thanh nhã', d: 'Trang phục dịu dàng cho Mẹ đứng quầy.' },
  ao_gamhoi:      { n: 'Áo Gấm Tơ Tằm Phố Hội',         lv: 22, c: 520,  pt: 16, rarity: 3, slot: 'outfitP',    set: 'Trang phục',      perk: '+5% cơ hội khách thưởng thêm tip (+5 xu)', d: 'Áo gấm tơ tằm lịch lãm cho Phong tiếp khách.' },
  ao_nguthan:     { n: 'Áo Ngũ Thân Cổ Đứng',           lv: 35, c: 780,  pt: 20, rarity: 3, slot: 'outfitP',    set: 'Trang phục',      perk: '+1 quỹ công đức mỗi khi thắp hương', d: 'Áo ngũ thân trang nghiêm khi bước vào Điện thờ.' },
  ao_tacdisan:    { n: 'Áo Tấc Hoa Sen Di Sản',          lv: 49, c: 2000, pt: 32, rarity: 4, slot: 'outfitBoth', set: 'Trang phục',      perk: 'Cả Phong & Mẹ mặc lễ phục gấm đỏ-vàng cao quý', d: 'Bộ lễ phục Di Sản đỉnh cao cho cả hai mẹ con.' },
  den_nonla:      { n: 'Dây Đèn Nón Lá Đình Làng',       lv: 8,  c: 240,  pt: 12, rarity: 2, slot: 'lamp',       map: 'quan',    set: 'Đèn & Ánh sáng',   at: [214, 46], d: 'Dây đèn lồng nón lá xếp tầng ấm áp, phát sáng lung linh từ 16:40.' }
};
const SHRINE = [{ n: 'Thay bát hương, lau dọn ban thờ', c: 40 }, { n: 'Đèn dầu và hoa tươi', c: 80 }, { n: 'Sơn son lại cửa võng', c: 140 }];

/* Hàng hóa Chợ Phiên Đình Làng (mức giá đúng yêu cầu + công dụng thực tế gắn vòng lặp Quán & Điện) */
const DINH_SHOP = {
  trada:     { n: 'Trà đá vối gốc đa',       c: 5,   ic: 'trada',     act: 'drink', d: 'Uống tại quán nước 5 xu: nghe tin khách quen thích món gì, +5% tốc độ chạy tạm & mở Sổ tay.' },
  keoduong:  { n: 'Kẹo đường & Kẹo kéo',     c: 10,  ic: 'keoduong',  act: 'pouch', d: 'Tặng khách đang chờ ăn hoặc khách quen để tăng +1 tim thân thiết (tối đa 2 lần/ngày).' },
  tohe:      { n: 'Tò he nghệ nhân',         c: 50,  ic: 'tohe',      act: 'pouch', d: 'Con giống bột nặn dân gian: tặng khách đang chờ để hồi ngay +35% thanh kiên nhẫn & +2 tim.' },
  huongtram: { n: 'Hương trầm Đình Làng',    c: 67,  ic: 'huongtram', act: 'pouch', d: 'Mang vào Điện Thờ thắp để nhận +3 Quỹ Công đức và +2 đ Uy tín (1 lần/ngày).' },
  nonla:     { n: 'Nón lá cổ truyền (Đội)',  c: 180, ic: 'nonla',     act: 'hat',   d: 'Phụ kiện đội đầu cho Phong ở ngoài trời (Làng · Vườn · Chợ · Đình), tăng +10% tốc độ đi lại.' }
};

/* Thông tin 3 bộ môn Cờ solo trực tiếp với Cụ Lợi tại Chiếu Cờ Đình Làng */
const CHESS_MODES = {
  tuong: { n: 'Cờ Tướng (9×10)', side: 'Đỏ', d: 'Luật đầy đủ 9×10: Tướng/Sĩ trong Cửu Cung, Tượng cản mắt không qua sông, Mã cản chân, Pháo nhảy ngòi, cấm lộ mặt Tướng.' },
  vua:   { n: 'Cờ Vua (8×8)',    side: 'Trắng', d: 'Bàn cờ chuẩn 8×8 đấu solo với Cụ Lợi: hỗ trợ nhập thành, bắt tốt qua đường, phong Hậu, báo Chiếu & Chiếu bí.' },
  vay:   { n: 'Cờ Vây (9×9)',    side: 'Đen', d: 'Bàn 9×9 bắt quân hết khí, cấm tự sát & lặp Ko, Bỏ lượt tính đất theo Luật Khu vực (+Komi 5.5 cho Trắng).' }
};

const WORLD_LOCS = [
  { id: 'cho',     n: 'Chợ Quê',      sub: '06:00–18:00 · Nguyên liệu nấu',     ic: 'cho',    x: 10, y: 54, at: [240, 224] },
  { id: 'lang',    n: 'Đường Làng',   sub: 'Lối giữa nối Quán · Chợ · Đình',    ic: 'road',   x: 36, y: 56, at: [318, 224] },
  { id: 'quan',    n: 'Quán Nhà Phong', sub: '06:00–14:00 · Bếp & Đón khách',   ic: 'comque', x: 36, y: 26, at: [214, 120] },
  { id: 'dientho', n: 'Điện Thờ',     sub: 'Thắp hương · Công đức · Chia lộc',  ic: 'lotus',  x: 60, y: 18, at: [240, 236] },
  { id: 'vuon',    n: 'Nông Trại Vườn', sub: 'Trồng rau · Chuồng gà · Cậu Vàng', ic: 'leaf',  x: 64, y: 46, at: [57, 100] },
  { id: 'dinh',    n: 'Đình Làng',    sub: '14:00–22:00 Hội · Đấu Cờ · Chụp Xe Hoa', ic: 'trada', x: 86, y: 54, at: [36, 224] }
];

const CODEX = {
  tinnguong: ['Tín ngưỡng thờ Mẫu', 'lotus', 'Người Việt mình hay gọi đất trời là Mẹ — mưa nắng, rừng núi, sông ngòi đều như vòng tay che chở.<br><br>Nén hương dâng lên chẳng cầu gì cao xa: nhà yên, người khỏe, bữa cơm đủ đầy.', 'Trò chuyện với Mẹ ở quầy'],
  thien: ['Thiên phủ: Miền Trời', 'sun', 'Màu đỏ son của mây chiều, sấm chớp và bốn mùa đổi tiết.<br><br>Làm ruộng trông trời, nên mỗi lần mưa thuận gió hòa, câu cảm ơn đầu tiên bao giờ cũng hướng lên cao.', 'Ngồi nghỉ dưới cây đa đầu làng'],
  nhac: ['Nhạc phủ: Miền Rừng', 'raumuong', 'Xanh thẳm màu đại ngàn Thượng Ngàn.<br><br>Cây tre làm hàng rào, măng rừng kho bữa cơm, lá thuốc mát gan — thứ gì cũng từ rừng mà về đến ngõ.', 'Ghé khóm tre trong vườn'],
  thoai: ['Thoải phủ: Miền Nước', 'can', 'Sắc trắng trong của mặt sông sớm.<br><br>Dân gian gọi “Thoải” là đọc trại của chữ “Thủy” — dòng nước lặng thầm chở phù sa nuôi cả cánh đồng.', 'Ngắm ao sen trong vườn'],
  dia: ['Địa phủ: Miền Đất', 'doxanh', 'Sắc vàng của đồng lúa chín rộ cuối thu.<br><br>Hạt đỗ, củ khoai, nắm rau cải… đất hiền chẳng nói năng gì, chỉ lặng lẽ trả lại gấp nhiều lần công người chăm.', 'Thu hoạch lứa rau đầu tiên'],
  unesco: ['Di sản nhân loại 2016', 'book', 'Năm 2016, UNESCO ghi danh Thực hành Tín ngưỡng thờ Mẫu Tam phủ của người Việt là Di sản văn hóa phi vật thể của nhân loại.<br><br>Ở đồng bằng Bắc Bộ, nếp Tứ phủ vẫn đi cùng đời sống xóm làng từ bao đời.', 'Cô Mai ghé thăm buổi chiều'],
  thandien: ['Bố cục điện thờ', 'lantern', 'Lệ cũ “Thượng Phật hạ Mẫu”: ban trên cao chỉ bày hoa quả, lễ chay thanh tịnh.<br><br>Phía dưới là ban Công Đồng Tứ Phủ, hai bên đặt ban Mẫu Thượng Ngàn và ban Trần Triều trang nghiêm.', 'Thắp hương tại điện thờ'],
  letaitam: ['Lễ tại tâm', 'heart', 'Các cụ hay dặn, mâm cao cỗ đầy cũng không quý bằng cái lòng thật.<br><br>Hòm công đức trong quán để riêng, chỉ sửa sang điện nhỏ với sẻ chia cho bà con quanh xóm.', 'Có người đặt lễ vào Quỹ công đức'],
  chialoc: ['Nét đẹp Chia lộc', 'loc', 'Sau tuần hương, chiếc bánh oản hay nải chuối chín lại được chia tay nhau mang về.<br><br>Chẳng đáng là bao, nhưng ai cầm về cũng thấy ấm như vừa nhận lời hỏi thăm của cả xóm.', 'Chia lộc cho dân làng lần đầu'],
  chekho: ['Chè kho Phủ Dầy', 'chekho', 'Đỗ xanh đãi sạch đồ chín, giã mịn rồi sên đường trên lửa nhỏ cho tới khi dẻo quánh, rắc thêm nhúm vừng vàng.<br><br>Mỗi độ tháng Ba về hội Phủ Dầy, nghe mùi chè kho là thấy nao nao cả lòng.', 'Nấu đĩa chè kho đầu tiên'],
  chauvan: ['Hát Chầu văn', 'star', 'Tiếng đàn nguyệt réo rắt đi cùng nhịp phách giòn và tiếng trống con.<br><br>Lúc khoan thai như sương qua hiên, lúc rộn ràng như gió thổi qua nương — nghe một lần là khó quên.', 'Chú Hùng cung văn ghé thăm'],
  hangtrong: ['Tranh Hàng Trống', 'menu', 'Nét đen in từ ván khắc gỗ, còn màu sắc thì vờn bằng tay nên bức nào cũng có hơi người riêng.<br><br>Nửa in, nửa vẽ — cái duyên rất khẽ của phố cổ Hà Nội xưa.', 'Treo Tranh dân gian Hàng Trống'],
  bamien: ['Thờ Mẫu ba miền', 'road', 'Miền Bắc quen thuộc với Tứ phủ và Mẫu Liễu Hạnh; miền Trung ấm tình Thiên Y A Na bên tháp cổ Hòn Chén; miền Nam gắn bó với Bà Chúa Xứ, Bà Đen.<br><br>Tên gọi khác nhau, nhưng tấm lòng hướng về Người Mẹ thì ở đâu cũng một.', 'Bác Ba kể chuyện buổi chiều'],
  thocam: ['Sắc màu 54 dân tộc', 'star', 'Khăn piêu Thái thêu hoa, váy lanh H’Mông nhuộm chàm, thổ cẩm Tây Nguyên rực lửa.<br><br>Mỗi đường kim mũi chỉ là một câu chuyện dài về nắng gió, nương rẫy và ký ức quê hương.', 'Mẩy Súa ghé thăm buổi chiều'],
  congchieng: ['Cồng chiêng Tây Nguyên', 'sun', 'Đêm bên bếp lửa nhà dài, tiếng chiêng trầm vang khắp buôn làng Ê Đê, Ba Na, Gia Rai…<br><br>Âm thanh ấy nối người lớn với trẻ nhỏ, nối mùa rẫy cũ với mùa mới.', 'Y Moan ghé thăm buổi chiều'],
  ponagar: ['Mẹ xứ sở & Gốm Chăm', 'lotus', 'Người Chăm gửi lòng kính yêu vào Po Ina Nagar — vị Mẹ dạy dân làm ruộng, dệt vải, nặn gốm.<br><br>Gốm Bàu Trúc chẳng dùng bàn xoay; người thợ đi vòng quanh đất sét như đang trò chuyện với tổ tiên.', 'Thị Hani ghé thăm buổi chiều'],
  dinhlang: ['Đình Làng · Cây Đa · Bến Nước', 'road', 'Có đình, có đa, có ao bán nguyệt là thấy cả một làng quê Bắc Bộ hiện ra trước mắt.<br><br>Ngày thường người già đánh cờ hóng gió, ngày hội trẻ con cười vang tận góc đê.', 'Ghé cổng Đình Làng cổ'],
  tohe: ['Nghệ nhân Tò he dân gian', 'tohe', 'Bột gạo nếp nhuộm màu từ gấc đỏ, nghệ vàng, lá chàm xanh, nặn vội trên đầu que tre nhỏ.<br><br>Thế mà trong tay bác nghệ nhân lại bật ra cả Tôn Ngộ Không, gà trống, bông sen rực rỡ.', 'Ghé Chợ Phiên Cổng Đình'],
  trada: ['Văn hóa Trà đá & Cờ thế', 'trada', 'Dưới gốc đa mát rượi, chén trà vối năm xu thôi mà đủ giữ chân cả xóm suốt buổi chiều.<br><br>Chuyện mùa màng xen lẫn tiếng quân cờ lách cách — bình yên đôi khi chỉ giản dị đến thế.', 'Uống trà đá ở Đình Làng'],
  trodangian: ['Trò chơi Dân gian Việt', 'chess', 'Ô Ăn Quan rải sỏi mòn cả thềm gạch, dây niêu đất đung đưa giữa sân đình ngày hội.<br><br>Chơi để cười giòn tan, để hàng xóm già trẻ lại ngồi gần nhau hơn một chút.', 'Tham gia trò dân gian tại Đình']
};

const GUEST = [
  { id: 'chuhung', n: 'Chú Hùng', r: 'Cung văn', page: 'chauvan', gift: { caixanh: 3 }, say: ['Đạp xe từ đầu huyện về, qua rặng tre nghe gió xào xạc mà tay lại ngứa ngáy muốn gảy mấy cung.', 'Cây đàn nguyệt này đi với chú hơn hai chục năm rồi. Cần đàn nhẵn bóng dấu tay, tiếng vẫn trong như hồi trẻ.', 'Chú hát văn chẳng phải để khoe giọng đâu, chỉ mong ai ngồi nghe một lát thấy lòng nhẹ đi chút thôi.', 'Ngồi xuống đi cháu, chú kể nốt câu chuyện nhịp phách Chầu văn rồi ghi vào sổ tay kẻo quên.'] },
  { id: 'comai', n: 'Cô Mai', r: 'Khách xứ Huế', page: 'unesco', gift: { raumuong: 4 }, say: ['Ôi chao, mới bước qua hiên mà ngửi mùi khói bếp y chang cái nhà cũ ngoài Huế của cô.', 'Cô đi tàu ra Bắc thăm người quen, tính ghé uống miếng nước rồi đi tiếp mà ngồi mãi không nỡ đứng dậy.', 'Hồi trẻ cô cũng nghĩ chuyện thờ Mẫu xa xôi lắm, đi nhiều rồi mới hay nó nằm ngay trong bữa cơm, lời chào mỗi nhà.', 'Chuyện UNESCO ghi danh Di sản thờ Mẫu thương lắm con à, mở sổ cô kể cho nghe nè.'] },
  { id: 'bacba', n: 'Bác Ba', r: 'Nông dân', page: 'bamien', gift: { raumuong: 2, caixanh: 2 }, say: ['Sáng nay ra đồng sớm, sương còn đọng đầy lá lúa, nhìn phát là biết vụ này ấm rồi.', 'Con trâu nhà bác hôm qua lội bùn mệt, về đến cổng đã ngoắc tai đòi tắm mát trước cả ông chủ.', 'Mớ rau cải bác mới cắt còn dính đất vườn đây, cháu mang vô bếp luộc hay nấu canh đều ngọt lịm.', 'Hồi trẻ bác đi dọc Bắc Trung Nam, chỗ nào cũng thấy người ta thương nhau nơi cửa Mẹ, giản dị mà bền.'] },
  { id: 'hmong', n: 'Mẩy Súa', r: "Cô gái H'Mông", page: 'thocam', gift: { rauthom: 3, cuqua: 2 }, say: ['Từ đỉnh núi mây phủ xuống đồng bằng, ngửi mùi khói nhà Phong tự dưng nhớ bếp củi ở bản ghê.', 'Cái váy lanh này mẹ dạy mình nhuộm chàm từ năm mười sáu tuổi — may xong một chiếc hết cả mấy mùa nắng.', 'Mình mang xuống ít rau thơm với củ quả trên nương, nấu canh ngọt lắm đấy.', 'Ngồi nghỉ một chút đi, mình kể Phong nghe sắc màu thổ cẩm vùng cao nhé!'] },
  { id: 'ede', n: 'Y Moan', r: 'Nghệ nhân Ê Đê', page: 'congchieng', gift: { giavi: 2, thit: 2 }, say: ['Mùa này trên buôn hoa cà phê nở trắng hết cả đồi, gió thổi qua nghe như sắp tới hội làng.', 'Đi diễn xa mấy cũng cứ nhớ bát canh nóng rắc tiêu rừng, húp một ngụm ấm sực cả người.', 'Mình gửi quán chút thịt tươi với gia vị mang từ trên ấy về, chúc bếp nhà Phong lúc nào cũng đỏ lửa.', 'Phong có muốn nghe chuyện tiếng Cồng chiêng quanh bếp lửa nhà dài không?'] },
  { id: 'cham', n: 'Thị Hani', r: 'Nghệ nhân gốm Chăm', page: 'ponagar', gift: { botgao: 2, duame: 2 }, say: ['Nắng Ninh Thuận rát cả vai nhưng gió biển mát lắm — ghé quán quê ngoài này lại thấy dễ chịu lạ.', 'Làm gốm Bàu Trúc quê mình chẳng cần bàn xoay đâu; cứ đi vòng quanh đất sét mà nặn bằng tay thôi.', 'Mình biếu Phong chút bột gạo với me dừa để hôm nào rảnh tay thử món mới.', 'Nghe mình kể chuyện Po Ina Nagar — vị Mẹ xứ sở của người Chăm nha!'] }
];
const ME_SAY = [
  'Nồi canh cũng như cái cây ngoài vườn vậy, con ạ. Cứ sốt ruột là chẳng ngọt được đâu.',
  'Quán chẳng cần to đâu con. Khách ghé ăn thấy ấm bụng, lúc đứng dậy cười một cái là mẹ vui rồi.',
  'Khách quen mỗi người một kiểu, ông thích cay, bà thích nhạt. Mình nhớ hộ họ một chút, họ nhớ mình cả đời.',
  'Tiền bán cơm cất ngăn bếp, tiền công đức cất riêng trong hòm. Cái gì ra cái ấy thì mới bền, con ạ.',
  'Sáng nay đất ngoài vườn còn ẩm sương đấy. Con ra tưới sớm, cây cối nó cũng biết thương tay người.',
  'Trên ban cao chỉ bày hoa quả chay sạch thôi. Mình sống gọn gàng sạch sẽ là lòng thành nhất rồi.',
  'Thấy mệt thì lật tấm biển đóng cửa sớm đi con. Quán này mở để sống dễ thở hơn, đâu phải để chạy đua.',
  'Lúc vắng khách, mẹ hay ra đứng cạnh giếng nghe gió qua bụi tre. Tự dưng thấy mấy chuyện lo nghĩ nhẹ tênh.'
];

/* 5 bậc độ khó nhiệm vụ: nguồn EXP chính để thăng từ Lv.1 -> Lv.50 */
const QDIFF = {
  1: { n: 'Siêu dễ',    cls: 'qd1' },
  2: { n: 'Dễ',         cls: 'qd2' },
  3: { n: 'Trung bình', cls: 'qd3' },
  4: { n: 'Khó',        cls: 'qd4' },
  5: { n: 'Cực khó',    cls: 'qd5' }
};

/* Chuỗi nhiệm vụ chính (29 nhiệm vụ từ Siêu dễ -> Cực khó) + xoay vòng REPEAT_Q */
const QUESTS = [
  // Siêu dễ (15-25 EXP · thưởng xu vừa phải)
  { id: 'q_dust',  diff: 1, minLv: 1, t: 'Dọn 3 góc bụi trong quán',      d: 'Chạm vào đám bụi hoặc lại gần nhấn E.',           ok: s => s.dust.every(x => !x), pr: s => [s.dust.filter(x => !x).length, 3], exp: 15, xu: 15, at: ['quan', 'dust'] },
  { id: 'q_me',    diff: 1, minLv: 1, t: 'Trò chuyện với Mẹ ở quầy',      d: 'Mẹ đứng sau quầy gỗ ở sảnh chính.',              ok: s => s.st.me > 0, exp: 15, xu: 10, at: ['quan', 'me'] },
  { id: 'q_plant', diff: 1, minLv: 1, t: 'Gieo 4 luống rau ngoài vườn',   d: 'Qua cửa trên-trái ra Vườn gieo hạt.',           ok: s => s.st.plant >= 4, pr: s => [s.st.plant, 4], exp: 20, xu: 15, at: ['vuon', 'plot'] },
  { id: 'q_water', diff: 1, minLv: 1, t: 'Tưới nước cho 4 luống rau',     d: 'Chạm vào luống đất khô để tưới.',                ok: s => s.st.water >= 4, pr: s => [s.st.water, 4], exp: 20, xu: 15, at: ['vuon', 'plot'] },
  { id: 'q_open',  diff: 1, minLv: 1, t: 'Lật biển Mở cửa quán',         d: 'Bấm tấm biển góc trên bên phải.',                ok: s => s.st.opened > 0, exp: 15, xu: 10 },
  { id: 'q_bill1', diff: 1, minLv: 1, t: 'Thu tiền 3 bàn khách ăn',       d: 'Khách ăn xong bấm vào bàn để thu xu.',           ok: s => s.st.bill >= 3, pr: s => [s.st.bill, 3], exp: 25, xu: 18 },
  { id: 'q_lure',  diff: 1, minLv: 2, t: 'Dùng loa Mời khách 2 lần',      d: 'Bấm nút Mời khách khi quán đang mở.',            ok: s => s.st.lure >= 2, pr: s => [s.st.lure, 2], exp: 25, xu: 18 },
  // Dễ (45-75 EXP)
  { id: 'q_srv5',  diff: 2, minLv: 1, t: 'Phục vụ trọn vẹn 10 khách',     d: 'Nấu bếp, bưng ra bàn và thu xu sau bữa.',        ok: s => s.st.served >= 10, pr: s => [s.st.served, 10], exp: 55, xu: 32, at: ['quan', 'stove0'] },
  { id: 'q_mkt4',  diff: 2, minLv: 1, t: 'Mua 12 nguyên liệu Chợ Quê',    d: 'Sang Chợ Quê phía trái Đường Làng.',             ok: s => s.st.marketBuy >= 12, pr: s => [s.st.marketBuy, 12], exp: 45, xu: 25, at: ['cho', 'sap_rau'] },
  { id: 'q_deco1', diff: 2, minLv: 2, t: 'Sắm 2 món trang trí cho quán',  d: 'Mở bảng Trang trí ở thanh dưới.',                ok: s => s.decor.length >= 2, pr: s => [s.decor.length, 2], exp: 60, xu: 35 },
  { id: 'q_harv4', diff: 2, minLv: 2, t: 'Thu hoạch 8 lứa rau ngoài vườn', d: 'Tưới nước mỗi ngày rồi thu hoạch rau chín.',    ok: s => s.st.harvest >= 8, pr: s => [s.st.harvest, 8], exp: 65, xu: 30, at: ['vuon', 'plot'] },
  { id: 'q_loc1',  diff: 2, minLv: 2, t: 'Chia lộc 2 lần ở Điện thờ',     d: 'Vào Điện thờ, dùng quỹ công đức tại hòm.',       ok: s => s.st.loc >= 2, pr: s => [s.st.loc, 2], exp: 75, xu: 38, at: ['dientho', 'hom'] },
  { id: 'q_perf3', diff: 2, minLv: 3, t: 'Đảo lửa Tuyệt hảo 6 lần',       d: 'Chạm vào bếp đang nấu, căn đúng vạch vàng.',     ok: s => s.st.perfect >= 6, pr: s => [s.st.perfect, 6], exp: 70, xu: 35, at: ['quan', 'stove0'] },
  // Trung bình (120-190 EXP)
  { id: 'q_star1', diff: 3, minLv: 4, t: 'Nâng 2 món ăn lên ★2',          d: 'Mở bảng Thực đơn để nâng sao món.',              ok: s => Object.values(s.star).filter(x => x > 1).length >= 2, pr: s => [Object.values(s.star).filter(x => x > 1).length, 2], exp: 130, xu: 55 },
  { id: 'q_cr1',   diff: 3, minLv: 5, t: 'Khám phá 2 món đặc sản bí ẩn',  d: 'Vào Sáng tạo, phối 4 nguyên liệu tìm công thức.', ok: s => s.st.craft >= 2, pr: s => [s.st.craft, 2], exp: 150, xu: 70 },
  { id: 'q_cachua', diff: 3, minLv: 5, t: 'Thu hoạch 4 lứa cà chua',      d: 'Hạt Cà chua mở ở Lv.5, tưới nước chờ chín (30 phút).', ok: s => s.st.h_cachua >= 4, pr: s => [s.st.h_cachua, 4], exp: 135, xu: 60, at: ['vuon', 'plot'] },
  { id: 'q_flav8', diff: 3, minLv: 5, t: 'Nấu đúng khẩu vị 15 lượt',      d: 'Chọn đúng khẩu vị theo yêu cầu của khách.',      ok: s => s.st.rightFlav >= 15, pr: s => [s.st.rightFlav, 15], exp: 160, xu: 70 },
  { id: 'q_hire1', diff: 3, minLv: 1, t: 'Thuê nhân viên đầu tiên',       d: 'Thuê nhân sự tại bảng Nhân viên.',               ok: s => Object.values(s.staff).some(x => x > 0), exp: 180, xu: 95 },
  { id: 'q_cr4',   diff: 3, minLv: 8, t: 'Sáng tạo 4 món đặc sản',        d: 'Khám phá thêm 4 công thức bí ẩn ở Sáng tạo.',     ok: s => s.st.craft >= 4, pr: s => [s.st.craft, 4], exp: 190, xu: 110 },
  { id: 'q_codex8', diff: 3, minLv: 10, t: 'Mở 8 trang Sổ tay Di sản',    d: 'Ghé làng, điện thờ và trò chuyện khách chiều.',  ok: s => s.codex.length >= 8, pr: s => [s.codex.length, 8], exp: 165, xu: 80 },
  // Khó (340-520 EXP)
  { id: 'q_srv40', diff: 4, minLv: 10, t: 'Phục vụ tròn 60 lượt khách',   d: 'Duy trì nhịp mở quán ổn định mỗi ngày.',         ok: s => s.st.served >= 60, pr: s => [s.st.served, 60], exp: 340, xu: 140 },
  { id: 'q_team',  diff: 4, minLv: 10, t: 'Đủ 3 vai trò nhân sự quán',    d: 'Thuê ít nhất 1 Chạy bàn, 1 Làm vườn, 1 Phụ bếp.', ok: s => ['waiter', 'gardener', 'chef'].every(r => Object.keys(STAFF).some(k => STAFF[k].role === r && s.staff[k] > 0)), pr: s => [['waiter', 'gardener', 'chef'].filter(r => Object.keys(STAFF).some(k => STAFF[k].role === r && s.staff[k] > 0)).length, 3], exp: 420, xu: 190 },
  { id: 'q_deco5', diff: 4, minLv: 16, t: 'Bày 5 món trang trí trong quán', d: 'Mở khóa và mua 5 vật phẩm trang trí.',           ok: s => s.decor.length >= 5, pr: s => [s.decor.length, 5], exp: 380, xu: 160 },
  { id: 'q_cr8',   diff: 4, minLv: 25, t: 'Khám phá 8 món đặc sản',       d: 'Sáng tạo các món Hảo hạng từ Cấp 25.',           ok: s => s.st.craft >= 8, pr: s => [s.st.craft, 8], exp: 480, xu: 240 },
  { id: 'q_chekho', diff: 4, minLv: 25, t: 'Nấu 5 đĩa Chè kho Phủ Dầy',   d: 'Khám phá công thức Chè kho và nấu trên bếp.',    ok: s => s.st.c_chekho >= 5, pr: s => [s.st.c_chekho, 5], exp: 440, xu: 200 },
  { id: 'q_hangtr', diff: 4, minLv: 30, t: 'Treo Tranh Hàng Trống trong quán', d: 'Mở khóa ở Cấp 30 trong bảng Trang trí.',     ok: s => s.decor.includes('hangtrong'), exp: 520, xu: 260 },
  // Cực khó (820-1400 EXP)
  { id: 'q_codex13', diff: 5, minLv: 25, t: 'Mở 13 trang Sổ tay Di sản',  d: 'Sưu tầm ít nhất 13 trang tri thức di sản.',      ok: s => s.codex.length >= 13, pr: s => [s.codex.length, 13], exp: 820, xu: 320 },
  { id: 'q_star5',   diff: 5, minLv: 25, t: 'Nâng 5 món đạt ★3 đỉnh cao', d: 'Nâng cấp tối đa ★3 cho 5 món khác nhau.',        ok: s => Object.values(s.star).filter(x => x >= 3).length >= 5, pr: s => [Object.values(s.star).filter(x => x >= 3).length, 5], exp: 1000, xu: 420 },
  { id: 'q_cr12',    diff: 5, minLv: 50, t: 'Tinh hoa 3 miền: 12 đặc sản', d: 'Sáng tạo ít nhất 12 món đặc sản vùng miền.',     ok: s => s.st.craft >= 12, pr: s => [s.st.craft, 12], exp: 1400, xu: 600 }
];

/* Nhiệm vụ xoay vòng để luôn có 3 nhiệm vụ đang chạy từ Lv.1 đến Lv.50 */
const REPEAT_Q = [
  { k: 'served',    t: g => `Phục vụ thêm ${g} lượt khách`,   d: 'Nấu món, phục vụ bàn và thu tiền.',          baseG: 8, stepG: 4 },
  { k: 'rightFlav', t: g => `Nấu đúng khẩu vị ${g} lượt`,     d: 'Chọn đúng Tỏi ớt / Thanh chay / Vừng rang.', baseG: 6, stepG: 3 },
  { k: 'harvest',   t: g => `Thu hoạch thêm ${g} luống rau`,  d: 'Chăm tưới và thu hoạch rau củ ngoài vườn.',  baseG: 6, stepG: 3 },
  { k: 'marketBuy', t: g => `Mua thêm ${g} nguyên liệu Chợ Quê`, d: 'Ghé sạp Chợ Quê tích trữ nguyên liệu nấu.', baseG: 12, stepG: 5 }
];

/* Nhiệm vụ ẩn (22 cột mốc bí mật · tự mở khóa khi đạt điều kiện, thưởng xu cân bằng kinh tế) */
const HIDDEN_QUESTS = [
  // Cột mốc phục vụ khách (100 · 500 · 1000)
  { id: 'hq_srv100',  cat: 'Khách khứa', clue: 'Mở bếp đón tròn trăm lượt khách qua cửa…',                  t: 'Trăm khách ghé ăn',          d: 'Phục vụ trọn vẹn 100 vị khách tại quán.',                  ok: s => s.st.served >= 100,   pr: s => [s.st.served, 100],   xu: 110, exp: 120 },
  { id: 'hq_srv500',  cat: 'Khách khứa', clue: 'Tiếng lành đồn xa khắp vùng quê…',                         t: 'Năm trăm thực khách',        d: 'Phục vụ trọn vẹn 500 vị khách tại quán.',                  ok: s => s.st.served >= 500,   pr: s => [s.st.served, 500],   xu: 340, exp: 360 },
  { id: 'hq_srv1000', cat: 'Khách khứa', clue: 'Mái ngói nhà Phong ghi dấu ngàn bữa cơm ấm…',              t: 'Ngàn bữa cơm nghĩa tình',    d: 'Phục vụ trọn vẹn 1.000 vị khách tại quán.',                ok: s => s.st.served >= 1000,  pr: s => [s.st.served, 1000],  xu: 750, exp: 800 },
  // Cột mốc thu hoạch trứng gà (100 · 200 · 500 · 1000)
  { id: 'hq_egg100',  cat: 'Nông trại',  clue: 'Sáng nào đàn gà sau nhà cũng cục tác rộn rã…',             t: 'Ổ trứng trăm quả',           d: 'Thu hoạch đủ 100 quả Trứng gà quê.',                       ok: s => (s.st.eggs || 0) >= 100,  pr: s => [s.st.eggs || 0, 100],  xu: 90,  exp: 100 },
  { id: 'hq_egg200',  cat: 'Nông trại',  clue: 'Kho thóc và giỏ trứng ngày một đầy lên…',                  t: 'Tay hái trứng lành nghề',    d: 'Thu hoạch đủ 200 quả Trứng gà quê.',                       ok: s => (s.st.eggs || 0) >= 200,  pr: s => [s.st.eggs || 0, 200],  xu: 160, exp: 180 },
  { id: 'hq_egg500',  cat: 'Nông trại',  clue: 'Góc vườn quê nuôi nấng cả nửa ngàn mầm sống…',            t: 'Trại gà trù phú',            d: 'Thu hoạch đủ 500 quả Trứng gà quê.',                       ok: s => (s.st.eggs || 0) >= 500,  pr: s => [s.st.eggs || 0, 500],  xu: 320, exp: 420 },
  { id: 'hq_egg1000', cat: 'Nông trại',  clue: 'Huyền thoại giỏ trứng ngàn quả của nông trại quê…',        t: 'Ngàn trứng vàng đất quê',    d: 'Thu hoạch đủ 1.000 quả Trứng gà quê.',                     ok: s => (s.st.eggs || 0) >= 1000, pr: s => [s.st.eggs || 0, 1000], xu: 550, exp: 850 },
  // Nông trại, Cậu Vàng & Trồng trọt
  { id: 'hq_harv50',  cat: 'Nông trại',  clue: 'Cây xanh bén rễ nhờ bàn tay tưới tắm mỗi sáng…',           t: 'Bàn tay xanh mát',           d: 'Thu hoạch đủ 50 luống rau củ ngoài vườn.',                 ok: s => s.st.harvest >= 50,   pr: s => [s.st.harvest, 50],   xu: 75,  exp: 90 },
  { id: 'hq_harv200', cat: 'Nông trại',  clue: 'Mảnh vườn sau nhà nở hoa trái qua bao mùa nắng mưa…',      t: 'Mùa vàng bội thu',           d: 'Thu hoạch đủ 200 luống rau củ ngoài vườn.',                ok: s => s.st.harvest >= 200,  pr: s => [s.st.harvest, 200],  xu: 200, exp: 260 },
  { id: 'hq_dog20',   cat: 'Nông trại',  clue: 'Có chú chó vàng luôn vẫy đuôi chờ bên giếng nước…',       t: 'Bạn thân của Cậu Vàng',      d: 'Vuốt ve, chơi đùa cùng Cậu Vàng 20 lần.',                  ok: s => (s.st.dogPet || 0) >= 20, pr: s => [s.st.dogPet || 0, 20], xu: 65, exp: 80 },
  // Kỹ năng bếp & Phục vụ
  { id: 'hq_perf25',  cat: 'Bếp núc',    clue: 'Lửa đỏ hồng chỉ nghe tiếng xèo đều tay…',                  t: 'Nhịp lửa quen tay',          d: 'Đảo lửa đạt Tuyệt hảo 25 lần.',                            ok: s => s.st.perfect >= 25,   pr: s => [s.st.perfect, 25],   xu: 85,  exp: 95 },
  { id: 'hq_perf100', cat: 'Bếp núc',    clue: 'Chảo nóng không một nhịp lệch, hương thơm lan cả ngõ…',    t: 'Đầu bếp giữ lửa',            d: 'Đảo lửa đạt Tuyệt hảo 100 lần.',                           ok: s => s.st.perfect >= 100,  pr: s => [s.st.perfect, 100],  xu: 220, exp: 260 },
  { id: 'hq_flav50',  cat: 'Bếp núc',    clue: 'Nhớ từng chút mặn nhạt trong khẩu vị người quen…',         t: 'Chiều lòng thực khách',      d: 'Nấu đúng khẩu vị khách gọi 50 lượt.',                      ok: s => s.st.rightFlav >= 50, pr: s => [s.st.rightFlav, 50], xu: 95,  exp: 110 },
  { id: 'hq_flav250', cat: 'Bếp núc',    clue: 'Mỗi bát canh dọn lên đều vừa vặn như nấu cho người nhà…',  t: 'Tri kỷ trăm vị',             d: 'Nấu đúng khẩu vị khách gọi 250 lượt.',                     ok: s => s.st.rightFlav >= 250, pr: s => [s.st.rightFlav, 250], xu: 290, exp: 380 },
  { id: 'hq_grp25',   cat: 'Khách khứa', clue: 'Những bàn ăn rôm rả tiếng cười của bạn bè, gia đình…',     t: 'Bàn tròn sum họp',           d: 'Phục vụ 25 lượt khách đi ăn theo nhóm (2–4 người).',       ok: s => (s.st.groupSrv || 0) >= 25, pr: s => [s.st.groupSrv || 0, 25], xu: 130, exp: 160 },
  // Gia đình, Điện thờ & Di sản
  { id: 'hq_me10',    cat: 'Gia đình',   clue: 'Nghe mẹ kể chuyện bếp núc bên quầy gỗ nhiều lần…',         t: 'Chuyện bên quầy mẹ',         d: 'Trò chuyện cùng Mẹ 10 lần tại quầy.',                      ok: s => s.st.me >= 10,        pr: s => [s.st.me, 10],        xu: 70,  exp: 85 },
  { id: 'hq_pray10',  cat: 'Điện thờ',   clue: 'Khói trầm thanh tịnh giữa điện thờ sau nhiều buổi chiều…', t: 'Nén hương an yên',           d: 'Thắp hương cầu an tại Điện thờ 10 lần.',                   ok: s => (s.st.pray || 0) >= 10, pr: s => [s.st.pray || 0, 10], xu: 80,  exp: 100 },
  { id: 'hq_loc5',    cat: 'Điện thờ',   clue: 'Oản quả sau lễ đem san sẻ đều cho bà con quanh làng…',     t: 'Tấm lòng thơm thảo',         d: 'Chia lộc công đức cho dân làng 5 lần.',                    ok: s => s.st.loc >= 5,        pr: s => [s.st.loc, 5],        xu: 120, exp: 150 },
  { id: 'hq_shrine',  cat: 'Điện thờ',   clue: 'Ngôi điện nhỏ dần trở nên trang nghiêm, rực rỡ ánh nến…',  t: 'Hộ trì cửa Thánh',           d: 'Hoàn thành cả 3 bước tu sửa Điện thờ.',                    ok: s => s.shrine >= 3,        pr: s => [s.shrine, 3],        xu: 260, exp: 350 },
  { id: 'hq_reg5',    cat: 'Giao hảo',   clue: 'Quán quê giữ chân nhiều người bạn ghé thăm thường xuyên…',  t: 'Người thương quán nhỏ',      d: 'Đạt ít nhất 10 tim thân thiết với 5 khách quen.',          ok: s => Object.values(s.heart || {}).filter(x => x >= 10).length >= 5, pr: s => [Object.values(s.heart || {}).filter(x => x >= 10).length, 5], xu: 190, exp: 240 },
  { id: 'hq_cr12h',   cat: 'Di sản',     clue: 'Hương vị Bắc – Trung – Nam hội tụ đủ trên một mâm cơm…',   t: 'Tinh hoa bếp Việt',          d: 'Khám phá ít nhất 12 món đặc sản vùng miền.',               ok: s => s.st.craft >= 12,     pr: s => [s.st.craft, 12],     xu: 400, exp: 520 },
  { id: 'hq_codex16', cat: 'Di sản',     clue: 'Không còn trang giấy dó nào bị bỏ trống trong Sổ tay…',    t: 'Ký ức trọn vẹn',             d: 'Sưu tầm đủ 16/16 trang Sổ tay Di sản.',                    ok: s => s.codex.length >= Object.keys(CODEX).length, pr: s => [s.codex.length, Object.keys(CODEX).length], xu: 450, exp: 650 }
];

/* ───────── Kho thoại sống động cho toàn thế giới game (dùng bởi game.js & ui.js) ───────── */
const DIALOGUE_BANK = {
  guest: {
    enter: [
      'Ơ kìa, mùi bếp thơm từ tận đầu ngõ!',
      'Hôm nay quán đông vui quá nhỉ.',
      'Mẹ con Phong dạo này khỏe cả chứ?',
      'Đi qua hiên mát rượi, ghé làm bát cơm thôi.',
      'Hôm nay có gì ngon nào ông chủ?'
    ],
    wait: [
      'Bếp nhà mình thơm quá, đợi chút cũng đáng.',
      'Ngồi gió hiên thế này mát thật đấy.',
      'Xong chưa Phong ơi, bụng bắt đầu réo rồi.',
      'Tiện tay cho xin chén trà nhé!',
      'Làm từ từ cho ngon, mình không vội đâu.'
    ],
    orderSolo: [
      'Cho mình một suất, làm nóng hổi nhé.',
      'Hôm nay thèm đúng vị quê nhà, cho mình món này.',
      'Làm vừa miệng là được, mình dễ tính lắm.',
      'Bụng đói meo rồi, cho mình gọi món này nhé.'
    ],
    orderGroup: [
      'Cả nhà mình ngồi chung bàn này nhé!',
      'Hôm nay rủ mấy anh em ghé ủng hộ quán Phong.',
      'Đông người một chút cho vui, cứ lên dần cũng được.',
      'Tụi mình gọi mấy món ngồi lai rai chuyện trò chút.'
    ],
    praise: [
      'Ngon quá, đúng kiểu cơm nhà nấu!',
      'Húp miếng nước canh mà tỉnh cả người.',
      'Vừa miệng lắm, lần sau lại ghé tiếp.',
      'Ấm bụng quá chừng, cảm ơn mẹ con Phong nhé!',
      'Ăn hết sạch bách cả đĩa luôn rồi.'
    ],
    fav: [
      'Đúng món mình mê nhất! Nhớ dai thế!',
      'Chuẩn vị này rồi, không sai một chút nào.',
      'Lần nào về cũng chỉ mong đúng đĩa này thôi!',
      'Ôi chao, đúng cái hương vị cũ rồi!'
    ],
    late: [
      'Ôi lâu quá rồi, hẹn quán hôm khác nhé…',
      'Thôi mình có việc gấp, hôm sau quay lại vậy.',
      'Chờ mãi chưa thấy món, tiếc quá đi mất.',
      'Bữa sau bớt đông mình ghé lại nha.'
    ],
    wrong: [
      'Ơ, món này hình như hơi khác lúc nãy mình gọi?',
      'Khẩu vị hơi lệch một xíu, mà thôi cố ăn vậy.',
      'Lần sau nhớ đọc kỹ giúp mình với nhé…',
      'Ủa, cái này có phải bàn mình đâu nhỉ?'
    ]
  },
  staff: {
    tam: [
      'Em lau sạch cả dãy bàn rồi anh Phong.',
      'Cứ để em bưng ra, anh coi chừng lửa bếp thôi.',
      'Bàn góc kia vừa xong, em ra dọn liền đây.',
      'Nhẹ tay chút là chẳng sánh giọt nào đâu.',
      'Đông khách vui thật anh nhỉ!'
    ],
    tu: [
      'Xong ngay đây ạ, cô chạy nhoáng cái tới liền!',
      'Bà con ăn ngon miệng nhé, có gì cứ ới cô Tư!',
      'Ơ… chết rồi, nãy bàn số mấy gọi thêm trà nhỉ?',
      'Món nóng tới đây, coi chừng bỏng tay nhé bác!',
      'Cười lên cái nào cả quán ơi!'
    ],
    nam: [
      'Tới liền đây anh chị ơi, đợi em đúng một nhịp!',
      'Hôm nay đẹp trời quá, ăn xong nhớ ghé Đình xem cờ nhé!',
      'Chết dở, mải buôn chuyện tý nữa quên luôn cái đĩa…',
      'Cơm nhà nấu ngon nhất vùng, em không nói ngoa đâu!',
      'Chị em cứ ngồi mát, việc nặng để Năm lo.'
    ],
    laohac: [
      'Đất sáng nay mát, mớ cải lên xanh mướt rồi cậu ạ.',
      'Cậu Vàng ngoan nào, ngồi đây xem lão nhổ cỏ tí.',
      'Lứa trứng này còn ấm tay, lão cất gọn vào rổ rồi.',
      'Làm vườn chẳng vội được, cứ đều tay mỗi sáng là tốt.',
      'Nắng lên rồi, nghỉ tay uống hớp chè đã.'
    ],
    ti: [
      'Lửa đỏ đều rồi, anh cứ đón khách đi.',
      'Món này bàn kia dặn vị nhẹ, em nhớ rõ mà.',
      'Sắp chín rồi đây, thơm nức cả gian bếp.',
      'Kho còn đủ rau, chưa phải ra vườn hái thêm đâu.',
      'Em giữ bếp cho, chẳng khét được đâu mà lo.'
    ],
    hai: [
      'Chảo nóng thế này đảo mới đã tay!',
      'Hôm nay bác nêm chuẩn bài, ăn phát biết liền!',
      'Ấy… lọ này là đường hay muối ấy nhỉ?',
      'Mùi này là chín tới rồi, bưng mau cho nóng!',
      'Bếp nhà Phong dạo này rôm rả như hồi cỗ làng.'
    ],
    dau: [
      'Thong thả thôi cháu ơi, vội là mất cái hồn của món.',
      'Lưng cụ hơi mỏi tí, nghỉ nhịp rồi cụ đảo tiếp.',
      'Ồi, nồi này cụ để quên nãy giờ chưa nhấc…',
      'Ninh lửa riu riu thế này mới ngọt tận xương.',
      'Khách quý khen ngon, cụ nghe cũng mát cả ruột.'
    ]
  },
  me: {
    morning: [
      'Sáng sớm trời trong ghê, mở cửa cho nắng vào đi con.',
      'Mẹ quét xong bậc hiên rồi, con xem qua luống rau tý nhé.',
      'Đầu ngày thắp nén hương thơm cho nhà cửa ấm cúng.',
      'Uống ngụm nước ấm rồi hãy bắt tay làm việc con ạ.'
    ],
    noon: [
      'Trưa nắng rồi, khách vào đông thì nhớ giữ sức đấy.',
      'Coi chừng khét đáy nồi kìa con ơi!',
      'Gần hết ca sáng rồi, chịu khó thêm một lát nữa thôi.',
      'Nước vối mẹ hãm trong ấm kia, khát thì rót uống nhé.'
    ],
    evening: [
      'Chiều xuống mát mẻ rồi, ra vườn hóng gió chút đi con.',
      'Rảnh thì ghé Đình làng uống chén trà với các cụ.',
      'Chợ chiều sắp tan, có thiếu gì con mua kẻo muộn.',
      'Gió từ cánh đồng thổi về nghe dễ chịu ghê.'
    ],
    night: [
      'Khuya rồi đấy, khách lễ xong thì đóng cửa nghỉ sớm đi.',
      'Mẹ dọn dẹp nốt cái quầy, con vào rửa mặt đi nhé.',
      'Lại một ngày nữa yên ổn trôi qua. Tốt quá rồi.',
      'Tắt bớt đèn đi cho đỡ chói, để lại cái đèn lồng hiên thôi.'
    ],
    busy: [
      'Đông thế này con phụ tay bưng trước đi, khách chờ tội họ!',
      'Hỏi kỹ xem bàn kia ăn cay hay thanh kẻo nhầm.',
      'Cứ bình tĩnh từng bàn một, rối lên là dễ rơi bát lắm!',
      'Bếp nóng rồi đấy, nhớ lau mồ hôi kẻo cảm lạnh.'
    ],
    milestone: [
      'Quán mình giờ khang trang quá rồi… bố con thấy chắc mừng lắm.',
      'Hồi con mới về mẹ chỉ mong đỡ buồn thôi, ai ngờ được như hôm nay.',
      'Khách quý thế này là nhờ con nấu bằng cái tâm đấy.',
      'Cũng mừng, mà nhớ đừng làm việc quá sức nhé con trai.'
    ]
  },
  cuLoi: {
    open: [
      'Nào, ngồi xuống chiếu đi cháu. Thua không được giận lão đâu đấy!',
      'Chiều mát thế này đánh một ván mới đã tay.',
      'Lão pha sẵn ấm trà đặc rồi, cháu đi trước đi.',
      'Lâu lắm mới có người trẻ chịu ngồi đấu cờ với lão.'
    ],
    check: [
      'Chiếu rồi nhé cháu, giữ cho kỹ!',
      'Coi chừng cái mặt Tướng kìa!',
      'Ái chà, sơ hở một chút là lão chiếu ngay đấy.',
      'Đỡ đi xem nào cậu chủ quán!'
    ],
    capture: [
      'Xin cháu quân này làm tin nhé.',
      'Chặt mất một cánh tay rồi đấy!',
      'Đặt quân chỗ ấy là lão không khách sáo đâu.',
      'Cạch! Nghe tiếng quân cờ vui tai ghê.'
    ],
    playerGood: [
      'Ồ, nước này kín kẽ đấy! Khá lắm!',
      'Chết thật, lão suýt nữa không thấy nước này.',
      'Tuổi trẻ giờ đầu óc nhạy bén thật đấy!',
      'Được của nó đấy chứ, lão phải nghĩ lại đã.'
    ],
    playerBlunder: [
      'Ơ kìa, sao cháu lại thả quân vào đấy thế?',
      'Hấp tấp quá rồi, nhìn lại cả bàn cờ xem nào!',
      'Chà, nước này hổng to rồi cháu ơi…',
      'Lão nhắc khẽ thôi: đi cờ cũng như nấu bếp, đừng vội.'
    ],
    win: [
      'Haha, gừng già vẫn cay chút đỉnh cháu nhỉ!',
      'Thua keo này ta bày keo khác, làm hớp trà đã.',
      'Hôm nay lão gặp may thôi, mai ra phục thù nhé.',
      'Ngon rồi, ván này lão giữ được danh dự bô lão!'
    ],
    lose: [
      'Chà chà, lão chịu thua rồi! Cháu đánh chắc tay thật đấy!',
      'Mắt lão kém mất rồi… Thôi ván sau cháu nhường lão tí nhé.',
      'Giỏi lắm Phong ơi, đúng là con cháu đất Nam Định!',
      'Hết đường đỡ rồi! Lão xin gác cờ mời cháu chén trà.'
    ],
    draw: [
      'Bất phân thắng bại! Hòa ván này vui nhất đấy.',
      'Hai ông cháu mình cân tài cân sức quá rồi!',
      'Hòa là đẹp rồi, giữ sức mai đánh tiếp.',
      'Thôi dọn cờ uống trà đi cháu, đẹp mặt cả hai bên.'
    ],
    hint: [
      'Nhìn kỹ lại cánh trái đi, còn đường mở ra đấy.',
      'Đừng ham ăn một quân nhỏ mà bỏ cả thế trận.',
      'Chậm một nhịp, phòng thủ chỗ yếu trước đã cháu ơi.',
      'Thử để ý xem quân nào của lão đang đứng bơ vơ?'
    ]
  },
  dinh: {
    baTam: [
      'Trà vối mới hãm sáng nay đấy, uống mát ruột lắm cháu!',
      'Ngồi xuống ghế nhựa đi, bà kể cho nghe chuyện khách làng mình hay ăn gì.',
      'Dưới gốc đa này quanh năm mát rượi, năm xu một chén mà vui cả chiều.',
      'Nóng nực thế này cứ làm cốc trà đá là tỉnh táo ngay.'
    ],
    ngheNhanToHe: [
      'Thích con gà trống hay Tôn Ngộ Không nào, bác nặn nhoáng cái xong!',
      'Bột này nhuộm từ gấc với lá chàm cả đấy, thơm mùi nếp mới lắm.',
      'Tụi nhỏ quanh làng cứ nghe tiếng trống hội là chạy ùa ra đây.',
      'Cầm cẩn thận kẻo méo cánh hoa sen nhé cháu.'
    ],
    coHoa: [
      'Hoa sáng nay vừa cắt từ bãi, cánh còn đọng sương kia kìa!',
      'Phong đứng nghiêng mặt qua ánh nắng chút, chụp góc này đẹp lắm.',
      'Bó hướng dương với sen hồng này lên ảnh cứ gọi là rực cả sân đình!',
      'Làm một tấm kỷ niệm đi Phong, khi nào rảnh ngắm lại cho vui.'
    ],
    danLang: [
      'Mái đình mới sửa nhìn gọn gàng quá nhỉ.',
      'Chiều nay gió ao thổi lên mát lịm.',
      'Hôm nào rảnh sang quán Phong làm bữa cơm mới được.',
      'Làng mình cứ yên bình thế này là thích nhất rồi.'
    ],
    oanquanWin: [
      'Ôi chao, vơ sạch cả Quan lẫn dân luôn rồi!',
      'Tay rải sỏi khéo quá, tụi nhỏ vỗ tay rào rào kìa!',
      'Thắng đậm rồi nhé, còn giữ được cái duyên ngày bé đấy!',
      'Cả sân đình phải công nhận cháu đánh mát tay thật!'
    ],
    nieuHit: [
      'Choang! Trúng phóc giữa chiếc niêu đất rồi!',
      'Hay quá Phong ơi, cả sân reo ầm lên kìa!',
      'Vung gậy một phát gọn gàng, mảnh gốm bay tứ tung!',
      'Trúng hồng tâm rồi! Quá đỉnh luôn!'
    ],
    nieuMiss: [
      'Ôi trượt sát sạt rồi, gió đung đưa ác quá!',
      'Lệch mất một tấc, thử canh lại nhịp nhé!',
      'Haha, bịt mắt vung gậy ai chẳng hụt vài phát.',
      'Suýt nữa vỡ rồi, thêm lượt nữa đi nào!'
    ]
  },
  neighbor: {
    greet: [
      'Ơ Phong sang chơi đấy à, vào sân uống nước đã!',
      'Có việc gì thế cháu, hàng xóm với nhau ngại gì đâu.',
      'Sớm nay vườn nhà cháu nhìn xanh tốt quá trời.',
      'Rảnh rỗi cứ chạy sang đây chuyện trò cho vui.'
    ],
    tradeOk: [
      'Ôi may quá có cháu đỡ giúp! Chút đồ quê đáp lễ cháu nhé.',
      'Quý hóa quá đi mất, hàng xóm tắt lửa tối đèn có nhau!',
      'Cảm ơn Phong nhiều nhé, có dịp bác lại biếu mớ khác.',
      'Ngon lành rồi, bữa cơm nhà kịp giờ nhờ cả vào cháu!'
    ],
    needMore: [
      'Bên cháu chưa đủ đồ à? Không sao đâu, lúc khác cũng được.',
      'Thôi cứ lo cho quán trước đi cháu, nhà bác đợi được mà.',
      'Khi nào thu hoạch dư dả thì ới bác một tiếng nhé.',
      'Đừng ngại, lúc nào có thì mang qua cũng chẳng muộn.'
    ]
  },
  shrine: {
    enter: [
      'Bước qua bậc thềm, tự dưng thấy tiếng ngoài ngõ dịu hẳn xuống.',
      'Mùi trầm thoảng nhẹ trong gió chiều…',
      'Ánh nến leo lét mà ấm cả gian điện nhỏ.'
    ],
    incense: [
      'Khói hương bay thẳng lên mái gỗ. Lòng chợt thấy nhẹ tênh.',
      'Chẳng cầu gì lớn lao, chỉ mong mẹ khỏe và quán luôn ấm áp.',
      'Một tuần hương thơm, gửi lại hết những bộn bề ngoài kia.'
    ],
    drawLot: [
      'Cầm phần lộc trên tay, thấy như mang theo chút an yên về quán.',
      'Lộc chẳng lớn, nhưng đem chia cho bà con thì vui lây cả xóm.',
      'Giữ nếp thơm thảo thế này, nhà cửa lúc nào cũng dễ thở.'
    ]
  }
};
