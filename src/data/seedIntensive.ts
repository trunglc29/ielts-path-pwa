import type { IdeaCard, IdeaTopic, ImmersionItem, SpeakingPrompt } from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

const now = new Date().toISOString();

/* ---------------- 44 IPA SOUNDS CHART ---------------- */
export interface IpaSoundItem {
  symbol: string;
  group: 'monophthong' | 'diphthong' | 'consonant';
  example: string;
  mouthVi: string;
}

export const IPA_44_CHART: IpaSoundItem[] = [
  // 12 Monophthongs (Nguyên âm đơn)
  { symbol: 'iː', group: 'monophthong', example: 'sheep', mouthVi: 'Kéo khóe miệng sang hai bên, đọc "i" dài và căng.' },
  { symbol: 'ɪ', group: 'monophthong', example: 'ship', mouthVi: 'Miệng thả lỏng, đọc ngắn gọn giữa "i" và "ê".' },
  { symbol: 'ʊ', group: 'monophthong', example: 'book', mouthVi: 'Môi hơi tròn thả lỏng, đọc "u" ngắn dứt khoát.' },
  { symbol: 'uː', group: 'monophthong', example: 'food', mouthVi: 'Chu môi tròn căng, kéo dài âm "u".' },
  { symbol: 'e', group: 'monophthong', example: 'bed', mouthVi: 'Mở miệng vừa, đọc giống "e" tiếng Việt ngắn.' },
  { symbol: 'ə', group: 'monophthong', example: 'about', mouthVi: 'Âm "ơ" siêu nhẹ, miệng thả lỏng hoàn toàn (âm yếu).' },
  { symbol: 'ɜː', group: 'monophthong', example: 'bird', mouthVi: 'Môi hơi tròn, lưỡi cong nhẹ, kéo dài âm "ơ".' },
  { symbol: 'ɔː', group: 'monophthong', example: 'door', mouthVi: 'Tròn môi vừa, hạ hàm nhẹ, đọc "o" kéo dài.' },
  { symbol: 'æ', group: 'monophthong', example: 'cat', mouthVi: 'Mở rộng hàm dưới, đọc lai giữa "a" và "e" (a-bẹt).' },
  { symbol: 'ʌ', group: 'monophthong', example: 'cup', mouthVi: 'Miệng mở vừa, đọc ngắn gọn giống "ă/â".' },
  { symbol: 'ɑː', group: 'monophthong', example: 'car', mouthVi: 'Mở rộng miệng từ sâu cổ họng, đọc "a" dài.' },
  { symbol: 'ɒ', group: 'monophthong', example: 'hot', mouthVi: 'Mở tròn miệng gọn, đọc "o" ngắn.' },

  // 8 Diphthongs (Nguyên âm đôi)
  { symbol: 'ɪə', group: 'diphthong', example: 'here', mouthVi: 'Lướt nhanh từ /ɪ/ sang /ə/ nhẹ.' },
  { symbol: 'eɪ', group: 'diphthong', example: 'day', mouthVi: 'Lướt mượt từ /e/ sang /ɪ/ (nhấn mạnh phần đầu).' },
  { symbol: 'ʊə', group: 'diphthong', example: 'tour', mouthVi: 'Lướt từ /ʊ/ tròn môi sang /ə/ thả lỏng.' },
  { symbol: 'ɔɪ', group: 'diphthong', example: 'boy', mouthVi: 'Lướt từ /ɔ/ sang /ɪ/.' },
  { symbol: 'əʊ', group: 'diphthong', example: 'go', mouthVi: 'Bắt đầu từ /ə/ thả lỏng rồi khép tròn sang /ʊ/.' },
  { symbol: 'eə', group: 'diphthong', example: 'care', mouthVi: 'Từ /e/ mở miệng lướt nhẹ sang /ə/.' },
  { symbol: 'aɪ', group: 'diphthong', example: 'time', mouthVi: 'Mở rộng /a/ rồi khép nhanh lên /ɪ/.' },
  { symbol: 'aʊ', group: 'diphthong', example: 'now', mouthVi: 'Mở rộng /a/ rồi chu tròn môi sang /ʊ/.' },

  // 24 Consonants (Phụ âm)
  { symbol: 'p', group: 'consonant', example: 'pen', mouthVi: 'Mím hai môi rồi bật luồng hơi mạnh, không rung cổ.' },
  { symbol: 'b', group: 'consonant', example: 'bag', mouthVi: 'Mím hai môi bật ra như /p/ nhưng có rung dây thanh.' },
  { symbol: 't', group: 'consonant', example: 'top', mouthVi: 'Đầu lưỡi chạm lợi trên rồi bật hơi sắc, không rung cổ.' },
  { symbol: 'd', group: 'consonant', example: 'day', mouthVi: 'Giống /t/ nhưng rung cổ họng rõ.' },
  { symbol: 'tʃ', group: 'consonant', example: 'check', mouthVi: 'Chu môi nhẹ, lưỡi chạm lợi trên bật âm "ch" gió.' },
  { symbol: 'dʒ', group: 'consonant', example: 'job', mouthVi: 'Giống /tʃ/ nhưng rung cổ họng (âm "gi" bật mạnh).' },
  { symbol: 'k', group: 'consonant', example: 'key', mouthVi: 'Cuống lưỡi nâng chạm vòm mềm, bật hơi không rung.' },
  { symbol: 'g', group: 'consonant', example: 'go', mouthVi: 'Giống /k/ nhưng có rung cổ họng.' },
  { symbol: 'f', group: 'consonant', example: 'fast', mouthVi: 'Răng trên chạm nhẹ môi dưới, thổi hơi ra (không rung).' },
  { symbol: 'v', group: 'consonant', example: 'very', mouthVi: 'Răng trên chạm môi dưới, thổi hơi có rung cổ họng.' },
  { symbol: 'θ', group: 'consonant', example: 'think', mouthVi: 'Đặt đầu lưỡi giữa hai hàm răng, thổi hơi nhẹ (không rung).' },
  { symbol: 'ð', group: 'consonant', example: 'this', mouthVi: 'Đầu lưỡi giữa hai hàm răng, thổi hơi có rung cổ họng.' },
  { symbol: 's', group: 'consonant', example: 'sun', mouthVi: 'Khép nhẹ răng, đẩy luồng gió mảnh qua khe (không rung).' },
  { symbol: 'z', group: 'consonant', example: 'zoo', mouthVi: 'Giống /s/ nhưng rung cổ họng như tiếng ong vo ve.' },
  { symbol: 'ʃ', group: 'consonant', example: 'shop', mouthVi: 'Chu tròn môi, thổi hơi "sh" êm dài (không rung).' },
  { symbol: 'ʒ', group: 'consonant', example: 'vision', mouthVi: 'Chu môi giống /ʃ/ nhưng rung dây thanh.' },
  { symbol: 'm', group: 'consonant', example: 'map', mouthVi: 'Khép hai môi, đẩy âm rung qua mũi.' },
  { symbol: 'n', group: 'consonant', example: 'note', mouthVi: 'Đầu lưỡi chạm lợi trên, đẩy âm rung qua mũi.' },
  { symbol: 'ŋ', group: 'consonant', example: 'long', mouthVi: 'Cuống lưỡi nâng (như "ng"), không bật /g/ ở cuối.' },
  { symbol: 'h', group: 'consonant', example: 'home', mouthVi: 'Mở miệng tự nhiên, thở nhẹ luồng hơi từ họng.' },
  { symbol: 'l', group: 'consonant', example: 'light', mouthVi: 'Đầu lưỡi chạm lợi trên; cuối từ (dark L) giữ lưỡi nâng nhẹ.' },
  { symbol: 'r', group: 'consonant', example: 'read', mouthVi: 'Chu môi nhẹ, uốn đầu lưỡi vào trong (không chạm vòm).' },
  { symbol: 'w', group: 'consonant', example: 'work', mouthVi: 'Chu môi tròn chặt như /u/ rồi bật mở nhanh.' },
  { symbol: 'j', group: 'consonant', example: 'yes', mouthVi: 'Nâng giữa lưỡi gần vòm miệng, lướt nhanh như "y".' }
];

/* ---------------- 6 TOP VIETNAMESE PRONUNCIATION TRAPS ---------------- */
export interface PronunciationDrill {
  id: string;
  title: string;
  subtitleVi: string;
  tipVi: string;
  words: Array<{ word: string; ipa: string }>;
  sentences: string[];
}

export const VIETNAMESE_PRONUNCIATION_DRILLS: PronunciationDrill[] = [
  {
    id: 'pron-finals',
    title: '1. Âm cuối /s/, /z/, /t/, /d/, /tʃ/, /dʒ/',
    subtitleVi: 'Người Việt hay nuốt mất phụ âm cuối khiến người nghe hiểu nhầm thì/số nhiều.',
    tipVi: 'Phát âm rõ nhưng nhẹ âm cuối, đừng thêm nguyên âm "ờ" thừa vào sau.',
    words: [
      { word: 'shops', ipa: '/ʃɒps/' },
      { word: 'needs', ipa: '/niːdz/' },
      { word: 'worked', ipa: '/wɜːkt/' },
      { word: 'watch', ipa: '/wɒtʃ/' },
      { word: 'change', ipa: '/tʃeɪndʒ/' }
    ],
    sentences: [
      'He visited two local shops and still finished his notes.',
      'Please watch the match and check each quick change.'
    ]
  },
  {
    id: 'pron-long-short-i',
    title: '2. Cặp nguyên âm dài – ngắn /iː/ vs /ɪ/',
    subtitleVi: 'Dễ đọc lẫn "sheep / ship" hay "leave / live" do không phân biệt độ căng miệng.',
    tipVi: '/iː/ kéo căng khóe miệng; /ɪ/ thả lỏng cằm và đọc ngắn dứt khoát.',
    words: [
      { word: 'leave', ipa: '/liːv/' },
      { word: 'live', ipa: '/lɪv/' },
      { word: 'sleep', ipa: '/sliːp/' },
      { word: 'slip', ipa: '/slɪp/' },
      { word: 'feel', ipa: '/fiːl/' }
    ],
    sentences: [
      'I need deep sleep before I leave for work.',
      'Be careful not to slip on the wet floor where we live.'
    ]
  },
  {
    id: 'pron-long-short-u',
    title: '3. Cặp nguyên âm dài – ngắn /uː/ vs /ʊ/',
    subtitleVi: 'Dễ đọc "book, good, look" quá dài hoặc "food, pool" bị bẹt môi.',
    tipVi: '/uː/ chu tròn môi rõ; /ʊ/ thả lỏng nhanh như nói giữa "u" và "ư".',
    words: [
      { word: 'food', ipa: '/fuːd/' },
      { word: 'foot', ipa: '/fʊt/' },
      { word: 'pool', ipa: '/puːl/' },
      { word: 'pull', ipa: '/pʊl/' },
      { word: 'book', ipa: '/bʊk/' }
    ],
    sentences: [
      'This good book has useful rules for fast learning.',
      'Pull the cool food box away from the pool.'
    ]
  },
  {
    id: 'pron-word-stress',
    title: '4. Trọng âm từ (Word Stress)',
    subtitleVi: 'Đọc đều đều tất cả các âm tiết khiến tiếng Anh mất tự nhiên và khó nghe.',
    tipVi: 'Âm mang dấu ˈ đọc to hơn, cao hơn, dài hơn; các âm không nhấn lướt nhẹ về /ə/.',
    words: [
      { word: 'environment', ipa: '/ɪnˈvaɪrənmənt/' },
      { word: 'development', ipa: '/dɪˈveləpmənt/' },
      { word: 'opportunity', ipa: '/ˌɒpəˈtjuːnəti/' },
      { word: 'comfortable', ipa: '/ˈkʌmftəbəl/' },
      { word: 'photograph', ipa: '/ˈfəʊtəɡrɑːf/' }
    ],
    sentences: [
      'A comfortable environment creates a better learning opportunity.',
      'Steady development comes from consistent daily habits.'
    ]
  },
  {
    id: 'pron-sentence-stress',
    title: '5. Trọng âm câu (Sentence Stress & Rhythm)',
    subtitleVi: 'Nhấn mạnh từ nội dung (Danh, Động, Tính, Trạng); lướt nhẹ từ chức năng (a, the, to, of, for).',
    tipVi: 'Gõ nhịp đều vào các từ khóa chính, thả nhẹ từ nối để tăng độ trôi chảy IELTS Speaking.',
    words: [
      { word: 'WORK', ipa: 'content word' },
      { word: 'STUDY', ipa: 'content word' },
      { word: 'for', ipa: '/fə/ (weak)' },
      { word: 'to', ipa: '/tə/ (weak)' },
      { word: 'and', ipa: '/ən/ (weak)' }
    ],
    sentences: [
      'I LOVE good FOOD, so I COOK fresh MEALS at HOME.',
      'FORTY FOCUSED MINUTES a DAY can CHANGE your FUTURE.'
    ]
  },
  {
    id: 'pron-linking',
    title: '6. Nối âm tự nhiên (Connected Speech / Linking)',
    subtitleVi: 'Phụ âm cuối nối sang nguyên âm đầu từ tiếp theo giúp nói mượt và nghe bắt kịp người bản xứ.',
    tipVi: 'Đừng ngắt cục từng chữ: "check_it_out", "wake_up_early", "a_lot_of".',
    words: [
      { word: 'wake up', ipa: '/weɪ-kʌp/' },
      { word: 'check it out', ipa: '/tʃe-kɪ-taʊt/' },
      { word: 'a lot of', ipa: '/ə-lɒ-təv/' },
      { word: 'an hour', ipa: '/ə-naʊər/' },
      { word: 'turn off', ipa: '/tɜː-nɒf/' }
    ],
    sentences: [
      'I wake up early and spend an hour on listening.',
      'Turn off your notifications and check it out carefully.'
    ]
  }
];

/* ---------------- IELTS IDEA BANK (10 TOPICS + 5 STARTER CARDS) ---------------- */
export const IDEA_TOPICS: IdeaTopic[] = [
  'Work',
  'Education',
  'Technology',
  'Environment',
  'Health',
  'Society',
  'Economy',
  'Media',
  'Transport',
  'Culture'
];

export const SEED_IDEA_CARDS: IdeaCard[] = [
  {
    id: 'idea-work-1',
    trackId: 'en-ielts',
    topic: 'Work',
    mainPoint: 'Làm việc từ xa (remote work) giúp nhân viên tiết kiệm thời gian đi lại nhưng cần ranh giới rõ giữa công việc và nghỉ ngơi.',
    explanation: 'Khi không mất 1–2 giờ kẹt xe mỗi ngày, người lao động tập trung tốt hơn và có thêm thời gian cho gia đình, miễn là doanh nghiệp quản lý theo kết quả thay vì giờ trực tuyến.',
    example: 'Nhiều công ty công nghệ áp dụng mô hình hybrid (3 ngày văn phòng, 2 ngày tại nhà) để vừa duy trì gắn kết đội nhóm vừa nâng cao mức độ hài lòng.',
    collocations: ['remote working arrangements', 'reduce daily commuting stress', 'maintain work-life balance'],
    createdAt: now
  },
  {
    id: 'idea-edu-1',
    trackId: 'en-ielts',
    topic: 'Education',
    mainPoint: 'Tự học kỷ luật mỗi ngày với công cụ lặp lại ngắt quãng hiệu quả hơn học nhồi nhét cuối tuần.',
    explanation: 'Não bộ củng cố trí nhớ dài hạn tốt nhất khi được gợi nhắc đúng lúc sắp quên thay vì tiếp nhận lượng lớn kiến thức một lần.',
    example: 'Người đi làm bận rộn vẫn đạt IELTS 7.0+ nhờ học tập trung 75 phút mỗi ngày và ôn lại sổ lỗi sai.',
    collocations: ['spaced repetition', 'long-term retention', 'consistent daily routine'],
    createdAt: now
  },
  {
    id: 'idea-tech-1',
    trackId: 'en-ielts',
    topic: 'Technology',
    mainPoint: 'Công nghệ AI hỗ trợ cá nhân hóa việc học nhưng không thể thay thế quá trình tự rèn luyện tư duy.',
    explanation: 'AI phản hồi lỗi ngữ pháp tức thì, song người học chỉ tiến bộ thật khi tự viết, tự nói và tự sửa lỗi của mình.',
    example: 'Dùng AI chấm bài Writing giúp phát hiện lỗi mạo từ nhanh, nhưng kỹ năng lập luận phải rèn qua viết tay không nhìn mẫu.',
    collocations: ['personalized feedback', 'over-reliance on technology', 'active cognitive engagement'],
    createdAt: now
  },
  {
    id: 'idea-env-1',
    trackId: 'en-ielts',
    topic: 'Environment',
    mainPoint: 'Đầu tư giao thông công cộng sạch là giải pháp căn cơ nhất để giảm ô nhiễm không khí đô thị.',
    explanation: 'Khi tàu điện và xe buýt điện đúng giờ, giá rẻ, người dân tự nguyện giảm xe cá nhân mà không cần biện pháp cấm đoán cực đoan.',
    example: 'Các tuyến metro hiện đại tại Tokyo và Singapore giúp giảm đáng kể lượng khí thải giờ cao điểm.',
    collocations: ['ease traffic congestion', 'cut carbon emissions', 'reliable public transit'],
    createdAt: now
  },
  {
    id: 'idea-health-1',
    trackId: 'en-ielts',
    topic: 'Health',
    mainPoint: 'Phòng bệnh thông qua lối sống lành mạnh tiết kiệm ngân sách y tế hơn nhiều so với điều trị muộn.',
    explanation: 'Ngủ đủ, vận động đều và giảm thực phẩm chế biến sẵn giúp hạ tỷ lệ bệnh mãn tính và giảm tải bệnh viện công.',
    example: 'Nhiều thành phố xây công viên nhỏ gần khu dân cư để khuyến khích người dân đi bộ 20 phút mỗi ngày.',
    collocations: ['preventive healthcare', 'alleviate the burden on', 'sedentary lifestyle'],
    createdAt: now
  }
];

/* ---------------- NATIVE IMMERSION STARTERS ---------------- */
export const SEED_IMMERSION_ITEMS: ImmersionItem[] = [
  {
    id: 'imm-1',
    trackId: 'en-ielts',
    title: 'BBC 6 Minute English — Everyday Topics (Native Audio)',
    source: 'Podcast',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
    minutes: 10,
    date: getLocalDateString(),
    createdAt: now
  },
  {
    id: 'imm-2',
    trackId: 'en-ielts',
    title: 'DOL English — Nghe chép & Tin tức giọng thật',
    source: 'DOL',
    url: 'https://tuhoc.dolenglish.vn/',
    minutes: 15,
    date: getLocalDateString(),
    createdAt: now
  }
];

/* ---------------- IELTS PART 2 CUE CARDS (STAGE 2-3 PRESSURE MODE) ---------------- */
export const IELTS_PART2_PROMPTS: SpeakingPrompt[] = [
  {
    id: 'spk-p2-1',
    trackId: 'en-ielts',
    stage: 2,
    requiredStage: 2,
    part: 2,
    level: 'IELTS Part 2',
    category: 'Work & Skill',
    prompt: 'Describe a practical skill you are learning right now that will help your future career.',
    cueBullets: [
      'What the skill is',
      'How and when you practice it around your schedule',
      'What difficulties you have faced',
      'And explain why this skill is important for your future'
    ],
    modelAnswer:
      'One practical skill I am actively building at the moment is academic English communication for IELTS. Because my weekday schedule is quite full, I follow a structured daily plan rather than waiting for long free weekends. Every day I review vocabulary with spaced repetition, practice strict dictation, and record short spoken answers without a script. The hardest part at first was catching connected speech and fixing small article mistakes, but logging my errors daily has helped me notice real improvement.',
    keyChunks: ['actively building', 'structured daily plan', 'catching connected speech', 'notice real improvement'],
    tipsVi: '1 phút chuẩn bị chỉ ghi tối đa 15 từ khóa. Khi hết giờ ghi chú sẽ mờ đi — nói liên tục 2 phút theo 4 ý.'
  },
  {
    id: 'spk-p2-2',
    trackId: 'en-ielts',
    stage: 3,
    requiredStage: 3,
    part: 2,
    level: 'IELTS Part 2',
    category: 'Environment & City',
    prompt: 'Describe a quiet public place in your city where you like to relax or focus.',
    cueBullets: [
      'Where it is located',
      'What it looks like',
      'What you usually do there',
      'And explain why this place helps you recharge'
    ],
    modelAnswer:
      'A peaceful place I genuinely enjoy visiting at the weekend is a small tree-lined park about ten minutes from my home. Unlike busy shopping malls, it offers shade, fresh air, and a quiet walking path away from traffic noise. I usually go there early in the morning with a bottle of water and listen to an English podcast while walking. Spending even thirty minutes surrounded by greenery clears my head after a demanding workweek.',
    keyChunks: ['tree-lined park', 'away from traffic noise', 'clears my head', 'demanding workweek'],
    tipsVi: 'Kéo dài tự nhiên ở ý cuối ("explain why") bằng 1 ví dụ cụ thể về cảm giác thư giãn sau một tuần làm việc.'
  }
];

/* ---------------- TASK 1 TREND & COMPARISON QUICK REFERENCE ---------------- */
export const TASK1_TREND_REFERENCE = [
  {
    group: 'Tăng mạnh / Tăng nhẹ (Upward)',
    items: ['rose sharply / surged', 'climbed steadily', 'experienced a modest increase', 'reached a peak of ...']
  },
  {
    group: 'Giảm / Chạm đáy (Downward)',
    items: ['declined gradually', 'dropped significantly / plummeted', 'fell to a low of ...', 'shrank by nearly a third']
  },
  {
    group: 'Ổn định / Dao động (Stable & Fluctuation)',
    items: ['remained relatively stable at ...', 'levelled off after ...', 'fluctuated mildly between X and Y']
  },
  {
    group: 'So sánh & Tỷ lệ (Comparison)',
    items: ['accounted for the largest share (at X%)', 'was twice as high as ...', 'in stark contrast to ...', 'outnumbered ... by a wide margin']
  }
];
