"use client";

import { FormEvent, useEffect, useState } from "react";
import { FileText, Send, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

type Assignment = {
  id: number;
  courseId: number;
  title: string;
  description: string;
  totalMarks: number;
  dueDate: string;
};

type Submission = {
  id: number;
  assignmentId: number;
  learner: string;
  content: string;
  submittedAt: string;
  status: "Submitted" | "Graded";
  marks: number | null;
  feedback: string;
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [learner] = useState("Deepak");
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [assignmentResponse, submissionResponse] = await Promise.all([
        fetch("/api/assignments", { cache: "no-store" }),
        fetch("/api/assignments/submissions", { cache: "no-store" }),
      ]);
      const assignmentData = await assignmentResponse.json();
      const submissionData = await submissionResponse.json();

      if (!assignmentResponse.ok || assignmentData.success === false) {
        throw new Error(assignmentData.message || "Could not load assignments.");
      }
      if (!submissionResponse.ok || submissionData.success === false) {
        throw new Error(submissionData.message || "Could not load submissions.");
      }

      setAssignments(assignmentData.assignments || []);
      setSubmissions(submissionData.submissions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load assignment data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function submitAssignment(event: FormEvent<HTMLFormElement>, assignmentId: number) {
    event.preventDefault();
    const content = (drafts[assignmentId] || "").trim();

    if (!content) {
      setError("Please enter your assignment answer before submitting.");
      return;
    }

    setBusyId(assignmentId);
    setNotice("");
    setError("");

    try {
      const response = await fetch("/api/assignments/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId, learner, content }),
      });
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Submission failed.");
      }

      setNotice("Assignment submitted successfully.");
      setDrafts((current) => ({ ...current, [assignmentId]: "" }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit assignment.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-800 md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">EduSphere Learner Workspace</p>
            <h1 className="mt-2 text-3xl font-bold">Assignments</h1>
            <p className="mt-2 text-slate-500">View tasks, submit your work and review grading feedback.</p>
          </div>
          <button onClick={() => void loadData()} className="inline-flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold hover:bg-slate-50">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {(notice || error) && (
          <div className={`mb-6 flex items-center gap-2 rounded-xl p-4 text-sm ${error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
            {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{error || notice}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">Loading assignments...</div>
        ) : assignments.length === 0 ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">No assignments are available yet.</div>
        ) : (
          <div className="space-y-5">
            {assignments.map((assignment) => {
              const submission = submissions.find(
                (item) => item.assignmentId === assignment.id && item.learner === learner
              );

              return (
                <section key={assignment.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <div className="mb-3 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600"><FileText size={22} /></div>
                      <h2 className="text-xl font-bold">{assignment.title}</h2>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{assignment.description}</p>
                      <p className="mt-3 text-xs text-slate-400">Course ID: {assignment.courseId} · Due date: {assignment.dueDate}</p>
                    </div>
                    <div className="h-fit whitespace-nowrap rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold">{assignment.totalMarks} marks</div>
                  </div>

                  {submission ? (
                    <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                      <div className="flex items-center gap-2 font-semibold text-emerald-700"><CheckCircle2 size={18} /> {submission.status}</div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{submission.content}</p>
                      <p className="mt-3 text-xs text-slate-500">Submitted: {new Date(submission.submittedAt).toLocaleString()}</p>
                      {submission.status === "Graded" && (
                        <div className="mt-4 border-t border-emerald-200 pt-3">
                          <p className="font-semibold text-slate-800">Marks: {submission.marks} / {assignment.totalMarks}</p>
                          <p className="mt-1 text-sm text-slate-600">Feedback: {submission.feedback || "No feedback provided."}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={(event) => void submitAssignment(event, assignment.id)} className="mt-6">
                      <label htmlFor={`answer-${assignment.id}`} className="mb-2 block text-sm font-semibold text-slate-700">Your submission</label>
                      <textarea
                        id={`answer-${assignment.id}`}
                        rows={5}
                        value={drafts[assignment.id] || ""}
                        onChange={(event) => setDrafts((current) => ({ ...current, [assignment.id]: event.target.value }))}
                        placeholder="Write your answer or paste your assignment work here..."
                        className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                      />
                      <button disabled={busyId === assignment.id} type="submit" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                        <Send size={16} /> {busyId === assignment.id ? "Submitting..." : "Submit assignment"}
                      </button>
                    </form>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
