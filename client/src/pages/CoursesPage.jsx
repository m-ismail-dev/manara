import { ArrowLeft, BookOpen, CalendarDays, FolderOpen } from "lucide-react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Card, Page, QueryState } from "./PortalUI";

export default function CoursesPage() {
  const courses = useQuery({ queryKey: ["courses"], queryFn: api.getCourses });

  return (
    <Page title="المقررات">
      <p className="-mt-3 text-sm text-slate-500">
        اختر مقرراً للوصول إلى محاضراته وملفاته وواجباته.
      </p>
      <QueryState query={courses}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(courses.data || []).map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="group"
            >
              <Card className="h-full transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <BookOpen size={22} />
                  </div>
                  <ArrowLeft
                    size={19}
                    className="mt-1 text-slate-300 transition group-hover:-translate-x-1 group-hover:text-blue-600"
                  />
                </div>
                <p className="mt-5 text-sm font-bold text-blue-700">
                  {course.code}
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {course.name}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {course.lecturerName}
                </p>
                <div className="mt-5 flex gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={14} /> المحاضرات
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FolderOpen size={14} /> الملفات
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </QueryState>
    </Page>
  );
}
