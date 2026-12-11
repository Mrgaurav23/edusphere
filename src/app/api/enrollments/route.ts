import { NextRequest, NextResponse } from "next/server";
import { enrollments } from "./store";
import { courses } from "../courses/store";

export async function GET() {
  return NextResponse.json({
    success: true,
    total: enrollments.length,
    enrollments
  });
}

export async function POST(request: NextRequest) {
  try {
    const { learner, courseId } = await request.json();

    if (
      typeof learner !== "string" ||
      !learner.trim() ||
      !Number.isInteger(courseId)
    ) {
      return NextResponse.json(
        { success: false, message: "Valid learner and courseId are required." },
        { status: 400 }
      );
    }

    const course = courses.find(c => c.id === courseId);

    if (!course) {
      return NextResponse.json(
        { success: false, message: "Course not found." },
        { status: 404 }
      );
    }

    const alreadyEnrolled = enrollments.some(
      e => e.learner === learner.trim() && e.courseId === courseId
    );

    if (alreadyEnrolled) {
      return NextResponse.json(
        { success: false, message: "Already enrolled in this course." },
        { status: 409 }
      );
    }

    const enrollment = {
      id: Date.now(),
      learner: learner.trim(),
      courseId,
      enrolledAt: new Date().toISOString(),
      status: "Active" as const
    };

    enrollments.push(enrollment);
    course.enrolled += 1;

    return NextResponse.json(
      { success: true, enrollment },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
