import Link from "next/link";
import { GraduationCap } from "lucide-react";
import LoginHero from "@/_components/LoginHero";
import LoginForm from "@/_components/LoginForm";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function Login() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Left panel */}
        <LoginHero />
        {/* Login form */}
        <section className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="mb-9">
            <div className="md:hidden flex items-center gap-2 mb-8 text-[#102A43]">
              <GraduationCap size={30} />
              <span className="text-xl font-bold">منارة</span>
            </div>

            <h2 className="text-3xl font-bold text-slate-900">اهلا بك</h2>

            <p className="text-slate-500 mt-2">
              سجل دخولك حتى تصل الى ملفك الجامعي
            </p>
          </div>

          <LoginForm />

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              هل تعاني من مشاكل في تسجيل الدخول؟
            </p>
            <Link
              href="#"
              className="inline-block mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              تواصل مع مركز المساعدة
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
