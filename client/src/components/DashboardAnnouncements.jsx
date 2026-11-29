import { ArrowLeft, Megaphone, AlertCircle } from "lucide-react";
import { getAnnouncements, getGeneralAnnouncements } from "../lib/api";
// import { formatArabicDate } from "../utils/dateHelper";
import { useQuery } from "@tanstack/react-query";

function AnnouncementSkeleton() {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 animate-pulse">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-slate-200 rounded-md" />
          <div className="h-5 w-32 bg-slate-200 rounded-md" />
        </div>

        <div className="h-4 w-24 bg-slate-200 rounded-md" />
      </div>

      {/* Announcement cards */}
      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <article
            key={item}
            className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3"
          >
            {/* Title */}
            <div className="h-5 w-2/3 bg-slate-200 rounded-md" />

            {/* Body */}
            <div className="space-y-2">
              <div className="h-3 w-full bg-slate-200 rounded-md" />
              <div className="h-3 w-5/6 bg-slate-200 rounded-md" />
            </div>

            {/* Date and author */}
            <div className="flex gap-3 pt-1">
              <div className="h-3 w-20 bg-slate-200 rounded-md" />
              <div className="h-3 w-24 bg-slate-200 rounded-md" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AnnouncementError() {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <Megaphone className="text-blue-600" />
        <h2 className="font-bold text-lg">أخر الإعلانات</h2>
      </div>

      {/* Error content */}
      <div className="flex flex-col items-center justify-center text-center py-10 px-4">
        <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4">
          <AlertCircle size={28} className="text-red-500" />
        </div>

        <h3 className="font-semibold text-slate-800 mb-2">
          تعذر تحميل الإعلانات
        </h3>

        <p className="text-sm text-slate-500 max-w-xs mb-5">
          حدث خطأ أثناء تحميل الإعلانات. يرجى المحاولة مرة أخرى.
        </p>

        {/* <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
        >
          <RefreshCw size={15} />
          إعادة المحاولة
        </button> */}
      </div>
    </section>
  );
}

export default function DashboardAnnouncement() {
  const {
    isPending,
    data: announcements,
    error,
  } = useQuery({
    queryKey: ["announcements"],
    queryFn: getAnnouncements,
  });

  const {
    isPending: isPendingGeneral,
    data: generalAnnouncements,
    error: generalError,
  } = useQuery({
    queryKey: ["general-announcements"],
    queryFn: getGeneralAnnouncements,
  });

  if (isPending || isPendingGeneral) return <AnnouncementSkeleton />;

  if (error || generalError) return <AnnouncementError />;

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
        {generalAnnouncements.map((item) => {
          // let dateAr = formatArabicDate(item.date);
          // console.log(dateAr);
          return (
            <article
              key={item.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-100"
            >
              <h3 className="font-semibold text-slate-800">{item.title}</h3>

              <p className="text-sm text-slate-600 mt-2">{item.body}</p>

              <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-400">
                <span>{new Date(item.createdAt).toLocaleString("ar-SD")}</span>
                <span>{item.authorName}</span>
              </div>
            </article>
          );
        })}
        {announcements.map((item) => {
          // let dateAr = formatArabicDate(item.date);
          // console.log(dateAr);
          return (
            <article
              key={item.id}
              className="p-4 rounded-xl bg-slate-50 border border-slate-100"
            >
              <h3 className="font-semibold text-slate-800">{item.title}</h3>

              <p className="text-sm text-slate-600 mt-2">{item.body}</p>

              <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-400">
                <span>{new Date(item.createdAt).toLocaleString("ar-SD")}</span>
                <span>{item.authorName}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
