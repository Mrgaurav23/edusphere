export type Certificate = {
  id: string;
  learner: string;
  courseId: number;
  courseTitle: string;
  issuedAt: string;
};

export const certificates: Certificate[] = [];