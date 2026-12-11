import { NextRequest, NextResponse } from "next/server";
import { progressRecords } from "./store";
import { enrollments } from "../enrollments/store";
import { courses } from "../courses/store";

export async function GET() {
  return NextResponse.json({
    success: true,
    progress: progressRecords
  });
}

export async function POST(request: NextRequest) {
  try {
    const { learner, courseId, lessonId } = await request.json();

    if (
      typeof learner !== "string" ||
      !learner.trim() ||
      !Number.isInteger(courseId) ||
      !Number.isInteger(lessonId) ||
      lessonId <= 0
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid progress details." },
        { status: 400 }
      );
    }

    const enrolled = enrollments.some(
      e => e.learner === learner.trim() && e.courseId === courseId
    );

    if (!enrolled) {
      return NextResponse.json(
        { success: false, message: "Please enroll in this course first." },
        { status: 403 }
      );
    }

    const course = courses.find(c => c.id === courseId);

    if (!course || lessonId > course.lessons) {
      return NextResponse.json(
        { success: false, message: "Invalid course or lesson." },
        { status: 404 }
      );
    }

    let record = progressRecords.find(
      p => p.learner === learner.trim() && p.courseId === courseId
    );

    if (!record) {
      record = {
        id: Date.now(),
        learner: learner.trim(),
        courseId,
        completedLessons: [],
        percentage: 0,
        updatedAt: new Date().toISOString()
      };
      progressRecords.push(record);
    }

    if (!record.completedLessons.includes(lessonId)) {
      record.completedLessons.push(lessonId);
    }

    record.percentage = Math.round(
      (record.completedLessons.length / course.lessons) * 100
    );
    record.updatedAt = new Date().toISOString();

    if (record.percentage === 100) {
      const enrollment = enrollments.find(
        e => e.learner === learner.trim() && e.courseId === courseId
      );
      if (enrollment) enrollment.status = "Completed";
    }

    return NextResponse.json({
      success: true,
      message: "Learning progress updated.",
      progress: record
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
