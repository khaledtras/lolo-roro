// Expanded 7-Room Cozy Pixel Home for Khaled & Reem (48 x 32 tiles)
// Includes: Winter Garden, Shared Bedroom (Batman + Hello Kitty), Living Room,
// Shared Engineering Studio (Comm/Electronics + Architecture), Kitchen & Coffee Bar,
// Home Theater Cinema Room, and Judy's Play & Matchday Arena!

const MAP_W = 48;
const MAP_H = 32;

const WATCHLIST_MEMORIES = [
  { id: 'm01', date: '2-7-2026', title: 'The Promised Neverland S1', icon: '🦉', room: 'أوضة شغل خالد وريم', propId: 'neverland_diorama' },
  { id: 'm02', date: '4-7-2026', title: 'Incredibles 2', icon: '🦸', room: 'المطبخ وركن القهوة', propId: 'incredibles_feast' },
  { id: 'm03', date: '6-7-2026', title: 'Spirited Away', icon: '✨', room: 'غرفة المعيشة الدافئة', propId: 'spirited_diorama' },
  { id: 'm04', date: '7-7-2026', title: 'Egypt vs Argentina Match', icon: '⚽', room: 'ركن جودي والماتشات', propId: 'match_egypt_arg' },
  { id: 'm05', date: '8-7-2026', title: 'Extreme Job', icon: '🍗', room: 'المطبخ وركن القهوة', propId: 'extreme_job_feast' },
  { id: 'm06', date: '19-7-2026', title: 'Minions (2015)', icon: '🍌', room: 'السينما المنزلية', propId: 'minions_dance' },
  { id: 'm07', date: '19-7-2026', title: 'Spain vs Argentina Match', icon: '🏆', room: 'ركن جودي والماتشات', propId: 'match_spain_arg' },
  { id: 'm08', date: '14-9-2026', title: 'Batman: Knightfall Part 1', icon: '🦇', room: 'أوضة نوم خالد وريم', propId: 'batman_figure_case' },
  { id: 'm09', date: '18-9-2026', title: 'Coyote vs Acme', icon: '🚀', room: 'البلكونة والجنينة الشتوية', propId: 'coyote_chase' },
  { id: 'm10', date: '2-10-2026', title: 'Detective Conan 4: Captured in Her Eyes', icon: '🎀', room: 'أوضة شغل خالد وريم', propId: 'conan_diorama' },
  { id: 'm11', date: '5-10-2026', title: 'Batman TAS S1 E1 & E2', icon: '🎬', room: 'السينما المنزلية', propId: 'cinema_screen' },
  { id: 'm12', date: '16-10-2026', title: 'Batman vs TMNT (2019)', icon: '🍕', room: 'المطبخ وركن القهوة', propId: 'tmnt_diorama' },
  { id: 'm13', date: '18-10-2026', title: 'Batman TAS S1 E3 & E4', icon: '🎬', room: 'السينما المنزلية', propId: 'cinema_screen' },
  { id: 'm14', date: '21-10-2026', title: 'Batman TAS S1 E5, 6, 7 & 8', icon: '🎬', room: 'السينما المنزلية', propId: 'cinema_screen' },
  { id: 'm15', date: '23-10-2026', title: 'Detective Conan 6: The Phantom of Baker Street', icon: '🔍', room: 'أوضة شغل خالد وريم', propId: 'conan_diorama' },
  { id: 'm16', date: '30-10-2026', title: 'Scooby-Doo! & Batman: The Brave and the Bold', icon: '🚐', room: 'السينما المنزلية', propId: 'scooby_diorama' },
  { id: 'm17', date: '15-11-2026', title: 'Superman (2025)', icon: '🦸‍♂️', room: 'البلكونة والجنينة الشتوية', propId: 'superman_flying' },
  { id: 'm18', date: '19-11-2026', title: 'Batman TAS S1 E9, 10 & 11', icon: '🎬', room: 'السينما المنزلية', propId: 'cinema_screen' },
  { id: 'm19', date: '27-11-2026', title: 'The Lego Batman Movie', icon: '🧱', room: 'غرفة المعيشة الدافئة', propId: 'lego_batman_table' },
  { id: 'm20', date: '28-11-2026', title: 'Batman TAS S1 E12, 13 & 14', icon: '🎬', room: 'السينما المنزلية', propId: 'cinema_screen' },
  { id: 'm21', date: '16-12-2026', title: 'Nobody (2021)', icon: '🐱', room: 'أوضة نوم خالد وريم', propId: 'love_letter_dresser' }
];

// 0 = floor, 1 = wall front, 2 = wall top, 3 = snowy balcony fence
function createHouseWalls() {
  const walls = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0));

  // Outer perimeter
  for (let x = 0; x < MAP_W; x++) {
    walls[0][x] = 3; // Snowy balcony wooden railing at top!
    walls[MAP_H - 1][x] = 2; // Bottom wall
  }
  for (let y = 0; y < MAP_H; y++) {
    walls[y][0] = y < 6 ? 3 : 2;
    walls[y][MAP_W - 1] = y < 6 ? 3 : 2;
  }

  // House North Wall at y = 6 (top) and y = 7 (front) — with a wide open patio doorway to Winter Balcony (x = 23..26)!
  for (let x = 1; x < MAP_W - 1; x++) {
    const isGardenDoor = x >= 23 && x <= 26;
    if (!isGardenDoor) {
      walls[6][x] = 2;
      walls[7][x] = 1;
    }
  }

  // Vertical divider: Bedroom | Living Room (x = 15, wide open door y = 11..14)
  for (let y = 8; y <= 17; y++) {
    if (y < 11 || y > 14) walls[y][15] = 1;
  }

  // Vertical divider: Living Room | Shared Engineering Studio (x = 32, wide open door y = 11..14)
  for (let y = 8; y <= 17; y++) {
    if (y < 11 || y > 14) walls[y][32] = 1;
  }

  // Horizontal divider between Middle Wing & Lower Wing at y = 18 (3 wide open archways!)
  for (let x = 1; x < MAP_W - 1; x++) {
    const doorLeft = x >= 6 && x <= 9;
    const doorMid = x >= 22 && x <= 25;
    const doorRight = x >= 38 && x <= 41;
    if (!doorLeft && !doorMid && !doorRight) {
      walls[18][x] = 1;
    }
  }

  // Vertical divider: Kitchen | Cinema Room (x = 15, wide open door y = 22..25)
  for (let y = 19; y < MAP_H - 1; y++) {
    if (y < 22 || y > 25) walls[y][15] = 1;
  }

  // Vertical divider: Cinema Room | Judy's Play & Matchday Arena (x = 32, wide open door y = 22..25)
  for (let y = 19; y < MAP_H - 1; y++) {
    if (y < 22 || y > 25) walls[y][32] = 1;
  }

  return walls;
}

function getFloorStyle(tx, ty) {
  if (ty < 7) return 'snow';
  if (ty <= 18 && tx <= 15) return 'bedroom_wood';
  if (ty <= 18 && tx >= 32) return 'studio_wood';
  if (ty <= 18) return 'wood';
  if (tx <= 15) return 'kitchen';
  if (tx >= 32) return 'wood';
  return 'cinema_carpet';
}

function getRoomName(px, py) {
  const tx = px / TILE;
  const ty = py / TILE;
  if (ty < 7) return '❄️ البلكونة والجنينة الشتوية • Snowy Winter Garden';
  if (ty <= 18 && tx < 15) return '🛏️ أوضة نوم خالد وريم (باتمان × هيلو كيتي) • Master Bedroom';
  if (ty <= 18 && tx > 32) return '🛠️ أوضة شغل خالد وريم (اتصالات × عمارة) • Engineering Studio';
  if (ty <= 18) return '🔥 غرفة المعيشة الدافئة • Cozy Living Room';
  if (tx < 15) return '☕ المطبخ وركن القهوة والسفرة • Kitchen & Coffee Bar';
  if (tx > 32) return '⚽ ركن جودي والماتشات • Judy’s Play & Matchday Arena';
  return '🎬 السينما المنزلية • Home Theater Cinema';
}

const RUGS = [
  { x: 4, y: 12, w: 8, h: 4, style: 'duo_bed' },     // Bedroom Batman/Hello Kitty rug
  { x: 19, y: 11, w: 10, h: 5, style: 'plaid' },     // Living Room snowflake plaid rug
  { x: 35, y: 12, w: 9, h: 4, style: 'studio' },     // Studio blueprint rug
  { x: 35, y: 22, w: 9, h: 6, style: 'match' }       // Matchday & Judy's play rug
];

const SNOW_WINDOWS = [
  { x: 5, y: 7 },
  { x: 11, y: 7 },
  { x: 18, y: 7 },
  { x: 28, y: 7 },
  { x: 36, y: 7 },
  { x: 42, y: 7 }
];

const PROPS = [
  // =========================================================
  // 1. SNOWY WINTER BALCONY / GARDEN (TOP OUTDOOR ZONE)
  // =========================================================
  {
    id: 'coyote_chase',
    sprite: 'coyote_chase',
    x: 5, y: 2, w: 7, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m09'],
    nearQuote: 'MEEP MEEP! 🚀 كايوتي طاير بصاروخ ACME!',
    prompt: 'مشهد مطاردة Coyote vs Acme 🚀',
    card: {
      icon: '🚀',
      badge: 'ذكرى فيلم • 18-9-2026',
      title: 'Coyote vs Acme',
      date: '18-9-2026',
      note: 'وايلي كايوتي راكب صاروخ ACME أحمر وبيجري ورا رود رانر وسط التلج في الجنينة! من ألطف وأمتع الأفلام اللي شوفناها سوا 😄'
    }
  },
  {
    id: 'superman_flying',
    sprite: 'superman_flying',
    x: 34, y: 2, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m17'],
    nearQuote: 'Up, up, and away! 🦸‍♂️🐶',
    prompt: 'سوبرمان وكريبتو طايرين في السما 🦸‍♂️',
    card: {
      icon: '🦸‍♂️',
      badge: 'ذكرى فيلم • 15-11-2026',
      title: 'Superman (2025)',
      date: '15-11-2026',
      note: 'سوبرمان طاير بالكاب الأحمر ومعاه كريبتو الكلب الأبيض في سماء الشتاء الصافية! سهرة نوفمبر الحلوة بتاعتنا ♥'
    }
  },
  {
    id: 'garden_swing',
    sprite: 'garden_swing',
    x: 29, y: 2, w: 3, h: 2,
    solid: true,
    interactable: true,
    nearQuote: 'قعدة دافية تحت التلج ♥❄️',
    prompt: 'مرجيحة الجنينة الشتوية ❄️',
    card: {
      icon: '❄️',
      badge: 'البلكونة الشتوية',
      title: 'قعدة خالد وريم تحت التلج',
      date: 'Winter Magic',
      note: 'مرجيحة خشب دافية لينا إحنا الاتنين نتفرج منها على التلج بالليل مع كوبايتين كاكاو سخن ♥'
    }
  },
  {
    id: 'balcony_chairs',
    sprite: 'balcony_chairs',
    x: 19, y: 2, w: 4, h: 2,
    solid: true,
    interactable: true,
    action: 'sit_balcony',
    nearQuote: '🍵 اقعدوا اشربوا يانسون مع تاكو وسينما!',
    prompt: 'اقعدوا في البلكونة واشربوا يانسون 🍵🐾'
  },
  {
    id: 'balcony_radio',
    sprite: 'balcony_radio',
    x: 24, y: 2, w: 2, h: 1,
    solid: true,
    interactable: true,
    action: 'balcony_radio',
    light: { radius: 60, color: 'rgba(255, 210, 120, 0.25)' },
    nearQuote: '📻 شغّل راديو البلكونة وغيّر الأغنية! 🎶',
    prompt: 'شغّل / غيّر أغنية راديو البلكونة 📻🎶'
  },
  { id: 'balcony_plant_1', sprite: 'balcony_plant', x: 17, y: 2, w: 1, h: 1, solid: true },
  { id: 'balcony_plant_2', sprite: 'balcony_plant', x: 27, y: 2, w: 1, h: 1, solid: true },
  { id: 'balcony_plant_3', sprite: 'balcony_plant', x: 17, y: 4, w: 1, h: 1, solid: true },
  { id: 'balcony_plant_4', sprite: 'balcony_plant', x: 27, y: 4, w: 1, h: 1, solid: true },
  { id: 'balcony_plant_5', sprite: 'balcony_plant', x: 39, y: 2, w: 1, h: 1, solid: true },
  { id: 'snowman', sprite: 'snowman', x: 14, y: 2, w: 2, h: 2, solid: true },
  {
    id: 'lantern_garden_1', sprite: 'lantern', x: 18, y: 3, w: 1, h: 1, solid: true,
    light: { radius: 95, color: 'rgba(255, 200, 115, 0.34)' }
  },
  {
    id: 'lantern_garden_2', sprite: 'lantern', x: 26, y: 3, w: 1, h: 1, solid: true,
    light: { radius: 95, color: 'rgba(255, 200, 115, 0.34)' }
  },

  // =========================================================
  // 2. SHARED MASTER BEDROOM (BATMAN x HELLO KITTY)
  // =========================================================
  {
    id: 'shared_bed',
    sprite: 'shared_bed',
    x: 6, y: 9, w: 4, h: 3,
    solid: true,
    interactable: true,
    nearQuote: 'باتمان 🦇 × هيلو كيتي 🎀',
    prompt: 'سرير خالد وريم (باتمان × هيلو كيتي) 🛏️',
    card: {
      icon: '🛏️',
      badge: 'أوضة نومنا',
      title: 'سرير باتمان × هيلو كيتي',
      date: 'Khaled ♥ Reem',
      note: 'نص السرير كحلي بلمسة باتمان لخالد، والنص التاني بينك بفيونكة هيلو كيتي لريم — أحلى ميكس في الدنيا!'
    }
  },
  {
    id: 'batman_figure_case',
    sprite: 'batman_figure_case',
    x: 1, y: 8, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m08'],
    nearQuote: 'I am Batman! 🦇',
    prompt: 'فاترينة أكشن فيجر باتمان (Knightfall) 🦇',
    card: {
      icon: '🦇',
      badge: 'أكشن فيجر باتمان • 14-9-2026',
      title: 'Batman: Knightfall Part 1',
      date: '14-9-2026',
      note: 'فاترينة مضيئة فيها أكشن فيجر باتمان كبير ومفصل ومعاه كوميكس Knightfall وباتارانج فضي! شكراً يا ريم إنك بتشاركي معايا حبي لباتمان ♥'
    }
  },
  {
    id: 'hellokitty_figure_case',
    sprite: 'hellokitty_figure_case',
    x: 11, y: 8, w: 3, h: 2,
    solid: true,
    interactable: true,
    nearQuote: 'Hello Kitty ♥ ريم!',
    prompt: 'فاترينة مجسم هيلو كيتي لريم 🎀',
    card: {
      icon: '🎀',
      badge: 'ركن ريم المفضل',
      title: 'مجسم هيلو كيتي (Hello Kitty)',
      date: 'For My Reem ♥',
      note: 'مجسم هيلو كيتي كبير بفيونكتها الحمراء وأباجورة القلب الوردية جنب سريرك يا ريم 🩷'
    }
  },
  {
    id: 'zootopia_figure_case',
    sprite: 'zootopia_figure_case',
    x: 1, y: 14, w: 3, h: 2,
    solid: true,
    interactable: true,
    nearQuote: 'Try Everything! 🐰🦊',
    prompt: 'مجسمات زوتوبيا (جودي هوبس ونيك) 🐰🦊',
    card: {
      icon: '🦊',
      badge: 'عشان ريم بتحب زوتوبيا',
      title: 'أكشن فيجرز جودي هوبس ونيك وايلد',
      date: 'Zootopia Corner',
      note: 'جودي هوبس ببدلة الشرطة ونيك وايلد بقميصه الأخضر ومعاهم قلم الجزرة المسجل! (وكمان بنتنا الصغيرة اسمها جودي 🐰♥)'
    }
  },
  {
    id: 'love_letter_dresser',
    sprite: 'love_letter_dresser',
    x: 11, y: 14, w: 2, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m21'],
    nearQuote: '💌 جواب من خالد + أسورة القطة!',
    prompt: 'جواب خالد لريم 💌 + أسورة Nobody 🐱',
    card: {
      icon: '🐱',
      badge: 'أحدث ذكرى • 16-12-2026 + مفاجأة',
      title: 'Nobody (2021) + جواب خالد لريم 💌',
      date: '16-12-2026',
      note: 'على الكومودينو موجودة أسورة القطة البينك الشهيرة وشريط الكاسيت بتوع فيلم Nobody (2021) — وجنبهم جواب حب مقفول من خالد لريم! (اضغطي على زر "💌 جواب لريم" فوق عشان تقريه دلوقتي!)'
    }
  },
  {
    id: 'bat_signal',
    sprite: 'bat_signal',
    x: 4, y: 9, w: 1, h: 1,
    solid: true,
    interactable: true,
    action: 'bat_signal',
    light: { radius: 85, color: 'rgba(255, 224, 102, 0.30)', conditional: 'batSignalOn' },
    prompt: 'شغّل / اطفي البات سيجنال 🔦'
  },

  // =========================================================
  // 3. COZY LIVING ROOM (THE AI PHOTO ROOM!)
  // =========================================================
  {
    id: 'photo_frame',
    sprite: 'photo_frame',
    x: 19, y: 7, w: 2, h: 1,
    solid: false,
    interactable: true,
    action: 'photo',
    nearQuote: 'صورتنا الدافية 🖼️♥',
    prompt: 'افتح صورتنا الدافية 🖼️'
  },
  {
    id: 'fireplace',
    sprite: 'fireplace',
    x: 16, y: 8, w: 2, h: 2,
    solid: true,
    interactable: true,
    light: { radius: 120, color: 'rgba(255, 145, 65, 0.38)' },
    prompt: 'الدفاية الشتوية 🔥',
    card: {
      icon: '🔥',
      badge: 'دفا البيت',
      title: 'دفاية غرفة المعيشة',
      date: 'Always Warm',
      note: 'التلج نازل برا في البلكونة، بس هنا جوا بيت خالد وريم الدفا والونس موجودين دايماً ♥'
    }
  },
  {
    id: 'sofa',
    sprite: 'sofa',
    x: 18, y: 10, w: 4, h: 2,
    solid: true,
    interactable: true,
    nearQuote: 'أحلى قعدة على الكنبة 🛋️♥',
    prompt: 'كنبة صورتنا بالبطانية الكاروهات 🛋️',
    card: {
      icon: '🛋️',
      badge: 'نفس جو صورتكم',
      title: 'كنبة السهرات الدافية',
      date: 'Khaled ♥ Reem + Taco & Cinema',
      note: 'الكنبة الرمادي ببطانية التلج الكاروهات والمخدات الدافية — مكاننا المفضل مع تاكو وسينما!'
    }
  },
  {
    id: 'lantern_main',
    sprite: 'lantern',
    x: 19, y: 8, w: 1, h: 1,
    solid: true,
    light: { radius: 90, color: 'rgba(255, 195, 100, 0.36)' }
  },
  {
    id: 'lego_batman_table',
    sprite: 'lego_batman_table',
    x: 21, y: 13, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m19'],
    nearQuote: 'Darkness! No parents! 🧱🦇',
    prompt: 'مجسم The Lego Batman Movie 🧱',
    card: {
      icon: '🧱',
      badge: 'ذكرى فيلم • 27-11-2026',
      title: 'The Lego Batman Movie',
      date: '27-11-2026',
      note: 'ميني فيجر ليجو باتمان بمكعباته الملونة على الترابيزة جنب ألبوم ذكرياتنا! من أضحك وألطف السهرات اللي شوفناها سوا.'
    }
  },
  {
    id: 'spirited_diorama',
    sprite: 'spirited_diorama',
    x: 28, y: 9, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m03'],
    nearQuote: '✨ كرات السناج بتتنطط بالحلويات!',
    prompt: 'مشهد No-Face و Spirited Away ✨',
    card: {
      icon: '✨',
      badge: 'ذكرى فيلم • 6-7-2026',
      title: 'Spirited Away',
      date: '6-7-2026',
      note: 'مجسم No-Face ومعاه كرات السناج الصغيرة (Soot Sprites) بتتنطط وهي شايلة حلويات النجوم الملونة! سحر استوديو جيبلي اللي عشناه سوا.'
    }
  },

  // =========================================================
  // 4. SHARED ENGINEERING STUDIO (COMM/ELECTRONICS x ARCHITECTURE)
  // =========================================================
  {
    id: 'comm_desk',
    sprite: 'comm_desk',
    x: 34, y: 8, w: 4, h: 2,
    solid: true,
    interactable: true,
    light: { radius: 70, color: 'rgba(80, 255, 160, 0.18)' },
    nearQuote: '📡 إشارة تمام! Oscilloscope شغال!',
    prompt: 'مكتب خالد — هندسة اتصالات وإلكترونيات 📡',
    card: {
      icon: '📡',
      badge: 'ركن مهندس الاتصالات خالد',
      title: 'معمل اتصالات وإلكترونيات (خالد)',
      date: 'Communications & Electronics Eng.',
      note: 'أوسيلوسكوب شغال بيعرض موجة Sine Wave خضراء لايف، وبريدبورد بدواير إلكترونية ولمبات LED بتنور، وأنتينا بتبعت إشارات! أحلى مكان للمذاكرة والشغل جنب ريم.'
    }
  },
  {
    id: 'arch_desk',
    sprite: 'arch_desk',
    x: 41, y: 8, w: 4, h: 2,
    solid: true,
    interactable: true,
    light: { radius: 75, color: 'rgba(255, 215, 145, 0.24)' },
    nearQuote: '📐 مسطرة الـ T والماكيت تحفة يا ريم!',
    prompt: 'مكتب ريم — هندسة عمارة ومسطرة T 📐',
    card: {
      icon: '📐',
      badge: 'ركن المهندسة المعمارية ريم',
      title: 'استوديو العمارة (ريم)',
      date: 'Architecture Engineering ♥',
      note: 'ترابيزة الرسم المعماري عليها لوحة Blueprint ومسطرة T واضحة، وماكيت مبنى 3D تحفة، ورولات لوحات! أشطر وأشيك مهندسة معمارية في الدنيا ♥'
    }
  },
  {
    id: 'conan_diorama',
    sprite: 'conan_diorama',
    x: 34, y: 14, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m10', 'm15'],
    nearQuote: 'الحقيقة واحدة دائماً! 🔍🎀',
    prompt: 'أكشن فيجر المحقق كونان وشارع بيكر 🔍',
    card: {
      icon: '🔍',
      badge: 'أفلام المحقق كونان • فيلمين',
      title: 'Detective Conan Movies 4 & 6',
      date: '2-10-2026 & 23-10-2026',
      note: 'مجسم المحقق كونان بفيونكته الحمراء ونضارته وجنبه عدسة شارع بيكر 221B المكبرة! أحلى لغزين حليناهم سوا:',
      extra: '• (2-10-2026) Detective Conan 4th Movie: Captured in Her Eyes 🎀\n• (23-10-2026) Detective Conan 6th Movie: The Phantom of Baker Street 🔍'
    }
  },
  {
    id: 'neverland_diorama',
    sprite: 'neverland_diorama',
    x: 43, y: 14, w: 2, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m01'],
    nearQuote: '🦉 كتاب البومة وطيارة ورق طايرة!',
    prompt: 'مشهد Promised Neverland S1 🦉',
    card: {
      icon: '🦉',
      badge: 'أول ذكرى في القائمة • 2-7-2026',
      title: 'The Promised Neverland S1',
      date: '2-7-2026',
      note: 'كتاب البومة البيضاء وطيارة ورق بتطير فوق المكتب! بداية سلسلة المسلسلات والأفلام التحفة اللي شوفناها سوا في ٢٠٢٦ ♥'
    }
  },
  {
    id: 'lantern_studio', sprite: 'lantern', x: 39, y: 8, w: 1, h: 1, solid: true,
    light: { radius: 95, color: 'rgba(255, 200, 120, 0.30)' }
  },

  // =========================================================
  // 5. EXPANDED COZY KITCHEN, COFFEE BAR & DINING
  // =========================================================
  {
    id: 'coffee_bar',
    sprite: 'coffee_bar',
    x: 1, y: 19, w: 3, h: 2,
    solid: true,
    interactable: true,
    nearQuote: '☕ قهوة خالد وكاكاو ريم جاهزين!',
    prompt: 'ركن القهوة والكاكاو ☕',
    card: {
      icon: '☕',
      badge: 'ركن القهوة الدافي',
      title: 'قهوة خالد وريم',
      date: 'Cozy Coffee Bar',
      note: 'ماكينة إسبريسو شغالة ومجين دافيين بيطلع منهم بخار — المج الكحلي لخالد والمج البينك لريم!'
    }
  },
  {
    id: 'extreme_job_feast',
    sprite: 'extreme_job_feast',
    x: 11, y: 19, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m05'],
    nearQuote: '🍗 فراخ سوون وانج جالبي المقرمشة!',
    prompt: 'فراخ كورية مقرمشة (Extreme Job) 🍗',
    card: {
      icon: '🍗',
      badge: 'ذكرى فيلم • 8-7-2026',
      title: 'Extreme Job',
      date: '8-7-2026',
      note: 'جردل الفراخ الكورية المقرمشة السخن اللي بيطلع بخار على رخامة المطبخ! من أكتر الأفلام اللي ضحكنا فيها من قلبنا سوا 😂'
    }
  },
  {
    id: 'incredibles_feast',
    sprite: 'incredibles_feast',
    x: 2, y: 24, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m02'],
    nearQuote: '🍪 كوكيز جاك-جاك الخارق!',
    prompt: 'سفرة Incredibles 2 وبرطمان الكوكيز 🦸',
    card: {
      icon: '🦸',
      badge: 'ذكرى فيلم • 4-7-2026',
      title: 'Incredibles 2',
      date: '4-7-2026',
      note: 'شعار الخارقين الأحمر وبرطمان كوكيز جاك-جاك على السفرة! عيلة أبطال خارقين زي خالد وريم وجودي وتاكو وسينما ♥'
    }
  },
  {
    id: 'tmnt_diorama',
    sprite: 'tmnt_diorama',
    x: 9, y: 26, w: 4, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m12'],
    nearQuote: 'COWABUNGA! 🍕🐢🦇',
    prompt: 'مشهد سلاحف النينجا والبيتزا (Batman vs TMNT) 🍕',
    card: {
      icon: '🍕',
      badge: 'ذكرى فيلم • 16-10-2026',
      title: 'Batman vs TMNT (2019)',
      date: '16-10-2026',
      note: 'أربع سلاحف نينجا بعصاباتهم الملونة بيتنططوا حوالين بيتزا بيبيروني سخنة! من أمتع أفلام باتمان الكروس أوفر اللي شوفناها سوا.'
    }
  },
  {
    id: 'cat_bowls',
    sprite: 'cat_bowls',
    x: 13, y: 22, w: 1, h: 1,
    solid: false,
    interactable: true,
    prompt: 'أطباق أكل تاكو وسينما 🥣',
    card: {
      icon: '🥣',
      badge: 'ركن القطط',
      title: 'أطباق تاكو وسينما',
      date: 'Taco (Navy) & Cinema (Pink)',
      note: 'الطبق الكحلي لتاكو والطبق البينك لسينما — دايماً مليانين لقططنا المتدلعين!'
    }
  },
  {
    id: 'lantern_kitchen', sprite: 'lantern', x: 7, y: 20, w: 1, h: 1, solid: true,
    light: { radius: 95, color: 'rgba(255, 195, 110, 0.30)' }
  },

  // =========================================================
  // 6. HOME THEATER / CINEMA ROOM (السينما المنزلية)
  // =========================================================
  {
    id: 'cinema_screen',
    sprite: 'cinema_screen',
    x: 21, y: 19, w: 6, h: 2,
    solid: true,
    interactable: true,
    light: { radius: 115, color: 'rgba(225, 85, 85, 0.28)' },
    memoryIds: ['m11', 'm13', 'm14', 'm18', 'm20'],
    nearQuote: '🦇 شغال دلوقتي: Batman TAS S1!',
    prompt: 'شاشة السينما — ماراثون Batman TAS 🎬',
    card: {
      icon: '🎬',
      badge: 'السينما المنزلية • 5 ليالي ماراثون',
      title: 'Batman: The Animated Series (S1)',
      date: 'Oct – Nov 2026',
      note: 'شاشة السينما الكبيرة شغالة على سماء جوثام الحمراء والبات سيجنال بتلف! ده سجل ليالي ماراثون Batman TAS اللي عشناها سوا:',
      extra: '• (5-10-2026) Batman TAS S1 E1 & E2\n• (18-10-2026) Batman TAS S1 E3 & E4\n• (21-10-2026) Batman TAS S1 E5, 6, 7 & 8\n• (19-11-2026) Batman TAS S1 E9, 10 & 11\n• (28-11-2026) Batman TAS S1 E12, 13 & 14'
    }
  },
  {
    id: 'cinema_seats',
    sprite: 'cinema_seats',
    x: 22, y: 23, w: 4, h: 2,
    solid: true,
    interactable: true,
    nearQuote: '🍿 كراسي السينما لخالد وريم!',
    prompt: 'كراسي السينما الفيلفت الحمراء 🎬',
    card: {
      icon: '🍿',
      badge: 'VIP للثنائي',
      title: 'كراسي السينما المنزلية',
      date: 'Movie Night Every Night',
      note: 'أحلى كرسيين في السينما — في النص بالظبط قدام الشاشة الكبيرة ومعاهم بوب كورن وسينما وتاكو قاعدين جنبنا!'
    }
  },
  {
    id: 'popcorn_machine',
    sprite: 'popcorn_machine',
    x: 17, y: 19, w: 2, h: 2,
    solid: true,
    interactable: true,
    nearQuote: '🍿 البوب كورن بيفرقع!',
    prompt: 'عربية البوب كورن 🍿',
    card: {
      icon: '🍿',
      badge: 'سناكس السينما',
      title: 'بوب كورن طازة للفيلم',
      date: 'Pop! Pop! Pop!',
      note: 'مافيش سهرة أفلام لخالد وريم تكمل من غير بوب كورن سخن!'
    }
  },
  {
    id: 'minions_dance',
    sprite: 'minions_dance',
    x: 17, y: 27, w: 4, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m06'],
    nearQuote: 'BANANA!! 🍌💃 المينيونز بيرقصوا!',
    prompt: 'المينيونز بيرقصوا! (Minions 2015) 🍌',
    card: {
      icon: '🍌',
      badge: 'ذكرى فيلم • 19-7-2026',
      title: 'Minions (2015)',
      date: '19-7-2026',
      note: 'تلات مينيونز شقيين عمالين يرقصوا ويتنططوا جنب الموز! نفس اليوم الحلو اللي اتفرجنا فيه على المينيونز وماتش إسبانيا والأرجنتين!'
    }
  },
  {
    id: 'scooby_diorama',
    sprite: 'scooby_diorama',
    x: 27, y: 27, w: 4, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m16'],
    nearQuote: 'Scooby-Dooby-Doo! 🚐🐾',
    prompt: 'عربية Mystery Machine وسكوبي دو 🚐',
    card: {
      icon: '🚐',
      badge: 'ذكرى فيلم • 30-10-2026',
      title: 'Scooby-Doo! & Batman: The Brave and the Bold',
      date: '30-10-2026',
      note: 'عربية الـ Mystery Machine وسكوبي دو واقف جنبها! سهرة ألغاز وضحك رهيبة جمعت سكوبي دو وباتمان سوا.'
    }
  },

  // =========================================================
  // 7. JUDY'S PLAYROOM & MATCHDAY ARENA
  // =========================================================
  {
    id: 'match_egypt_arg',
    sprite: 'match_egypt_arg',
    x: 34, y: 19, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m04'],
    nearQuote: '⚽ جوووول! مصر × الأرجنتين!',
    prompt: 'ماتش مصر والأرجنتين 🇪🇬🇦🇷',
    card: {
      icon: '⚽',
      badge: 'سهرة ماتش • 7-7-2026',
      title: 'Egypt vs Argentina Match',
      date: '7-7-2026',
      note: 'أعلام مصر والأرجنتين والكورة بتتنطط! كل ماتش بيبقى ليه طعم تاني خالص لما نتفرج عليه مع بعض 🇪🇬♥🇦🇷'
    }
  },
  {
    id: 'match_spain_arg',
    sprite: 'match_spain_arg',
    x: 41, y: 19, w: 3, h: 2,
    solid: true,
    interactable: true,
    memoryIds: ['m07'],
    nearQuote: '🏆 إسبانيا × الأرجنتين!',
    prompt: 'ماتش إسبانيا والأرجنتين 🇪🇸🇦🇷',
    card: {
      icon: '🏆',
      badge: 'سهرة ماتش • 19-7-2026',
      title: 'Spain vs Argentina Match',
      date: '19-7-2026',
      note: 'لوحة ماتش إسبانيا والأرجنتين والكأس الذهبي! سهرة كورة جامدة أوي في نفس يوم المينيونز ⚽🏆'
    }
  },
  {
    id: 'judy_toys',
    sprite: 'judy_toys',
    x: 41, y: 27, w: 3, h: 2,
    solid: true,
    interactable: true,
    nearQuote: '🎨 رسمة جودي لعيلتنا!',
    prompt: 'ترابيزة رسم ولعب جودي 🎨',
    card: {
      icon: '🎨',
      badge: 'ركن جودي',
      title: 'ترابيزة جودي الصغيرة',
      date: 'Judy’s Corner ♥',
      note: 'جودي رسمت قلب كبير لخالد وريم وتاكو وسينما! جربي تتكلمي معاها وهي بتتمشى في البيت.'
    }
  },
  { id: 'cat_bed_1', sprite: 'cat_bed', x: 34, y: 28, w: 1, h: 1, solid: false },
  { id: 'cat_bed_2', sprite: 'cat_bed', x: 36, y: 28, w: 1, h: 1, solid: false },
  { id: 'yarn_ball', sprite: 'yarn_ball', x: 38, y: 26, w: 1, h: 1, solid: false },
  {
    id: 'lantern_den', sprite: 'lantern', x: 45, y: 21, w: 1, h: 1, solid: true,
    light: { radius: 95, color: 'rgba(255, 195, 115, 0.30)' }
  },
  { id: 'plant_1', sprite: 'plant', x: 30, y: 16, w: 1, h: 1, solid: true }
];

window.MAP_W = MAP_W;
window.MAP_H = MAP_H;
window.WATCHLIST_MEMORIES = WATCHLIST_MEMORIES;
window.createHouseWalls = createHouseWalls;
window.getFloorStyle = getFloorStyle;
window.getRoomName = getRoomName;
window.RUGS = RUGS;
window.SNOW_WINDOWS = SNOW_WINDOWS;
window.PROPS = PROPS;
