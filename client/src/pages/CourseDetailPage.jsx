import {
  CalendarDays,
  ClipboardList,
  FolderOpen,
  ArrowRight,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Card, Page, QueryState } from "./PortalUI";
import { formatDate } from "../utils/date";

function weekRange() {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const courses = useQuery({ queryKey: ["courses"], queryFn: api.getCourses });
  const materials = useQuery({
    queryKey: ["materials", courseId],
    queryFn: () => api.getMaterials({ courseId }),
  });
  const assignments = useQuery({
    queryKey: ["assignments", courseId],
    queryFn: () => api.getAssignments({ courseId }),
  });
  const range = weekRange();
  const lectures = useQuery({
    queryKey: ["lectures", courseId, range.from],
    queryFn: () =>
      api
        .getTimeTable(range.from, range.to)
        .then((items) =>
          items.filter((item) => item.course.id === Number(courseId)),
        ),
  });
  const course = (courses.data || []).find(
    (item) => item.id === Number(courseId),
  );

  return (
    <Page
      title={course ? `${course.code} — ${course.name}` : "تفاصيل المقرر"}
      action={
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
          to="/courses"
        >
          <ArrowRight size={16} /> كل المقررات
        </Link>
      }
    >
      {course && (
        <p className="-mt-3 text-sm text-slate-500">
          المحاضر: {course.lecturerName}
        </p>
      )}
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="space-y-5 xl:col-span-2">
          <CourseSection
            icon={CalendarDays}
            title="محاضرات هذا الأسبوع"
            to="/timetable"
          >
            <QueryState query={lectures}>
              <div className="divide-y divide-slate-100">
                {(lectures.data || []).length ? (
                  lectures.data.map((lecture) => (
                    <Link
                      key={lecture.id}
                      to={`/lectures/${lecture.id}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:text-blue-700"
                    >
                      <div>
                        <p className="font-semibold">
                          {lecture.topic || "محاضرة"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(lecture.date)} · {lecture.startTime}–
                          {lecture.endTime}
                        </p>
                      </div>
                      <span className="text-xs text-slate-500">
                        {lecture.room || "عن بُعد"}
                      </span>
                    </Link>
                  ))
                ) : (
                  <Empty text="لا توجد محاضرات لهذا الأسبوع." />
                )}
              </div>
            </QueryState>
          </CourseSection>
          <CourseSection icon={FolderOpen} title="أحدث الملفات" to="/files">
            <QueryState query={materials}>
              <div className="divide-y divide-slate-100">
                {(materials.data || []).slice(0, 5).map((file) => (
                  <a
                    key={file.id}
                    href={file.file.url}
                    className="block py-3 first:pt-0 last:pb-0 hover:text-blue-700"
                  >
                    <p className="font-semibold">{file.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {file.file.name}{" "}
                      {file.lecture && `· ${file.lecture.topic || "محاضرة"}`}
                    </p>
                  </a>
                )) || <Empty text="لا توجد ملفات بعد." />}
              </div>
            </QueryState>
          </CourseSection>
        </section>
        <CourseSection icon={ClipboardList} title="الواجبات" to="/assignments">
          <QueryState query={assignments}>
            <div className="space-y-3">
              {(assignments.data || []).length ? (
                assignments.data.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="rounded-lg bg-slate-50 p-3"
                  >
                    <p className="font-semibold">{assignment.title}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      التسليم: {formatDate(assignment.dueAt)}
                    </p>
                  </div>
                ))
              ) : (
                <Empty text="لا توجد واجبات حالياً." />
              )}
            </div>
          </QueryState>
        </CourseSection>
      </div>
    </Page>
  );
}

function CourseSection({ icon: Icon, title, to, children }) {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <Icon size={19} className="text-blue-600" />
          {title}
        </h2>
        <Link className="text-xs font-semibold text-blue-700" to={to}>
          عرض الكل
        </Link>
      </div>
      {children}
    </Card>
  );
}
function Empty({ text }) {
  return <p className="py-3 text-sm text-slate-500">{text}</p>;
}
