import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarDays, ClipboardList, FileText } from "lucide-react";
import { getTimeTable } from "../lib/api";
import { useEffect, useState } from "react";

const activities = [
  {
    title: "Project Report",
    course: "Web Development",
    date: "Nov 28, 2026",
    type: "تكليف",
    icon: FileText,
    color: "text-orange-500",
  },
  {
    title: "HTML Basics",
    course: "Web Development",
    date: "Nov 30, 2026",
    type: "اختبار",
    icon: ClipboardList,
    color: "text-red-500",
  },
  {
    title: "React",
    course: "Advanced JS",
    date: "Dec 02, 2026",
    type: "درس",
    icon: BookOpen,
    color: "text-blue-500",
  },
];

function ActivitySkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {[1, 2, 3, 4].map((item) => (
        <article key={item} className="flex gap-3">
          {/* Icon placeholder */}
          <div className="mt-1 w-5 h-5 rounded-md bg-slate-200 shrink-0" />

          <div className="min-w-0 flex-1 space-y-2">
            {/* Date */}
            <div className="h-3 w-20 bg-slate-200 rounded" />

            {/* Title */}
            <div className="h-4 w-3/4 bg-slate-200 rounded" />

            {/* Course */}
            <div className="h-3 w-1/2 bg-slate-200 rounded" />

            {/* Activity type */}
            <div className="h-6 w-20 bg-slate-200 rounded-md mt-2" />
          </div>
        </article>
      ))}
    </div>
  );
}

export default function DashboardActivities() {
  const [isPending, setIsPending] = useState(true);

  useEffect(function () {
    setInterval(() => {
      setIsPending(false);
    }, 1000);
  }, []);

  // TODO: implement use query and remove useEffect

  // const {
  //   isPending,
  //   data: timeTable,
  //   error,
  // } = useQuery({
  //   queryKey: ["time-table"],
  //   queryFn: getTimeTable,
  // });

  if (isPending) return <ActivitySkeleton />;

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
