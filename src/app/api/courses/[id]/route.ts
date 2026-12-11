import { NextResponse } from "next/server";
import { courses } from "../store";

type Context = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: Context) {
  const { id } = await context.params;
  const index = courses.findIndex(c => c.id === Number(id));

  if (index === -1) {
    return NextResponse.json(
      { success: false, message: "Course not found" },
      { status: 404 }
    );
  }

  const deleted = courses.splice(index, 1)[0];

  return NextResponse.json({
    success: true,
    message: "Course deleted successfully",
    course: deleted
  });
}

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const course = courses.find(c => c.id === Number(id));

  if (!course) {
    return NextResponse.json(
      { success: false, message: "Course not found" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const allowed = ["title", "category", "instructor", "description", "lessons", "duration", "price", "status"];

    for (const key of allowed) {
      if (body[key] !== undefined) {
        (course as any)[key] = body[key];
      }
    }

    return NextResponse.json({
      success: true,
      message: "Course updated successfully",
      course
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body" },
      { status: 400 }
    );
  }
}
