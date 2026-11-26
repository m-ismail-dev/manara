import { ArrowLeft, ArrowRight, Megaphone } from "lucide-react";

const announcements = [
  {
    title: "Midterm Examination Schedule",
    description:
      "The midterm examinations will begin on December 1. Check your academic calendar for details.",
    date: "2 hours ago",
    author: "University Administration",
  },
  {
    title: "New Lecture Materials Available",
    description:
      "New study materials have been uploaded for the Web Development course.",
    date: "Yesterday",
    author: "Faculty of Computer Science",
  },
];

export default function DashboardAnnouncement() {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <Megaphone className="text-blue-600" />
          <h2 className="font-bold text-lg">أخر الاعلانات</h2>
        </div>

        <button className="text-blue-600 text-sm">
          مشاهده المزيد
          <ArrowLeft size={15} className="inline" />
        </button>
      </div>

      <div className="space-y-4">
        {announcements.map((item) => (
          <article
            key={item.title}
            className="p-4 rounded-xl bg-slate-50 border border-slate-100"
          >
            <h3 className="font-semibold text-slate-800">{item.title}</h3>

            <p className="text-sm text-slate-600 mt-2">{item.description}</p>

            <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-400">
              <span>{item.date}</span>
              <span>{item.author}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
