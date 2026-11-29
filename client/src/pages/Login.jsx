import { GraduationCap } from "lucide-react";
import LoginHero from "../components/LoginHero";
import LoginForm from "../components/LoginForm";
import { Link } from "react-router";

export default function Login() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 p-3 sm:p-5">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        <LoginHero />
        <section className="flex flex-col justify-center p-5 sm:p-8 md:p-10 lg:p-12">
          <div className="mb-6 sm:mb-8">
            <div className="mb-6 flex items-center gap-2 text-[#102A43] md:hidden">
              <GraduationCap size={30} />
              <span className="text-xl font-bold">منارة</span>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              اهلا بك
            </h2>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              سجل دخولك حتى تصل الى ملفك الجامعي
            </p>
          </div>

          <LoginForm />

          <div className="mt-6 border-t border-slate-100 pt-5 text-center sm:mt-8 sm:pt-6">
            <p className="text-sm text-slate-500">
              هل تعاني من مشاكل في تسجيل الدخول؟
            </p>
            <Link
              to="#"
              className="mt-2 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              تواصل مع مركز المساعدة
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
