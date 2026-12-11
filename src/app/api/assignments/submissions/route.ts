import { NextResponse } from "next/server";
import { assignments, submissions } from "../store";

export async function GET() {
  return NextResponse.json({
    success: true,
    submissions,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assignmentId, learner, content } = body;

    const assignment = assignments.find(
      (item) => item.id === Number(assignmentId)
    );

    if (!assignment || !learner?.trim() || !content?.trim()) {
      return NextResponse.json(
        { success: false, message: "Invalid submission details" },
        { status: 400 }
      );
    }

    const existing = submissions.find(
      (item) =>
        item.assignmentId === assignment.id &&
        item.learner === learner.trim()
    );

    if (existing) {
      return NextResponse.json(
        { success: false, message: "Already submitted" },
        { status: 409 }
      );
    }

    const submission = {
      id: Date.now(),
      assignmentId: assignment.id,
      learner: learner.trim(),
      content: content.trim(),
      submittedAt: new Date().toISOString(),
      status: "Submitted" as const,
      marks: null,
      feedback: "",
    };

    submissions.push(submission);

    return NextResponse.json(
      { success: true, submission },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}

// Instructor evaluation
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { submissionId, marks, feedback } = body;

    const submission = submissions.find(
      (item) => item.id === Number(submissionId)
    );

    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found" },
        { status: 404 }
      );
    }

    const assignment = assignments.find(
      (item) => item.id === submission.assignmentId
    );

    if (
      !assignment ||
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > assignment.totalMarks ||
      typeof feedback !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid grading details" },
        { status: 400 }
      );
    }

    submission.marks = marks;
    submission.feedback = feedback.trim();
    submission.status = "Graded";

    return NextResponse.json({
      success: true,
      message: "Assignment graded successfully",
      submission,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
