import type { VocabCard } from '../types/models';
import { getLocalDateString } from '../utils/shiftEngine';

type RawWord = {
  book: number;
  unit: number;
  word: string;
  pronunciation: string;
  pos: string;
  meaningVi: string;
  example: string;
  clozeSentence: string;
  clozeAnswer: string;
};

const BOOK1_UNIT1_AND_2: RawWord[] = [
  // Book 1 — Unit 1 (20 words)
  {
    book: 1,
    unit: 1,
    word: 'afraid',
    pronunciation: '/əˈfreɪd/',
    pos: 'adj.',
    meaningVi: 'sợ hãi, e ngại',
    example: 'The girl was afraid of what she saw in the dark room.',
    clozeSentence: 'Many beginners are _____ of speaking English in public.',
    clozeAnswer: 'afraid'
  },
  {
    book: 1,
    unit: 1,
    word: 'agree',
    pronunciation: '/əˈɡriː/',
    pos: 'v.',
    meaningVi: 'đồng ý, nhất trí',
    example: 'Both teams agree to meet again on Friday morning.',
    clozeSentence: 'I completely _____ with your plan for the weekend trip.',
    clozeAnswer: 'agree'
  },
  {
    book: 1,
    unit: 1,
    word: 'angry',
    pronunciation: '/ˈæŋɡri/',
    pos: 'adj.',
    meaningVi: 'tức giận, bực bội',
    example: 'He was angry because the bus arrived twenty minutes late.',
    clozeSentence: 'Try not to get _____ when you make a small mistake.',
    clozeAnswer: 'angry'
  },
  {
    book: 1,
    unit: 1,
    word: 'arrive',
    pronunciation: '/əˈraɪv/',
    pos: 'v.',
    meaningVi: 'đến nơi, tới nơi',
    example: 'I usually arrive at the office ten minutes before the first meeting.',
    clozeSentence: 'What time does the morning train _____ at the station?',
    clozeAnswer: 'arrive'
  },
  {
    book: 1,
    unit: 1,
    word: 'attack',
    pronunciation: '/əˈtæk/',
    pos: 'v. / n.',
    meaningVi: 'tấn công; cuộc tấn công',
    example: 'The stray dog tried to attack the postman near the gate.',
    clozeSentence: 'Wild animals rarely _____ humans unless they feel threatened.',
    clozeAnswer: 'attack'
  },
  {
    book: 1,
    unit: 1,
    word: 'bottom',
    pronunciation: '/ˈbɒtəm/',
    pos: 'n.',
    meaningVi: 'đáy, phần dưới cùng',
    example: 'Please sign your full name at the bottom of the page.',
    clozeSentence: 'The keys fell to the _____ of my backpack.',
    clozeAnswer: 'bottom'
  },
  {
    book: 1,
    unit: 1,
    word: 'clever',
    pronunciation: '/ˈklevər/',
    pos: 'adj.',
    meaningVi: 'thông minh, lanh lợi',
    example: 'She found a clever way to review vocabulary during short breaks.',
    clozeSentence: 'That is a _____ solution to save ten minutes every day.',
    clozeAnswer: 'clever'
  },
  {
    book: 1,
    unit: 1,
    word: 'cruel',
    pronunciation: '/ˈkruːəl/',
    pos: 'adj.',
    meaningVi: 'độc ác, tàn nhẫn',
    example: 'It is cruel to leave pets outside in freezing weather.',
    clozeSentence: 'The story describes a _____ king who ignored his people.',
    clozeAnswer: 'cruel'
  },
  {
    book: 1,
    unit: 1,
    word: 'finally',
    pronunciation: '/ˈfaɪnəli/',
    pos: 'adv.',
    meaningVi: 'cuối cùng thì',
    example: 'After three months of daily practice, he finally reached B1.',
    clozeSentence: 'After a long flight from Hanoi, we _____ arrived at the hotel at eight.',
    clozeAnswer: 'finally'
  },
  {
    book: 1,
    unit: 1,
    word: 'hide',
    pronunciation: '/haɪd/',
    pos: 'v.',
    meaningVi: 'giấu, trốn',
    example: 'The little cat likes to hide under the wooden table.',
    clozeSentence: 'You should not _____ your mistakes; write them down to fix them.',
    clozeAnswer: 'hide'
  },
  {
    book: 1,
    unit: 1,
    word: 'hunt',
    pronunciation: '/hʌnt/',
    pos: 'v.',
    meaningVi: 'săn đuổi, tìm kiếm kỹ',
    example: 'Owls usually hunt for food at night in quiet forests.',
    clozeSentence: 'Lions often _____ together in small groups.',
    clozeAnswer: 'hunt'
  },
  {
    book: 1,
    unit: 1,
    word: 'lot',
    pronunciation: '/lɒt/',
    pos: 'n.',
    meaningVi: 'nhiều, số lượng lớn (a lot of)',
    example: 'Consistent daily listening makes a lot of difference over time.',
    clozeSentence: 'There are a _____ of useful phrases in this short article.',
    clozeAnswer: 'lot'
  },
  {
    book: 1,
    unit: 1,
    word: 'middle',
    pronunciation: '/ˈmɪdəl/',
    pos: 'n.',
    meaningVi: 'ở giữa, trung tâm',
    example: 'He woke up in the middle of the night to drink water.',
    clozeSentence: 'Put the lamp in the _____ of the study desk.',
    clozeAnswer: 'middle'
  },
  {
    book: 1,
    unit: 1,
    word: 'moment',
    pronunciation: '/ˈməʊmənt/',
    pos: 'n.',
    meaningVi: 'khoảnh khắc, chốc lát',
    example: 'Wait a moment while I check my notes from yesterday.',
    clozeSentence: 'Take a _____ to read the sentence carefully before answering.',
    clozeAnswer: 'moment'
  },
  {
    book: 1,
    unit: 1,
    word: 'pleased',
    pronunciation: '/pliːzd/',
    pos: 'adj.',
    meaningVi: 'hài lòng, vui mừng',
    example: 'I am pleased with my steady progress this week.',
    clozeSentence: 'The teacher was very _____ with our dictation scores.',
    clozeAnswer: 'pleased'
  },
  {
    book: 1,
    unit: 1,
    word: 'promise',
    pronunciation: '/ˈprɒmɪs/',
    pos: 'v. / n.',
    meaningVi: 'hứa; lời hứa',
    example: 'He made a promise to study at least forty minutes every weekday.',
    clozeSentence: 'I _____ to finish reviewing all due cards before bed.',
    clozeAnswer: 'promise'
  },
  {
    book: 1,
    unit: 1,
    word: 'reply',
    pronunciation: '/rɪˈplaɪ/',
    pos: 'v. / n.',
    meaningVi: 'trả lời, hồi đáp',
    example: 'She did not reply to my message until after work.',
    clozeSentence: 'Please _____ to the email as soon as you have time.',
    clozeAnswer: 'reply'
  },
  {
    book: 1,
    unit: 1,
    word: 'safe',
    pronunciation: '/seɪf/',
    pos: 'adj.',
    meaningVi: 'an toàn',
    example: 'Always wear a helmet to stay safe on the road.',
    clozeSentence: 'Make sure the bike is in a _____ place overnight.',
    clozeAnswer: 'safe'
  },
  {
    book: 1,
    unit: 1,
    word: 'trick',
    pronunciation: '/trɪk/',
    pos: 'n. / v.',
    meaningVi: 'mẹo, trò lừa; đánh lừa',
    example: 'Reading aloud is a simple trick to remember tricky spellings.',
    clozeSentence: 'His clever _____ made everyone in the room laugh.',
    clozeAnswer: 'trick'
  },
  {
    book: 1,
    unit: 1,
    word: 'well',
    pronunciation: '/wel/',
    pos: 'adv. / adj.',
    meaningVi: 'tốt, giỏi, khỏe mạnh',
    example: 'If you sleep well every evening, your focus returns much faster.',
    clozeSentence: 'She speaks English very _____ after two years of self-study.',
    clozeAnswer: 'well'
  },

  // Book 1 — Unit 2 (20 words)
  {
    book: 1,
    unit: 2,
    word: 'adventure',
    pronunciation: '/ədˈventʃər/',
    pos: 'n.',
    meaningVi: 'cuộc phiêu lưu, trải nghiệm thú vị',
    example: 'Traveling alone to a new city felt like a real adventure.',
    clozeSentence: 'Learning a foreign language is a long _____ full of discoveries.',
    clozeAnswer: 'adventure'
  },
  {
    book: 1,
    unit: 2,
    word: 'approach',
    pronunciation: '/əˈprəʊtʃ/',
    pos: 'v. / n.',
    meaningVi: 'tiếp cận, lại gần; cách tiếp cận',
    example: 'A calm daily approach works better than cramming once a week.',
    clozeSentence: 'Slow down when you _____ a busy intersection.',
    clozeAnswer: 'approach'
  },
  {
    book: 1,
    unit: 2,
    word: 'carefully',
    pronunciation: '/ˈkeəfəli/',
    pos: 'adv.',
    meaningVi: 'một cách cẩn thận',
    example: 'Listen carefully to the final sounds of each English word.',
    clozeSentence: 'He checked every article and verb tense _____ before saving.',
    clozeAnswer: 'carefully'
  },
  {
    book: 1,
    unit: 2,
    word: 'chemical',
    pronunciation: '/ˈkemɪkəl/',
    pos: 'n. / adj.',
    meaningVi: 'hóa chất; thuộc hóa học',
    example: 'Always wear gloves when using strong chemical cleaners at home.',
    clozeSentence: 'The science lab stores every _____ in clearly labeled glass bottles.',
    clozeAnswer: 'chemical'
  },
  {
    book: 1,
    unit: 2,
    word: 'create',
    pronunciation: '/kriˈeɪt/',
    pos: 'v.',
    meaningVi: 'tạo ra, sáng tạo',
    example: 'Try to create two personal sentences for every grammar unit.',
    clozeSentence: 'A tidy desk helps _____ a calm atmosphere for studying.',
    clozeAnswer: 'create'
  },
  {
    book: 1,
    unit: 2,
    word: 'evil',
    pronunciation: '/ˈiːvəl/',
    pos: 'adj. / n.',
    meaningVi: 'xấu xa, độc ác',
    example: 'In the old legend, the hero fought against an evil spirit.',
    clozeSentence: 'The movie villain had an _____ plan to control the city.',
    clozeAnswer: 'evil'
  },
  {
    book: 1,
    unit: 2,
    word: 'experiment',
    pronunciation: '/ɪkˈsperɪmənt/',
    pos: 'n. / v.',
    meaningVi: 'thí nghiệm, thử nghiệm',
    example: 'The students ran a simple experiment to test water temperature.',
    clozeSentence: 'Let us _____ with a new recipe for Sunday family dinner.',
    clozeAnswer: 'experiment'
  },
  {
    book: 1,
    unit: 2,
    word: 'kill',
    pronunciation: '/kɪl/',
    pos: 'v.',
    meaningVi: 'giết, làm chết; giết (thời gian)',
    example: 'Scrolling social media aimlessly can kill your study momentum.',
    clozeSentence: 'Extreme cold can _____ young plants overnight.',
    clozeAnswer: 'kill'
  },
  {
    book: 1,
    unit: 2,
    word: 'laboratory',
    pronunciation: '/ləˈbɒrətəri/',
    pos: 'n.',
    meaningVi: 'phòng thí nghiệm',
    example: 'The scientists tested the new battery inside the laboratory.',
    clozeSentence: 'Safety glasses are required inside the chemistry _____.',
    clozeAnswer: 'laboratory'
  },
  {
    book: 1,
    unit: 2,
    word: 'laugh',
    pronunciation: '/lɑːf/',
    pos: 'v. / n.',
    meaningVi: 'cười thành tiếng; tiếng cười',
    example: 'We had a good laugh about my funny pronunciation mistake.',
    clozeSentence: 'His story was so funny that everyone began to _____.',
    clozeAnswer: 'laugh'
  },
  {
    book: 1,
    unit: 2,
    word: 'loud',
    pronunciation: '/laʊd/',
    pos: 'adj.',
    meaningVi: 'to, ồn ào (âm thanh)',
    example: 'It is hard to focus on listening when the room is too loud.',
    clozeSentence: 'A _____ alarm woke me up at six thirty this morning.',
    clozeAnswer: 'loud'
  },
  {
    book: 1,
    unit: 2,
    word: 'nervous',
    pronunciation: '/ˈnɜːvəs/',
    pos: 'adj.',
    meaningVi: 'lo lắng, hồi hộp',
    example: 'Many learners feel nervous during their first speaking test.',
    clozeSentence: 'Recording your own voice daily helps you feel less _____.',
    clozeAnswer: 'nervous'
  },
  {
    book: 1,
    unit: 2,
    word: 'noise',
    pronunciation: '/nɔɪz/',
    pos: 'n.',
    meaningVi: 'tiếng ồn',
    example: 'Good earphones block out street noise during dictation practice.',
    clozeSentence: 'Please keep the _____ down because people are sleeping.',
    clozeAnswer: 'noise'
  },
  {
    book: 1,
    unit: 2,
    word: 'project',
    pronunciation: '/ˈprɒdʒekt/',
    pos: 'n.',
    meaningVi: 'dự án, kế hoạch dài hạn',
    example: 'Reaching IELTS 7.5 is a personal project worth steady effort.',
    clozeSentence: 'Our team finished the maintenance _____ ahead of schedule.',
    clozeAnswer: 'project'
  },
  {
    book: 1,
    unit: 2,
    word: 'scare',
    pronunciation: '/skeər/',
    pos: 'v. / n.',
    meaningVi: 'làm sợ, hù dọa',
    example: 'Do not let long academic passages scare you away from reading.',
    clozeSentence: 'The sudden thunder might _____ the small child.',
    clozeAnswer: 'scare'
  },
  {
    book: 1,
    unit: 2,
    word: 'secret',
    pronunciation: '/ˈsiːkrət/',
    pos: 'n. / adj.',
    meaningVi: 'bí mật',
    example: 'The secret to fluency is reviewing your own mistakes every day.',
    clozeSentence: 'She kept her IELTS study goal a _____ until test day.',
    clozeAnswer: 'secret'
  },
  {
    book: 1,
    unit: 2,
    word: 'shout',
    pronunciation: '/ʃaʊt/',
    pos: 'v. / n.',
    meaningVi: 'hét lên, la lớn',
    example: 'Because of the machine sound, we had to shout to be heard.',
    clozeSentence: 'There is no need to _____; I can hear you clearly.',
    clozeAnswer: 'shout'
  },
  {
    book: 1,
    unit: 2,
    word: 'smell',
    pronunciation: '/smel/',
    pos: 'v. / n.',
    meaningVi: 'ngửi; mùi hương, mùi vị',
    example: 'I love the fresh smell of coffee right after waking up.',
    clozeSentence: 'Can you _____ the rain coming from outside?',
    clozeAnswer: 'smell'
  },
  {
    book: 1,
    unit: 2,
    word: 'terrible',
    pronunciation: '/ˈterəbəl/',
    pos: 'adj.',
    meaningVi: 'tồi tệ, khủng khiếp',
    example: 'I had a terrible headache after staying up too late watching movies.',
    clozeSentence: 'The traffic was _____ during the heavy evening storm.',
    clozeAnswer: 'terrible'
  },
  {
    book: 1,
    unit: 2,
    word: 'worse',
    pronunciation: '/wɜːs/',
    pos: 'adj. / adv.',
    meaningVi: 'tệ hơn (so sánh hơn của bad)',
    example: 'Skipping three days in a row makes starting again feel much worse.',
    clozeSentence: 'My cold felt _____ yesterday, but today I feel better.',
    clozeAnswer: 'worse'
  }
];

export function buildSeedVocabCards(): VocabCard[] {
  const today = getLocalDateString();
  const now = new Date().toISOString();

  const englishCards: VocabCard[] = BOOK1_UNIT1_AND_2.map((item, idx) => ({
    id: `en-b${item.book}-u${item.unit}-${item.word}`,
    trackId: 'en-ielts',
    book: item.book,
    unit: item.unit,
    word: item.word,
    pronunciation: item.pronunciation,
    pos: item.pos,
    meaningVi: item.meaningVi,
    example: item.example,
    clozeSentence: item.clozeSentence,
    clozeAnswer: item.clozeAnswer,
    tags: [`4000-Book${item.book}`, `Unit-${item.unit}`],
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: today,
    lapses: 0,
    suspended: false,
    isNew: true,
    createdAt: new Date(Date.now() - (50 - idx) * 1000).toISOString()
  }));

  // Sample Chinese HSK 1 cards (hidden until user unlocks zh-hsk track in Library/Settings)
  const chineseSamples: VocabCard[] = [
    {
      id: 'zh-hsk1-u1-xuexi',
      trackId: 'zh-hsk',
      book: 1,
      unit: 1,
      word: '学习',
      pronunciation: 'xuéxí',
      pos: 'v.',
      meaningVi: 'học tập',
      example: '我每天学习四十分钟。 (Tôi học 40 phút mỗi ngày.)',
      clozeSentence: '我每天_____中文。',
      clozeAnswer: '学习',
      tags: ['HSK-1', 'Unit-1'],
      scriptExtra: {
        hanzi: '学习',
        radical: '子 / 乙',
        tone: 'Thanh 2 + Thanh 2',
        strokeHint: '8 nét + 3 nét'
      },
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: today,
      lapses: 0,
      suspended: false,
      isNew: true,
      createdAt: now
    },
    {
      id: 'zh-hsk1-u1-gongzuo',
      trackId: 'zh-hsk',
      book: 1,
      unit: 1,
      word: '工作',
      pronunciation: 'gōngzuò',
      pos: 'v. / n.',
      meaningVi: 'làm việc; công việc',
      example: '我今天上早班工作。 (Hôm nay tôi đi làm ca sáng.)',
      clozeSentence: '他在工厂_____。',
      clozeAnswer: '工作',
      tags: ['HSK-1', 'Unit-1'],
      scriptExtra: {
        hanzi: '工作',
        radical: '工 / 亻',
        tone: 'Thanh 1 + Thanh 4',
        strokeHint: '3 nét + 7 nét'
      },
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      dueDate: today,
      lapses: 0,
      suspended: false,
      isNew: true,
      createdAt: now
    }
  ];

  return [...englishCards, ...chineseSamples];
}
