import { NextResponse } from "next/server";

import { courses } from "../courses/store";
import { enrollments } from "../enrollments/store";
import { progressRecords } from "../progress/store";
import { attempts } from "../assessments/store";
import { assignments, submissions } from "../assignments/store";
import { certificates } from "../certificates/store";

export async function GET() {
  try {
    const totalLearners = new Set(
      enrollments.map((item) => item.learner)
    ).size;

    const completedEnrollments = enrollments.filter(
      (item) => item.status === "Completed"
    ).length;

    const activeEnrollments = enrollments.filter(
      (item) => item.status !== "Completed"
    ).length;

    const averageProgress =
      progressRecords.length > 0
        ? Math.round(
            progressRecords.reduce(
              (total, item) => total + item.percentage,
              0
            ) / progressRecords.length
          )
        : 0;

    const courseAnalytics = courses.map((course) => {
      const courseEnrollments = enrollments.filter(
        (item) => item.courseId === course.id
      );

      const courseProgress = progressRecords.filter(
        (item) => item.courseId === course.id
      );

      return {
        courseId: course.id,
        courseTitle: course.title,
        totalEnrollments: courseEnrollments.length,
        completedLearners: courseEnrollments.filter(
          (item) => item.status === "Completed"
        ).length,
        averageProgress:
          courseProgress.length > 0
            ? Math.round(
                courseProgress.reduce(
                  (sum, item) => sum + item.percentage,
                  0
                ) / courseProgress.length
              )
            : 0,
      };
    });

    return NextResponse.json({
      success: true,
      overview: {
        totalCourses: courses.length,
        totalLearners,
        totalEnrollments: enrollments.length,
        activeEnrollments,
        completedEnrollments,
        averageProgress,
        totalAssessments: attempts.length,
        totalAssignments: assignments.length,
        totalSubmissions: submissions.length,
        totalCertificates: certificates.length,
      },
      courseAnalytics,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate analytics",
      },
      { status: 500 }
    );
  }
}