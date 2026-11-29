import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Monitor,
  RotateCcw,
} from "lucide-react";
import { Link, useOutletContext } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Page, QueryState } from "./PortalUI";

const days = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];
const statusLabels = {
  scheduled: "مجدولة",
  moved: "تم التعديل",
  cancelled: "ملغاة",
};
const statusClasses = {
  scheduled: "bg-blue-50 text-blue-700 ring-blue-100",
  moved: "bg-amber-50 text-amber-700 ring-amber-100",
  cancelled: "bg-red-50 text-red-700 ring-red-100",
};

function week(offset) {
  const today = new Date();
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay() + offset * 7);
  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
  return {
    dates,
    from: dates[0].toISOString().slice(0, 10),
    to: dates[6].toISOString().slice(0, 10),
  };
}
const dateLabel = (date) =>
  new Intl.DateTimeFormat("ar-SD", { day: "numeric", month: "short" }).format(
    date,
  );

export default function TimetablePage() {
  const { user } = useOutletContext();
  const [offset, setOffset] = useState(0);
  const [courseId, setCourseId] = useState("");
  const selectedWeek = useMemo(() => week(offset), [offset]);
  const courses = useQuery({ queryKey: ["courses"], queryFn: api.getCourses });
  const lectures = useQuery({
    queryKey: ["lectures", selectedWeek.from, selectedWeek.to, courseId],
    queryFn: () =>
      api
        .getTimeTable(selectedWeek.from, selectedWeek.to)
        .then((items) =>
          courseId
            ? items.filter((item) => item.course.id === Number(courseId))
            : items,
        ),
  });

  return (
    <Page
      title="الجدول الدراسي"
      action={
        <div className="flex items-center gap-2">
          <Button
            className="!bg-white !text-slate-700 !ring-1 !ring-slate-200"
            onClick={() => setOffset(0)}
          >
            <RotateCcw size={16} />
          </Button>
          <Button
            className="!bg-slate-800"
            onClick={() => setOffset(offset - 1)}
          >
            <ChevronRight size={18} />
          </Button>
          <Button onClick={() => setOffset(offset + 1)}>
            <ChevronLeft size={18} />
          </Button>
        </div>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <p className="font-bold text-slate-900">
            {dateLabel(selectedWeek.dates[0])} —{" "}
            {dateLabel(selectedWeek.dates[6])}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            اضغط على المحاضرة لعرض التفاصيل والملفات.
          </p>
        </div>
        <select
          aria-label="تصفية حسب المقرر"
          className="w-auto min-w-48"
          value={courseId}
          onChange={(event) => setCourseId(event.target.value)}
        >
          <option value="">كل المقررات</option>
          {(courses.data || []).map((course) => (
            <option key={course.id} value={course.id}>
              {course.code}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        {Object.entries(statusLabels).map(([status, label]) => (
          <span
            key={status}
            className={`rounded-full px-3 py-1 ring-1 ${statusClasses[status]}`}
          >
            {label}
          </span>
        ))}
        {user.role !== "student" && (
          <span className="mr-auto text-slate-500">
            يمكنك تعديل المحاضرات وتسجيل الحضور من صفحة التفاصيل.
          </span>
        )}
      </div>
      <QueryState query={lectures}>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <div className="grid min-w-[950px] grid-cols-7 divide-x divide-x-reverse divide-slate-200">
            {selectedWeek.dates.map((date, index) => (
              <DayColumn
                key={date.toISOString()}
                date={date}
                name={days[index]}
                lectures={(lectures.data || []).filter(
                  (lecture) => lecture.date === date.toISOString().slice(0, 10),
                )}
              />
            ))}
          </div>
        </div>
      </QueryState>
    </Page>
  );
}

function DayColumn({ date, name, lectures }) {
  const isToday = date.toDateString() === new Date().toDateString();
  return (
    <section className="min-h-[460px] bg-white">
      <header
        className={`border-b p-4 text-center ${isToday ? "bg-blue-50" : ""}`}
      >
        <p className="text-xs text-slate-500">{name}</p>
        <p
          className={`mt-1 text-lg font-bold ${isToday ? "text-blue-700" : "text-slate-800"}`}
        >
          {date.getDate()}
        </p>
      </header>
      <div className="space-y-3 p-3">
        {lectures.length ? (
          lectures.map((lecture) => (
            <LectureBlock key={lecture.id} lecture={lecture} />
          ))
        ) : (
          <p className="pt-7 text-center text-xs text-slate-400">
            لا توجد محاضرات
          </p>
        )}
      </div>
    </section>
  );
}

function LectureBlock({ lecture }) {
  const status = lecture.status || "scheduled";
  return (
    <Link
      to={`/lectures/${lecture.id}`}
      className={`block rounded-xl p-3 ring-1 transition hover:-translate-y-0.5 hover:shadow-sm ${statusClasses[status]}`}
    >
      <div className="flex justify-between gap-2 text-xs font-bold">
        <span>{lecture.startTime}</span>
        <span>{lecture.endTime}</span>
      </div>
      <p className="mt-3 text-xs font-bold">{lecture.course.code}</p>
      <p className="mt-1 text-sm font-semibold leading-6">
        {lecture.topic || "محاضرة"}
      </p>
      <div className="mt-3 flex items-center gap-1 text-xs opacity-80">
        {lecture.room ? (
          <>
            <MapPin size={13} />
            {lecture.room}
          </>
        ) : (
          <>
            <Monitor size={13} />
            عن بُعد
          </>
        )}
      </div>
      {status !== "scheduled" && (
        <span className="mt-3 block border-t border-current/10 pt-2 text-xs font-bold">
          {statusLabels[status]}
        </span>
      )}
    </Link>
  );
}
