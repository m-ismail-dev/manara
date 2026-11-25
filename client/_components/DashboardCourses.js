import { BookOpen } from "lucide-react";

const courses = [
  {
    title: "Petroleum Engineering",
    code: "PET 301",
    instructor: "Dr. Ahmed",
    progress: 75,
    color: "bg-blue-600",
  },
  {
    title: "Web Development",
    code: "CS 204",
    instructor: "Dr. Mohammed",
    progress: 60,
    color: "bg-emerald-600",
  },
  {
    title: "General Chemistry",
    code: "CHEM 101",
    instructor: "Dr. Sara",
    progress: 40,
    color: "bg-violet-600",
  },
  {
    title: "Health & Safety",
    code: "HSE 202",
    instructor: "Dr. Omar",
    progress: 85,
    color: "bg-orange-500",
  },
];

export default function DashboardCourses() {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <BookOpen className="text-blue-600" />
          <h2 className="font-bold text-lg">المقررات الدراسيه</h2>
        </div>

        <button className="text-blue-600 text-sm"> مشاهده المزيد</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <article
            key={course.code}
            className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-slate-400">
                {course.code}
              </span>
              <BookOpen size={19} className="text-blue-600" />
            </div>

            <h3 className="font-bold mt-4 text-slate-800">{course.title}</h3>

            <p className="text-sm text-slate-500 mt-1">{course.instructor}</p>

            <div className="mt-5">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-slate-500">Course progress</span>
                <span className="font-semibold">{course.progress}%</span>
              </div>

              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`${course.color} h-full rounded-full`}
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>

            <button className="mt-5 text-sm text-blue-600 font-medium">
              Open course →
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
