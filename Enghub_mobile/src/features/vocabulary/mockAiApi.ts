import { VocabularyWord } from './api';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateWordContext = async (word: string, meaning: string): Promise<string> => {
  await delay(1500); // Giả lập độ trễ AI
  return `Đây là một đoạn hội thoại thực tế được AI tạo ra để giúp bạn hiểu cách dùng từ "${word}":

A: Have you heard about the new **${word}** we just received?
B: Yes, it's a great opportunity for us. I think this **${word}** will change how we work.
A: I agree. We need to make the most of this **${word}** (${meaning}).

*Lời khuyên AI: Đừng chỉ học nghĩa "${meaning}", hãy nhớ cách dùng từ này trong ngữ cảnh thảo luận về một cơ hội hoặc lợi thế mới nhé!*`;
};

export const generateTopicStory = async (words: VocabularyWord[]): Promise<string> => {
  await delay(2000); // Giả lập độ trễ AI
  
  const wordList = words.map(w => w.word).join(', ');
  
  return `Ngày xửa ngày xưa, tại một văn phòng bận rộn, mọi người đang cố gắng hoàn thành công việc.
Trong câu chuyện này, chúng ta sẽ bắt gặp các từ vựng: ${wordList}.

"We need to optimize our workflow," the manager said. 
Everyone knew that understanding these words would lead to success. 
(Truyện chêm AI giúp bạn ghi nhớ bằng cách liên kết các từ vựng trong cùng một ngữ cảnh cụ thể).`;
};
