export type LearningProgress = {
  id: number;
  learner: string;
  courseId: number;
  completedLessons: number[];
  percentage: number;
  updatedAt: string;
};

export const progressRecords: LearningProgress[] = [];
