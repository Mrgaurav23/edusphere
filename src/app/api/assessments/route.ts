import { NextRequest, NextResponse } from "next/server";
import { assessments } from "./store";

export async function GET() {
  const safeAssessments = assessments.map(({ id, courseId, title, questions, totalMarks }) => ({
    id,
    courseId,
    title,
    totalMarks,
    questions: questions.map(({ correctAnswer, ...question }) => question)
  }));

  return NextResponse.json({
    success: true,
    assessments: safeAssessments
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { courseId, title, questions } = body;

    if (
      !Number.isInteger(courseId) ||
      typeof title !== "string" ||
      !title.trim() ||
      !Array.isArray(questions) ||
      questions.length === 0
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid assessment details." },
        { status: 400 }
      );
    }

    const valid = questions.every((q: any) =>
      typeof q.question === "string" &&
      q.question.trim() &&
      Array.isArray(q.options) &&
      q.options.length >= 2 &&
      q.options.every((o: any) => typeof o === "string" && o.trim()) &&
      Number.isInteger(q.correctAnswer) &&
      q.correctAnswer >= 0 &&
      q.correctAnswer < q.options.length
    );

    if (!valid) {
      return NextResponse.json(
        { success: false, message: "Invalid question format." },
        { status: 400 }
      );
    }

    const assessment = {
      id: Date.now(),
      courseId,
      title: title.trim(),
      questions: questions.map((q: any, index: number) => ({
        id: index + 1,
        question: q.question.trim(),
        options: q.options,
        correctAnswer: q.correctAnswer
      })),
      totalMarks: questions.length
    };

    assessments.push(assessment);

    return NextResponse.json(
      { success: true, assessment },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
