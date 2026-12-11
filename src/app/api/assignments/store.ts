export type Assignment = {
  id: number;
  courseId: number;
  title: string;
  description: string;
  totalMarks: number;
  dueDate: string;
};

export type Submission = {
  id: number;
  assignmentId: number;
  learner: string;
  content: string;
  submittedAt: string;
  status: "Submitted" | "Graded";
  marks: number | null;
  feedback: string;
};

export const assignments: Assignment[] = [
  {
    id: 1,
    courseId: 1,
    title: "React Components Assignment",
    description: "Create reusable React components.",
    totalMarks: 100,
    dueDate: "2026-12-25",
  },
];

export const submissions: Submission[] = [];