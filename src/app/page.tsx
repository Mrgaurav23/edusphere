"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, BookOpen, ClipboardCheck, Award, Settings, Search,
  Bell, Menu, PlusCircle, GraduationCap, TrendingUp, RefreshCw,
  PlayCircle, Clock, CheckCircle2, AlertCircle, FileText, BarChart3, X
} from "lucide-react";
import Link from "next/link";

type Course = {
  id: number; title: string; category: string; instructor: string;
  description?: string; lessons: unknown[] | number; duration: string;
  price?: number; enrolled?: number;
};
type Enrollment = { id?: number; learner: string; courseId: number; status?: string };
type Assessment = { id: number; courseId?: number; title: string; questions?: unknown[]; totalMarks?: number; duration?: number };
type Assignment = { id: number; courseId: number; title: string; description: string; totalMarks: number; dueDate: string };
type Certificate = { id: string; learner: string; courseId: number; courseTitle: string; issuedAt: string };
type ApiResult<T> = {
  success?: boolean; message?: string; courses?: T[]; enrollments?: T[];
  assessments?: T[]; assignments?: T[]; certificates?: T[];
  overview?: Record<string, number>;
  courseAnalytics?: { courseId: number; courseTitle: string; totalEnrollments: number; completedLearners: number; averageProgress: number }[];
};

const LEARNER = "Deepak";
const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "My Courses", icon: BookOpen, href: "/learning" },
  { name: "Assessments", icon: ClipboardCheck, href: "/assessments" },
  { name: "Assignments", icon: FileText, href: "/assignments" },
  { name: "Certificates", icon: Award },
  { name: "Analytics", icon: BarChart3, href: "/analytics" },
  { name: "Settings", icon: Settings },
];
const categoryStyles: Record<string, string> = {
  Development: "bg-blue-100 text-blue-700", Design: "bg-purple-100 text-purple-700",
  Programming: "bg-amber-100 text-amber-700",
};
const categoryIcons: Record<string, string> = { Development: "⚛️", Design: "🎨", Programming: "🐍" };

async function readApi<T>(url: string): Promise<ApiResult<T>> {
  const response = await fetch(url, { cache: "no-store" });
  const result = await response.json();
  if (!response.ok || result.success === false) throw new Error(result.message || `Request failed: ${response.status}`);
  return result;
}

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [role, setRole] = useState("Learner");
  const [query, setQuery] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [analytics, setAnalytics] = useState<ApiResult<never> | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyCourse, setBusyCourse] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [c, e, a, assignmentsResult, cert, stats] = await Promise.all([
        readApi<Course>("/api/courses"),
        readApi<Enrollment>("/api/enrollments"),
        readApi<Assessment>("/api/assessments"),
        readApi<Assignment>("/api/assignments"),
        readApi<Certificate>(`/api/certificates?learner=${encodeURIComponent(LEARNER)}`),
        readApi<never>("/api/analytics"),
      ]);
      setCourses(c.courses || []);
      setEnrollments(e.enrollments || []);
      setAssessments(a.assessments || []);
      setAssignments(assignmentsResult.assignments || []);
      setCertificates(cert.certificates || []);
      setAnalytics(stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const enrolledCourseIds = useMemo(
    () => new Set(enrollments.filter((item) => item.learner === LEARNER).map((item) => item.courseId)),
    [enrollments]
  );
  const filteredCourses = useMemo(
    () => courses.filter((course) => `${course.title} ${course.category} ${course.instructor}`.toLowerCase().includes(query.toLowerCase())),
    [courses, query]
  );
  const myCourses = courses.filter((course) => enrolledCourseIds.has(course.id));
  const overview = analytics?.overview || {};
  const courseAnalytics = analytics?.courseAnalytics || [];

  async function enrollInCourse(courseId: number) {
    setBusyCourse(courseId); setNotice(""); setError("");
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learner: LEARNER, courseId }),
      });
      const result = await response.json();
      if (!response.ok || result.success === false) throw new Error(result.message || "Enrollment failed.");
      setNotice("Course enrollment successful.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not enroll in course.");
    } finally { setBusyCourse(null); }
  }

  function renderCourseCard(course: Course) {
    const isEnrolled = enrolledCourseIds.has(course.id);
    const lessonCount = Array.isArray(course.lessons) ? course.lessons.length : Number(course.lessons || 0);
    return (
      <article key={course.id} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md">
        <div className="flex h-32 items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 text-6xl">{categoryIcons[course.category] || "📚"}</div>
        <div className="p-5">
          <span className={`rounded-full px-3 py-1 text-xs ${categoryStyles[course.category] || "bg-slate-100 text-slate-700"}`}>{course.category || "General"}</span>
          <h3 className="mt-3 text-lg font-bold text-slate-900">{course.title}</h3>
          <p className="mt-1 text-sm text-slate-400">By {course.instructor}</p>
          {course.description && <p className="mt-3 line-clamp-2 text-sm text-slate-500">{course.description}</p>}
          <div className="mt-4 flex gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1"><BookOpen size={14} />{lessonCount} lessons</span>
            <span className="flex items-center gap-1"><Clock size={14} />{course.duration}</span>
          </div>
          <div className="mt-5">
            {isEnrolled
              ? <span className="flex items-center gap-1 text-sm font-semibold text-emerald-600"><CheckCircle2 size={16} /> Enrolled</span>
              : <button disabled={busyCourse === course.id} onClick={() => void enrollInCourse(course.id)} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{busyCourse === course.id ? "Enrolling..." : "Enroll now"}</button>}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <aside className={`${mobileMenu ? "flex" : "hidden"} fixed inset-y-0 left-0 z-30 w-64 flex-col border-r border-slate-200 bg-white p-6 md:flex`}>
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white"><GraduationCap size={25} /></div>
          <div><h1 className="text-xl font-bold">EduSphere</h1><p className="text-xs text-slate-400">Learning Platform</p></div>
          <button className="ml-auto md:hidden" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X /></button>
        </div>
        <p className="mb-4 text-xs font-semibold uppercase text-slate-400">Workspace</p>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = active === item.name;

            const classes = `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
              isActive
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                : "text-slate-500 hover:bg-slate-100"
            }`;

            return item.href ? (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => {
                  setActive(item.name);
                  setMobileMenu(false);
                }}
                className={classes}
              >
                <item.icon size={19} />
                {item.name}
              </Link>
            ) : (
              <button
                key={item.name}
                onClick={() => {
                  setActive(item.name);
                  setMobileMenu(false);
                }}
                className={classes}
              >
                <item.icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>
        <div className="mt-auto rounded-2xl bg-indigo-50 p-4"><div className="mb-2 text-2xl">🚀</div><p className="text-sm font-semibold">Keep learning!</p><p className="mt-1 text-xs text-slate-500">Small steps every day lead to big results.</p></div>
      </aside>

      <main className="md:ml-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-9">
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu /></button>
            <div><p className="text-sm text-slate-400">Learning / {active}</p><h2 className="text-lg font-bold">{active}</h2></div>
          </div>
          <div className="flex items-center gap-3">
            <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm"><option>Learner</option><option>Instructor</option><option>Admin</option></select>
            <button onClick={() => void loadData()} className="rounded-full p-2 hover:bg-slate-100" title="Refresh data"><RefreshCw size={18} /></button>
            <button className="relative rounded-full p-2 hover:bg-slate-100" aria-label="Notifications"><Bell size={20} /></button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">DR</div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-9">
          {(notice || error) && <div className={`mb-6 flex items-center gap-2 rounded-xl p-4 text-sm ${error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}><AlertCircle size={18} /><span>{error || notice}</span><button className="ml-auto" onClick={() => { setError(""); setNotice(""); }} aria-label="Dismiss"><X size={16} /></button></div>}
          {loading ? <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">Loading EduSphere data...</div> : (
            <>
              {active === "Dashboard" && <>
                <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div><h1 className="text-2xl font-bold md:text-3xl">Welcome back, {LEARNER}!</h1><p className="mt-2 text-slate-500">Your learning data is connected to EduSphere APIs.</p></div>
                  <button onClick={() => setActive("My Courses")} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"><PlusCircle size={18} />Explore Courses</button>
                </div>
                {role === "Learner" ? <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[["Enrolled Courses", myCourses.length, "📚"], ["Completed Courses", enrollments.filter((e) => e.learner === LEARNER && e.status === "Completed").length, "✅"], ["Available Assessments", assessments.length, "📝"], ["Certificates Earned", certificates.length, "🏆"]].map(([label, value, emoji]) => <div key={String(label)} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="mb-3 text-2xl">{emoji}</div><p className="text-sm text-slate-500">{label}</p><h3 className="mt-1 text-2xl font-bold">{value}</h3></div>)}
                </div> : <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[["Total Courses", overview.totalCourses ?? courses.length], ["Total Learners", overview.totalLearners ?? 0], ["Total Enrollments", overview.totalEnrollments ?? enrollments.length], ["Certificates", overview.totalCertificates ?? certificates.length]].map(([label, value]) => <div key={String(label)} className="rounded-2xl border bg-white p-6"><p className="text-sm text-slate-500">{label}</p><h2 className="mt-2 text-3xl font-bold">{value}</h2><p className="mt-2 flex gap-1 text-xs text-emerald-600"><TrendingUp size={14} /> Live API statistics</p></div>)}
                </div>}
                <div className="mb-8 grid gap-6 lg:grid-cols-3">
                  <div className="flex flex-col justify-between gap-5 rounded-2xl bg-indigo-600 p-7 text-white lg:col-span-2 md:flex-row"><div><span className="rounded-full bg-white/20 px-3 py-1 text-xs">LEARNING WORKSPACE</span><h2 className="mt-4 text-2xl font-bold">Continue your learning journey</h2><p className="mt-2 text-sm text-indigo-100">Explore available courses and enroll to start learning.</p><button onClick={() => setActive("My Courses")} className="mt-5 flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700"><PlayCircle size={18} />Browse courses</button></div><div className="self-center text-7xl">💻</div></div>
                  <div className="rounded-2xl border border-slate-100 bg-white p-6"><h3 className="font-bold">Learning Snapshot</h3><p className="mt-1 text-sm text-slate-400">Current platform activity</p><div className="mt-5 space-y-4"><div className="flex justify-between text-sm"><span className="text-slate-500">Assessments</span><b>{assessments.length}</b></div><div className="flex justify-between text-sm"><span className="text-slate-500">Assignments</span><b>{assignments.length}</b></div><div className="flex justify-between text-sm"><span className="text-slate-500">Certificates</span><b>{certificates.length}</b></div></div></div>
                </div>
                <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold">Available Courses</h2><button onClick={() => setActive("My Courses")} className="text-sm font-semibold text-indigo-600">View all</button></div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{courses.slice(0, 3).map(renderCourseCard)}</div>
              </>}

              {active === "My Courses" && <>
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-bold">Course Catalogue</h1><p className="mt-1 text-sm text-slate-400">Browse courses and manage your enrollment.</p></div><div className="relative"><Search size={17} className="absolute left-3 top-3 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-200 sm:w-64" /></div></div>
                <p className="mb-5 text-sm text-slate-500">Your enrolled courses: <b className="text-slate-800">{myCourses.length}</b></p>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filteredCourses.map(renderCourseCard)}</div>
                {filteredCourses.length === 0 && <p className="py-12 text-center text-slate-400">No courses found.</p>}
              </>}

              {active === "Assessments" && <>
                <h1 className="text-2xl font-bold">Assessments</h1><p className="mb-6 mt-2 text-sm text-slate-500">Assessments available on the platform.</p>
                <div className="grid gap-4 md:grid-cols-2">{assessments.map((item) => <div key={item.id} className="rounded-2xl border bg-white p-6"><div className="flex items-start justify-between"><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><ClipboardCheck /></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs text-emerald-700">Available</span></div><h3 className="mt-4 font-bold">{item.title}</h3><p className="mt-2 text-sm text-slate-500">{item.questions?.length ?? "—"} questions</p><p className="mt-4 text-xs text-slate-400">Assessment ID: {item.id}</p></div>)}</div>
                {assessments.length === 0 && <p className="rounded-xl bg-white p-8 text-center text-slate-400">No assessments available yet.</p>}
              </>}

              {active === "Assignments" && <>
                <h1 className="text-2xl font-bold">Assignments</h1><p className="mb-6 mt-2 text-sm text-slate-500">Assignment details published for your courses.</p>
                <div className="space-y-4">{assignments.map((item) => <div key={item.id} className="rounded-2xl border bg-white p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="font-bold">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.description}</p><p className="mt-2 text-xs text-slate-400">Course ID: {item.courseId} · Due: {item.dueDate}</p></div><span className="whitespace-nowrap rounded-full bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700">{item.totalMarks} marks</span></div></div>)}</div>
                {assignments.length === 0 && <p className="rounded-xl bg-white p-8 text-center text-slate-400">No assignments available yet.</p>}
              </>}

              {active === "Certificates" && <>
                <h1 className="text-2xl font-bold">My Certificates</h1><p className="mb-6 mt-2 text-sm text-slate-500">Certificates issued after course completion.</p>
                <div className="grid gap-4 md:grid-cols-2">{certificates.map((certificate) => <div key={certificate.id} className="rounded-2xl border border-amber-100 bg-white p-6"><div className="flex items-center gap-3"><div className="rounded-xl bg-amber-50 p-3 text-amber-600"><Award /></div><div><h3 className="font-bold">{certificate.courseTitle}</h3><p className="text-xs text-slate-400">Certificate of Completion</p></div></div><p className="mt-5 text-sm text-slate-500">Certificate ID: <b className="text-slate-800">{certificate.id}</b></p><p className="mt-2 text-xs text-slate-400">Issued: {new Date(certificate.issuedAt).toLocaleDateString()}</p></div>)}</div>
                {certificates.length === 0 && <p className="rounded-xl bg-white p-8 text-center text-slate-400">No certificates issued yet.</p>}
              </>}

              {active === "Analytics" && <>
                <h1 className="text-2xl font-bold">Learning Analytics</h1><p className="mb-6 mt-2 text-sm text-slate-500">Live summary from the analytics API.</p>
                <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Object.entries(overview).map(([key, value]) => <div key={key} className="rounded-2xl border bg-white p-6"><p className="text-sm capitalize text-slate-500">{key.replace(/([A-Z])/g, " $1")}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>)}</div>
                <div className="overflow-x-auto rounded-2xl border bg-white p-6"><h2 className="mb-4 font-bold">Course Performance</h2><table className="w-full text-left text-sm"><thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Course</th><th className="p-3">Enrollments</th><th className="p-3">Completed</th><th className="p-3">Progress</th></tr></thead><tbody>{courseAnalytics.map((item) => <tr key={item.courseId} className="border-b last:border-0"><td className="p-3 font-medium">{item.courseTitle}</td><td className="p-3">{item.totalEnrollments}</td><td className="p-3">{item.completedLearners}</td><td className="p-3">{item.averageProgress}%</td></tr>)}</tbody></table></div>
              </>}

              {active === "Settings" && <div className="max-w-2xl rounded-2xl border bg-white p-6"><h1 className="text-2xl font-bold">Settings</h1><p className="mt-2 text-sm text-slate-500">Current demo learner profile.</p><div className="mt-6 flex items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">DR</div><div><p className="font-semibold">{LEARNER}</p><p className="text-sm text-slate-400">Learner account</p></div></div><div className="mt-6 border-t pt-5"><p className="text-sm text-slate-500">Role display</p><p className="mt-1 font-semibold">{role}</p><p className="mt-4 text-xs text-slate-400">Demo profile used for API integration.</p></div></div>}
            </>
          )}
          <footer className="py-8 text-center text-xs text-slate-400">© 2026 EduSphere Learning Platform</footer>
        </div>
      </main>
    </div>
  );
}
