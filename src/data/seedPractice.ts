import type { DictationLesson, ReadingPassage, SpeakingPrompt } from '../types/models';

const now = new Date().toISOString();

export const SEED_DICTATION_LESSONS: DictationLesson[] = [
  {
    id: 'dict-1',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2',
    title: 'A Calm Morning Routine',
    topic: 'Thói quen buổi sáng & giữ sức khỏe',
    sourceNote: 'Bài nghe mẫu A2 — câu ngắn, rõ phụ âm cuối',
    createdAt: now,
    sentences: [
      'I usually wake up at six thirty and drink a glass of warm water.',
      'Before going to work, I eat a simple breakfast with eggs and bread.',
      'I never check social media during the first hour of the day.',
      'This quiet habit helps me stay focused for my morning shift.'
    ]
  },
  {
    id: 'dict-2',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2',
    title: 'Commuting Safely to Work',
    topic: 'Di chuyển & giao thông hằng ngày',
    sourceNote: 'Bài nghe mẫu A2 — luyện cụm động từ thường dùng',
    createdAt: now,
    sentences: [
      'My workplace is about twenty minutes away from my house by motorbike.',
      'In the rainy season, the roads become slippery and traffic moves slowly.',
      'I never try to overtake a car on a narrow corner.',
      'Arriving five minutes early is always better than rushing in danger.'
    ]
  },
  {
    id: 'dict-3',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2+',
    title: 'Learning Forty Minutes a Day',
    topic: 'Phương pháp tự học bền bỉ',
    sourceNote: 'Bài nghe mẫu A2+ — luyện nối âm nhẹ',
    createdAt: now,
    sentences: [
      'Many people believe they need three free hours every day to learn English.',
      'In reality, forty focused minutes is enough to make steady progress.',
      'First, review your past mistakes so you do not repeat them.',
      'Then listen carefully and write down every word you hear.'
    ]
  },
  {
    id: 'dict-4',
    trackId: 'en-ielts',
    stage: 1,
    level: 'B1',
    title: 'Sleeping Well on Night Shifts',
    topic: 'Quản lý giấc ngủ khi đi ca',
    sourceNote: 'Bài nghe mẫu B1 — từ vựng sức khỏe & lịch ca',
    createdAt: now,
    sentences: [
      'Working a night shift changes the natural rhythm of the human body.',
      'To recover properly, workers should keep their bedroom dark and cool during the day.',
      'Drinking strong coffee right before the end of a shift can ruin your daytime sleep.',
      'Even a short fifteen-minute review session is enough to maintain a learning habit.'
    ]
  },
  {
    id: 'dict-5',
    trackId: 'en-ielts',
    stage: 1,
    level: 'B1',
    title: 'Why Small Notes Beat Thick Textbooks',
    topic: 'Kỹ năng ghi chú & nâng cấp từ vựng',
    sourceNote: 'Bài nghe mẫu B1 — cầu nối lên IELTS Listening Part 1–2',
    createdAt: now,
    sentences: [
      'A personal error notebook is one of the fastest ways to improve accuracy.',
      'Instead of memorizing random rules, you focus directly on your own weak points.',
      'When you collect useful phrases from reading, try to use them in your own sentences.',
      'Over several months, small daily corrections lead to clear and confident English.'
    ]
  }
];

export const SEED_SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: 'spk-1',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2',
    category: 'Work & Daily Routine',
    prompt: 'Do you work or are you a student? What is a typical day like for you?',
    modelAnswer:
      'I currently work full-time in rotating shifts. On morning shifts, I start at seven thirty and finish in the afternoon, so I usually study English in the evening for about forty minutes.',
    keyChunks: ['work in rotating shifts', 'start at seven thirty', 'study English in the evening'],
    tipsVi: 'Trả lời 2–3 câu rõ ràng, nhấn đúng âm cuối của "shifts", "starts", "minutes".'
  },
  {
    id: 'spk-2',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2',
    category: 'Mornings & Breakfast',
    prompt: 'What do you usually have for breakfast?',
    modelAnswer:
      'I usually have something quick and simple for breakfast, like eggs, bread, or sticky rice. I also drink a cup of warm water before leaving home because it helps me wake up.',
    keyChunks: ['for breakfast', 'quick and simple', 'before leaving home'],
    tipsVi: 'Nhớ cụm "for breakfast" KHÔNG có "the". Ngắt nghỉ nhẹ sau dấu phẩy.'
  },
  {
    id: 'spk-3',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2',
    category: 'Hometown',
    prompt: 'Where is your hometown, and what do you like most about it?',
    modelAnswer:
      'I come from a peaceful town in Vietnam. What I like most about it is the friendly atmosphere and the fresh local food, which is both affordable and delicious.',
    keyChunks: ['a peaceful town', 'what I like most about it is', 'affordable and delicious'],
    tipsVi: 'Tập dùng 1 mệnh đề quan hệ đơn giản (", which is...") để câu mượt hơn.'
  },
  {
    id: 'spk-4',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2+',
    category: 'Free Time',
    prompt: 'What do you like to do in your free time?',
    modelAnswer:
      'In my free time, I prefer quiet activities rather than crowded places. I often read short news articles, listen to podcasts, or go for a short walk to clear my mind.',
    keyChunks: ['prefer quiet activities', 'rather than', 'clear my mind'],
    tipsVi: 'Thử ghi âm 2 lần: lần 1 nói tự nhiên, lần 2 chú ý tốc độ vừa phải không vội.'
  },
  {
    id: 'spk-5',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2+',
    category: 'Learning English',
    prompt: 'Why are you learning English, and what part do you find most challenging?',
    modelAnswer:
      'I am learning English because I want to reach IELTS 7.5 and open up better career opportunities. At the moment, listening to fast natural speech is the most challenging part for me, so I practice dictation regularly.',
    keyChunks: ['open up better career opportunities', 'at the moment', 'practice dictation regularly'],
    tipsVi: 'Nối ý bằng "because" và "so" để tạo câu trả lời có cấu trúc chuẩn IELTS Part 1.'
  },
  {
    id: 'spk-6',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2+',
    category: 'Transport',
    prompt: 'How do you usually travel to work or around your city?',
    modelAnswer:
      'I usually ride a motorbike to work because it is convenient and saves time during rush hour. On rainy days, I leave home ten minutes earlier so I can drive carefully.',
    keyChunks: ['during rush hour', 'saves time', 'leave home ten minutes earlier'],
    tipsVi: 'Chú ý chia động từ số ít: "it is convenient and saves time".'
  },
  {
    id: 'spk-7',
    trackId: 'en-ielts',
    stage: 1,
    level: 'B1',
    category: 'Technology & Focus',
    prompt: 'Do you spend a lot of time on your phone?',
    modelAnswer:
      'Honestly, I used to spend too much time scrolling on my phone, and I realized it wastes time and hurts my focus. Now I mostly use my phone for vocabulary review and listening practice.',
    keyChunks: ['used to spend', 'it wastes time', 'hurts my focus'],
    tipsVi: 'Thực hành cụm hay sai "it wastes time" — nhấn rõ âm /s/ ở cuối "wastes".'
  },
  {
    id: 'spk-8',
    trackId: 'en-ielts',
    stage: 1,
    level: 'B1',
    category: 'Health & Sleep',
    prompt: 'How do you stay healthy when your schedule is busy?',
    modelAnswer:
      'Because I work different shifts, getting enough sleep is my top priority. I also try to drink plenty of water, avoid heavy meals late at night, and stretch for ten minutes after work.',
    keyChunks: ['my top priority', 'drink plenty of water', 'avoid heavy meals'],
    tipsVi: 'Tập nói rõ các cụm 3 từ theo nhịp thay vì đọc rời rạc từng chữ.'
  },
  {
    id: 'spk-9',
    trackId: 'en-ielts',
    stage: 1,
    level: 'B1',
    category: 'Weekends & Days Off',
    prompt: 'How do you usually spend your days off?',
    modelAnswer:
      'On my days off, I usually sleep in a little bit to recover my energy. After that, I catch up on household chores, spend an hour reviewing my study notes, and have a relaxed meal with family.',
    keyChunks: ['sleep in a little bit', 'recover my energy', 'catch up on household chores'],
    tipsVi: 'Dùng "On my days off" (giới từ "on" cho ngày).'
  }
];

export const SEED_READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-1',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2+',
    title: 'Why Forty Quiet Minutes Beat Three Distracted Hours',
    topic: 'Học tập hiệu quả & Tập trung sâu',
    createdAt: now,
    paragraphs: [
      'Many busy adults believe they cannot learn a foreign language because they do not have long hours of free time. However, recent studies on adult learning suggest that consistency matters far more than session length. Studying for forty focused minutes five or six days a week builds stronger memory than cramming for three hours every Sunday.',
      'One major reason is how the human brain stores new vocabulary. When you review a word shortly before you forget it, the connection in your memory grows stronger. This method, known as spaced repetition, works best when you practice in short daily sessions without checking notifications or switching between apps.',
      'Even on exhausted days, such as during a night shift, keeping a tiny fifteen-minute maintenance routine protects your habit. You do not need to learn new grammar every single day; simply reviewing old mistakes keeps your momentum alive.'
    ],
    vocabHints: {
      consistency: { ipa: '/kənˈsɪstənsi/', meaningVi: 'sự đều đặn, nhất quán' },
      cramming: { ipa: '/ˈkræmɪŋ/', meaningVi: 'học nhồi nhét cấp tốc' },
      repetition: { ipa: '/ˌrepəˈtɪʃən/', meaningVi: 'sự lặp lại' },
      exhausted: { ipa: '/ɪɡˈzɔːstɪd/', meaningVi: 'kiệt sức, rất mệt mỏi' },
      maintenance: { ipa: '/ˈmeɪntənəns/', meaningVi: 'sự duy trì, bảo dưỡng' },
      momentum: { ipa: '/məˈmentəm/', meaningVi: 'đà tiến triển' }
    },
    questions: [
      {
        id: 'r1-q1',
        question: 'According to the passage, what matters more than long study sessions?',
        options: [
          'Buying expensive textbooks',
          'Studying consistently in short sessions',
          'Studying only on Sunday mornings',
          'Learning grammar before vocabulary'
        ],
        answer: 'Studying consistently in short sessions',
        explanationVi: 'Đoạn 1 nêu rõ: "consistency matters far more than session length".'
      },
      {
        id: 'r1-q2',
        question: 'How does spaced repetition strengthen memory?',
        options: [
          'By reviewing a word shortly before you forget it',
          'By writing each word fifty times in one night',
          'By listening to music while reading',
          'By memorizing dictionary pages in order'
        ],
        answer: 'By reviewing a word shortly before you forget it',
        explanationVi: 'Đoạn 2: "When you review a word shortly before you forget it, the connection in your memory grows stronger."'
      },
      {
        id: 'r1-q3',
        question: 'What does the author recommend on very tiring days like night shifts?',
        options: [
          'Skip studying for the whole week',
          'Study two hours of hard grammar',
          'Do a short 15-minute review to keep the habit',
          'Start a brand new textbook'
        ],
        answer: 'Do a short 15-minute review to keep the habit',
        explanationVi: 'Đoạn 3 khuyên duy trì phiên bảo dưỡng 15 phút ôn lại lỗi/thẻ cũ để giữ đà.'
      }
    ]
  },
  {
    id: 'read-2',
    trackId: 'en-ielts',
    stage: 1,
    level: 'A2+',
    title: 'Simple Habits That Help Shift Workers Sleep Better',
    topic: 'Sức khỏe & Nhịp sinh học',
    createdAt: now,
    paragraphs: [
      'Millions of people around the world work rotating shifts in hospitals, factories, transport, and logistics. While shift work keeps essential services running day and night, it can confuse the internal clock of the body. As a result, many shift workers struggle to fall asleep during daylight hours.',
      'Sleep specialists recommend controlling light exposure first. Wearing sunglasses on the way home after a night shift tells the brain that it is time to rest. Once home, using thick curtains or an eye mask helps create a calm, dark environment similar to nighttime.',
      'Caffeine timing also makes a noticeable difference. A small cup of coffee at the start of a night shift can improve alertness, but drinking caffeine within four hours of bedtime often leads to shallow sleep. Finally, keeping meals light overnight prevents stomach discomfort when lying down.'
    ],
    vocabHints: {
      rotating: { ipa: '/rəʊˈteɪtɪŋ/', meaningVi: 'luân phiên, xoay vòng' },
      essential: { ipa: '/ɪˈsenʃəl/', meaningVi: 'thiết yếu, quan trọng' },
      exposure: { ipa: '/ɪkˈspəʊʒər/', meaningVi: 'sự tiếp xúc (ánh sáng)' },
      alertness: { ipa: '/əˈlɜːtnəs/', meaningVi: 'sự tỉnh táo' },
      shallow: { ipa: '/ˈʃæləʊ/', meaningVi: 'nông (giấc ngủ không sâu)' },
      discomfort: { ipa: '/dɪsˈkʌmfət/', meaningVi: 'sự khó chịu' }
    },
    questions: [
      {
        id: 'r2-q1',
        question: 'Why do many shift workers have trouble sleeping during the day?',
        options: [
          'They work too few hours',
          'Rotating shifts confuse the body’s internal clock',
          'Daytime temperatures are always cold',
          'They do not like sleeping in bedrooms'
        ],
        answer: 'Rotating shifts confuse the body’s internal clock',
        explanationVi: 'Đoạn 1: "it can confuse the internal clock of the body."'
      },
      {
        id: 'r2-q2',
        question: 'Why do experts suggest wearing sunglasses on the way home after a night shift?',
        options: [
          'To look more professional',
          'To reduce bright light so the brain prepares to rest',
          'To protect eyes from wind only',
          'To stay awake for the whole afternoon'
        ],
        answer: 'To reduce bright light so the brain prepares to rest',
        explanationVi: 'Đoạn 2: Đeo kính mát hạn chế ánh sáng mạnh giúp não nhận tín hiệu sắp đến giờ ngủ.'
      },
      {
        id: 'r2-q3',
        question: 'When should shift workers avoid caffeine?',
        options: [
          'At the very start of the shift',
          'Within four hours before going to sleep',
          'On their days off only',
          'Never, caffeine does not affect sleep'
        ],
        answer: 'Within four hours before going to sleep',
        explanationVi: 'Đoạn 3: "drinking caffeine within four hours of bedtime often leads to shallow sleep."'
      }
    ]
  },
  {
    id: 'read-3',
    trackId: 'en-ielts',
    stage: 1,
    level: 'B1',
    title: 'How Urban Parks Improve Mental Focus',
    topic: 'Đô thị & Đời sống (Chủ đề quen thuộc IELTS)',
    createdAt: now,
    paragraphs: [
      'As cities grow denser, green spaces such as neighborhood parks and tree-lined walking paths are becoming more valuable than ever. Beyond providing clean air and shade during hot summers, urban nature plays a quiet but measurable role in reducing everyday stress.',
      'Researchers who observed city residents found that spending just twenty minutes in a park lowered levels of stress hormones compared with sitting indoors. Even looking at trees and natural light allows the brain to recover from the constant visual demands of screens, traffic, and crowded streets.',
      'Because of these benefits, many urban planners now design small pocket parks within walking distance of residential areas. Instead of building only one massive park outside the city center, smaller accessible gardens encourage people to take brief, regular breaks outdoors.'
    ],
    vocabHints: {
      denser: { ipa: '/ˈdensər/', meaningVi: 'đông đúc hơn, dày đặc hơn' },
      measurable: { ipa: '/ˈmeʒərəbəl/', meaningVi: 'có thể đo lường được' },
      residents: { ipa: '/ˈrezɪdənts/', meaningVi: 'cư dân' },
      demands: { ipa: '/dɪˈmɑːndz/', meaningVi: 'áp lực, đòi hỏi liên tục' },
      residential: { ipa: '/ˌrezɪˈdenʃəl/', meaningVi: 'thuộc khu dân cư' },
      accessible: { ipa: '/əkˈsesəbəl/', meaningVi: 'dễ tiếp cận, tiện đi lại' }
    },
    questions: [
      {
        id: 'r3-q1',
        question: 'How long did residents need to spend in a park to see lower stress hormones?',
        options: ['Two hours', 'Just twenty minutes', 'A whole weekend', 'Five hours a week'],
        answer: 'Just twenty minutes',
        explanationVi: 'Đoạn 2: "spending just twenty minutes in a park lowered levels of stress hormones".'
      },
      {
        id: 'r3-q2',
        question: 'What are "pocket parks" designed to do?',
        options: [
          'Replace all large national parks',
          'Provide small, easy-to-reach green spaces near homes',
          'Offer free parking spaces for cars',
          'Create space for shopping centers'
        ],
        answer: 'Provide small, easy-to-reach green spaces near homes',
        explanationVi: 'Đoạn 3: Các công viên nhỏ trong khoảng cách đi bộ gần khu dân cư giúp mọi người dễ ra ngoài thư giãn thường xuyên.'
      },
      {
        id: 'r3-q3',
        question: 'What is the main idea of the passage?',
        options: [
          'Cities should stop building tall apartments',
          'Small urban green spaces offer meaningful mental recovery for city residents',
          'People should avoid working indoors completely',
          'Trees only help lower summer temperatures'
        ],
        answer: 'Small urban green spaces offer meaningful mental recovery for city residents',
        explanationVi: 'Toàn bài tập trung vào vai trò hồi phục tinh thần và giảm căng thẳng của công viên đô thị.'
      }
    ]
  }
];

export const WRITING_PROMPTS: Array<{ id: string; level: string; title: string; prompt: string; targetWords: string }> = [
  {
    id: 'w-1',
    level: 'A2',
    title: 'My Daily Routine & Study Plan',
    prompt: 'Write 60–90 words describing your shift schedule and when you usually study English.',
    targetWords: '60–90 từ'
  },
  {
    id: 'w-2',
    level: 'A2+',
    title: 'A Good Habit I Want to Keep',
    prompt: 'Write 80–110 words about one small daily habit that improves your health or work focus.',
    targetWords: '80–110 từ'
  },
  {
    id: 'w-3',
    level: 'B1',
    title: 'Learning Online vs Studying in Class',
    prompt: 'Write 100–130 words giving two advantages and one challenge of self-studying English online.',
    targetWords: '100–130 từ'
  }
];
