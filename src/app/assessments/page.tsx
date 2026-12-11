"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, Clock, Send, CheckCircle2, AlertCircle, RotateCw } from "lucide-react";

type Question = {
  id: number;
  question?: string;
  text?: string;
  prompt?: string;
  options: string[];
};

type Assessment = {
  id: number;
  courseId?: number;
  title: string;
  questions: Question[];
  totalMarks?: number;
  duration?: number;
};

type AttemptResult = {
  id?: number;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed?: boolean;
  message?: string;
};

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selected, setSelected] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadAssessments() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/assessments", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to load assessments.");
      }
      setAssessments(data.assessments || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load assessments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAssessments();
  }, []);

  function startAssessment(assessment: Assessment) {
    setSelected(assessment);
    setAnswers({});
    setResult(null);
    setError("");
    setNotice("");
  }

  async function submitAttempt() {
    if (!selected) return;

    if (Object.keys(answers).length !== selected.questions.length) {
      setError("Please answer every question before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/assessments/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learner: "Deepak",
          assessmentId: selected.id,
          answers: selected.questions.map((question) => ({
            questionId: question.id,
            selectedAnswer: answers[question.id],
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to submit assessment.");
      }

      const attempt = data.attempt || data.result || data;
      setResult({
        id: attempt.id,
        score: Number(attempt.score ?? attempt.correctAnswers ?? 0),
        totalQuestions: Number(attempt.totalQuestions ?? selected.questions.length),
        percentage: Number(attempt.percentage ?? 0),
        passed: attempt.passed,
        message: data.message,
      });
      setNotice("Your assessment has been submitted and evaluated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assessment submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-800 md:px-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">EduSphere Learner Workspace</p>
          <h1 className="mt-2 text-3xl font-bold">Assessments</h1>
          <p className="mt-2 text-slate-500">Attempt quizzes and view your automatically evaluated results.</p>
        </div>

        {(error || notice) && (
          <div className={`mb-6 flex items-center gap-2 rounded-xl p-4 text-sm ${error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
            {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{error || notice}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">Loading assessments...</div>
        ) : selected ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Assessment #{selected.id}</p>
                <h2 className="mt-2 text-2xl font-bold">{selected.title}</h2>
                <p className="mt-2 text-sm text-slate-500">{selected.questions.length} questions</p>
              </div>
              <button onClick={() => { setSelected(null); setResult(null); setAnswers({}); }} className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-slate-50">Back to assessments</button>
            </div>

            {result ? (
              <div className="rounded-2xl bg-emerald-50 p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-emerald-600"><CheckCircle2 size={30} /></div>
                <h3 className="mt-4 text-2xl font-bold text-slate-900">Assessment Submitted</h3>
                <p className="mt-2 text-slate-600">Your answers have been evaluated by the server.</p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white p-4"><p className="text-sm text-slate-500">Score</p><p className="mt-1 text-3xl font-bold">{result.score}/{result.totalQuestions}</p></div>
                  <div className="rounded-xl bg-white p-4"><p className="text-sm text-slate-500">Percentage</p><p className="mt-1 text-3xl font-bold">{result.percentage}%</p></div>
                </div>
                <button onClick={() => { setSelected(null); setResult(null); setAnswers({}); setNotice(""); }} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"><RotateCw size={16} /> Back to assessments</button>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center gap-2 rounded-xl bg-indigo-50 p-4 text-sm text-indigo-700"><Clock size={17} /> Select one answer for each question, then submit your attempt.</div>
                <div className="space-y-6">
                  {selected.questions.map((question, index) => (
                    <div key={question.id} className="rounded-xl border border-slate-200 p-5">
                      <h3 className="font-semibold text-slate-900">{index + 1}. {question.question || question.text || question.prompt || `Question ${index + 1}`}</h3>
                      <div className="mt-4 space-y-3">
                        {(question.options || []).map((option, optionIndex) => (
                          <label key={optionIndex} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition ${answers[question.id] === optionIndex ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}>
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              checked={answers[question.id] === optionIndex}
                              onChange={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                              className="accent-indigo-600"
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-sm text-slate-500">Answered: {Object.keys(answers).length} / {selected.questions.length}</p>
                  <button onClick={() => void submitAttempt()} disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"><Send size={16} />{submitting ? "Submitting..." : "Submit assessment"}</button>
                </div>
              </>
            )}
          </section>
        ) : assessments.length === 0 ? (
          <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">No assessments are available yet.</div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {assessments.map((assessment) => (
              <article key={assessment.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><ClipboardCheck size={22} /></div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Available</span>
                </div>
                <h2 className="mt-5 text-lg font-bold">{assessment.title}</h2>
                <p className="mt-2 text-sm text-slate-500">{assessment.questions?.length || 0} questions</p>
                <p className="mt-1 text-xs text-slate-400">Assessment ID: {assessment.id}</p>
                <button onClick={() => startAssessment(assessment)} className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">Start assessment</button>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
