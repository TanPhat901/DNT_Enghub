import { useState, useEffect } from 'react';
import { getReadingLessons, getReadingLessonDetail, ReadingLesson } from './api';

export function useReadingLessons() {
  const [lessons, setLessons] = useState<ReadingLesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        setIsLoading(true);
        const mockLessons = [
          { id: 1, title_vi: 'Thư mời họp', title: 'Meeting Invitation', difficulty: 'Easy', reading_type: 'SINGLE' },
          { id: 2, title_vi: 'Quảng cáo sản phẩm', title: 'Product Advertisement', difficulty: 'Medium', reading_type: 'DOUBLE' },
          { id: 3, title_vi: 'Trao đổi qua Email', title: 'Email Thread', difficulty: 'Hard', reading_type: 'TRIPLE' },
        ];
        try {
          const data = await getReadingLessons();
          setLessons(data.length > 0 ? data : mockLessons);
        } catch (e) {
          setLessons(mockLessons);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchLessons();
  }, []);

  return { lessons, isLoading };
}

export function useReadingDetail(lessonId: number) {
  const [lesson, setLesson] = useState<ReadingLesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setIsLoading(true);
        try {
          const data = await getReadingLessonDetail(lessonId);
          setLesson(data);
        } catch (e) {
          setLesson({
            id: lessonId,
            title_vi: 'Thư mời họp',
            title: 'Meeting Invitation',
            difficulty: 'Easy',
            reading_type: 'SINGLE',
            test_title: 'TOEIC Test 1',
            passages: [
              {
                id: 1,
                content_en: 'Dear team,\nPlease join us for the weekly all-hands meeting this Friday at 10 AM in the main conference room. We will discuss the Q3 roadmap and new feature releases.\nBest regards,\nManagement',
                content_vi: 'Gửi nhóm,\nVui lòng tham gia cuộc họp toàn thể hàng tuần vào thứ Sáu tuần này lúc 10 giờ sáng tại phòng hội nghị chính. Chúng ta sẽ thảo luận về lộ trình Q3 và các đợt phát hành tính năng mới.\nTrân trọng,\nBan quản lý'
              }
            ],
            vocabulary_hints: [
              { id: 1, word: 'all-hands', meaning_vi: 'toàn thể nhân viên', part_of_speech: 'adj' },
              { id: 2, word: 'roadmap', meaning_vi: 'lộ trình', part_of_speech: 'n' },
            ]
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    if (lessonId) {
      fetchDetail();
    }
  }, [lessonId]);

  return { lesson, isLoading };
}
