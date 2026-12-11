"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Users,
  GraduationCap,
  Award,
  ClipboardList,
  TrendingUp,
} from "lucide-react";

type AnalyticsData = {
  overview: {
    totalCourses: number;
    totalLearners: number;
    totalEnrollments: number;
    activeEnrollments: number;
    completedEnrollments: number;
    averageProgress: number;
    totalAssessments: number;
    totalAssignments: number;
    totalSubmissions: number;
    totalCertificates: number;
  };
  courseAnalytics: {
    courseId: number;
    courseTitle: string;
    totalEnrollments: number;
    completedLearners: number;
    averageProgress: number;
  }[];
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load analytics");
        return res.json();
      })
      .then((result) => {
        if (!result.success) throw new Error("Analytics unavailable");
        setData(result);
      })
      .catch(() => setError("Analytics data could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const cards = data
    ? [
        { label: "Total Courses", value: data.overview.totalCourses, icon: BookOpen },
        { label: "Total Learners", value: data.overview.totalLearners, icon: Users },
        { label: "Enrollments", value: data.overview.totalEnrollments, icon: GraduationCap },
        { label: "Certificates", value: data.overview.totalCertificates, icon: Award },
        { label: "Assessments", value: data.overview.totalAssessments, icon: ClipboardList },
        { label: "Average Progress", value: `${data.overview.averageProgress}%`, icon: TrendingUp },
      ]
    : [];

  if (loading) {
    return <main className="min-h-screen bg-slate-50 p-8">Loading analytics...</main>;
  }

  if (error || !data) {
    return <main className="min-h-screen bg-slate-50 p-8 text-red-600">{error}</main>;
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            EduSphere Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Learning Analytics
          </h1>
          <p className="mt-2 text-slate-500">
            Monitor courses, learner engagement and academic progress.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{card.label}</p>
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <Icon size={21} />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Enrollment Overview</h2>
            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">Active Enrollments</span>
                  <strong>{data.overview.activeEnrollments}</strong>
                </div>
                <div className="h-3 rounded-full bg-slate-100">
                  <div
                    className="h-3 rounded-full bg-indigo-600"
                    style={{
                      width: `${data.overview.totalEnrollments
                        ? (data.overview.activeEnrollments / data.overview.totalEnrollments) * 100
                        : 0}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600">Completed Enrollments</span>
                  <strong>{data.overview.completedEnrollments}</strong>
                </div>
                <div className="h-3 rounded-full bg-slate-100">
                  <div
                    className="h-3 rounded-full bg-emerald-500"
                    style={{
                      width: `${data.overview.totalEnrollments
                        ? (data.overview.completedEnrollments / data.overview.totalEnrollments) * 100
                        : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Learning Activity</h2>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Assignments</p>
                <p className="mt-2 text-2xl font-bold">{data.overview.totalAssignments}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Submissions</p>
                <p className="mt-2 text-2xl font-bold">{data.overview.totalSubmissions}</p>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-bold text-slate-900">Course Performance</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-3">Course</th>
                  <th className="p-3">Enrollments</th>
                  <th className="p-3">Completed</th>
                  <th className="p-3">Avg. Progress</th>
                </tr>
              </thead>
              <tbody>
                {data.courseAnalytics.map((course) => (
                  <tr key={course.courseId} className="border-b last:border-0">
                    <td className="p-3 font-medium text-slate-800">{course.courseTitle}</td>
                    <td className="p-3">{course.totalEnrollments}</td>
                    <td className="p-3">{course.completedLearners}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-24 rounded-full bg-slate-100">
                          <div
                            className="h-2 rounded-full bg-indigo-600"
                            style={{ width: `${course.averageProgress}%` }}
                          />
                        </div>
                        <span>{course.averageProgress}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
