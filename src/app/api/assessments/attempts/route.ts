import { NextRequest, NextResponse } from "next/server";
import { assessments, attempts } from "../store";

const MAX_ATTEMPTS = 3;



export async function GET() {
  return NextResponse.json({
    success: true,
    attempts
  });
}

export async function POST(request: NextRequest) {
  try {
    const { learner, assessmentId, answers } = await request.json();

    if (
      typeof learner !== "string" ||
      !learner.trim() ||
      !Number.isInteger(assessmentId) ||
      !Array.isArray(answers)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid submission." },
        { status: 400 }
      );
    }

    const assessment = assessments.find(a => a.id === assessmentId);

    if (!assessment) {
      return NextResponse.json(
        { success: false, message: "Assessment not found." },
        { status: 404 }
      );
    }

    if (
      answers.length !== assessment.questions.length ||
      !answers.every((a: any) =>
        Number.isInteger(a.questionId) &&
        Number.isInteger(a.selectedAnswer) &&
        assessment.questions.some(q =>
          q.id === a.questionId &&
          a.selectedAnswer >= 0 &&
          a.selectedAnswer < q.options.length
        )
      ) ||
      new Set(answers.map((a: any) => a.questionId)).size !== answers.length
    ) {
      return NextResponse.json(
        { success: false, message: "Please submit one valid answer per question." },
        { status: 400 }
      );
    }

    const learnerName = learner.trim();

    const previousAttempts = attempts.filter(
    (item) =>
        item.learner === learnerName &&
        item.assessmentId === Number(assessmentId)
    );

    if (previousAttempts.length >= MAX_ATTEMPTS) {
    return NextResponse.json(
        {
        success: false,
        message: "Maximum attempt limit reached.",
        maxAttempts: MAX_ATTEMPTS,
        attemptsUsed: previousAttempts.length,
        },
        { status: 403 }
    );
    }

    const score = assessment.questions.filter(question => {
      const answer = answers.find(
        (a: any) => a.questionId === question.id
      );
      return answer?.selectedAnswer === question.correctAnswer;
    }).length;

    const result = {
      id: Date.now(),
      learner: learner.trim(),
      assessmentId,
      score,
      totalMarks: assessment.totalMarks,
      percentage: Math.round((score / assessment.totalMarks) * 100),
      submittedAt: new Date().toISOString()
    };

    attempts.push(result);

    return NextResponse.json({
      success: true,
      message: "Assessment evaluated successfully.",
      result
    }, { status: 201 });

  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
