import type { StageId } from '../types/models';

/**
 * Generates level-appropriate 1-tap AI correction prompts:
 * - Stage 1 (A2 -> B1): strictly basic accuracy + natural phrasing, NO forced C1-C2 upgrades.
 * - Stage 2 (B1 -> 6.0): 4 IELTS criteria (TR/CC/LR/GRA) targeting 5.0 -> 6.0.
 * - Stage 3 (6.0 -> 7.5): Naturalness check for Safe -> Stretch upgrades.
 */
export function buildAiFeedbackPrompt(params: {
  skill: 'writing' | 'speaking';
  stage: StageId;
  promptTopic: string;
  userText: string;
  stretchText?: string;
}): string {
  const { skill, stage, promptTopic, userText, stretchText } = params;
  const skillLabel = skill === 'writing' ? 'bài viết' : 'bản ghi âm/transcript bài nói';

  if (stage === 1) {
    return [
      `Tôi đang tự học Tiếng Anh ở trình độ A2 → B1. Hãy sửa ${skillLabel} dưới đây thật ngắn gọn bằng tiếng Việt:`,
      `1. Chỉ ra và sửa các lỗi cơ bản: mạo từ (a/an/the), chia thì & động từ, chính tả, giới từ, dấu câu.`,
      `2. Sửa các câu diễn đạt bị ảnh hưởng lối dịch Việt-Anh sang cách nói tự nhiên ở trình độ B1 rõ ràng.`,
      `3. QUAN TRỌNG: KHÔNG ép nâng cấp lên từ vựng học thuật C1–C2 hay thành ngữ phức tạp. Giữ câu gọn, dễ nhớ để tôi tự dùng lại được.`,
      `4. Tóm tắt 2–3 lỗi quan trọng nhất theo dạng: "Sai → Đúng (lý do ngắn)" để tôi chép vào Sổ lỗi sai.`,
      '',
      `Đề bài: ${promptTopic}`,
      `Bài làm của tôi:`,
      userText.trim() || '(chưa nhập nội dung)'
    ].join('\n');
  }

  if (stage === 2) {
    return [
      `Tôi đang ở Giai đoạn 2 (B1 → IELTS 6.0). Hãy chấm và góp ý ${skillLabel} dưới đây theo đúng 4 tiêu chí IELTS ở mức chuyển từ 5.0 lên 6.0:`,
      `- TR/TA (Trả lời đủ ý, mạch lạc)`,
      `- CC (Liên kết câu & chia đoạn)`,
      `- LR (Từ vựng & collocations tự nhiên — ưu tiên tự nhiên hơn idiom rườm rà)`,
      `- GRA (Kết hợp câu đơn và câu phức ít lỗi)`,
      `Cuối cùng, hãy đề xuất 1 bản viết/nói sửa gọn ở mức chắc chắn Band 6.0–6.5 và liệt kê 3 lỗi cần đưa vào Sổ lỗi sai.`,
      '',
      `Đề bài: ${promptTopic}`,
      `Bài làm của tôi:`,
      userText.trim() || '(chưa nhập nội dung)'
    ].join('\n');
  }

  // Stage 3 (6.0 -> 7.5): Push Past Safe Zone naturalness check
  return [
    `Tôi đang ở Giai đoạn 3 (IELTS 6.0 → 7.5) và luyện kỹ thuật "Push Past Safe Zone" (Safe Draft → Stretch Upgrade).`,
    `Hãy đánh giá ${skillLabel} của tôi theo 4 tiêu chí chính thức (TR / CC / LR / GRA) ở mức 6.5–7.5+:`,
    `1. So sánh bản Safe Draft và bản Stretch Upgrade: chỗ nào nâng cấp tự nhiên, chính xác? Chỗ nào bị gượng ép, nhồi nhét từ C1–C2 hoặc sai collocation?`,
    `2. Gợi ý cách tinh chỉnh gọn tự nhiên đạt Band 7.5 (tránh idiom sáo rỗng).`,
    `3. Rút ra tối đa 3 điểm sửa đắt giá nhất để lưu vào Sổ lỗi sai.`,
    '',
    `Đề bài: ${promptTopic}`,
    `--- Safe Draft ---`,
    userText.trim() || '(trống)',
    `--- Stretch Upgrade ---`,
    stretchText?.trim() || '(chưa viết bản Stretch)'
  ].join('\n');
}
