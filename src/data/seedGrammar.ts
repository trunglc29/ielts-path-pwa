import type { DiagnosticQuestion, GrammarUnit } from '../types/models';

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'diag-1',
    prompt: 'Look! It _____ outside right now, so take a raincoat.',
    options: ['rains', 'is raining', 'rained', 'has rained'],
    answer: 'is raining',
    explanationVi: 'Có dấu hiệu "Look!" và "right now" → hành động đang diễn ra → dùng Present Continuous (is raining).',
    targetUnitIds: ['egu-u1-2', 'egu-u3-4'],
    category: 'tenses'
  },
  {
    id: 'diag-2',
    prompt: 'The morning train to the city center usually _____ at 7:30 a.m.',
    options: ['start', 'is starting', 'starts', 'started'],
    answer: 'starts',
    explanationVi: 'Thói quen / lịch trình cố định ("usually") với chủ ngữ số ít "The morning train" → Present Simple thêm -s (starts).',
    targetUnitIds: ['egu-u1-2'],
    category: 'tenses'
  },
  {
    id: 'diag-3',
    prompt: 'I _____ what you mean, even though the sentence is long.',
    options: ['am understanding', 'understand', 'understands', 'understooding'],
    answer: 'understand',
    explanationVi: '"understand" là động từ trạng thái (stative verb), không chia tiếp diễn ở nghĩa hiểu biết.',
    targetUnitIds: ['egu-u3-4'],
    category: 'tenses'
  },
  {
    id: 'diag-4',
    prompt: 'Yesterday evening, I _____ thirty minutes on dictation practice.',
    options: ['spend', 'was spend', 'spent', 'have spent'],
    answer: 'spent',
    explanationVi: '"Yesterday evening" là mốc thời gian quá khứ đã chấm dứt → dùng Past Simple (spent).',
    targetUnitIds: ['egu-u5-6'],
    category: 'tenses'
  },
  {
    id: 'diag-5',
    prompt: 'While I _____ dinner, my phone rang twice.',
    options: ['cooked', 'was cooking', 'am cooking', 'have cooked'],
    answer: 'was cooking',
    explanationVi: 'Hành động đang diễn ra trong quá khứ (was cooking) thì có hành động khác xen vào (rang).',
    targetUnitIds: ['egu-u5-6'],
    category: 'tenses'
  },
  {
    id: 'diag-6',
    prompt: 'I _____ English on this app for three weeks now.',
    options: ['studied', 'study', 'have studied', 'am study'],
    answer: 'have studied',
    explanationVi: 'Hành động bắt đầu trong quá khứ và kéo dài đến hiện tại ("for three weeks now") → Present Perfect (have studied).',
    targetUnitIds: ['egu-u13-14'],
    category: 'tenses'
  },
  {
    id: 'diag-7',
    prompt: 'Right now, my English is at _____ A2 level, aiming for B1.',
    options: ['a', 'an', 'the', '(không dùng mạo từ)'],
    answer: 'an',
    explanationVi: 'Chữ "A" trong "A2" phát âm là /eɪ/ (nguyên âm) → bắt buộc dùng "an A2 level".',
    targetUnitIds: ['egu-u69-71'],
    category: 'articles'
  },
  {
    id: 'diag-8',
    prompt: 'Could you give me some _____ on how to improve listening?',
    options: ['advices', 'an advice', 'advice', 'the advices'],
    answer: 'advice',
    explanationVi: '"advice" là danh từ không đếm được trong tiếng Anh → không thêm -s và không dùng "an".',
    targetUnitIds: ['egu-u69-71'],
    category: 'articles'
  },
  {
    id: 'diag-9',
    prompt: 'I bought a new notebook yesterday. _____ notebook is very light.',
    options: ['A', 'An', 'The', '(không dùng mạo từ)'],
    answer: 'The',
    explanationVi: 'Danh từ đã được nhắc tới ở câu trước và xác định rõ cuốn nào → dùng "The".',
    targetUnitIds: ['egu-u72-74'],
    category: 'articles'
  },
  {
    id: 'diag-10',
    prompt: 'I usually have bread and eggs for _____ breakfast.',
    options: ['a', 'an', 'the', '(không dùng mạo từ)'],
    answer: '(không dùng mạo từ)',
    explanationVi: 'Trước tên các bữa ăn chung (breakfast, lunch, dinner) không dùng mạo từ: "for breakfast".',
    targetUnitIds: ['egu-u75-78'],
    category: 'articles'
  },
  {
    id: 'diag-11',
    prompt: '_____ music helps me relax after a long day at work.',
    options: ['A', 'The', '(không dùng mạo từ)', 'An'],
    answer: '(không dùng mạo từ)',
    explanationVi: 'Nói về khái niệm chung (âm nhạc nói chung) → không dùng "the".',
    targetUnitIds: ['egu-u75-78'],
    category: 'articles'
  },
  {
    id: 'diag-12',
    prompt: 'He went to _____ bed early because he has an early flight tomorrow.',
    options: ['a', 'the', '(không dùng mạo từ)', 'an'],
    answer: '(không dùng mạo từ)',
    explanationVi: 'Cụm cố định đúng mục đích đi ngủ là "go to bed" (không có "the").',
    targetUnitIds: ['egu-u75-78'],
    category: 'articles'
  }
];

export const SEED_GRAMMAR_UNITS: GrammarUnit[] = [
  // GROUP 1: CORE TENSES (Units 1-6, 13-14)
  {
    id: 'egu-u1-2',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'tenses',
    groupName: 'Nhóm 1 — Core Tenses (Units 1–6, 13–14)',
    unitRange: 'Units 1–2',
    title: 'Present Continuous & Present Simple',
    titleVi: 'Hiện tại tiếp diễn & Hiện tại đơn',
    summaryVi:
      'Dùng Hiện tại tiếp diễn cho việc đang xảy ra lúc nói hoặc quanh giai đoạn này; dùng Hiện tại đơn cho thói quen, lịch làm việc và sự thật hiển nhiên.',
    formulas: [
      'Present Continuous: S + am / is / are + V-ing',
      'Present Simple: S + V(s/es) | Phủ định: do / does + not + V'
    ],
    keyRulesVi: [
      'Chủ ngữ He / She / It ở Hiện tại đơn luôn nhớ thêm -s/-es (starts, works, studies).',
      'Lịch cố định (giờ tàu, lịch bay, giờ mở cửa) dùng Hiện tại đơn dù nói về hôm nay hay ngày mai.',
      'Việc tạm thời giai đoạn này dùng Hiện tại tiếp diễn: "I am preparing for B1 this month."'
    ],
    commonMistakeVi: 'Hay quên chia -s cho ngôi thứ 3 số ít ("It waste time" → đúng: "It wastes time") hoặc thiếu động từ to be trước V-ing.',
    diagnosticCategory: 'tenses',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u1-q1',
        prompt: 'Listen! Someone _____ at the door.',
        type: 'choice',
        options: ['knocks', 'is knocking', 'knocked'],
        answer: 'is knocking',
        explanationVi: '"Listen!" báo hiệu hành động đang xảy ra ngay lúc nói → is knocking.'
      },
      {
        id: 'u1-q2',
        prompt: 'Scrolling short videos without a goal _____ a lot of time.',
        type: 'choice',
        options: ['waste', 'wastes', 'is waste'],
        answer: 'wastes',
        explanationVi: 'Chủ ngữ là cụm danh động từ "Scrolling..." (số ít) + sự thật chung → wastes.'
      },
      {
        id: 'u1-q3',
        prompt: 'My sister _____ (not / drink) coffee in the evening.',
        type: 'fill',
        answer: "doesn't drink",
        acceptedAnswers: ['does not drink', "doesn't drink"],
        explanationVi: 'Thói quen phủ định với ngôi thứ 3 số ít (My sister) → does not drink / doesn’t drink.'
      },
      {
        id: 'u1-q4',
        prompt: 'This month I _____ (review) 4000 Essential Words Book 1.',
        type: 'fill',
        answer: 'am reviewing',
        acceptedAnswers: ['am reviewing', "'m reviewing"],
        explanationVi: 'Hành động đang diễn ra trong giai đoạn tạm thời "This month" → am reviewing.'
      },
      {
        id: 'u1-q5',
        prompt: 'How often _____ you practice shadowing?',
        type: 'choice',
        options: ['are', 'do', 'does'],
        answer: 'do',
        explanationVi: 'Câu hỏi tần suất ở Hiện tại đơn với động từ thường "practice" và chủ ngữ "you" → do.'
      },
      {
        id: 'u1-q6',
        prompt: 'Water _____ at 100 degrees Celsius.',
        type: 'choice',
        options: ['boil', 'is boiling', 'boils'],
        answer: 'boils',
        explanationVi: 'Sự thật khoa học luôn đúng → Present Simple: boils.'
      }
    ]
  },
  {
    id: 'egu-u3-4',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'tenses',
    groupName: 'Nhóm 1 — Core Tenses (Units 1–6, 13–14)',
    unitRange: 'Units 3–4',
    title: 'Present Continuous vs Present Simple (Stative Verbs)',
    titleVi: 'Phân biệt Tiếp diễn & Đơn + Động từ trạng thái',
    summaryVi:
      'Một số động từ chỉ suy nghĩ, cảm xúc, sở hữu (know, understand, want, need, believe, prefer, seem) hầu như không chia ở thì tiếp diễn.',
    formulas: [
      'Đúng: I know / I need / I believe (KHÔNG dùng: I am knowing / I am needing)',
      'think (nghĩ rằng = Đơn) vs think about (đang suy nghĩ về = Tiếp diễn)'
    ],
    keyRulesVi: [
      'Nhóm trạng thái không chia V-ing: like, love, hate, want, need, prefer, know, realise, suppose, mean, understand, believe, remember.',
      'have = sở hữu (không chia V-ing: "I have a bike"); have = ăn/tắm/gặp (chia được: "I am having lunch").',
      'Always + V-ing dùng để phàn nàn thói quen gây bực: "I am always losing my keys."'
    ],
    commonMistakeVi: 'Dịch từng chữ từ tiếng Việt "Tôi đang cần" thành "I am needing" → sai. Đúng phải là "I need".',
    diagnosticCategory: 'tenses',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u3-q1',
        prompt: 'I _____ a quiet room right now to record my speaking.',
        type: 'choice',
        options: ['am needing', 'need', 'needs'],
        answer: 'need',
        explanationVi: '"need" là động từ trạng thái → dùng Hiện tại đơn kể cả khi có "right now".'
      },
      {
        id: 'u3-q2',
        prompt: 'What _____ you _____ about right now? You look serious.',
        type: 'choice',
        options: ['do / think', 'are / thinking', 'are / think'],
        answer: 'are / thinking',
        explanationVi: '"think about" mang nghĩa đang suy nghĩ (hành động) → chia Hiện tại tiếp diễn.'
      },
      {
        id: 'u3-q3',
        prompt: 'She _____ (believe) daily 40-minute study beats weekend cramming.',
        type: 'fill',
        answer: 'believes',
        acceptedAnswers: ['believes'],
        explanationVi: '"believe" là động từ trạng thái, chủ ngữ She → believes.'
      },
      {
        id: 'u3-q4',
        prompt: 'They _____ lunch in the canteen at the moment.',
        type: 'choice',
        options: ['have', 'are having', 'having'],
        answer: 'are having',
        explanationVi: '"have lunch" là hành động ăn trưa → chia tiếp diễn "are having".'
      },
      {
        id: 'u3-q5',
        prompt: 'This soup _____ really good!',
        type: 'choice',
        options: ['is tasting', 'tastes', 'taste'],
        answer: 'tastes',
        explanationVi: '"taste" chỉ mùi vị của món ăn là động từ trạng thái → tastes.'
      },
      {
        id: 'u3-q6',
        prompt: 'I _____ (not / remember) the exact meaning of that word yet.',
        type: 'fill',
        answer: "don't remember",
        acceptedAnswers: ['do not remember', "don't remember"],
        explanationVi: '"remember" không dùng tiếp diễn → do not remember / don’t remember.'
      }
    ]
  },
  {
    id: 'egu-u5-6',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'tenses',
    groupName: 'Nhóm 1 — Core Tenses (Units 1–6, 13–14)',
    unitRange: 'Units 5–6',
    title: 'Past Simple & Past Continuous',
    titleVi: 'Quá khứ đơn & Quá khứ tiếp diễn',
    summaryVi:
      'Quá khứ đơn diễn tả sự việc đã xảy ra và kết thúc hoàn toàn. Quá khứ tiếp diễn diễn tả bối cảnh đang diễn ra tại một thời điểm quá khứ hoặc khi việc khác xen vào.',
    formulas: [
      'Past Simple: S + V2/ed | did + not + V nguyên mẫu',
      'Past Continuous: S + was / were + V-ing'
    ],
    keyRulesVi: [
      'Trong câu phủ định/nghi vấn đã có "did" thì động từ trở về nguyên mẫu ("Did you study?", KHÔNG "Did you studied?").',
      'Kết hợp kinh điển: While + S + was/were V-ing (nền dài), S + V2/ed (việc cắt ngang).'
    ],
    commonMistakeVi: 'Quên chuyển về nguyên mẫu sau "didn’t" ("I didn’t went" → đúng: "I didn’t go").',
    diagnosticCategory: 'tenses',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u5-q1',
        prompt: 'I _____ very tired after a long hike in the mountains yesterday.',
        type: 'choice',
        options: ['was', 'were', 'did'],
        answer: 'was',
        explanationVi: '"tired" là tính từ, chủ ngữ I ở quá khứ → dùng to be "was".'
      },
      {
        id: 'u5-q2',
        prompt: 'She _____ (not / go) to the gym because it rained heavily.',
        type: 'fill',
        answer: "didn't go",
        acceptedAnswers: ['did not go', "didn't go"],
        explanationVi: 'Phủ định Quá khứ đơn dùng didn’t + V nguyên mẫu (go).'
      },
      {
        id: 'u5-q3',
        prompt: 'At 9 p.m. last night, I _____ my error log.',
        type: 'choice',
        options: ['reviewed', 'was reviewing', 'am reviewing'],
        answer: 'was reviewing',
        explanationVi: 'Có mốc giờ cụ thể trong quá khứ "At 9 p.m. last night" → Past Continuous.'
      },
      {
        id: 'u5-q4',
        prompt: 'While I was driving home, another motorbike suddenly _____ me.',
        type: 'choice',
        options: ['overtook', 'was overtaking', 'overtakes'],
        answer: 'overtook',
        explanationVi: 'Hành động cắt ngang đột ngột → Past Simple: overtook (V2 của overtake).'
      },
      {
        id: 'u5-q5',
        prompt: 'What time _____ you _____ home last night?',
        type: 'choice',
        options: ['did / arrived', 'did / arrive', 'were / arrive'],
        answer: 'did / arrive',
        explanationVi: 'Câu hỏi Quá khứ đơn: did + S + V nguyên mẫu.'
      },
      {
        id: 'u5-q6',
        prompt: 'They _____ (watch) a documentary when the power went out.',
        type: 'fill',
        answer: 'were watching',
        acceptedAnswers: ['were watching'],
        explanationVi: 'Hành động nền đang diễn ra với chủ ngữ They → were watching.'
      }
    ]
  },
  {
    id: 'egu-u13-14',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'tenses',
    groupName: 'Nhóm 1 — Core Tenses (Units 1–6, 13–14)',
    unitRange: 'Units 13–14',
    title: 'Present Perfect vs Past Simple',
    titleVi: 'Hiện tại hoàn thành vs Quá khứ đơn',
    summaryVi:
      'Hiện tại hoàn thành nối quá khứ với hiện tại (kết quả còn tới nay, trải nghiệm, chưa nêu mốc thời gian cụ thể). Hễ có mốc quá khứ cụ thể (yesterday, in 2022, two days ago) → bắt buộc dùng Quá khứ đơn.',
    formulas: [
      'Present Perfect: S + have / has + V3/ed (already, yet, just, since, for, ever)',
      'Past Simple: S + V2/ed (yesterday, last week, ... ago, in 2020, when I was...)'
    ],
    keyRulesVi: [
      'KHÔNG dùng Present Perfect với "yesterday / last night / ago / in 2021".',
      'Dùng Present Perfect cho "this week / today / so far" nếu khoảng thời gian đó chưa kết thúc.',
      'Dùng "for + khoảng thời gian" (for 2 months) và "since + mốc bắt đầu" (since January).'
    ],
    commonMistakeVi: 'Viết "I have finished it yesterday" → sai vì có "yesterday". Phải viết "I finished it yesterday."',
    diagnosticCategory: 'tenses',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u13-q1',
        prompt: 'I _____ Unit 1 of 4000 Essential Words two days ago.',
        type: 'choice',
        options: ['have finished', 'finished', 'finish'],
        answer: 'finished',
        explanationVi: 'Có mốc quá khứ xác định "two days ago" → bắt buộc dùng Past Simple.'
      },
      {
        id: 'u13-q2',
        prompt: 'So far this week, I _____ four dictation lessons.',
        type: 'choice',
        options: ['completed', 'have completed', 'complete'],
        answer: 'have completed',
        explanationVi: '"So far this week" tính từ đầu tuần tới hiện tại (tuần chưa hết) → Present Perfect.'
      },
      {
        id: 'u13-q3',
        prompt: 'She _____ (live) in this neighborhood since 2023.',
        type: 'fill',
        answer: 'has lived',
        acceptedAnswers: ['has lived', "'s lived", 'has been living'],
        explanationVi: 'Dấu hiệu "since 2023" kéo dài tới nay với chủ ngữ She → has lived.'
      },
      {
        id: 'u13-q4',
        prompt: '_____ you ever _____ an IELTS mock test before?',
        type: 'choice',
        options: ['Did / take', 'Have / taken', 'Have / took'],
        answer: 'Have / taken',
        explanationVi: 'Hỏi trải nghiệm trong đời ("ever") → Have + S + V3 (taken).'
      },
      {
        id: 'u13-q5',
        prompt: 'Oh no! I _____ my earphones, so I cannot listen on the bus.',
        type: 'choice',
        options: ['lost', 'have lost', 'lose'],
        answer: 'have lost',
        explanationVi: 'Kết quả ảnh hưởng trực tiếp ngay lúc hiện tại (không có tai nghe để nghe) → have lost.'
      },
      {
        id: 'u13-q6',
        prompt: 'When _____ you _____ learning English seriously?',
        type: 'choice',
        options: ['have / started', 'did / start', 'did / started'],
        answer: 'did / start',
        explanationVi: 'Câu hỏi "When ...?" luôn hỏi về mốc quá khứ cụ thể → dùng Past Simple (did you start).'
      }
    ]
  },

  // GROUP 2: ARTICLES & NOUNS (Units 69-78)
  {
    id: 'egu-u69-71',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'articles',
    groupName: 'Nhóm 2 — Articles & Nouns (Units 69–78)',
    unitRange: 'Units 69–71',
    title: 'Countable/Uncountable Nouns & a/an',
    titleVi: 'Danh từ đếm được/không đếm được & a/an',
    summaryVi:
      'Danh từ đếm được số ít KHÔNG BAO GIỜ đứng trơ trọi một mình — phải có a/an, the, my, this... Chọn "a" hay "an" dựa trên ÂM ĐẦU TIÊN khi đọc, không dựa vào chữ cái viết.',
    formulas: [
      'a + âm phụ âm: a university (/juː/), a useful tip, a one-way street',
      'an + âm nguyên âm: an hour (/aʊə/), an A2 level (/eɪ/), an IELTS test'
    ],
    keyRulesVi: [
      'Danh từ không đếm được hay nhầm (không có a/an, không thêm -s): advice, information, homework, equipment, traffic, weather, progress, furniture.',
      'Nghề nghiệp hoặc phân loại luôn cần a/an: "He is an engineer", "It is a useful app".'
    ],
    commonMistakeVi: 'Quên mạo từ trước danh từ số ít ("I have dog", "a A2 level") hoặc thêm -s vào "informations / advices".',
    diagnosticCategory: 'articles',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u69-q1',
        prompt: 'I started from _____ A2 level and built a steady habit.',
        type: 'choice',
        options: ['a', 'an', '(không dùng mạo từ)'],
        answer: 'an',
        explanationVi: '"A2" đọc là /eɪ tuː/, bắt đầu bằng âm nguyên âm /eɪ/ → dùng "an".'
      },
      {
        id: 'u69-q2',
        prompt: 'He spent _____ hour practicing pronunciation every weekend.',
        type: 'choice',
        options: ['a', 'an', 'many'],
        answer: 'an',
        explanationVi: 'Chữ "h" trong "hour" câm (/aʊər/) → bắt đầu bằng âm nguyên âm → dùng "an".'
      },
      {
        id: 'u69-q3',
        prompt: 'Reading short news articles is _____ useful habit.',
        type: 'choice',
        options: ['a', 'an', '(không dùng mạo từ)'],
        answer: 'a',
        explanationVi: '"useful" đọc là /ˈjuːsfəl/, bắt đầu bằng âm phụ âm /j/ → dùng "a".'
      },
      {
        id: 'u69-q4',
        prompt: 'We found a lot of helpful _____ on the website.',
        type: 'choice',
        options: ['informations', 'an information', 'information'],
        answer: 'information',
        explanationVi: '"information" là danh từ không đếm được → không thêm -s, không dùng an.'
      },
      {
        id: 'u69-q5',
        prompt: 'She made remarkable _____ in listening this month.',
        type: 'choice',
        options: ['a progress', 'progress', 'progresses'],
        answer: 'progress',
        explanationVi: '"progress" là danh từ không đếm được → không dùng a/an hay số nhiều.'
      },
      {
        id: 'u69-q6',
        prompt: 'My cousin works as _____ technician at an electronics plant.',
        type: 'fill',
        answer: 'a',
        acceptedAnswers: ['a'],
        explanationVi: 'Nói về nghề nghiệp số ít bắt đầu bằng phụ âm /t/ → dùng "a".'
      }
    ]
  },
  {
    id: 'egu-u72-74',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'articles',
    groupName: 'Nhóm 2 — Articles & Nouns (Units 69–78)',
    unitRange: 'Units 72–74',
    title: 'a/an vs the (Specific Reference)',
    titleVi: 'Phân biệt a/an và the',
    summaryVi:
      'Dùng "a/an" khi nhắc tới lần đầu hoặc người nghe chưa biết chính xác cái nào. Dùng "the" khi cả người nói lẫn người nghe đều biết rõ đang nói về vật/người cụ thể nào.',
    formulas: [
      'Lần đầu: I bought a lamp. → Lần hai: The lamp is very bright.',
      'Duy nhất / rõ ngữ cảnh: the sun, the door, the manager, the best way'
    ],
    keyRulesVi: [
      'Dùng "the" cho vật duy nhất trong bối cảnh: "Please turn off the light", "I talked to the supervisor".',
      'Dùng "the" trước so sánh nhất (the most important, the easiest) và số thứ tự (the first unit).',
      'Dùng "the" với "the same", "the radio", "the internet", "the environment".'
    ],
    commonMistakeVi: 'Thiếu "the" trước "same" hoặc so sánh nhất ("best way" → đúng: "the best way").',
    diagnosticCategory: 'articles',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u72-q1',
        prompt: 'Can you close _____ window? The street is quite noisy.',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: 'the',
        explanationVi: 'Cả hai người đều biết cửa sổ nào trong phòng → dùng "the".'
      },
      {
        id: 'u72-q2',
        prompt: 'Consistency is _____ most important factor in reaching Band 7.5.',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: 'the',
        explanationVi: 'Trước so sánh nhất ("most important") luôn dùng "the".'
      },
      {
        id: 'u72-q3',
        prompt: 'I read an article about sleep. _____ article gave three simple tips.',
        type: 'fill',
        answer: 'The',
        acceptedAnswers: ['The', 'the'],
        explanationVi: 'Bài báo đã được giới thiệu ở câu trước → câu sau xác định rõ, dùng "The".'
      },
      {
        id: 'u72-q4',
        prompt: 'We ordered _____ same coffee and croissants at the corner cafe.',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: 'the',
        explanationVi: 'Luôn dùng cụm "the same".'
      },
      {
        id: 'u72-q5',
        prompt: 'Is there _____ quiet cafe near your house?',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: 'a',
        explanationVi: 'Hỏi một quán bất kỳ chưa xác định → dùng "a".'
      },
      {
        id: 'u72-q6',
        prompt: 'Unit 1 is _____ first unit of Book 1.',
        type: 'fill',
        answer: 'the',
        acceptedAnswers: ['the'],
        explanationVi: 'Trước số thứ tự (first, second, third) dùng "the".'
      }
    ]
  },
  {
    id: 'egu-u75-78',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'articles',
    groupName: 'Nhóm 2 — Articles & Nouns (Units 69–78)',
    unitRange: 'Units 75–78',
    title: 'Zero Article vs the (General Ideas, Meals & Places)',
    titleVi: 'Không dùng "the" với khái niệm chung, bữa ăn & nơi chốn',
    summaryVi:
      'Khi nói chung chung bằng danh từ số nhiều hoặc không đếm được, KHÔNG dùng "the". Các cụm bữa ăn và nơi chốn đúng mục đích (go to work/bed/school) cũng bỏ "the".',
    formulas: [
      'Chung chung: Coffee keeps me awake. / Books are helpful. (KHÔNG: The coffee / The books)',
      'Cụ thể: The coffee you made today is great.'
    ],
    keyRulesVi: [
      'Bữa ăn không dùng mạo từ: have breakfast, for lunch, after dinner.',
      'Đúng mục đích không dùng "the": go to work, go to bed, go to school, in hospital (nằm viện).',
      'Tên quốc gia thông thường không dùng "the" (Vietnam, Japan), trừ tên có số nhiều/cụm (the UK, the USA, the Philippines).'
    ],
    commonMistakeVi: 'Hay viết "for the breakfast", "go to the work", "the life is busy" → phải bỏ "the".',
    diagnosticCategory: 'articles',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u75-q1',
        prompt: 'I usually eat oats and bananas for _____ breakfast.',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: '(không dùng mạo từ)',
        explanationVi: 'Cụm cố định "for breakfast / lunch / dinner" không dùng mạo từ.'
      },
      {
        id: 'u75-q2',
        prompt: '_____ smartphones can distract us if notifications stay on.',
        type: 'choice',
        options: ['The', 'A', '(không dùng mạo từ)'],
        answer: '(không dùng mạo từ)',
        explanationVi: 'Nói về điện thoại thông minh nói chung (số nhiều) → không dùng "The".'
      },
      {
        id: 'u75-q3',
        prompt: '_____ advice that my mentor gave me yesterday was practical.',
        type: 'choice',
        options: ['The', 'An', '(không dùng mạo từ)'],
        answer: 'The',
        explanationVi: 'Lời khuyên đã được xác định cụ thể ("that my mentor gave me yesterday") → dùng "The".'
      },
      {
        id: 'u75-q4',
        prompt: 'I leave home at 7:00 to go to _____ work.',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: '(không dùng mạo từ)',
        explanationVi: 'Đi làm luôn là "go to work" (không có "the").'
      },
      {
        id: 'u75-q5',
        prompt: 'She plans to visit _____ United Kingdom after getting IELTS 7.5.',
        type: 'fill',
        answer: 'the',
        acceptedAnswers: ['the'],
        explanationVi: 'Tên quốc gia có "Kingdom / States / Republic" luôn đi với "the".'
      },
      {
        id: 'u75-q6',
        prompt: 'Getting enough _____ sleep is vital for busy students and professionals.',
        type: 'choice',
        options: ['a', 'the', '(không dùng mạo từ)'],
        answer: '(không dùng mạo từ)',
        explanationVi: '"sleep" là danh từ không đếm được mang nghĩa chung → không dùng mạo từ.'
      }
    ]
  },

  // GROUP 3: RELATIVE CLAUSES (Units 92-96)
  {
    id: 'egu-u92-93',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'relatives',
    groupName: 'Nhóm 3 — Relative Clauses (Units 92–96)',
    unitRange: 'Units 92–93',
    title: 'Relative Clauses with who / that / which',
    titleVi: 'Mệnh đề quan hệ xác định & lược bỏ đại từ',
    summaryVi:
      'Mệnh đề quan hệ giúp nối hai ý ngắn thành một câu tự nhiên (rất quan trọng để lên B1 và IELTS Writing/Speaking). Dùng who/that cho người, which/that cho vật.',
    formulas: [
      'Chủ ngữ: The woman who/that lives next door is a nurse. (KHÔNG lược bỏ)',
      'Tân ngữ: The book (which/that) I read yesterday was great. (Có thể lược bỏ)'
    ],
    keyRulesVi: [
      'KHÔNG lặp lại đại từ thừa ở cuối câu ("The app that I use it" → sai; đúng: "The app that I use").',
      'Khi who/which/that đóng vai trò tân ngữ (đằng sau có chủ ngữ khác), bạn có thể bỏ đi cho câu gọn tự nhiên.'
    ],
    commonMistakeVi: 'Lỗi lặp tân ngữ "The word which I forgot it" — hãy xóa bỏ "it" vì "which" đã thay thế cho nó.',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u92-q1',
        prompt: 'A friend _____ lives near the park lent me this travel guidebook.',
        type: 'choice',
        options: ['which', 'who', 'what'],
        answer: 'who',
        explanationVi: 'Thay thế cho người ("A friend") làm chủ ngữ → dùng who (hoặc that).'
      },
      {
        id: 'u92-q2',
        prompt: 'This is the podcast _____ helps me practice listening every morning.',
        type: 'choice',
        options: ['who', 'which', 'where'],
        answer: 'which',
        explanationVi: 'Thay thế cho vật ("the podcast") làm chủ ngữ → dùng which (hoặc that).'
      },
      {
        id: 'u92-q3',
        prompt: 'Chọn câu ĐÚNG ngữ pháp:',
        type: 'choice',
        options: [
          'The notebook that I bought it is very useful.',
          'The notebook that I bought is very useful.',
          'The notebook what I bought is very useful.'
        ],
        answer: 'The notebook that I bought is very useful.',
        explanationVi: 'Không lặp "it" và không dùng "what" sau danh từ "The notebook".'
      },
      {
        id: 'u92-q4',
        prompt: 'The words _____ I review twice a week stay in my memory longer.',
        type: 'choice',
        options: ['that', 'who', 'whose'],
        answer: 'that',
        explanationVi: '"The words" là vật → dùng that hoặc which (hoặc bỏ đi).'
      },
      {
        id: 'u92-q5',
        prompt: 'Everything _____ you write in your error log helps you improve.',
        type: 'fill',
        answer: 'that',
        acceptedAnswers: ['that'],
        explanationVi: 'Sau đại từ bất định "everything / something / all", ta ưu tiên dùng "that".'
      },
      {
        id: 'u92-q6',
        prompt: 'People _____ sleep well perform better the next day.',
        type: 'fill',
        answer: 'who',
        acceptedAnswers: ['who', 'that'],
        explanationVi: 'Chủ ngữ chỉ người ("People") → who / that.'
      }
    ]
  },
  {
    id: 'egu-u94-96',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'relatives',
    groupName: 'Nhóm 3 — Relative Clauses (Units 92–96)',
    unitRange: 'Units 94–96',
    title: 'whose / where & Non-defining Relative Clauses',
    titleVi: 'whose, where & Mệnh đề quan hệ có dấu phẩy',
    summaryVi:
      'Dùng "whose + danh từ" chỉ sự sở hữu, "where" cho nơi chốn (nơi mà có hành động xảy ra). Khi bổ sung thông tin phụ sau dấu phẩy, KHÔNG được dùng "that".',
    formulas: [
      'whose + N: a learner whose goal is IELTS 7.5',
      'Có dấu phẩy: My hometown, which is near the coast, is peaceful. (KHÔNG dùng that)'
    ],
    keyRulesVi: [
      'Phân biệt "where" và "which": "The cafe where I study" (ở đó tôi học) vs "The cafe which has fast Wi-Fi" (làm chủ ngữ).',
      'Mệnh đề bổ sung thông tin (có dấu phẩy) không bao giờ dùng "that" và không được lược bỏ đại từ.'
    ],
    commonMistakeVi: 'Dùng "that" ngay sau dấu phẩy ("My hometown, that is near the sea, ...") → sai; phải dùng "which".',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u94-q1',
        prompt: 'I met a student _____ English improved quickly through dictation.',
        type: 'choice',
        options: ['who', 'whose', 'which'],
        answer: 'whose',
        explanationVi: 'Chỉ sự sở hữu ("tiếng Anh của bạn sinh viên đó") → whose + English.'
      },
      {
        id: 'u94-q2',
        prompt: 'That is the quiet library _____ I usually study at the weekend.',
        type: 'choice',
        options: ['which', 'where', 'whose'],
        answer: 'where',
        explanationVi: 'Chỉ nơi chốn diễn ra hành động ("I study there") → dùng where.'
      },
      {
        id: 'u94-q3',
        prompt: 'My weekly timetable, _____ changes every semester, requires careful planning.',
        type: 'choice',
        options: ['that', 'which', 'where'],
        answer: 'which',
        explanationVi: 'Mệnh đề có dấu phẩy (non-defining) → bắt buộc dùng "which", không dùng "that".'
      },
      {
        id: 'u94-q4',
        prompt: 'This is the park _____ has a 2-kilometer running track.',
        type: 'choice',
        options: ['where', 'which', 'whose'],
        answer: 'which',
        explanationVi: 'Đứng ngay trước động từ "has" làm chủ ngữ → dùng which (không dùng where).'
      },
      {
        id: 'u94-q5',
        prompt: 'He stayed up late watching football, _____ made him sleepy all morning.',
        type: 'fill',
        answer: 'which',
        acceptedAnswers: ['which'],
        explanationVi: '", which" thay thế cho cả mệnh đề phía trước ("điều đó khiến anh ấy buồn ngủ").'
      },
      {
        id: 'u94-q6',
        prompt: 'The cafe _____ I usually meet my friends is ten minutes from home.',
        type: 'fill',
        answer: 'where',
        acceptedAnswers: ['where'],
        explanationVi: 'Nơi diễn ra hành động gặp gỡ ("I meet my friends there") → where.'
      }
    ]
  },

  // GROUP 4: MODALS & PASSIVE VOICE (Units 26-33, 42-44)
  {
    id: 'egu-u26-33',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'modals-passive',
    groupName: 'Nhóm 4 — Modals & Passive Voice (Units 26–33, 42–44)',
    unitRange: 'Units 26–33',
    title: 'Modals: can / could / must / have to / should',
    titleVi: 'Động từ khuyết thiếu cốt lõi',
    summaryVi:
      'Động từ khuyết thiếu (can, could, must, should) luôn đi với động từ nguyên mẫu không "to". Đặc biệt phân biệt "mustn’t" (cấm) và "don’t have to" (không cần thiết).',
    formulas: [
      'S + can / could / must / should + V nguyên mẫu (KHÔNG thêm to, KHÔNG thêm -s)',
      'mustn’t = cấm làm | don’t have to = không bắt buộc phải làm'
    ],
    keyRulesVi: [
      '"can" chỉ khả năng hiện tại; dùng "be able to" cho tương lai ("I will be able to understand podcasts").',
      '"should" để khuyên nhủ nhẹ nhàng, rất hay dùng trong IELTS Speaking & Writing.',
      'Phủ định: "You don’t have to book tickets online" (không cần) ≠ "You mustn’t take photos inside the museum" (cấm).'
    ],
    commonMistakeVi: 'Thêm "to" sau should/can/must ("You should to rest" → đúng: "You should rest") hoặc nhầm mustn’t với don’t have to.',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u26-q1',
        prompt: 'Admission is free today, so you _____ buy a ticket at the entrance.',
        type: 'choice',
        options: ["mustn't", "don't have to", 'cannot to'],
        answer: "don't have to",
        explanationVi: 'Mang nghĩa "không cần thiết / không bắt buộc" → don’t have to (không phải cấm).'
      },
      {
        id: 'u26-q2',
        prompt: 'Passengers _____ fasten their seatbelts before takeoff.',
        type: 'choice',
        options: ['must', 'must to', 'should to'],
        answer: 'must',
        explanationVi: 'Quy định an toàn bắt buộc + động từ nguyên mẫu không "to" → must.'
      },
      {
        id: 'u26-q3',
        prompt: 'With steady practice, you will _____ understand natural English news.',
        type: 'choice',
        options: ['can', 'be able to', 'could'],
        answer: 'be able to',
        explanationVi: 'Sau "will" không dùng "can" → phải dùng "will be able to".'
      },
      {
        id: 'u26-q4',
        prompt: 'You look exhausted. You _____ get some rest before the exam.',
        type: 'fill',
        answer: 'should',
        acceptedAnswers: ['should'],
        explanationVi: 'Đưa ra lời khuyên hợp lý → should.'
      },
      {
        id: 'u26-q5',
        prompt: 'Visitors _____ use flash photography near old paintings. It is strictly forbidden.',
        type: 'choice',
        options: ["don't have to", "mustn't", "shouldn't to"],
        answer: "mustn't",
        explanationVi: 'Nghiêm cấm ("strictly forbidden") → mustn’t.'
      },
      {
        id: 'u26-q6',
        prompt: 'When I was ten, I _____ ride a bike, but I could not swim.',
        type: 'fill',
        answer: 'could',
        acceptedAnswers: ['could'],
        explanationVi: 'Khả năng chung trong quá khứ → could.'
      }
    ]
  },
  {
    id: 'egu-u42-44',
    trackId: 'en-ielts',
    stage: 1,
    groupId: 'modals-passive',
    groupName: 'Nhóm 4 — Modals & Passive Voice (Units 26–33, 42–44)',
    unitRange: 'Units 42–44',
    title: 'Passive Voice (is done / was done / be done / been done)',
    titleVi: 'Câu bị động ở các thì cơ bản & với modal',
    summaryVi:
      'Câu bị động tập trung vào hành động hoặc đối tượng chịu tác động hơn là ai làm — cực kỳ hữu ích cho IELTS Writing Task 1 & 2 và đọc hiểu tin tức.',
    formulas: [
      'Hiện tại đơn: is / are + V3/ed | Quá khứ đơn: was / were + V3/ed',
      'Với Modal: can / must / should + be + V3/ed | Hoàn thành: have / has + been + V3/ed'
    ],
    keyRulesVi: [
      'Mọi dạng bị động ĐỀU có công thức lõi: BE (chia theo thì) + V3/ed.',
      'Nếu muốn nêu người thực hiện, thêm "by + tác nhân" ở cuối câu.'
    ],
    commonMistakeVi: 'Quên động từ "be" hoặc quên chia V3 ("The report was write" → đúng: "The report was written").',
    weakFlag: false,
    personalSentences: [],
    exercises: [
      {
        id: 'u42-q1',
        prompt: 'These public bicycles _____ checked every morning before commuters arrive.',
        type: 'choice',
        options: ['is', 'are', 'be'],
        answer: 'are',
        explanationVi: 'Bị động Hiện tại đơn với chủ ngữ số nhiều "These public bicycles" → are checked.'
      },
      {
        id: 'u42-q2',
        prompt: 'The new bridge _____ built in 2021.',
        type: 'choice',
        options: ['is', 'was', 'were'],
        answer: 'was',
        explanationVi: 'Bị động Quá khứ đơn ("in 2021") với chủ ngữ số ít → was built.'
      },
      {
        id: 'u42-q3',
        prompt: 'Backup files should _____ saved once a week.',
        type: 'fill',
        answer: 'be',
        acceptedAnswers: ['be'],
        explanationVi: 'Bị động với modal "should": should + be + V3 (saved).'
      },
      {
        id: 'u42-q4',
        prompt: 'My listening score has _____ improved by daily dictation.',
        type: 'choice',
        options: ['be', 'been', 'being'],
        answer: 'been',
        explanationVi: 'Bị động Hiện tại hoàn thành: has + been + V3.'
      },
      {
        id: 'u42-q5',
        prompt: 'English _____ (speak) in many countries around the world.',
        type: 'fill',
        answer: 'is spoken',
        acceptedAnswers: ['is spoken'],
        explanationVi: 'Sự thật hiện tại dạng bị động: is + V3 của speak (spoken).'
      },
      {
        id: 'u42-q6',
        prompt: 'The meeting room is _____ cleaned right now.',
        type: 'choice',
        options: ['be', 'been', 'being'],
        answer: 'being',
        explanationVi: 'Bị động Hiện tại tiếp diễn ("right now"): is + being + V3.'
      }
    ]
  }
];
