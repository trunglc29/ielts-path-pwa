import type { StageId } from '../types/models';

export function buildAiFeedbackPrompt(params: {
  skill: 'writing' | 'speaking';
  stage: StageId;
  promptTopic: string;
  userText: string;
  stretchText?: string;
  strictExaminer?: boolean;
  taskType?: 'stage1' | 'task1' | 'task2';
}): string {
  const { skill, stage, promptTopic, userText, stretchText, strictExaminer, taskType } = params;
  const skillLabel = skill === 'writing' ? 'bài viết' : 'transcript bài nói';

  // Strict IELTS Examiner mode (Stage 2-3 Writing Task 1/2 & Pressure Speaking)
  if (strictExaminer || stage >= 2) {
    const taskLabel =
      taskType === 'task1'
        ? 'IELTS Academic Writing Task 1 (mô tả biểu đồ/bản đồ/quy trình)'
        : taskType === 'task2'
          ? 'IELTS Writing Task 2'
          : skill === 'speaking'
            ? 'IELTS Speaking'
            : 'IELTS Writing';

    return [
      `Đóng vai Giám khảo IELTS chấm thi NGHIÊM KHẮC (Strict Examiner — KHÔNG nương tay, KHÔNG khen xã giao).`,
      `Hãy chấm ${skillLabel} ${taskLabel} dưới đây theo đúng Official IELTS Band Descriptors:`,
      `1. Chấm điểm từng tiêu chí (làm tròn 0.5): ${taskType === 'task1' ? 'TA' : 'TR'} | CC | LR | GRA → Overall Band ước lượng.`,
      `2. Với MỖI tiêu chí, chỉ rõ ĐÚNG các lỗi bị trừ điểm kèm trích dẫn nguyên văn câu sai trong bài của tôi (đặc biệt: mạo từ, chia thì, collocation gượng ép, logic yếu, thiếu overview/số liệu nếu là Task 1).`,
      `3. Viết lại 1 bản nâng cấp cao hơn ĐÚNG 1 nấc band (+0.5 đến +1.0) — giữ giọng văn tự nhiên, tuyệt đối không nhồi nhét từ C2 hay idiom sáo rỗng.`,
      `4. Chốt lại 3 lỗi nặng nhất theo dạng "Sai → Đúng (lý do)" để tôi chép vào Sổ lỗi sai.`,
      '',
      `Đề bài: ${promptTopic}`,
      stretchText?.trim()
        ? `--- Safe Draft ---\n${userText.trim() || '(trống)'}\n--- Stretch Upgrade ---\n${stretchText.trim()}`
        : `--- Bài làm của tôi ---\n${userText.trim() || '(chưa nhập nội dung)'}`
    ].join('\n');
  }

  // Stage 1 (A2 -> B1): basic accuracy, NO forced C1-C2
  return [
    `Tôi đang tự học Tiếng Anh ở trình độ A2 → B1 (Fast-Track). Hãy sửa ${skillLabel} dưới đây thật thẳng thắn, ngắn gọn bằng tiếng Việt:`,
    `1. Chỉ ra và sửa mọi lỗi cơ bản: mạo từ (a/an/the), chia thì & động từ (-s/-ed), chính tả, giới từ, dấu câu.`,
    `2. Sửa các câu diễn đạt kiểu dịch Việt-Anh sang cách nói tự nhiên ở mức B1 rõ ràng.`,
    `3. QUAN TRỌNG: KHÔNG ép nâng cấp lên từ vựng học thuật C1–C2 hay thành ngữ phức tạp. Giữ câu gọn, dễ dùng lại.`,
    `4. Liệt kê 2–3 lỗi quan trọng nhất theo dạng: "Sai → Đúng (lý do ngắn)" để tôi đưa vào Sổ lỗi sai.`,
    '',
    `Đề bài: ${promptTopic}`,
    `Bài làm của tôi:`,
    userText.trim() || '(chưa nhập nội dung)'
  ].join('\n');
}
