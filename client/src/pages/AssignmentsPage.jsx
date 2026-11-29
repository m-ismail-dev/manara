import { useState } from "react";
import { ClipboardList, FileUp, Plus, Users } from "lucide-react";
import { Link, useOutletContext } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Card, Page, QueryState } from "./PortalUI";
import { formatDate } from "../utils/date";

export default function AssignmentsPage() {
  const { user } = useOutletContext();
  const [showForm, setShowForm] = useState(false);
  const assignments = useQuery({
    queryKey: ["assignments"],
    queryFn: api.getAssignments,
  });

  function handleSaved() {
    setShowForm(false);
    assignments.refetch();
  }

  return (
    <Page
      title="الواجبات"
      action={
        user.role !== "student" && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> واجب جديد
          </Button>
        )
      }
    >
      <p className="-mt-3 text-sm text-slate-500">
        تابع المواعيد، سلّم عملك، أو راجع تسليمات الطلاب.
      </p>

      {showForm && <AssignmentForm onSaved={handleSaved} />}

      <QueryState query={assignments}>
        <div className="grid gap-4">
          {(assignments.data || []).length ? (
            assignments.data.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                user={user}
              />
            ))
          ) : (
            <Card>
              <p className="text-sm text-slate-500">لا توجد واجبات منشورة.</p>
            </Card>
          )}
        </div>
      </QueryState>
    </Page>
  );
}

function AssignmentCard({ assignment, user }) {
  const client = useQueryClient();
  const [file, setFile] = useState(null);
  const [showSubmissions, setShowSubmissions] = useState(false);
  const due = new Date(assignment.dueAt);
  const canSubmit = user.role === "student" && due > new Date();

  const upload = useMutation({
    mutationFn: () => api.submitAssignment(assignment.id, file),
    onSuccess: () => client.invalidateQueries({ queryKey: ["assignments"] }),
  });

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            to={`/courses/${assignment.course.id}`}
            className="text-sm font-bold text-blue-700"
          >
            {assignment.course.code} · {assignment.course.name}
          </Link>
          <h2 className="mt-2 text-lg font-bold">{assignment.title}</h2>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            due > new Date()
              ? "bg-amber-50 text-amber-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          التسليم: {formatDate(assignment.dueAt)}
        </span>
      </div>

      {assignment.description && (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {assignment.description}
        </p>
      )}

      {user.role === "student" && (
        <StudentSubmission
          assignment={assignment}
          canSubmit={canSubmit}
          file={file}
          setFile={setFile}
          upload={upload}
        />
      )}

      {user.role !== "student" && (
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={17} /> {assignment.submissionCount ?? 0} تسليم
          </span>
          <button
            className="text-sm font-bold text-blue-700"
            onClick={() => setShowSubmissions(!showSubmissions)}
          >
            {showSubmissions ? "إخفاء التسليمات" : "عرض التسليمات"}
          </button>
        </div>
      )}

      {showSubmissions && <Submissions assignmentId={assignment.id} />}
    </Card>
  );
}

function StudentSubmission({ assignment, canSubmit, file, setFile, upload }) {
  function handleSubmit(event) {
    event.preventDefault();
    if (file) {
      upload.mutate();
    }
  }

  return (
    <div className="mt-5 border-t border-slate-100 pt-4">
      {assignment.mySubmission ? (
        <a
          href={assignment.mySubmission.file.url}
          className="text-sm font-semibold text-emerald-700"
        >
          تم التسليم: {assignment.mySubmission.file.name}
        </a>
      ) : (
        <p className="text-sm text-slate-500">لم يتم التسليم بعد.</p>
      )}

      {canSubmit && (
        <form
          className="mt-3 flex flex-wrap items-center gap-3"
          onSubmit={handleSubmit}
        >
          <input
            className="max-w-sm"
            required
            type="file"
            onChange={(event) => setFile(event.target.files[0])}
          />
          <Button disabled={upload.isPending}>
            <FileUp size={16} />
            {assignment.mySubmission ? " استبدال الملف" : " رفع التسليم"}
          </Button>
        </form>
      )}

      {upload.isError && (
        <p className="mt-2 text-sm text-red-600">{upload.error.message}</p>
      )}

      {!canSubmit && !assignment.mySubmission && (
        <p className="mt-2 text-sm text-slate-500">انتهى موعد التسليم.</p>
      )}
    </div>
  );
}

function Submissions({ assignmentId }) {
  const submissions = useQuery({
    queryKey: ["submissions", assignmentId],
    queryFn: () => api.getSubmissions(assignmentId),
  });

  return (
    <QueryState query={submissions}>
      <div className="mt-4 divide-y rounded-lg bg-slate-50 px-4">
        {(submissions.data || []).length ? (
          submissions.data.map((item) => (
            <a
              key={item.id}
              href={item.file.url}
              className="flex items-center justify-between gap-3 py-3 text-sm hover:text-blue-700"
            >
              <span className="font-semibold">{item.student.fullName}</span>
              <span className="text-xs text-slate-500">{item.file.name}</span>
            </a>
          ))
        ) : (
          <p className="py-4 text-sm text-slate-500">
            لا توجد تسليمات حتى الآن.
          </p>
        )}
      </div>
    </QueryState>
  );
}

function AssignmentForm({ onSaved }) {
  const courses = useQuery({ queryKey: ["courses"], queryFn: api.getCourses });
  const [form, setForm] = useState({
    courseId: "",
    title: "",
    description: "",
    dueAt: "",
  });

  const save = useMutation({
    mutationFn: () =>
      api.createAssignment({
        ...form,
        courseId: Number(form.courseId),
        dueAt: new Date(form.dueAt).toISOString(),
      }),
    onSuccess: onSaved,
  });

  function handleSubmit(event) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Card>
      <form className="grid gap-3" onSubmit={handleSubmit}>
        <h2 className="flex items-center gap-2 font-bold">
          <ClipboardList size={18} className="text-blue-600" /> واجب جديد
        </h2>

        <select
          required
          value={form.courseId}
          onChange={(event) =>
            setForm({ ...form, courseId: event.target.value })
          }
        >
          <option value="">اختر المقرر</option>
          {(courses.data || []).map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} — {course.name}
            </option>
          ))}
        </select>

        <input
          required
          maxLength="150"
          placeholder="عنوان الواجب"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />

        <textarea
          placeholder="وصف وتعليمات الواجب (اختياري)"
          value={form.description}
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
        />

        <input
          required
          type="datetime-local"
          value={form.dueAt}
          onChange={(event) => setForm({ ...form, dueAt: event.target.value })}
        />

        {save.isError && (
          <p className="text-sm text-red-600">{save.error.message}</p>
        )}

        <Button disabled={save.isPending}>نشر الواجب</Button>
      </form>
    </Card>
  );
}
