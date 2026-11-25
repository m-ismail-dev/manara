import { GraduationCap } from "lucide-react";

export default function LoginHero() {
  return (
    <section className="hidden md:flex flex-col justify-between bg-[#102A43] p-12 text-white relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-400/10" />
      <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-blue-400/10" />

      <div className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
            <GraduationCap size={36} />
          </div>
          <span className="text-4xl font-bold tracking-wide">منارة</span>
        </div>

        <div className="mt-28">
          <h1 className="text-4xl font-bold leading-tight">
            معك في رحلتك الجامعية
          </h1>

          <p className="mt-5 text-slate-300 leading-7">
            نظام جامعي متكامل يربط بين الجامعة و الطالب و يسهل الوصول الى
            المحاضرات و الكتب و النشاطات
          </p>
        </div>
      </div>

      {/* <p className="relative z-10 text-sm text-slate-400">
        © 2026 UniPortal. All rights reserved.
      </p> */}
    </section>
  );
}
