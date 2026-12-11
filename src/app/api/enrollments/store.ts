
export type Enrollment = {
  id: number;
  learner: string;
  courseId: number;
  enrolledAt: string;
  status: "Active" | "Completed";
};

export const enrollments: Enrollment[] = [];
