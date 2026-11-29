import { useState } from "react";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { Link, useOutletContext } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Card, Page, QueryState } from "./PortalUI";
import { formatDate } from "../utils/date";

export default function AnnouncementsPage() {
  const { user } = useOutletContext();
  const client = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const general = useQuery({
    queryKey: ["general-announcements"],
    queryFn: api.getGeneralAnnouncements,
  });
  const personal = useQuery({
    queryKey: ["announcements"],
    queryFn: api.getAnnouncements,
  });
  const refresh = () => {
    setShowForm(false);
    client.invalidateQueries({ queryKey: ["general-announcements"] });
    client.invalidateQueries({ queryKey: ["announcements"] });
  };
  const entries = [...(general.data || []), ...(personal.data || [])]
    .filter(
      (item, index, list) =>
        list.findIndex((other) => other.id === item.id) === index,
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return (
    <Page
      title="الإعلانات"
      action={
        user.role !== "student" && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus size={16} /> إعلان جديد
          </Button>
        )
      }
    >
      <p className="-mt-3 text-sm text-slate-500">
        إعلانات الجامعة والمقررات والرسائل الموجهة إليك.
      </p>
      {showForm && <AnnouncementForm user={user} onSaved={refresh} />}
      <QueryState query={general}>
        <QueryState query={personal}>
          <div className="grid gap-4">
            {entries.length ? (
              entries.map((announcement) => (
                <Announcement
                  key={announcement.id}
                  announcement={announcement}
                  user={user}
                  onDeleted={refresh}
                />
              ))
            ) : (
              <Card>
                <p className="text-sm text-slate-500">
                  لا توجد إعلانات حالياً.
                </p>
              </Card>
            )}
          </div>
        </QueryState>
      </QueryState>
    </Page>
  );
}

function Announcement({ announcement, user, onDeleted }) {
  const remove = useMutation({
    mutationFn: () => api.deleteAnnouncement(announcement.id),
    onSuccess: onDeleted,
  });
  const canDelete =
    user.role === "admin" || announcement.authorName === user.fullName;
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
              {announcement.audience === "general"
                ? "عام"
                : announcement.audience === "personal"
                  ? "موجّه"
                  : "للمقرر"}
            </span>
            {announcement.course && (
              <Link
                to={`/courses/${announcement.course.id}`}
                className="text-xs font-bold text-slate-500 hover:text-blue-700"
              >
                {announcement.course.code}
              </Link>
            )}
          </div>
          <h2 className="mt-3 text-lg font-bold">{announcement.title}</h2>
        </div>
        {canDelete && (
          <button
            title="حذف الإعلان"
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            onClick={() => remove.mutate()}
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
        {announcement.body}
      </p>
      <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
        {announcement.authorName} · {formatDate(announcement.createdAt)}
      </p>
      {remove.isError && (
        <p className="mt-2 text-xs text-red-600">{remove.error.message}</p>
      )}
    </Card>
  );
}
function AnnouncementForm({ user, onSaved }) {
  const courses = useQuery({ queryKey: ["courses"], queryFn: api.getCourses });
  const [form, setForm] = useState({
    title: "",
    body: "",
    courseId: "",
    recipientId: "",
    audience: user.role === "lecturer" ? "course" : "general",
  });
  const save = useMutation({
    mutationFn: () => {
      const body = {
        title: form.title,
        body: form.body,
        audience: form.audience,
      };
      if (form.audience === "course") body.courseId = Number(form.courseId);
      if (form.audience === "personal")
        body.recipientId = Number(form.recipientId);
      return api.createAnnouncement(body);
    },
    onSuccess: onSaved,
  });
  return (
    <Card>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <h2 className="flex items-center gap-2 font-bold">
          <Megaphone size={18} className="text-blue-600" /> نشر إعلان
        </h2>
        <input
          required
          maxLength="150"
          placeholder="عنوان الإعلان"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <textarea
          required
          maxLength="5000"
          placeholder="نص الإعلان"
          value={form.body}
          onChange={(event) => setForm({ ...form, body: event.target.value })}
        />
        {user.role === "admin" && (
          <select
            value={form.audience}
            onChange={(event) =>
              setForm({ ...form, audience: event.target.value })
            }
          >
            <option value="general">إعلان عام</option>
            <option value="course">إعلان لمقرر</option>
            <option value="personal">رسالة لطالب</option>
          </select>
        )}
        {user.role === "lecturer" && (
          <select
            value={form.audience}
            onChange={(event) =>
              setForm({ ...form, audience: event.target.value })
            }
          >
            <option value="course">إعلان لمقرر</option>
            <option value="personal">رسالة لطالب</option>
          </select>
        )}
        {form.audience === "course" && (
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
        )}
        {form.audience === "personal" && (
          <input
            required
            min="1"
            type="number"
            placeholder="معرّف الطالب المستلم"
            value={form.recipientId}
            onChange={(event) =>
              setForm({ ...form, recipientId: event.target.value })
            }
          />
        )}
        {save.isError && (
          <p className="text-sm text-red-600">{save.error.message}</p>
        )}
        <Button disabled={save.isPending}>نشر الإعلان</Button>
      </form>
    </Card>
  );
}
