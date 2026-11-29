import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarDays, ClipboardList } from "lucide-react";
import { getAssignments, getTimeTable } from "../lib/api";

function formatDate(value) {
  return new Date(value).toLocaleDateString("ar-SD", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function DashboardActivities() {
  const lectures = useQuery({
    queryKey: ["time-table"],
    queryFn: () => getTimeTable(),
  });
  const assignments = useQuery({
    queryKey: ["assignments"],
    queryFn: () => getAssignments(),
  });
  const isPending = lectures.isPending || assignments.isPending;
  const isError = lectures.isError || assignments.isError;
  const activities = [
    ...(lectures.data || []).map((lecture) => ({
      id: `lecture-${lecture.id}`,
      title: lecture.topic || "محاضرة",
      course: lecture.course.name,
      date: `${formatDate(lecture.date)} · ${lecture.startTime}`,
      type: lecture.status === "cancelled" ? "ملغاة" : "محاضرة",
      icon: BookOpen,
      color: lecture.status === "cancelled" ? "text-red-500" : "text-blue-600",
      sortDate: `${lecture.date}T${lecture.startTime}:00`,
    })),
    ...(assignments.data || []).map((assignment) => ({
      id: `assignment-${assignment.id}`,
      title: assignment.title,
      course: assignment.course.name,
      date: `آخر موعد: ${formatDate(assignment.dueAt)}`,
      type: "واجب",
      icon: ClipboardList,
      color: "text-orange-500",
      sortDate: assignment.dueAt,
    })),
  ]
    .sort((a, b) => new Date(a.sortDate) - new Date(b.sortDate))
    .slice(0, 5);

  return (
    <aside className="bg-white border border-slate-200 rounded-2xl p-5 h-fit">
      <div className="flex items-center gap-2 mb-6">
        <CalendarDays className="text-blue-600" />
        <h2 className="font-bold text-lg">القادم</h2>
      </div>

      {isPending ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-16 rounded bg-slate-100" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-red-600">تعذر تحميل الأنشطة.</p>
      ) : activities.length === 0 ? (
        <p className="text-sm text-slate-500">
          لا توجد محاضرات أو واجبات قادمة.
        </p>
      ) : (
        <div className="space-y-5">
          {activities.map((activity) => {
            const Icon = activity.icon;
            return (
              <article key={activity.id} className="flex gap-3">
                <Icon size={20} className={`mt-1 shrink-0 ${activity.color}`} />
                <div className="min-w-0">
                  <span className="text-xs text-slate-400">
                    {activity.date}
                  </span>
                  <h3 className="font-semibold text-sm text-slate-800 mt-1">
                    {activity.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {activity.course}
                  </p>
                  <span className="inline-block mt-2 text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                    {activity.type}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </aside>
  );
}
