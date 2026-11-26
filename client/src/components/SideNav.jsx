import {
  GraduationCap,
  Settings,
  LayoutDashboard,
  BookOpen,
  Megaphone,
  CalendarDays,
  ClipboardList,
  FileQuestion,
  ChartColumn,
} from "lucide-react";
import { Link } from "react-router";

const navigation = [
  {
    name: "Dashboard",
    nameAr: "الرئيسية",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "My Courses",
    nameAr: "المحاضرات",
    // href: "/courses",
    href: "#",
    icon: BookOpen,
  },
  {
    name: "Announcements",
    nameAr: "الاعلانات",
    // href: "/announcements",
    href: "#",
    icon: Megaphone,
  },
  {
    name: "Calendar",
    nameAr: "التقويم",
    // href: "/calendar",
    href: "#",
    icon: CalendarDays,
  },
  {
    name: "Assignments",
    nameAr: "التكاليف",
    // href: "/assignments",
    href: "#",
    icon: ClipboardList,
  },
  {
    name: "Quizzes",
    nameAr: "الاختبارات",
    // href: "/quizzes",
    href: "#",
    icon: FileQuestion,
  },
  {
    name: "Grades",
    nameAr: "الدرجات",
    // href: "/grades",
    href: "#",
    icon: ChartColumn,
  },
];

const settings = {
  name: "Settings",
  nameAr: "الضبط",
  // href: "/settings",
  icon: Settings,
};

export default function SideNav() {
  return (
    <aside className="hidden lg:flex flex-col sticky top-0 h-screen bg-slate-900 text-white p-5">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600 p-2 rounded-xl">
          <GraduationCap size={28} />
        </div>
        <div>
          <h1 className="font-bold text-2xl">جامعة السودان</h1>
          <p className="text-md text-slate-400">اداره التعليم الالكتروني</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.href}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <Icon size={20} />
              <span className="text-md font-medium lg:text-xl">
                {item.nameAr}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <Link
        to={settings.href}
        className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-200 hover:bg-slate-800"
      >
        <settings.icon size={20} />
        <span className="text-md lg:text-lg">{settings.nameAr}</span>
      </Link>
    </aside>
  );
}
