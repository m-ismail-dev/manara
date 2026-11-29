import { useState } from "react";
import {
  CalendarDays,
  ExternalLink,
  FileText,
  MapPin,
  Monitor,
  Save,
  Users,
} from "lucide-react";
import { Link, useOutletContext, useParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Card, Page, QueryState } from "./PortalUI";
import { formatDate } from "../utils/date";

export default function LectureDetailPage() {
  const { lectureId } = useParams();
  const { user } = useOutletContext();
  const lecture = useQuery({
    queryKey: ["lecture", lectureId],
    queryFn: () => api.getLecture(lectureId),
  });
  const canManage = user.role !== "student";
  return (
    <QueryState query={lecture}>
      <Page
        title={lecture.data?.topic || "تفاصيل المحاضرة"}
        action={
          <Link
            to={`/courses/${lecture.data?.course.id}`}
            className="text-sm font-semibold text-blue-700"
          >
            عرض المقرر
          </Link>
        }
      >
        <LectureContent lecture={lecture.data} canManage={canManage} />
      </Page>
    </QueryState>
  );
}

function LectureContent({ lecture, canManage }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <section className="space-y-5 xl:col-span-2">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Link
                to={`/courses/${lecture.course.id}`}
                className="text-sm font-bold text-blue-700"
              >
                {lecture.course.code} · {lecture.course.name}
              </Link>
              <h2 className="mt-2 text-xl font-bold">
                {lecture.topic || "محاضرة"}
              </h2>
              <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                {lecture.description || "لا توجد تفاصيل إضافية لهذه المحاضرة."}
              </p>
            </div>
            <Status status={lecture.status} />
          </div>
          <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <Info
              icon={CalendarDays}
              label="الموعد"
              value={`${formatDate(lecture.date)} · ${lecture.startTime}–${lecture.endTime}`}
            />
            {lecture.room && (
              <Info icon={MapPin} label="المكان" value={lecture.room} />
            )}
            {lecture.onlineUrl && (
              <a
                href={lecture.onlineUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                <Monitor size={17} />
                انضم للمحاضرة
                <ExternalLink size={15} />
              </a>
            )}
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-bold">
            <FileText size={19} className="text-blue-600" /> ملفات المحاضرة
          </h2>
          {lecture.materials?.length ? (
            <div className="divide-y divide-slate-100">
              {lecture.materials.map((material) => (
                <a
                  key={material.id}
                  href={material.file.url}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:text-blue-700"
                >
                  <div>
                    <p className="font-semibold">{material.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {material.file.name}
                    </p>
                  </div>
                  <FileText size={18} />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              لم تُرفق ملفات بهذه المحاضرة بعد.
            </p>
          )}
        </Card>
        {canManage && <Attendance lectureId={lecture.id} />}
      </section>
      <aside className="space-y-5">
        {canManage && (
          <Card>
            <h2 className="font-bold">إدارة المحاضرة</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              حدّث الموعد أو المكان أو حالة المحاضرة عند حدوث تغيير.
            </p>
            <Button
              className="mt-4 w-full"
              onClick={() => setEditing(!editing)}
            >
              {editing ? "إغلاق التعديل" : "تعديل المحاضرة"}
            </Button>
          </Card>
        )}
        {editing && (
          <LectureForm lecture={lecture} onClose={() => setEditing(false)} />
        )}
      </aside>
    </div>
  );
}

function LectureForm({ lecture, onClose }) {
  const client = useQueryClient();
  const [form, setForm] = useState({
    date: lecture.date,
    startTime: lecture.startTime,
    endTime: lecture.endTime,
    room: lecture.room || "",
    onlineUrl: lecture.onlineUrl || "",
    topic: lecture.topic || "",
    description: lecture.description || "",
    status: lecture.status || "scheduled",
  });
  const save = useMutation({
    mutationFn: () =>
      api.updateLecture(lecture.id, {
        ...form,
        room: form.room || null,
        onlineUrl: form.onlineUrl || null,
      }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["lecture", String(lecture.id)] });
      client.invalidateQueries({ queryKey: ["lectures"] });
      onClose();
    },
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
        <h2 className="font-bold">تعديل المحاضرة</h2>
        <input
          value={form.topic}
          placeholder="عنوان الموضوع"
          onChange={(event) => setForm({ ...form, topic: event.target.value })}
        />
        <div className="grid grid-cols-2 gap-3">
          <input
            required
            type="date"
            value={form.date}
            onChange={(event) => setForm({ ...form, date: event.target.value })}
          />
          <select
            value={form.status}
            onChange={(event) =>
              setForm({ ...form, status: event.target.value })
            }
          >
            <option value="scheduled">مجدولة</option>
            <option value="moved">تم التعديل</option>
            <option value="cancelled">ملغاة</option>
          </select>
          <input
            required
            type="time"
            value={form.startTime}
            onChange={(event) =>
              setForm({ ...form, startTime: event.target.value })
            }
          />
          <input
            required
            type="time"
            value={form.endTime}
            onChange={(event) =>
              setForm({ ...form, endTime: event.target.value })
            }
          />
        </div>
        <input
          value={form.room}
          placeholder="القاعة (اختياري)"
          onChange={(event) => setForm({ ...form, room: event.target.value })}
        />
        <input
          type="url"
          value={form.onlineUrl}
          placeholder="رابط المحاضرة عن بُعد (https)"
          onChange={(event) =>
            setForm({ ...form, onlineUrl: event.target.value })
          }
        />
        <textarea
          value={form.description}
          placeholder="تفاصيل المحاضرة"
          onChange={(event) =>
            setForm({ ...form, description: event.target.value })
          }
        />
        {save.isError && (
          <p className="text-sm text-red-600">{save.error.message}</p>
        )}
        <Button disabled={save.isPending}>
          <Save size={16} /> حفظ التغييرات
        </Button>
      </form>
    </Card>
  );
}

function Attendance({ lectureId }) {
  const client = useQueryClient();
  const attendance = useQuery({
    queryKey: ["attendance", lectureId],
    queryFn: () => api.getAttendance(lectureId),
  });
  const [selected, setSelected] = useState(null);
  const initialSelection = new Set(
    (attendance.data?.students || [])
      .filter((student) => student.present)
      .map((student) => student.id),
  );
  const selectedIds = selected || initialSelection;
  const save = useMutation({
    mutationFn: () => api.saveAttendance(lectureId, [...selectedIds]),
    onSuccess: () => {
      setSelected(null);
      client.invalidateQueries({ queryKey: ["attendance", lectureId] });
    },
  });
  return (
    <Card>
      <h2 className="mb-1 flex items-center gap-2 font-bold">
        <Users size={19} className="text-blue-600" /> الحضور
      </h2>
      <QueryState query={attendance}>
        {attendance.data && (
          <>
            <p className="mb-4 text-sm text-slate-500">
              الحاضرون: {selectedIds.size} من {attendance.data.students.length}
            </p>
            <div className="max-h-72 divide-y overflow-auto">
              {attendance.data.students.map((student) => (
                <label
                  key={student.id}
                  className="flex cursor-pointer items-center justify-between gap-3 py-3"
                >
                  <span className="text-sm font-medium">
                    {student.fullName}
                  </span>
                  <input
                    className="h-4 w-4"
                    type="checkbox"
                    checked={selectedIds.has(student.id)}
                    onChange={() =>
                      setSelected((current) => {
                        const next = new Set(current || initialSelection);
                        next.has(student.id)
                          ? next.delete(student.id)
                          : next.add(student.id);
                        return next;
                      })
                    }
                  />
                </label>
              ))}
            </div>
            {save.isError && (
              <p className="mt-3 text-sm text-red-600">{save.error.message}</p>
            )}
            <Button
              className="mt-4 w-full"
              disabled={save.isPending}
              onClick={() => save.mutate()}
            >
              حفظ الحضور
            </Button>
          </>
        )}
      </QueryState>
    </Card>
  );
}
function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-3">
      <Icon size={18} className="text-slate-500" />
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
function Status({ status = "scheduled" }) {
  const labels = {
    scheduled: "مجدولة",
    moved: "تم التعديل",
    cancelled: "ملغاة",
  };
  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
      {labels[status]}
    </span>
  );
}
