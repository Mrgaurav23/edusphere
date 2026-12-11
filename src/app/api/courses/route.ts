import { NextRequest, NextResponse } from "next/server";
import { courses } from "./store";

export async function GET() {
  return NextResponse.json({
    success: true,
    total: courses.length,
    courses
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { title, category, instructor, description, lessons, duration, price } = body;

    if (
      !title?.trim() ||
      !category?.trim() ||
      !instructor?.trim() ||
      !description?.trim() ||
      !Number.isInteger(lessons) ||
      lessons <= 0 ||
      !duration?.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid course details." },
        { status: 400 }
      );
    }

    const course = {
      id: Date.now(),
      title: title.trim(),
      category: category.trim(),
      instructor: instructor.trim(),
      description: description.trim(),
      lessons,
      duration: duration.trim(),
      price,
      enrolled: 0,
      progress: 0,
      status: "Published" as const
    };

    courses.push(course);

    return NextResponse.json(
      { success: true, message: "Course created successfully", course },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 }
    );
  }
}
