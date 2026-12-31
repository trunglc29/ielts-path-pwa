import type {
  AllyId,
  ErrorLogItem,
  GrammarUnit,
  QuestNodeProgress,
  ReviewCycleLog,
  SkinMode,
  UiLang,
  VocabCard
} from '../types/models';

export interface CompanionSkinIdentity {
  nameVi: string;
  nameEn: string;
  roleVi: string;
  roleEn: string;
}

export interface CompanionQuotePool {
  k3: string;
  recovery: string;
  boss: string;
  dueVocab: string;
  done: string;
  steady: string;
}

export interface CompanionDefinition {
  id: AllyId;
  unlockConditionVi: string;
  unlockConditionEn: string;
  targetCount: number;
  skins: Record<SkinMode, CompanionSkinIdentity>;
  quotes: Record<SkinMode, CompanionQuotePool>;
  quotesEn: Record<SkinMode, CompanionQuotePool>;
}

export const DEFAULT_ACTIVE_ALLY: AllyId = 'ally-discipline';

/**
 * 6 Shared Companions across all 3 skins (Cultivation RTOC | Eastern Warrior | Botanical Stationery).
 * Unlocked strictly via real IndexedDB study milestones and synced via Private GitHub Gist.
 */
export const COMPANIONS: CompanionDefinition[] = [
  {
    id: 'ally-discipline',
    unlockConditionVi: 'Mở sẵn từ Lv. 1',
    unlockConditionEn: 'Unlocked at Lv. 1',
    targetCount: 1,
    skins: {
      cultivation: {
        nameVi: 'Kim Vĩnh Huân',
        nameEn: 'Kim Young-hoon',
        roleVi: 'Kỷ luật · Giữ chuỗi tu hành',
        roleEn: 'Discipline · Streak Keeper'
      },
      warrior: {
        nameVi: 'Tiền Phong Tướng',
        nameEn: 'Vanguard Captain',
        roleVi: 'Kỷ luật · Tiên phong giữ nhịp',
        roleEn: 'Discipline · Frontline Pacer'
      },
      botanical: {
        nameVi: 'Cáo Rừng Dẫn Đường',
        nameEn: 'Trailblazer Fox',
        roleVi: 'Kỷ luật · Giữ chuỗi mỗi ngày',
        roleEn: 'Discipline · Daily Guide'
      }
    },
    quotes: {
      cultivation: {
        k3: 'Đêm nay giữ vững nhịp thở, ôn nhẹ thẻ cũ là đủ bảo toàn Đạo Tâm.',
        recovery: 'Tâm ma nổi lên không đáng ngại — tu bổ căn cơ từng câu là sáng lại ngay.',
        boss: 'Độ Kiếp không cầu nhanh, chỉ cầu vững tay từng bước một!',
        dueVocab: 'Có thẻ linh tự đến hạn — dọn sạch trước để giữ chuỗi bất đoạn.',
        done: 'Hôm nay công khóa viên mãn, đạo tâm kiên cố hơn một phân!',
        steady: 'Mỗi ngày tiến một tấc, ngàn dặm tiên lộ bắt đầu từ chính hôm nay.'
      },
      warrior: {
        k3: 'Ca đêm giữ kỷ luật doanh trại — dọn thẻ cũ giữ Khiên rồi nghỉ ngơi.',
        recovery: 'Cứ điểm bị vây chỉ cần một đợt tái chiếm chuẩn xác là lấy lại thế trận!',
        boss: 'Cổng Thành Boss đã mở — giữ đội hình chặt, đánh chắc từng mục tiêu.',
        dueVocab: 'Kho thẻ đến hạn đang chờ duyệt binh — xử lý gọn trước khi xuất kích.',
        done: 'Toàn bộ quân lệnh hôm nay đã hoàn tất! Nghỉ ngơi chuẩn bị trận mai.',
        steady: 'Kỷ luật thắng cảm hứng — mở chặng đầu tiên ngay lúc này.'
      },
      botanical: {
        k3: 'Đêm K3 cứ nhẹ nhàng thôi, ôn vài thẻ cũ bên lửa trại là giữ được chuỗi rồi.',
        recovery: 'Ghé đánh bóng lại vài ải rỉ sét nhé — tốc độ hồi phục đang nhân 1.5x đó!',
        boss: 'Hôm nay hợp làm 1 bài chốt mốc nhẹ nhàng, từng bước chắc chắn nha.',
        dueVocab: 'Mình dọn gọn thẻ FSRS đến hạn trước rồi hãy gieo hạt mới nhé!',
        done: 'Xong hết nhiệm vụ hôm nay rồi — thưởng cho bản thân một quãng nghỉ êm ái.',
        steady: 'Chỉ cần bắt đầu chặng đầu tiên 5 phút, guồng học sẽ tự chảy thôi.'
      }
    },
    quotesEn: {
      cultivation: {
        k3: 'Steady your breath tonight — a light due-card review is enough to guard your Dao Heart.',
        recovery: 'Inner demons fade quickly — polish your foundation sentence by sentence to clear the mist.',
        boss: 'Tribulations reward steadiness over haste. Take every step with calm precision!',
        dueVocab: 'Due spirit cards await — clear them first to keep your cultivation streak unbroken.',
        done: 'Today’s cultivation is complete — your Dao Heart stands one step firmer!',
        steady: 'Advance one inch each day; a thousand-mile immortal path begins right here.'
      },
      warrior: {
        k3: 'Hold night-camp discipline — clear due cards to keep your Shield intact, then rest.',
        recovery: 'A besieged outpost only needs one sharp counter-drill to reclaim the frontline!',
        boss: 'The Boss Gate stands open — hold formation and strike each objective cleanly.',
        dueVocab: 'Due cards stand ready for inspection — clear the ranks before marching out.',
        done: 'Every daily order is complete! Rest well and prepare for tomorrow’s campaign.',
        steady: 'Discipline beats motivation — launch the first 5-minute block right now.'
      },
      botanical: {
        k3: 'Take it easy on night shift K3 — a few review cards by the campfire protect your streak.',
        recovery: 'Stop by to polish a few rusty nodes — your recovery speed is boosted 1.5x right now!',
        boss: 'Today is great for a calm milestone check — one steady step at a time.',
        dueVocab: 'Let’s clear due FSRS cards first before planting fresh vocabulary today!',
        done: 'All daily tasks are wrapped up — treat yourself to a peaceful rest.',
        steady: 'Just start the first 5-minute block and your study flow will carry you forward.'
      }
    }
  },
  {
    id: 'ally-foundation',
    unlockConditionVi: 'Hoàn thành 3 Unit Grammar',
    unlockConditionEn: 'Complete 3 Grammar Units',
    targetCount: 3,
    skins: {
      cultivation: {
        nameVi: 'Thanh Môn Lệnh',
        nameEn: 'Cheongmun Ryeong',
        roleVi: 'Sư phụ · Xây vững căn cơ',
        roleEn: 'Master · Solid Foundation'
      },
      warrior: {
        nameVi: 'Thư Lại Ký Lục',
        nameEn: 'Quartermaster Scribe',
        roleVi: 'Nền tảng · Chỉnh đốn binh pháp',
        roleEn: 'Foundation · Rules & Structure'
      },
      botanical: {
        nameVi: 'Sóc Tích Hạt',
        nameEn: 'Acorn Squirrel',
        roleVi: 'Căn cơ · Chăm chút từng cấu trúc',
        roleEn: 'Foundation · Grammar Builder'
      }
    },
    quotes: {
      cultivation: {
        k3: 'Đêm khuya đừng tham công, xem lại một cấu trúc lõi rồi dưỡng thần.',
        recovery: 'Căn cơ vững thì Tâm Ma tự tan — quay lại tu bổ từ những câu gốc nhé.',
        boss: 'Trước khi độ kiếp, hãy soi kỹ thì động từ và mạo từ cho thật tinh khiết.',
        dueVocab: 'Mỗi từ đều nằm trong câu ngữ cảnh — nhớ cả mạch mới bền lâu.',
        done: 'Căn cơ hôm nay đã dày thêm một lớp, rất đáng khen!',
        steady: 'Xây nền đừng vội: hiểu sâu 1 quy tắc hơn học lướt 10 quy tắc.'
      },
      warrior: {
        k3: 'Đêm trực canh chỉ rà lại điều lệnh cũ, giữ quân lực ổn định.',
        recovery: 'Vá lỗ hổng đội hình bằng vài câu nền tảng là Giáp lại đầy ngay.',
        boss: 'Trước trận công thành, kiểm tra lại thì và mạo từ để khỏi mất điểm oan.',
        dueVocab: 'Ôn lại thẻ cũ kèm câu ví dụ để dùng được ngay khi viết báo cáo.',
        done: 'Hàng ngũ ngữ pháp hôm nay cực kỳ gọn ghẽ!',
        steady: 'Nền tảng chắc thì lên Band cao nhẹ như trở bàn tay.'
      },
      botanical: {
        k3: 'Tối nay cất gọn sổ, chỉ đọc lướt vài thẻ cũ rồi đi ngủ sớm nha.',
        recovery: 'Tưới lại mấy ô kiến thức cũ một chút là chồi non bật lại liền.',
        boss: 'Kiểm tra nhẹ a/an/the và chia thì trước khi vào bài tổng kết nhé.',
        dueVocab: 'Tích từng hạt nhỏ mỗi ngày, mùa gặt 6.5–7.5 sẽ tới rất nhanh.',
        done: 'Hôm nay tích góp thêm một giỏ hạt kiến thức chắc nịch rồi!',
        steady: 'Viết thêm 1 đoạn ngắn 50 chữ áp dụng cấu trúc mới sẽ nhớ rất sâu.'
      }
    },
    quotesEn: {
      cultivation: {
        k3: 'Do not overexert late at night — review one core structure and nourish your spirit.',
        recovery: 'When your root is solid, inner demons vanish — reinforce from the core sentences.',
        boss: 'Before facing the Tribulation, refine your tenses and articles until spotless.',
        dueVocab: 'Every word lives inside context — remember the whole sentence for lasting mastery.',
        done: 'Your foundation grew a full layer thicker today — well earned!',
        steady: 'Never rush the basics: mastering one rule deeply beats skimming ten.'
      },
      warrior: {
        k3: 'On night watch, just review core standing orders and keep the garrison steady.',
        recovery: 'Patch formation gaps with a few foundational drills to restore full Armor.',
        boss: 'Before the siege, double-check verb tenses and articles so no points slip away.',
        dueVocab: 'Review cards inside real example sentences so you can deploy them in writing.',
        done: 'Your grammar formation is razor-sharp today!',
        steady: 'With rock-solid fundamentals, climbing to higher Bands becomes effortless.'
      },
      botanical: {
        k3: 'Keep the notebook light tonight — skim a few due cards and get good sleep.',
        recovery: 'Water a couple of rusty roots and fresh shoots will spring right back.',
        boss: 'Do a quick check on a/an/the and verb tenses before the milestone test.',
        dueVocab: 'Gather small acorns each day and your Band 6.5–7.5 harvest will arrive fast.',
        done: 'You tucked away a hearty basket of solid knowledge today!',
        steady: 'Write a quick 50-word paragraph using today’s structure to lock it in.'
      }
    }
  },
  {
    id: 'ally-nightwatch',
    unlockConditionVi: 'Học đạt 100 thẻ SRS',
    unlockConditionEn: 'Learn 100 SRS Cards',
    targetCount: 100,
    skins: {
      cultivation: {
        nameVi: 'Bắc Hướng Hoa',
        nameEn: 'Buk Hyang-hwa',
        roleVi: 'Bền bỉ · Canh đêm ca K3',
        roleEn: 'Endurance · K3 Night Watch'
      },
      warrior: {
        nameVi: 'Hiệu Úy Trực Canh',
        nameEn: 'Night-Watch Lieutenant',
        roleVi: 'Bền bỉ · Giữ lửa doanh trại K3',
        roleEn: 'Endurance · Night Garrison'
      },
      botanical: {
        nameVi: 'Cú Đêm Đọc Sách',
        nameEn: 'Night-Owl Reader',
        roleVi: 'Bền bỉ · Bạn đồng hành ca đêm',
        roleEn: 'Endurance · Late-Shift Pal'
      }
    },
    quotes: {
      cultivation: {
        k3: 'Ca K3 sương lạnh, ta cùng ngươi canh đèn — chỉ dọn thẻ cũ, đừng ép nạp thêm.',
        recovery: 'Bền bỉ mới là đại đạo: chậm rãi gỡ từng nút Tâm Ma là Đạo Tâm hồi phục.',
        boss: 'Đừng nóng vội trước Đại Boss — hơi thở đều sẽ giúp nhìn rõ mọi bẫy đề.',
        dueVocab: 'Thẻ FSRS đến hạn chính là linh khí tích tụ; dọn sớm cho nhẹ lòng.',
        done: 'Dù bận xoay ca vẫn hoàn thành đủ — bản lĩnh bền bỉ đáng quý nhất!',
        steady: 'Đi đường dài không cần chạy nước rút, chỉ cần ngày nào cũng thắp đèn.'
      },
      warrior: {
        k3: 'Đêm K3 ta gác cổng cùng ngươi — dọn xong thẻ đến hạn là bật Khiên an toàn.',
        recovery: 'Mất một nhịp không sao, lấy lại đội hình ngay hôm nay là giữ vững chiến tuyến.',
        boss: 'Bình tĩnh giữ sức bền đến phút cuối của bài thi bấm giờ!',
        dueVocab: 'Dọn sạch hàng thẻ đến hạn để Giáp Phòng Thủ luôn trên 85%.',
        done: 'Ca trực học hôm nay tròn vẹn, giữ sức cho ca làm việc ngày mai!',
        steady: 'Sức bền qua từng ca làm chính là vũ khí mạnh nhất của bạn.'
      },
      botanical: {
        k3: 'Ca đêm K3 có mình ngồi cạnh bên đèn ấm — chỉ ôn nhẹ giữ chuỗi thôi nhé.',
        recovery: 'Không sao đâu, nghỉ vài hôm rồi quay lại đánh bóng nhẹ là hồi cấp nhanh lắm.',
        boss: 'Hít thở sâu trước khi bấm giờ nhé, bền bỉ từng câu là qua êm ru.',
        dueVocab: 'Lật gọn vài thẻ FSRS đến hạn để giữ trí nhớ luôn êm mượt nha.',
        done: 'Hôm nay giữ nhịp đều đặn tuyệt vời quá — ngủ một giấc thật sâu nhé!',
        steady: 'Từng ngày kiên trì nhỏ bé sẽ dệt thành khu rừng vững chãi.'
      }
    },
    quotesEn: {
      cultivation: {
        k3: 'In the chill of night shift K3, I will watch the lantern with you — review only, no new load.',
        recovery: 'Endurance is the True Dao: untangle each inner knot gently and your Dao Heart recovers.',
        boss: 'Stay unhurried before a Gate Boss — steady breathing reveals every trap.',
        dueVocab: 'Due FSRS cards are gathered spiritual Qi — clear them early for a calm mind.',
        done: 'Finishing on a rotating shift proves the rarest kind of persistence!',
        steady: 'Long journeys need no sprints — only lighting the study lamp every single day.'
      },
      warrior: {
        k3: 'I hold the K3 gate beside you — clear due cards to raise the Safety Shield.',
        recovery: 'Missing a beat is nothing; reform the line today and the front stays strong.',
        boss: 'Keep calm endurance all the way to the final minute of the timed test!',
        dueVocab: 'Clear due cards promptly to keep your Defense Armor above 85%.',
        done: 'Today’s study watch is complete — save your strength for tomorrow’s shift!',
        steady: 'Steady endurance across every work shift is your strongest weapon.'
      },
      botanical: {
        k3: 'I’ll sit by the warm lamp with you on K3 — just a gentle review to keep your streak alive.',
        recovery: 'No worries at all — a short polish session brings your level right back up.',
        boss: 'Take a calm breath before starting the timer; steady focus carries you through.',
        dueVocab: 'Flip through your due FSRS cards to keep memory smooth and fresh.',
        done: 'Such a steady rhythm today — enjoy a deep, restful sleep!',
        steady: 'Small, quiet days of consistency weave together into a thriving forest.'
      }
    }
  },
  {
    id: 'ally-listening',
    unlockConditionVi: 'Hoàn thành 10 bài Dictation / IPA',
    unlockConditionEn: 'Complete 10 Dictation / IPA Drills',
    targetCount: 10,
    skins: {
      cultivation: {
        nameVi: 'Kim Nghiên',
        nameEn: 'Kim Yeon',
        roleVi: 'Thần thức · Tinh lọc âm thanh',
        roleEn: 'Divine Sense · Listening Clarity'
      },
      warrior: {
        nameVi: 'Thám Báo Nhĩ Mục',
        nameEn: 'Acoustic Scout',
        roleVi: 'Thính giác · Bắt trọn âm cuối',
        roleEn: 'Recon · Sharp Listening'
      },
      botanical: {
        nameVi: 'Chim Chích Chòe',
        nameEn: 'Songbird Listener',
        roleVi: 'Lắng nghe · Nhạy âm cuối & ngữ điệu',
        roleEn: 'Listening · IPA & Dictation'
      }
    },
    quotes: {
      cultivation: {
        k3: 'Đêm yên tĩnh rất hợp thả lỏng thần thức nghe 10 phút giọng bản xứ.',
        recovery: 'Lắng nghe kỹ âm cuối /s/, /t/, /ed/ để xua tan tạp âm Tâm Ma.',
        boss: 'Vào trận nghe 1 lượt, mở rộng thần thức bắt lấy từ khóa chuyển ý!',
        dueVocab: 'Khi ôn thẻ, nhớ bật loa đọc nhẩm theo để tai và miệng cùng nhớ.',
        done: 'Thần thức hôm nay sáng rõ hẳn ra rồi!',
        steady: 'Chỉ 1 bài Strict Dictation mỗi ngày, tai bạn sẽ mở khóa cực nhanh.'
      },
      warrior: {
        k3: 'Đêm khuya nghe nhẹ 1 đoạn podcast giữ nhạy bén rồi nghỉ sớm.',
        recovery: 'Nghe kỹ lại các âm nối và âm cuối để không bị đánh úp ở bài nghe.',
        boss: 'Tập trung cao độ cho trận nghe 1 lượt — bắt trọn từng tín hiệu!',
        dueVocab: 'Đọc to từng từ khi ôn FSRS để luyện luôn phản xạ phát âm.',
        done: 'Nhĩ mục tinh tường — hoàn thành xuất sắc phiên luyện hôm nay!',
        steady: 'Bắt đúng âm cuối -s/-ed là chặn được nửa số lỗi Dictation rồi.'
      },
      botanical: {
        k3: 'Tối nay bật nhẹ 1 đoạn nghe chậm như nhạc nền thư giãn trước khi ngủ nhé.',
        recovery: 'Chép lại vài câu Dictation ngắn là tai quen nhịp trở lại ngay thôi.',
        boss: 'Bình tĩnh bắt ý chính và từ nối — đừng bị khựng lại ở một từ lạ nhé.',
        dueVocab: 'Nghe phát âm mẫu rồi nhại lại theo nhịp sẽ giúp nhớ từ sâu hơn nhiều.',
        done: 'Đôi tai hôm nay tinh anh lắm rồi, nghỉ ngơi thôi nào!',
        steady: 'Mỗi câu chép kỹ hôm nay là một nốt nhạc giúp nghe IELTS nhẹ tênh.'
      }
    },
    quotesEn: {
      cultivation: {
        k3: 'The quiet night is ideal for relaxing your Divine Sense with 10 minutes of native audio.',
        recovery: 'Listen closely to final /s/, /t/, /ed/ sounds to clear away auditory static.',
        boss: 'In one-pass listening, widen your focus to catch every signpost and shift!',
        dueVocab: 'Play audio and whisper along on every review card so ear and voice train together.',
        done: 'Your Divine Sense grew noticeably sharper today!',
        steady: 'Just one Strict Dictation drill a day unlocks your listening faster than you think.'
      },
      warrior: {
        k3: 'Play one light podcast clip late at night to keep your ears sharp, then rest.',
        recovery: 'Re-check linked sounds and word endings so listening traps never ambush you.',
        boss: 'Lock in for one-pass listening — capture every signal cleanly!',
        dueVocab: 'Speak each FSRS card aloud to sharpen pronunciation reflexes at the same time.',
        done: 'Razor-sharp recon — outstanding listening session today!',
        steady: 'Catching final -s/-ed sounds eliminates half of all dictation errors.'
      },
      botanical: {
        k3: 'Put on a gentle slow audio clip like cozy background music before sleep.',
        recovery: 'A few short dictation lines will tune your ears right back into rhythm.',
        boss: 'Stay calm for main ideas and transitions — never freeze over a single unfamiliar word.',
        dueVocab: 'Listen and shadow the rhythm to anchor each word deeply in memory.',
        done: 'Your ears were wonderfully sharp today — time to unwind!',
        steady: 'Every carefully transcribed sentence makes IELTS Listening feel lighter.'
      }
    }
  },
  {
    id: 'ally-errors',
    unlockConditionVi: 'Ôn & sửa 15 lượt Sổ lỗi sai',
    unlockConditionEn: 'Review & Fix 15 Error Log Items',
    targetCount: 15,
    skins: {
      cultivation: {
        nameVi: 'Ngô Huyền Thạch',
        nameEn: 'Oh Hyun-seok',
        roleVi: 'Kiên định · Trừ diệt lỗi lặp',
        roleEn: 'Steadfast · Error Vanquisher'
      },
      warrior: {
        nameVi: 'Quân Sư Mưu Sĩ',
        nameEn: 'Chief Strategist',
        roleVi: 'Sắc bén · Khắc phục điểm yếu',
        roleEn: 'Tactician · Error Analysis'
      },
      botanical: {
        nameVi: 'Nhím Ghi Chép',
        nameEn: 'Notebook Hedgehog',
        roleVi: 'Cẩn thận · Tỉa gọn mọi lỗi sai',
        roleEn: 'Careful · Mistake Gardener'
      }
    },
    quotes: {
      cultivation: {
        k3: 'Đêm nay gõ lại 3 câu trong Sổ Lỗi là đủ chặn đường Tâm Ma tái phạm.',
        recovery: 'Mỗi lỗi sai được sửa dứt điểm là một lần rèn Đạo Tâm bất động!',
        boss: 'Nhìn lại 3 lỗi hay lặp nhất trước khi vào trận Boss — thắng từ bước chuẩn bị.',
        dueVocab: 'Đừng ngại thẻ khó (Leech); ghi nó vào Sổ Lỗi là khắc phục được ngay.',
        done: 'Diệt sạch lỗi cũ, không để kẽ hở — phong thái kiên định tuyệt vời!',
        steady: 'Sửa triệt để 1 lỗi lặp giá trị hơn làm mới 20 câu mà vẫn sai chỗ cũ.'
      },
      warrior: {
        k3: 'Rà nhanh báo cáo lỗi 2 phút rồi đóng trại dưỡng quân.',
        recovery: 'Gỡ bỏ lỗi tái phạm chính là cách vá Giáp Phòng Thủ nhanh nhất!',
        boss: 'Biết rõ điểm yếu của mình trước khi đánh Boss là đã nắm 50% phần thắng.',
        dueVocab: 'Đánh dấu kỹ những từ hay nhầm nghĩa để xử gọn trong Warmup 2 phút.',
        done: 'Báo cáo lỗi hôm nay sạch bóng — sẵn sàng tiến cấp!',
        steady: 'Ghi lỗi dưới 10 giây, gõ lại đúng 3 lần liên tiếp để triệt tiêu tận gốc.'
      },
      botanical: {
        k3: 'Ghé Sổ lỗi gõ nhẹ vài câu khởi động 2 phút rồi nghỉ ngơi nhé.',
        recovery: 'Tỉa bớt cành khô trong Sổ lỗi sai là cây kiến thức lại xanh rờn ngay.',
        boss: 'Xem lướt lại các lỗi quen thuộc 1 phút trước khi làm đề để tránh vấp lại nha.',
        dueVocab: 'Mỗi lỗi mình tự gõ sửa đúng là một lần não ghi nhớ sâu gấp đôi.',
        done: 'Sổ lỗi hôm nay gọn gàng tinh tươm rồi — tuyệt lắm!',
        steady: 'Đừng sợ sai — mỗi lỗi được ghi lại đều là bậc thang lên Band mới.'
      }
    },
    quotesEn: {
      cultivation: {
        k3: 'Retype 3 Error Log lines tonight to seal off recurring Inner Demons.',
        recovery: 'Every recurring error uprooted for good tempers an unshakable Dao Heart!',
        boss: 'Review your top 3 recurring flaws before the Boss — victory starts in preparation.',
        dueVocab: 'Never fear Leech cards; log them into the Error Log and conquer them calmly.',
        done: 'Old flaws cleared with zero gaps — admirable steadfastness!',
        steady: 'Fixing one recurring mistake permanently beats rushing 20 new exercises with the same flaw.'
      },
      warrior: {
        k3: 'Run a 2-minute Casualty Log check, then close camp and recharge.',
        recovery: 'Eliminating repeat mistakes is the fastest way to repair your Defense Armor!',
        boss: 'Knowing your weak spots before the Boss fight already wins half the battle.',
        dueVocab: 'Flag easily confused words so you can crush them in the 2-minute Warmup.',
        done: 'Zero open mistakes on today’s report — ready to rank up!',
        steady: 'Log any mistake in under 10 seconds, then retype it right 3 times in a row.'
      },
      botanical: {
        k3: 'Pop into the Error Log for a gentle 2-minute warmup, then get some rest.',
        recovery: 'Trimming dry twigs in your Error Log makes your knowledge tree flourish again.',
        boss: 'Skim your usual slip-ups for 1 minute before testing so you glide right past them.',
        dueVocab: 'Typing a correction yourself doubles how deeply your brain remembers it.',
        done: 'Your Error Log is neat and spotless today — wonderful job!',
        steady: 'Never fear mistakes — every logged error is a stepping stone to your next Band.'
      }
    }
  },
  {
    id: 'ally-breakthrough',
    unlockConditionVi: 'Hạ Đại Boss Chương 1 (Mở Stage 2)',
    unlockConditionEn: 'Defeat Chapter 1 Final Boss (Unlock Stage 2)',
    targetCount: 1,
    skins: {
      cultivation: {
        nameVi: 'Toàn Minh Huân',
        nameEn: 'Jeon Myeong-hoon',
        roleVi: 'Xung kích · Đột phá cảnh giới',
        roleEn: 'Vanguard · Realm Breakthrough'
      },
      warrior: {
        nameVi: 'Đại Tướng Hộ Quốc',
        nameEn: 'Grand Marshal',
        roleVi: 'Xung kích · Phá thành lập công',
        roleEn: 'Breakthrough · Siege Breaker'
      },
      botanical: {
        nameVi: 'Hươu Cổ Thụ',
        nameEn: 'Ancient Forest Stag',
        roleVi: 'Đột phá · Vươn tới tầng mây 7.5',
        roleEn: 'Breakthrough · Canopy Climber'
      }
    },
    quotes: {
      cultivation: {
        k3: 'Dù là thiên tài xung kích cũng phải biết dưỡng khí ca đêm — giữ Khiên rồi nghỉ!',
        recovery: 'Khí thế không thể tắt! Tu bổ xong đợt này, lập tức xung kích cảnh giới mới!',
        boss: 'Lôi Kiếp đến rồi — rút kiếm nghênh chiến, hôm nay nhất định đột phá!',
        dueVocab: 'Quét sạch thẻ đến hạn trong một hơi rồi tiến thẳng sang luyện Writing/Speaking!',
        done: 'Khí thế như cầu vồng! Hôm nay lại tiến gần đỉnh Chân Tiên thêm một bước!',
        steady: 'Đừng dừng ở vùng an toàn — thử nâng 1–2 cụm Stretch trong bài viết hôm nay!'
      },
      warrior: {
        k3: 'Đại tướng cũng cần dưỡng sức ca đêm — giữ Khiên K3 rồi mai tổng tiến công!',
        recovery: 'Phản công ngay! Tái chiếm cứ điểm với tốc độ hồi Lv 1.5x!',
        boss: 'Trống trận đã vang — dốc toàn lực hạ gục Cổng Thành Boss hôm nay!',
        dueVocab: 'Dọn gọn hàng thẻ đến hạn rồi xông thẳng vào trận luyện kỹ năng chính!',
        done: 'Đại thắng toàn diện! Hôm nay xứng đáng ghi một nét son quân công!',
        steady: 'Đã phá Chương 1 thì cứ tự tin đẩy nhịp lên Band 6.5 → 7.5!'
      },
      botanical: {
        k3: 'Đêm K3 hít thở sâu, giữ nhịp nhẹ để mai tiếp tục vươn cao nhé!',
        recovery: 'Cứ tự tin quay lại guồng — mình đã từng đạt Đỉnh rồi thì lấy lại nhanh lắm!',
        boss: 'Cánh cửa mốc mới đang ở ngay trước mắt — vào trận tập trung hết mình nha!',
        dueVocab: 'Dọn gọn FSRS xong là sẵn sàng thử sức bài nâng cấp Stretch rồi!',
        done: 'Một ngày bứt phá quá ấn tượng — vươn tán cao thêm một nấc nữa!',
        steady: 'Thử viết 1 phiên bản Stretch Upgrade để vượt khỏi vùng an toàn nhé!'
      }
    },
    quotesEn: {
      cultivation: {
        k3: 'Even a breakthrough prodigy conserves Qi on night shift — hold the Shield and rest!',
        recovery: 'Momentum never dies! Finish this polish cycle and charge straight into the next Realm!',
        boss: 'The Lightning Tribulation has arrived — draw your blade and break through today!',
        dueVocab: 'Sweep every due card in one clean breath, then charge into Writing & Speaking!',
        done: 'Unstoppable spirit! One giant stride closer to the True Immortal peak today!',
        steady: 'Step beyond your comfort zone — upgrade 1–2 Stretch phrases in today’s draft!'
      },
      warrior: {
        k3: 'Even a Grand Marshal rests on K3 watch — keep the Shield up for tomorrow’s assault!',
        recovery: 'Counterattack now! Reclaim your outpost with 1.5x Level Recovery Boost!',
        boss: 'The war drums are sounding — give everything to breach the Boss Gate today!',
        dueVocab: 'Clear due cards swiftly and charge straight into core skill drills!',
        done: 'Total victory! Today earns a bright mark in the Military Hall!',
        steady: 'You already broke Chapter 1 — push boldly toward Band 6.5 → 7.5!'
      },
      botanical: {
        k3: 'Breathe gently on K3 night shift and save energy to climb even higher tomorrow!',
        recovery: 'Step back in with confidence — you already reached your Peak once, recovery is fast!',
        boss: 'A brand-new milestone gate is right ahead — give it your calmest, sharpest focus!',
        dueVocab: 'Clear your FSRS queue and you are ready to try a Stretch Upgrade!',
        done: 'What an inspiring breakthrough day — your canopy just grew another tier!',
        steady: 'Try crafting one Stretch Upgrade sentence today to grow past your comfort zone!'
      }
    }
  }
];

export const COMPANION_MAP: Record<AllyId, CompanionDefinition> = COMPANIONS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<AllyId, CompanionDefinition>
);

export interface CompanionProgressInfo {
  id: AllyId;
  unlocked: boolean;
  current: number;
  target: number;
  pct: number;
}

/**
 * Evaluates live companion unlock progress from real IndexedDB study records.
 * Once unlocked (and saved to unlockedAllyIds), an ally stays permanently unlocked!
 */
export function evaluateCompanionProgress(params: {
  grammarUnits: GrammarUnit[];
  vocabCards: VocabCard[];
  reviewLogs: ReviewCycleLog[];
  errorLogs: ErrorLogItem[];
  questNodes: QuestNodeProgress[];
  stage2Unlocked: boolean;
  persistedUnlockedIds?: AllyId[];
}): {
  progressList: CompanionProgressInfo[];
  unlockedIds: AllyId[];
} {
  const {
    grammarUnits,
    vocabCards,
    reviewLogs,
    errorLogs,
    questNodes,
    stage2Unlocked,
    persistedUnlockedIds = []
  } = params;

  const persisted = new Set<AllyId>(persistedUnlockedIds);

  // 1. Lv.1 starter — always unlocked
  const disciplineUnlocked = true;

  // 2. Passed 3 Grammar Units (mastered or bestScore >= 70)
  const passedGrammarCount = grammarUnits.filter(
    (u) => u.mastered || (u.bestScore !== undefined && u.bestScore >= 70)
  ).length;
  const foundationUnlocked = persisted.has('ally-foundation') || passedGrammarCount >= 3;

  // 3. Reached 100 learned/reviewed SRS cards
  const learnedSrsCount = vocabCards.filter((c) => !c.isNew || (c.repetitions ?? 0) > 0).length;
  const nightwatchUnlocked = persisted.has('ally-nightwatch') || learnedSrsCount >= 100;

  // 4. 10 Dictation / IPA drills completed
  const dictationCount = reviewLogs.filter((r) => r.sourceType === 'dictation' && r.completed).length;
  const listeningUnlocked = persisted.has('ally-listening') || dictationCount >= 10;

  // 5. Reviewed/fixed 15 Error Log reviews
  const errorFixCount = errorLogs.reduce((sum, e) => sum + (e.reviewCount ?? 0), 0);
  const errorsUnlocked = persisted.has('ally-errors') || errorFixCount >= 15;

  // 6. Cleared Chapter 1 Final Boss (or unlocked Stage 2)
  const ch1BossCleared =
    stage2Unlocked || questNodes.some((q) => q.id === 'q-ch1-boss-final' && q.status === 'cleared');
  const breakthroughUnlocked = persisted.has('ally-breakthrough') || ch1BossCleared;

  const raw: Array<{ id: AllyId; unlocked: boolean; current: number; target: number }> = [
    { id: 'ally-discipline', unlocked: disciplineUnlocked, current: 1, target: 1 },
    { id: 'ally-foundation', unlocked: foundationUnlocked, current: Math.min(3, passedGrammarCount), target: 3 },
    { id: 'ally-nightwatch', unlocked: nightwatchUnlocked, current: Math.min(100, learnedSrsCount), target: 100 },
    { id: 'ally-listening', unlocked: listeningUnlocked, current: Math.min(10, dictationCount), target: 10 },
    { id: 'ally-errors', unlocked: errorsUnlocked, current: Math.min(15, errorFixCount), target: 15 },
    { id: 'ally-breakthrough', unlocked: breakthroughUnlocked, current: ch1BossCleared ? 1 : 0, target: 1 }
  ];

  const progressList: CompanionProgressInfo[] = raw.map((item) => ({
    ...item,
    pct: item.unlocked ? 100 : Math.min(99, Math.round((item.current / Math.max(1, item.target)) * 100))
  }));

  const unlockedIds = progressList.filter((p) => p.unlocked).map((p) => p.id);
  return { progressList, unlockedIds };
}

export function getCompanionContextQuote(params: {
  allyId: AllyId;
  skinMode: SkinMode;
  uiLang?: UiLang;
  isK3: boolean;
  needsRecovery: boolean;
  isBossOrOff: boolean;
  dueVocabCount: number;
  isAllDone: boolean;
}): string {
  const def = COMPANION_MAP[params.allyId] ?? COMPANIONS[0];
  const map = params.uiLang === 'en' ? def.quotesEn : def.quotes;
  const pool = map[params.skinMode] ?? map.botanical;
  if (params.isAllDone) return pool.done;
  if (params.isK3) return pool.k3;
  if (params.needsRecovery) return pool.recovery;
  if (params.isBossOrOff) return pool.boss;
  if (params.dueVocabCount > 0) return pool.dueVocab;
  return pool.steady;
}
