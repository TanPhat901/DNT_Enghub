import { WritingTopic, TranslationSentence } from './types';

export const mockWritingTopics: WritingTopic[] = [
  {
    id: 't1',
    title: 'Phàn nàn về dịch vụ nhà hàng',
    situation: 'Bạn vừa ăn tối tại một nhà hàng và nhận được dịch vụ rất tệ. Thức ăn nguội và phục vụ chậm.',
    requirement: 'Viết một email gửi cho quản lý nhà hàng để phàn nàn về trải nghiệm của bạn và yêu cầu giải quyết.',
    wordCount: 150,
    difficulty: 'Medium',
    category: 'Email',
    suggestedVocabulary: ['disappointed', 'unacceptable', 'slow service', 'cold food', 'refund', 'compensation'],
    suggestedStructures: ['I am writing to express my dissatisfaction with...', 'I would appreciate it if you could...']
  },
  {
    id: 't2',
    title: 'Xin nghỉ phép',
    situation: 'Bạn cần xin nghỉ phép 3 ngày vào tuần tới vì lý do gia đình.',
    requirement: 'Viết email cho sếp của bạn để trình bày lý do và bàn giao công việc.',
    wordCount: 100,
    difficulty: 'Easy',
    category: 'Công việc',
    suggestedVocabulary: ['leave of absence', 'family emergency', 'hand over', 'in my absence'],
    suggestedStructures: ['I would like to request a leave of absence for...', 'During my absence, [Name] will handle...']
  },
  {
    id: 't3',
    title: 'Ý kiến về làm việc từ xa',
    situation: 'Nhiều công ty đang chuyển sang mô hình làm việc từ xa hoàn toàn.',
    requirement: 'Viết một bài luận nêu ý kiến cá nhân của bạn về lợi ích và bất lợi của việc làm việc từ xa.',
    wordCount: 200,
    difficulty: 'Hard',
    category: 'Ý kiến cá nhân',
    suggestedVocabulary: ['remote work', 'productivity', 'work-life balance', 'isolation', 'communication barriers'],
    suggestedStructures: ['On the one hand...', 'On the other hand...', 'In my opinion...']
  }
];

export const mockTranslationViToEn: TranslationSentence[] = [
  {
    id: 'tr1',
    text: 'Chúng tôi rất tiếc phải thông báo rằng chuyến bay của bạn đã bị hủy do thời tiết xấu.',
    language: 'vi',
    difficulty: 'Medium'
  },
  {
    id: 'tr3',
    text: 'Mặc dù dự án gặp nhiều khó khăn trong giai đoạn đầu, nhóm chúng tôi đã hoàn thành nó đúng hạn.',
    language: 'vi',
    difficulty: 'Hard'
  },
  {
    id: 'tr5',
    text: 'Xin vui lòng gửi cho tôi báo cáo tài chính chậm nhất là vào chiều thứ Sáu.',
    language: 'vi',
    difficulty: 'Easy'
  }
];

export const mockTranslationEnToVi: TranslationSentence[] = [
  {
    id: 'tr2',
    text: 'Please review the attached document and provide your feedback by Friday.',
    language: 'en',
    difficulty: 'Easy'
  },
  {
    id: 'tr4',
    text: 'The company is planning to expand its operations into the Asian market next year.',
    language: 'en',
    difficulty: 'Medium'
  },
  {
    id: 'tr6',
    text: 'Despite the challenging economic climate, our sales have seen a significant increase this quarter.',
    language: 'en',
    difficulty: 'Hard'
  }
];
