import { BookOpen, CalendarDays, ClipboardList, FileText } from "lucide-react";

const activities = [
  {
    title: "Project Report",
    course: "Web Development",
    date: "Nov 28, 2026",
    type: "Assignment",
    icon: FileText,
    color: "text-orange-500",
  },
  {
    title: "HTML Basics",
    course: "Web Development",
    date: "Nov 30, 2026",
    type: "Quiz",
    icon: ClipboardList,
    color: "text-red-500",
  },
  {
    title: "Drilling Fluids",
    course: "Petroleum Engineering",
    date: "Dec 02, 2026",
    type: "Lecture",
    icon: BookOpen,
    color: "text-blue-500",
  },
];

export default function DashboardActivities() {
  return (
    <aside className="bg-white border border-slate-200 rounded-2xl p-5 h-fit">
      <div className="flex items-center gap-2 mb-6">
        <CalendarDays className="text-blue-600" />
        <h2 className="font-bold text-lg">النشاطات القادمة</h2>
      </div>

      <div className="space-y-6">
        {activities.map((activity) => {
          const Icon = activity.icon;

          return (
            <article key={activity.title} className="flex gap-3">
              <div className={`mt-1 ${activity.color}`}>
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <span className="text-xs text-slate-400">{activity.date}</span>

                <h3 className="font-semibold text-sm text-slate-800 mt-1">
                  {activity.title}
                </h3>

                <p className="text-xs text-slate-500 mt-1">{activity.course}</p>

                <span className="inline-block mt-2 text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                  {activity.type}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <button className="w-full mt-7 pt-4 border-t border-slate-100 text-blue-600 text-sm font-medium">
        عرض التقويم الدراسي
      </button>
    </aside>
  );
}
