import { LogOut, Menu, UserRound } from "lucide-react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "../lib/api";

const roleNames = { student: "طالب", lecturer: "محاضر", admin: "مسؤول" };

export default function Header({ user, onMenuClick }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleLogout() {
    try {
      await logoutUser();
    } finally {
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-3 py-3 sm:px-5 lg:px-8 lg:py-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="فتح القائمة"
          title="فتح القائمة"
        >
          <Menu size={24} />
        </button>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700 sm:h-10 sm:w-10">
              <UserRound size={20} />
            </div>
            <div className="hidden max-w-36 text-right sm:block">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user?.fullName || "منارة"}
              </p>
              <p className="text-xs text-slate-500">
                {roleNames[user?.role] || user?.role || ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
