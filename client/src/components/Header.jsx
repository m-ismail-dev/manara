import { BASE_URL, getCurrentUser } from "../lib/api";
import { Bell, Search } from "lucide-react";

export default function Header() {
  // const res = await fetch(`${BASE_URL}/auth/me`, {
  //   method: "GET",
  //   credentials: "include",
  //   headers: {
  //     "Content-Type": "application/json",
  //     // ...options?.headers,
  //   },
  // });

  // const currentUser = await res.json();

  // console.log(currentUser);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-5 lg:px-8 py-4">
      <div className="flex items-center justify-between gap-5">
        {/* Search */}
        <div className="relative flex-1 max-w-xl">
          <Search
            size={19}
            className="absolute inset-s-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            placeholder="بحث عن المحاضرات, الجداول او الاعلانات"
            className="w-full bg-slate-100 rounded-xl py-3 ps-10 pe-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* User actions */}
        <div className="flex items-center gap-4">
          <button className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full">
            <Bell size={22} />
            <span className="absolute top-1 inset-e-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          <div className="flex items-center gap-3">
            <img
              src="/avatar.png"
              alt="User profile"
              width={42}
              height={42}
              className="rounded-full object-cover"
            />

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                حسام الدين مصطفى
              </p>
              <p className="text-xs text-slate-500">طالب</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
