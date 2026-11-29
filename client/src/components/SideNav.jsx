import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { NavLink } from "react-router";

const navigation = [
  ["الرئيسية", "/", LayoutDashboard],
  ["المقررات", "/courses", BookOpen],
  ["الإعلانات", "/announcements", Megaphone],
  ["الجدول", "/timetable", CalendarDays],
  ["الواجبات", "/assignments", ClipboardList],
  ["الملفات", "/files", FolderOpen],
];

const linkClass = (active) =>
  `flex items-center gap-3 rounded-lg px-4 py-3 text-slate-200 hover:bg-slate-800 ${
    active ? "bg-slate-800 text-white" : ""
  }`;

export default function SideNav({ user, open = false, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="إغلاق القائمة"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 right-0 z-50 flex h-dvh w-[280px] max-w-[82vw] flex-col bg-slate-900 p-5 text-white transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:max-w-none lg:translate-x-0 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="mb-8 flex items-center justify-between lg:mb-10">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <GraduationCap size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">منارة</h1>
              <p className="text-sm text-slate-400">إدارة التعليم الإلكتروني</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          {navigation.map(([name, to, Icon]) => (
            <NavLink
              end={to === "/"}
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => linkClass(isActive)}
            >
              <Icon size={20} />
              <span className="font-medium">{name}</span>
            </NavLink>
          ))}
          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) => linkClass(isActive)}
            >
              <ShieldCheck size={20} />
              <span className="font-medium">إدارة النظام</span>
            </NavLink>
          )}
        </nav>

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) => linkClass(isActive)}
        >
          <Settings size={20} />
          <span>الإعدادات</span>
        </NavLink>
      </aside>
    </>
  );
}
