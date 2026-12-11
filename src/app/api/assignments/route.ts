import { NextResponse } from "next/server";
import { assignments } from "./store";

export async function GET() {
  return NextResponse.json({ success: true, assignments });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { courseId, title, description, totalMarks, dueDate } = body;

    if (
      !courseId ||
      !title?.trim() ||
      !description?.trim() ||
      !Number.isFinite(totalMarks) ||
      totalMarks <= 0 ||
      !dueDate
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid assignment details" },
        { status: 400 }
      );
    }

    const assignment = {
      id: Date.now(),
      courseId: Number(courseId),
      title: title.trim(),
      description: description.trim(),
      totalMarks,
      dueDate,
    };

    assignments.push(assignment);

    return NextResponse.json(
      { success: true, assignment },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}