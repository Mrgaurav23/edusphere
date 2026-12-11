import { NextResponse } from "next/server";
import { certificates } from "./store";
import { courses } from "../courses/store";
import { enrollments } from "../enrollments/store";
import { progressRecords } from "../progress/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const learner = searchParams.get("learner");

  const result = learner
    ? certificates.filter((item) => item.learner === learner)
    : certificates;

  return NextResponse.json({ success: true, certificates: result });
}

export async function POST(request: Request) {
  try {
    const { learner, courseId } = await request.json();
    const id = Number(courseId);

    if (!learner?.trim() || !Number.isInteger(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid details" },
        { status: 400 }
      );
    }

    const course = courses.find((item) => item.id === id);

    const enrollment = enrollments.find(
      (item) => item.courseId === id && item.learner === learner.trim()
    );

    const progress = progressRecords.find(
      (item) => item.courseId === id && item.learner === learner.trim()
    );

    if (
      !course ||
      !enrollment ||
      enrollment.status !== "Completed" ||
      !progress ||
      progress.percentage < 100
    ) {
      return NextResponse.json(
        { success: false, message: "Course completion required" },
        { status: 403 }
      );
    }

    const existing = certificates.find(
      (item) => item.courseId === id && item.learner === learner.trim()
    );

    if (existing) {
      return NextResponse.json({ success: true, certificate: existing });
    }

    const certificate = {
      id: `EDU-${Date.now()}`,
      learner: learner.trim(),
      courseId: id,
      courseTitle: course.title,
      issuedAt: new Date().toISOString(),
    };

    certificates.push(certificate);

    return NextResponse.json(
      { success: true, certificate },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}