import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";
import { useState } from "react";
import { BASE_URL, login } from "../lib/api.js";
import { Link, useNavigate } from "react-router";

export default function LoginForm() {
  const [username, setUsername] = useState("student1");
  const [password, setPassword] = useState("password");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: "post",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          // ...options?.headers,
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      console.log(data);

      if (!data.id) {
        throw new Error(
          data.message || "اسم المستخدم أو كلمة المرور غير صحيحة",
        );
      }
      // The backend should return the user, not the JWT.
      const role = data.user?.role;
      if (role === "admin") {
        navigate("/#");
        // } else if (role === "lecturer") {
        //   navigate("/dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* username */}
      <div>
        <label
          htmlFor="username"
          className="block text-sm font-medium text-slate-700 mb-2"
        >
          اسم المستخدم
        </label>

        <div className="relative">
          <User
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="اسم المستخدم"
            autoComplete="username"
            required
            className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      </div>

      {/* Password */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label
            htmlFor="password"
            className="text-sm font-medium text-slate-700"
          >
            كلمة المرور
          </label>

          <Link
            href="/forgot-password"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            هل نسيت كلمة المرور؟
          </Link>
        </div>

        <div className="relative">
          <LockKeyhole
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور"
            autoComplete="current-password"
            required
            className="w-full pl-11 pr-12 py-3 rounded-lg border border-slate-200 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#102A43] text-white font-semibold hover:bg-[#183B56] transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "جار تسجيل الدخول ..." : "تسجيل الدخول"}
        {!loading && <ArrowLeft size={18} />}
      </button>
    </form>
  );
}
