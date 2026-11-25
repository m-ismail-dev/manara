import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  CalendarDays,
  Bell,
  ClipboardCheck,
  ArrowRight,
  Menu,
  Users,
  MonitorPlay,
} from "lucide-react";

const features = [
  {
    icon: BookOpen,
    title: "Course Management",
    description:
      "Access your registered courses, lectures, study materials, and learning resources in one place.",
  },
  {
    icon: Bell,
    title: "University Announcements",
    description:
      "Stay informed about university news, important notices, and academic updates.",
  },
  {
    icon: ClipboardCheck,
    title: "Assignments & Quizzes",
    description:
      "View assignments, complete quizzes, and keep track of your academic progress.",
  },
  {
    icon: CalendarDays,
    title: "Academic Calendar",
    description:
      "Keep track of upcoming lectures, deadlines, examinations, and university events.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100">
        <nav className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#102A43] text-white flex items-center justify-center">
              <GraduationCap size={25} />
            </div>
            <span className="text-xl font-bold text-[#102A43]">UniPortal</span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>
            <a href="#about" className="hover:text-blue-600">
              About
            </a>
            <a href="#features" className="hover:text-blue-600">
              Features
            </a>
            <a href="#contact" className="hover:text-blue-600">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-lg bg-[#102A43] text-white text-sm font-semibold hover:bg-[#183B56] transition"
            >
              Login
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="bg-slate-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold mb-7">
              <GraduationCap size={17} />
              Your university, connected
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight text-[#102A43]">
              Learning made
              <span className="text-blue-600"> simpler.</span>
              <br />
              Progress made possible.
            </h1>

            <p className="mt-7 text-lg leading-8 text-slate-600 max-w-xl">
              One platform for your academic journey. Access courses, follow
              university announcements, manage assignments, and stay on top of
              every important activity.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/login"
                className="inline-flex items-center gap-3 px-7 py-4 rounded-xl bg-[#102A43] text-white font-semibold hover:bg-[#183B56] transition shadow-lg shadow-slate-900/10"
              >
                Get Started
                <ArrowRight size={19} />
              </Link>

              <a
                href="#features"
                className="px-7 py-4 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-white transition"
              >
                Explore Features
              </a>
            </div>

            <div className="mt-12 flex items-center gap-4 text-sm text-slate-500">
              <div className="flex -space-x-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 border-2 border-slate-50 flex items-center justify-center">
                  <Users size={17} className="text-blue-700" />
                </div>
                <div className="w-9 h-9 rounded-full bg-indigo-100 border-2 border-slate-50 flex items-center justify-center">
                  <BookOpen size={17} className="text-indigo-700" />
                </div>
                <div className="w-9 h-9 rounded-full bg-sky-100 border-2 border-slate-50 flex items-center justify-center">
                  <GraduationCap size={17} className="text-sky-700" />
                </div>
              </div>
              <p>Students, lecturers, and administrators in one place.</p>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-200/50 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-indigo-100 rounded-full blur-3xl" />

            <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs text-slate-400">STUDENT DASHBOARD</p>
                  <h3 className="font-bold text-lg text-[#102A43] mt-1">
                    Welcome back!
                  </h3>
                </div>
                <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
                  <GraduationCap size={22} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="rounded-xl bg-blue-50 p-4">
                  <BookOpen className="text-blue-600 mb-3" size={23} />
                  <p className="text-2xl font-bold text-[#102A43]">06</p>
                  <p className="text-sm text-slate-500 mt-1">My Courses</p>
                </div>

                <div className="rounded-xl bg-indigo-50 p-4">
                  <ClipboardCheck className="text-indigo-600 mb-3" size={23} />
                  <p className="text-2xl font-bold text-[#102A43]">04</p>
                  <p className="text-sm text-slate-500 mt-1">Assignments</p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-[#102A43]">
                    Upcoming Activities
                  </h4>
                  <span className="text-xs text-blue-600">View all</span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                      <MonitorPlay size={19} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">
                        Computer Science
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Lecture · 10:00 AM
                      </p>
                    </div>
                    <span className="text-xs text-blue-600 font-medium">
                      Today
                    </span>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100">
                    <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
                      <ClipboardCheck size={19} className="text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">
                        Mathematics Assignment
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Submission deadline
                      </p>
                    </div>
                    <span className="text-xs text-orange-600 font-medium">
                      Tomorrow
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#102A43] p-4 text-white">
                <p className="text-sm font-semibold">Your learning space</p>
                <p className="text-xs text-slate-300 mt-1">
                  Everything you need for your academic journey.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
            About the platform
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#102A43] mt-4">
            A better way to manage university life
          </h2>
          <p className="mt-6 text-slate-600 leading-8">
            UniPortal brings students, lecturers, and university administration
            together through a centralized learning management system. Find your
            learning materials, follow academic updates, and manage your
            responsibilities without jumping between different platforms.
          </p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
              Platform features
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#102A43] mt-4">
              Everything you need in one place
            </h2>
            <p className="text-slate-500 mt-4">
              Tools designed to make teaching, learning, and academic management
              easier.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="bg-white rounded-2xl border border-slate-100 p-7 hover:shadow-lg hover:-translate-y-1 transition duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon size={24} />
                  </div>

                  <h3 className="font-bold text-lg text-[#102A43] mt-6">
                    {feature.title}
                  </h3>

                  <p className="text-sm leading-7 text-slate-500 mt-3">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto rounded-3xl bg-[#102A43] px-7 py-14 sm:p-16 text-center">
          <GraduationCap size={42} className="mx-auto text-blue-300" />
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-6">
            Ready to get started?
          </h2>
          <p className="text-slate-300 mt-4 max-w-xl mx-auto leading-7">
            Sign in to your university account and continue your academic
            journey.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-3 mt-8 px-7 py-4 rounded-xl bg-white text-[#102A43] font-bold hover:bg-blue-50 transition"
          >
            Login to UniPortal
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-slate-100 px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-[#102A43] font-bold">
            <GraduationCap size={23} />
            UniPortal
          </div>

          <p className="text-sm text-slate-500">
            © 2026 UniPortal. All rights reserved.
          </p>

          <a
            href="mailto:support@university.edu"
            className="text-sm text-slate-500 hover:text-blue-600"
          >
            Contact Support
          </a>
        </div>
      </footer>
    </main>
  );
}
