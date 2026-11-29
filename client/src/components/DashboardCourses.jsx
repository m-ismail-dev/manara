import { BookOpen } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getCourses } from "../lib/api";

function CourseSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="h-36 rounded-xl bg-slate-100" />
      ))}
    </div>
  );
}

export default function DashboardCourses() {
  const {
    data: courses = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
  });

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-5">
        <BookOpen className="text-blue-600" />
        <h2 className="font-bold text-lg">المقررات الدراسية</h2>
      </div>

      {isPending ? (
        <CourseSkeleton />
      ) : isError ? (
        <p className="text-sm text-red-600">تعذر تحميل المقررات.</p>
      ) : courses.length === 0 ? (
        <p className="text-sm text-slate-500">لا توجد مقررات متاحة حالياً.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course) => (
            <article
              key={course.id}
              className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-center gap-3">
                <span className="text-xs font-medium text-slate-400">
                  {course.code}
                </span>
                <BookOpen size={19} className="text-blue-600 shrink-0" />
              </div>
              <h3 className="font-bold mt-4 text-slate-800">{course.name}</h3>
              <p className="text-sm text-slate-500 mt-1">
                {course.lecturerName}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
