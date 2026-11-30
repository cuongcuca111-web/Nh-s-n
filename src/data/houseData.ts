export type MaterialPartId =
  | 'columns'
  | 'foundation'
  | 'underfloor'
  | 'floor_stairs'
  | 'walls_glass'
  | 'smart_interior'
  | 'roof_solar';

export type CameraPresetId = 'overview' | 'underfloor' | 'interior' | 'roof' | 'top';

export type LightingScenarioId = 'day' | 'sunset' | 'night';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface MaterialPartSpec {
  id: MaterialPartId;
  index: number;
  name: string;
  shortLabel: string;
  primaryMaterial: string;
  layerGroup: 'foundation' | 'columns' | 'underfloor' | 'floor' | 'walls' | 'roof';
  traditionalRoot: string;
  modernUpgrade: string;
  insulationAndMoisture: string;
  stemPrinciple: string;
  specs: Array<{ label: string; value: string }>;
  anchor: Vec3Tuple;
  cameraPosition: Vec3Tuple;
  cameraTarget: Vec3Tuple;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  description: string;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface LightingScenario {
  id: LightingScenarioId;
  label: string;
  timeLabel: string;
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  sunHex: number;
  sunIntensity: number;
  sunPosition: Vec3Tuple;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimHex: number;
  rimIntensity: number;
  interiorGlow: number;
  verandaGlow: number;
  exposure: number;
  automationNote: string;
}

export const MATERIAL_PARTS: MaterialPartSpec[] = [
  {
    id: 'columns',
    index: 1,
    name: 'Cột nhà bằng gỗ tự nhiên & khung thép giả gỗ',
    shortLabel: 'Cột gỗ & khung',
    primaryMaterial: 'Gỗ Lim / Sến chịu lực kết hợp khung thép sơn giả gỗ đi dây ngầm',
    layerGroup: 'columns',
    traditionalRoot:
      'Hệ 12 cột tròn truyền thống (cột cái, cột quân) liên kết mộng gỗ và xà ngang vững chãi, tạo nhịp không gian đặc trưng nhà sàn người Thái Sơn La.',
    modernUpgrade:
      'Ống gen và rãnh kỹ thuật được giấu tinh tế dọc thân cột lõi thép sơn giả gỗ, giúp cấp điện cảm biến và chiếu sáng hoàn toàn không lộ dây.',
    insulationAndMoisture:
      'Xử lý sơn dầu thực vật kháng ẩm, chống mối mọt và hạn chế co ngót trước biên độ nhiệt vùng núi Tây Bắc.',
    stemPrinciple:
      'Cơ học kết cấu (phân bố tải trọng mái và sàn đều xuống 12 trục cột qua liên kết xà – kèo giằng chéo).',
    specs: [
      { label: 'Số lượng cột chính', value: '12 cột (lưới 4 × 3)' },
      { label: 'Chiều cao thông thủy gầm', value: '2,35 m' },
      { label: 'Đường kính cột mô hình', value: 'Ø 280 mm (tỷ lệ 1:20)' },
      { label: 'Kỹ thuật dây dẫn', value: 'Đi ngầm âm cột' },
    ],
    anchor: { x: -3.55, y: 1.55, z: 2.45 },
    cameraPosition: { x: -7.8, y: 2.5, z: 6.4 },
    cameraTarget: { x: -2.2, y: 1.5, z: 1.4 },
  },
  {
    id: 'foundation',
    index: 2,
    name: 'Chân tảng đá xanh chống ẩm',
    shortLabel: 'Đá tảng kê cột',
    primaryMaterial: 'Đá xanh tự nhiên khai thác tại địa phương, đẽo vát bát giác',
    layerGroup: 'foundation',
    traditionalRoot:
      'Thay vì chôn cột trực tiếp xuống đất, người Thái dùng đá tảng kê chân cột giúp ngôi nhà bền hàng chục năm trên địa hình sườn đồi.',
    modernUpgrade:
      'Kết hợp lớp đệm cao su kỹ thuật chống rung và rãnh thoát nước mặt quanh sân đá, ngăn nước mưa đọng chân cột.',
    insulationAndMoisture:
      'Cắt hoàn toàn mao dẫn ẩm từ nền đất lên thân gỗ, bảo vệ kết cấu gỗ ngay cả trong mùa mưa nồm vùng cao.',
    stemPrinciple:
      'Vật lý chất rắn & áp suất tiếp xúc (tăng diện tích chịu nén xuống nền đất, chống lún lệch).',
    specs: [
      { label: 'Vật liệu', value: 'Đá xanh Sơn La nguyên khối' },
      { label: 'Chiều cao đế tảng', value: '0,32 m so với cốt sân' },
      { label: 'Chống ẩm mao dẫn', value: 'Ngăn 100% tiếp xúc đất' },
      { label: 'Độ bền kết cấu', value: '> 50 năm' },
    ],
    anchor: { x: 3.6, y: 0.45, z: 2.5 },
    cameraPosition: { x: 7.4, y: 1.5, z: 5.8 },
    cameraTarget: { x: 3.2, y: 0.4, z: 2.1 },
  },
  {
    id: 'underfloor',
    index: 3,
    name: 'Gầm sàn đa năng & đèn cảm biến chuyển động',
    shortLabel: 'Gầm sàn thông minh',
    primaryMaterial: 'Sân lát đá chẻ nhám chống trượt, nội thất tre – gỗ, cảm biến PIR âm trần',
    layerGroup: 'underfloor',
    traditionalRoot:
      'Không gian gầm sàn thoáng gió vốn để sinh hoạt thủ công và tránh thú dữ, nay được tổ chức sạch sẽ, hiện đại.',
    modernUpgrade:
      'Biến thành khu tiếp khách sân vườn, bàn trà, chỗ để xe điện và tích hợp 6 đèn LED âm dầm kết nối cảm biến chuyển động PIR tự sáng khi có người bước vào.',
    insulationAndMoisture:
      'Khoảng trống cao 2,35 m tạo luồng đối lưu không khí liên tục làm mát mặt dưới sàn nhà vào mùa hè.',
    stemPrinciple:
      'Công nghệ IoT & cảm biến hồng ngoại thụ động (PIR) tự động đóng ngắt chiếu sáng tiết kiệm điện.',
    specs: [
      { label: 'Công năng', value: 'Tiếp khách, để xe, vườn tiểu cảnh' },
      { label: 'Chiếu sáng thông minh', value: '6 LED âm dầm + cảm biến PIR' },
      { label: 'Thời gian trễ tắt', value: '45 giây không chuyển động' },
      { label: 'Độ rọi mục tiêu', value: '180 lux (ánh sáng vàng 3000K)' },
    ],
    anchor: { x: 2.15, y: 1.25, z: -0.6 },
    cameraPosition: { x: 4.8, y: 1.75, z: 7.2 },
    cameraTarget: { x: 0.0, y: 1.1, z: 0.0 },
  },
  {
    id: 'floor_stairs',
    index: 4,
    name: 'Sàn gỗ tre ép cách nhiệt & cầu thang 9 bậc',
    shortLabel: 'Sàn tre & cầu thang',
    primaryMaterial: 'Sàn tre ép khối kết hợp ván gỗ dầu & lớp xốp XPS cách nhiệt dưới sàn',
    layerGroup: 'floor',
    traditionalRoot:
      'Cầu thang số bậc lẻ (9 bậc) dẫn lên hiên đón khách (chạn/sàn phơi) đúng phong tục hiếu khách của người Thái Tây Bắc.',
    modernUpgrade:
      'Cấu trúc sàn đa lớp (ván tre ép bề mặt + màng chống ẩm + tấm cách nhiệt XPS) giúp ấm chân mùa đông, mát mùa hè; lan can nan gỗ – thép thanh mảnh.',
    insulationAndMoisture:
      'Hệ số truyền nhiệt thấp và bề mặt tre ép phủ dầu tự nhiên chống thấm, dễ vệ sinh.',
    stemPrinciple:
      'Toán học hình học cầu thang (góc nghiêng 34°, bước bậc chuẩn nhân trắc) và nhiệt học cách nhiệt đa lớp.',
    specs: [
      { label: 'Cấu tạo sàn', value: '3 lớp cách nhiệt & chống ẩm' },
      { label: 'Số bậc cầu thang', value: '9 bậc (số lẻ truyền thống)' },
      { label: 'Vật liệu bề mặt', value: 'Tre ép tự nhiên & gỗ cứng' },
      { label: 'Lan can hiên', value: 'Nan gỗ kết hợp khung thép đen' },
    ],
    anchor: { x: 2.35, y: 2.65, z: 4.15 },
    cameraPosition: { x: 6.4, y: 3.6, z: 8.6 },
    cameraTarget: { x: 1.4, y: 2.3, z: 2.9 },
  },
  {
    id: 'walls_glass',
    index: 5,
    name: 'Vách tre đan, họa tiết thổ cẩm & kính Low-E',
    shortLabel: 'Vách tre & kính Low-E',
    primaryMaterial: 'Nan tre đan thủ công, dải hoa văn thổ cẩm Thái và cửa kính hộp Low-E 2 lớp',
    layerGroup: 'walls',
    traditionalRoot:
      'Giữ trọn sắc ấm của vách gỗ, nan tre đan và dải hoa văn thổ cẩm hình quả trám đặc trưng văn hóa Thái Sơn La.',
    modernUpgrade:
      'Mở rộng tầm nhìn núi đồi bằng hệ cửa trượt kính hộp Low-E khung nhôm hệ tối màu, tận dụng tối đa ánh sáng tự nhiên ban ngày.',
    insulationAndMoisture:
      'Kính hộp 2 lớp bơm khí trơ Argon giúp giảm tới 55% bức xạ nhiệt mùa hè và giữ nhiệt ấm áp trong mùa đông vùng cao.',
    stemPrinciple:
      'Quang học & truyền nhiệt (lớp phủ Low-E phản xạ tia hồng ngoại nhiệt nhưng vẫn cho ánh sáng khả kiến đi qua).',
    specs: [
      { label: 'Hệ cửa kính', value: 'Kính hộp Low-E dày 24 mm' },
      { label: 'Vách truyền thống', value: 'Gỗ thông dầu & nan tre đan' },
      { label: 'Bản sắc nghệ thuật', value: 'Dải hoa văn thổ cẩm Thái' },
      { label: 'Giảm thất thoát nhiệt', value: '~55% so với kính thường' },
    ],
    anchor: { x: -2.85, y: 4.05, z: 2.45 },
    cameraPosition: { x: -5.4, y: 4.3, z: 7.4 },
    cameraTarget: { x: -0.8, y: 3.7, z: 0.9 },
  },
  {
    id: 'smart_interior',
    index: 6,
    name: 'Thiết bị nhà thông minh giấu kín trong nội thất',
    shortLabel: 'Nội thất thông minh',
    primaryMaterial: 'Công tắc cảm ứng âm tường, loa âm trần, cảm biến nhiệt – ẩm & điều hòa tự động',
    layerGroup: 'walls',
    traditionalRoot:
      'Không gian sinh hoạt ấm cúng, giữ nguyên trần gỗ và vật liệu mộc mạc không bị phá vỡ bởi thiết bị điện rườm rà.',
    modernUpgrade:
      'Tích hợp công tắc cảm ứng mặt kính âm vách gỗ, loa âm trần gọn gàng và cụm cảm biến nhiệt độ – độ ẩm tự điều chỉnh điều hòa & kịch bản đèn.',
    insulationAndMoisture:
      'Cảm biến độ ẩm tự động kích hoạt chế độ hút ẩm khi độ ẩm vượt 70%, bảo vệ nội thất gỗ và sức khỏe gia đình.',
    stemPrinciple:
      'Tự động hóa phản hồi vòng kín (cảm biến DHT22/SHT31 → bộ điều khiển trung tâm → điều hòa & đèn theo ngữ cảnh).',
    specs: [
      { label: 'Điều khiển', value: 'Công tắc cảm ứng âm tường' },
      { label: 'Âm thanh', value: 'Loa đồng trục âm trần gỗ' },
      { label: 'Cảm biến môi trường', value: 'Nhiệt độ & độ ẩm thời gian thực' },
      { label: 'Tự động khí hậu', value: 'Điều hòa & hút ẩm theo ngưỡng' },
    ],
    anchor: { x: 0.6, y: 4.25, z: 0.4 },
    cameraPosition: { x: 3.8, y: 4.5, z: 6.4 },
    cameraTarget: { x: 0.0, y: 3.9, z: 0.0 },
  },
  {
    id: 'roof_solar',
    index: 7,
    name: 'Mái mai rùa, Khau Cút & pin năng lượng mặt trời',
    shortLabel: 'Mái Khau Cút & Solar',
    primaryMaterial: 'Mái ngói vảy cách nhiệt đa lớp, Khau Cút gỗ chạm & pin mặt trời Mono-Si',
    layerGroup: 'roof',
    traditionalRoot:
      'Dáng mái hình mai rùa vươn rộng che nắng mưa, hai đầu hồi gắn biểu tượng Khau Cút (hai thanh gỗ chéo cách điệu) đặc trưng nhà sàn người Thái Đen.',
    modernUpgrade:
      'Lắp âm mái hệ pin mặt trời đơn tinh thể (3,6 kWp) kết hợp máng thu nước mưa dẫn xuống bể lọc sinh học phía sau nhà.',
    insulationAndMoisture:
      'Kết cấu 3 lớp (ngói vảy/tấm lợp sinh thái + khe thoáng đối lưu + bông khoáng cách nhiệt) giữ nhiệt độ trong nhà luôn dễ chịu.',
    stemPrinciple:
      'Hiệu ứng quang điện (chuyển hóa quang năng thành điện năng sạch) và kỹ thuật thu gom – lọc nước mưa tuần hoàn.',
    specs: [
      { label: 'Độ dốc mái', value: '35° (thoát nước mưa nhanh)' },
      { label: 'Biểu tượng văn hóa', value: 'Khau Cút đầu hồi người Thái' },
      { label: 'Công suất pin mặt trời', value: '3,6 kWp (6 tấm Mono-Si)' },
      { label: 'Tích hợp môi trường', value: 'Máng thu & bể lọc nước mưa' },
    ],
    anchor: { x: 0.0, y: 7.35, z: 0.35 },
    cameraPosition: { x: 9.2, y: 8.6, z: 9.2 },
    cameraTarget: { x: 0.0, y: 5.5, z: 0.0 },
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Toàn cảnh',
    description: 'Góc nhìn 3/4 tiêu chuẩn tổng thể ngôi nhà sàn',
    position: { x: 13.0, y: 7.0, z: 14.6 },
    target: { x: 0.0, y: 2.75, z: 0.4 },
  },
  {
    id: 'underfloor',
    label: 'Gầm sàn',
    description: 'Không gian sinh hoạt chung, để xe và đèn cảm biến chuyển động',
    position: { x: 5.6, y: 1.85, z: 7.8 },
    target: { x: 0.0, y: 1.2, z: 0.0 },
  },
  {
    id: 'interior',
    label: 'Kính & Nội thất',
    description: 'Vách tre đan, cửa kính Low-E và thiết bị thông minh giấu kín',
    position: { x: -4.2, y: 4.35, z: 7.4 },
    target: { x: 0.0, y: 3.7, z: 0.4 },
  },
  {
    id: 'roof',
    label: 'Mái & Khau Cút',
    description: 'Mái dáng mai rùa cách nhiệt, Khau Cút và dàn pin mặt trời',
    position: { x: 9.8, y: 9.2, z: 9.6 },
    target: { x: 0.0, y: 5.4, z: 0.0 },
  },
  {
    id: 'top',
    label: 'Mặt bằng',
    description: 'Góc nhìn từ trên cao đánh giá tỷ lệ tổng thể và cảnh quan',
    position: { x: 0.1, y: 19.5, z: 5.2 },
    target: { x: 0.0, y: 2.8, z: 0.0 },
  },
];

export const LIGHTING_SCENARIOS: Record<LightingScenarioId, LightingScenario> = {
  day: {
    id: 'day',
    label: 'Ban ngày',
    timeLabel: '09:30 · Nắng cao nguyên',
    skyHex: 0xdbe7ee,
    fogHex: 0xdbe7ee,
    fogDensity: 0.011,
    sunHex: 0xfff3dc,
    sunIntensity: 2.35,
    sunPosition: { x: 14, y: 18, z: 12 },
    hemiSkyHex: 0xb7d4ea,
    hemiGroundHex: 0x5c5346,
    hemiIntensity: 1.05,
    rimHex: 0xcfe2f5,
    rimIntensity: 0.55,
    interiorGlow: 0.15,
    verandaGlow: 0.0,
    exposure: 1.08,
    automationNote: 'Tận dụng ánh sáng tự nhiên qua kính Low-E · Pin mặt trời đang sạc công suất cao',
  },
  sunset: {
    id: 'sunset',
    label: 'Hoàng hôn',
    timeLabel: '17:45 · Chiều Tây Bắc',
    skyHex: 0xd9a883,
    fogHex: 0xcf9b78,
    fogDensity: 0.014,
    sunHex: 0xffa857,
    sunIntensity: 2.1,
    sunPosition: { x: -16, y: 7.5, z: 11 },
    hemiSkyHex: 0xe8b594,
    hemiGroundHex: 0x45352d,
    hemiIntensity: 0.82,
    rimHex: 0x89a4c7,
    rimIntensity: 0.5,
    interiorGlow: 0.85,
    verandaGlow: 0.75,
    exposure: 1.06,
    automationNote: 'Ngữ cảnh chiều hoàng hôn: tự động bật đèn hắt hiên & chiếu sáng ấm 3000K',
  },
  night: {
    id: 'night',
    label: 'Ban đêm',
    timeLabel: '20:30 · Ấm cúng tiết kiệm',
    skyHex: 0x131b29,
    fogHex: 0x131b29,
    fogDensity: 0.016,
    sunHex: 0x8ea9d6,
    sunIntensity: 0.62,
    sunPosition: { x: -10, y: 14, z: -10 },
    hemiSkyHex: 0x2d4060,
    hemiGroundHex: 0x1c1917,
    hemiIntensity: 0.55,
    rimHex: 0x7a96c2,
    rimIntensity: 0.45,
    interiorGlow: 1.65,
    verandaGlow: 1.45,
    exposure: 1.12,
    automationNote: 'Ngữ cảnh ban đêm: đèn nội thất dịu nhẹ, gầm sàn chờ cảm biến chuyển động PIR',
  },
};

export interface SteamPillar {
  code: string;
  title: string;
  summary: string;
  details: string[];
}

export const STEAM_PILLARS: SteamPillar[] = [
  {
    code: 'S',
    title: 'Khoa học (Science)',
    summary: 'Nhiệt học cách nhiệt, quang điện mặt trời và thông gió đối lưu tự nhiên.',
    details: [
      'Cơ học kết cấu hệ khung 12 cột truyền tải trọng mái xuống đá tảng.',
      'Chuyển hóa quang năng thành điện năng sạch qua tấm pin Mono-Si trên mái.',
      'Thông gió tự nhiên nhờ gầm sàn thoáng cao 2,35 m và kính Low-E giảm bức xạ nhiệt.',
    ],
  },
  {
    code: 'T',
    title: 'Công nghệ (Technology)',
    summary: 'Tích hợp cảm biến thông minh giấu kín không phá vỡ thẩm mỹ truyền thống.',
    details: [
      'Đèn cảm biến chuyển động PIR dưới gầm sàn tự bật khi có người di chuyển.',
      'Cảm biến nhiệt độ – độ ẩm tự động điều khiển điều hòa & hút ẩm.',
      'Công tắc cảm ứng âm tường, loa âm trần và hệ dây dẫn đi ngầm gọn gàng.',
    ],
  },
  {
    code: 'E',
    title: 'Kỹ thuật (Engineering)',
    summary: 'Quy trình thiết kế kỹ thuật 6 bước theo hướng dẫn Ngày hội STEM Sơn La.',
    details: [
      'Thiết kế mô hình đa lớp có thể tách rời từng kết cấu để quan sát kỹ thuật.',
      'Kết hợp máng thu gom và bể lọc nước mưa phục vụ tưới tiểu cảnh bản làng.',
      'Đảm bảo an toàn điện, chống ẩm mốc và độ bền vật liệu địa phương.',
    ],
  },
  {
    code: 'A',
    title: 'Nghệ thuật (Arts)',
    summary: 'Tôn vinh bản sắc kiến trúc nhà sàn người Thái tỉnh Sơn La.',
    details: [
      'Dáng mái hình mai rùa mềm mại với biểu tượng Khau Cút đặc trưng ở hai đầu hồi.',
      'Hòa quyện sắc ấm gỗ tre, dải họa tiết thổ cẩm với nét tối giản kính – thép hiện đại.',
      'Chiếu sáng kiến trúc theo ngữ cảnh tự động tôn nổi đường nét gỗ về đêm.',
    ],
  },
  {
    code: 'M',
    title: 'Toán học (Mathematics)',
    summary: 'Tính toán tỷ lệ mô hình, hình học không gian và bài toán năng lượng.',
    details: [
      'Tỷ lệ mô hình 1:20 chuẩn kích thước lưới cột 4 × 3 (diện tích sàn 72 m² thực tế).',
      'Góc dốc mái 35° tối ưu thoát nước mưa và góc đón nắng bức xạ mặt trời tại Sơn La.',
      'Ước tính sản lượng điện mặt trời (~14,5 kWh/ngày) và tiết kiệm điện chiếu sáng.',
    ],
  },
];

export const ENGINEERING_STEPS = [
  {
    step: '01',
    title: 'Xác định vấn đề',
    detail: 'Nhà sàn truyền thống cần nâng cao tiện nghi nhiệt, chống ẩm và tiết kiệm năng lượng mà không mất bản sắc văn hóa Thái.',
  },
  {
    step: '02',
    title: 'Nghiên cứu nền tảng',
    detail: 'Khảo sát kết cấu nhà sàn người Thái tại Sơn La (Khau Cút, đá tảng, cầu thang 9 bậc) và giải pháp vật liệu cách nhiệt, IoT.',
  },
  {
    step: '03',
    title: 'Thiết kế bản vẽ & mô hình 3D',
    detail: 'Dựng mô hình 3D đa lớp gồm 7 nhóm vật liệu chính, bố trí gầm sàn đa năng và hệ thống giấu dây âm cột.',
  },
  {
    step: '04',
    title: 'Chế tạo mô hình vật lý & số',
    detail: 'Sử dụng gỗ, tre ép, đá tự nhiên địa phương kết hợp cảm biến chuyển động PIR, cảm biến nhiệt – ẩm và pin mặt trời mini.',
  },
  {
    step: '05',
    title: 'Thử nghiệm & đo kiểm',
    detail: 'Kiểm tra khả năng chiếu sáng tự động gầm sàn, hiệu quả giảm nhiệt của mái cách nhiệt và độ ổn định mô hình.',
  },
  {
    step: '06',
    title: 'Cải tiến & trưng bày',
    detail: 'Hoàn thiện ứng dụng 3D trực quan hỗ trợ thuyết trình 3–5 phút và tương tác trực tiếp tại gian hàng STEM.',
  },
];

export const STEM_FESTIVAL_CONTEXT = {
  eventTitle: 'Ngày hội STEM – Robotics tỉnh Sơn La năm học 2026–2027',
  organizer: 'Sở Giáo dục và Đào tạo tỉnh Sơn La',
  dates: '08/01 – 10/01/2027',
  venue: 'Trường THPT Chuyên Sơn La, phường Chiềng Sinh, tỉnh Sơn La',
  domain: 'Văn hóa – Du lịch & Năng lượng xanh',
  boothSpec: 'Gian hàng tiêu chuẩn 4m × 3m × 2,5m · Thuyết trình 3–5 phút + 3 phút hỏi đáp BGK',
};
