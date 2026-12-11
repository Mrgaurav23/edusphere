export type Course = {
  id: number;
  title: string;
  category: string;
  instructor: string;
  description: string;
  lessons: number;
  duration: string;
  price: number;
  enrolled: number;
  progress: number;
  status: "Published" | "Draft";
};

export const courses: Course[] = [
  {
    id: 1,
    title: "Complete React & Next.js",
    category: "Development",
    instructor: "Sarah Johnson",
    description: "Learn modern frontend development.",
    lessons: 24,
    duration: "12h 30m",
    price: 1999,
    enrolled: 120,
    progress: 75,
    status: "Published"
  },
  {
    id: 2,
    title: "UI/UX Design Masterclass",
    category: "Design",
    instructor: "Alex Morgan",
    description: "Master user interface and experience design.",
    lessons: 18,
    duration: "8h 20m",
    price: 1499,
    enrolled: 85,
    progress: 45,
    status: "Published"
  },
  {
    id: 3,
    title: "Python for Beginners",
    category: "Programming",
    instructor: "David Smith",
    description: "Learn Python programming from scratch.",
    lessons: 30,
    duration: "15h 10m",
    price: 999,
    enrolled: 200,
    progress: 90,
    status: "Published"
  }
];
