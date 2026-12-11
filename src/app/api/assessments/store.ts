export type Question = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
};

export type Assessment = {
  id: number;
  courseId: number;
  title: string;
  questions: Question[];
  totalMarks: number;
};

export const assessments: Assessment[] = [
  {
    id: 1,
    courseId: 1,
    title: "React Fundamentals Quiz",
    totalMarks: 3,
    questions: [
      {
        id: 1,
        question: "What is React?",
        options: ["Database", "JavaScript Library", "Operating System", "Browser"],
        correctAnswer: 1
      },
      {
        id: 2,
        question: "Which hook manages component state?",
        options: ["useEffect", "useRef", "useState", "useMemo"],
        correctAnswer: 2
      },
      {
        id: 3,
        question: "What is JSX?",
        options: ["JavaScript XML", "JSON Extension", "Java Syntax", "CSS Framework"],
        correctAnswer: 0
      }
    ]
  }
];

export type Attempt = {
  id: number;
  learner: string;
  assessmentId: number;
  score: number;
  totalMarks: number;
  percentage: number;
  submittedAt: string;
};

export const attempts: Attempt[] = [];
