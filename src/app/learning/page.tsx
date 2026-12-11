 "use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock3,
  GraduationCap,
  PlayCircle,
  RefreshCw,
} from "lucide-react";

type Lesson = {
  id: number | string;
  title?: string;
  name?: string;
  duration?: string;
  description?: string;
};

type Course = {
  id: number | string;
  title: string;
  description?: string;
  instructor?: string;
  lessons?: Lesson[] | number;
  duration?: string;
};

type Enrollment = {
  id?: number | string;
  learner: string;
  courseId: number | string;
  status?: string;
};

type ProgressRecord = {
  learner: string;
  courseId: number | string;
  completedLessons?: (number | string)[];
  percentage?: number;
};

const LEARNER = "Deepak";

export default function LearningPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progressRecords, setProgressRecords] = useState<ProgressRecord[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [busyLesson, setBusyLesson] = useState<string>("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadLearningData() {
    setLoading(true);
    setError("");
    try {
      const [courseRes, enrollmentRes, progressRes] = await Promise.all([
        fetch("/api/courses", { cache: "no-store" }),
        fetch("/api/enrollments", { cache: "no-store" }),
        fetch("/api/progress", { cache: "no-store" }),
      ]);

      if (!courseRes.ok || !enrollmentRes.ok || !progressRes.ok) {
        throw new Error("Learning data load nahi ho paya. APIs check karein.");
      }

      const [courseData, enrollmentData, progressData] = await Promise.all([
        courseRes.json(),
        enrollmentRes.json(),
        progressRes.json(),
      ]);

      const courseList = Array.isArray(courseData)
        ? courseData
        : courseData.courses || courseData.data || [];
      const enrollmentList = Array.isArray(enrollmentData)
        ? enrollmentData
        : enrollmentData.enrollments || enrollmentData.data || [];
      const progressList = Array.isArray(progressData)
        ? progressData
        : progressData.progress || progressData.records || progressData.data || [];

      setCourses(courseList);
      setEnrollments(enrollmentList);
      setProgressRecords(progressList);

      const myEnrollments = enrollmentList.filter(
        (item: Enrollment) => item.learner === LEARNER
      );
      if (!selectedCourseId && myEnrollments.length) {
        setSelectedCourseId(String(myEnrollments[0].courseId));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLearningData();
    // Initial page load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const myEnrollments = useMemo(
    () => enrollments.filter((item) => item.learner === LEARNER),
    [enrollments]
  );

  const enrolledCourses = useMemo(
    () =>
      myEnrollments
        .map((enrollment) =>
          courses.find((course) => String(course.id) === String(enrollment.courseId))
        )
        .filter((course): course is Course => Boolean(course)),
    [myEnrollments, courses]
  );

  const selectedCourse = enrolledCourses.find(
    (course) => String(course.id) === selectedCourseId
  );

  const lessonList: Lesson[] =
    selectedCourse && Array.isArray(selectedCourse.lessons)
      ? selectedCourse.lessons.map((lesson, index) =>
          typeof lesson === "string"
            ? { id: index + 1, title: lesson }
            : lesson
        )
      : [];

  const currentProgress = progressRecords.find(
    (record) =>
      record.learner === LEARNER &&
      String(record.courseId) === String(selectedCourseId)
  );

  const completedLessons = currentProgress?.completedLessons || [];
  const percentage =
    currentProgress?.percentage ??
    (lessonList.length
      ? Math.round(
          (completedLessons.length / lessonList.length) * 100
        )
      : 0);

  async function markLessonComplete(lessonId: number | string) {
    if (!selectedCourse) return;
    const key = `${selectedCourse.id}-${lessonId}`;
    setBusyLesson(key);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learner: LEARNER,
          courseId: selectedCourse.id,
          lessonId,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Progress update failed.");
      }

      setMessage("Lesson completed! Learning progress update ho gaya.");
      await loadLearningData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Progress update failed.");
    } finally {
      setBusyLesson("");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600">
            <ArrowLeft size={18} /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-2 font-bold text-indigo-700">
            <GraduationCap size={22} /> EduSphere
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">Learning workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">My Learning</h1>
            <p className="mt-2 text-slate-500">Continue your enrolled courses and track lesson completion.</p>
          </div>
          <button
            onClick={loadLearningData}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
        {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading your learning workspace...</div>
        ) : enrolledCourses.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <BookOpen className="mx-auto text-indigo-500" size={38} />
            <h2 className="mt-4 text-xl font-bold">No enrolled courses found</h2>
            <p className="mt-2 text-slate-500">Dashboard se kisi course mein enroll karke yahan lessons access karein.</p>
            <Link href="/" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700">Browse Courses</Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="mb-3 font-bold">Enrolled Courses</h2>
              <div className="space-y-2">
                {enrolledCourses.map((course) => {
                  const active = String(course.id) === selectedCourseId;
                  const record = progressRecords.find(
                    (item) =>
                      item.learner === LEARNER &&
                      String(item.courseId) === String(course.id)
                  );
                  return (
                    <button
                      key={course.id}
                      onClick={() => setSelectedCourseId(String(course.id))}
                      className={`w-full rounded-xl border p-3 text-left transition ${active ? "border-indigo-300 bg-indigo-50" : "border-slate-100 hover:bg-slate-50"}`}
                    >
                      <span className="block font-semibold">{course.title}</span>
                      <span className="mt-1 block text-xs text-slate-500">{record?.percentage ?? 0}% completed</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="space-y-5">
              {selectedCourse && (
                <>
                  <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-700 p-6 text-white">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm text-indigo-100">Currently selected course</p>
                        <h2 className="mt-2 text-2xl font-bold">{selectedCourse.title}</h2>
                        <p className="mt-2 max-w-2xl text-sm text-indigo-100">{selectedCourse.description || "Continue with your course lessons."}</p>
                      </div>
                      <BookOpen className="shrink-0 text-indigo-100" size={30} />
                    </div>
                    <div className="mt-6">
                      <div className="mb-2 flex justify-between text-sm">
                        <span>Overall progress</span>
                        <span className="font-bold">{percentage}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
                        <div className="h-full rounded-full bg-white transition-all" style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-lg font-bold">Course Lessons</h3>
                      <span className="text-sm text-slate-500">{completedLessons.length}/{lessonList.length} completed</span>
                    </div>

                    {lessonList.length === 0 ? (
                      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">Is course ke lesson records available format mein nahi mile. Course API ke lessons field ko check karein.</p>
                    ) : (
                      <div className="space-y-3">
                        {lessonList.map((lesson, index) => {
                          const lessonId = lesson.id ?? index + 1;
                          const done = completedLessons.some((id) => String(id) === String(lessonId));
                          const busy = busyLesson === `${selectedCourse.id}-${lessonId}`;
                          return (
                            <div key={String(lessonId)} className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex items-start gap-3">
                                <div className={`mt-0.5 rounded-lg p-2 ${done ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`}>
                                  {done ? <CheckCircle2 size={20} /> : <PlayCircle size={20} />}
                                </div>
                                <div>
                                  <p className="font-semibold">{lesson.title || lesson.name || `Lesson ${index + 1}`}</p>
                                  {lesson.description && <p className="mt-1 text-sm text-slate-500">{lesson.description}</p>}
                                  {lesson.duration && <p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock3 size={12} /> {lesson.duration}</p>}
                                </div>
                              </div>
                              <button
                                disabled={done || busy}
                                onClick={() => markLessonComplete(lessonId)}
                                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${done ? "cursor-default bg-emerald-50 text-emerald-700" : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"}`}
                              >
                                {done ? <><CheckCircle2 size={16} /> Completed</> : busy ? "Saving..." : <><Circle size={16} /> Mark Complete</>}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
