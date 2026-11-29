import { useState } from "react";
import { ShieldCheck, UserCog, UserPlus } from "lucide-react";
import { Navigate, useOutletContext } from "react-router";
import { useMutation } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Card, Page } from "./PortalUI";

export default function AdminPage() {
  const { user } = useOutletContext();

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return (
    <Page title="إدارة النظام">
      <p className="-mt-3 text-sm text-slate-500">
        إدارة حسابات المنصة وصلاحيات المستخدمين.
      </p>

      <div className="grid gap-5 lg:grid-cols-2">
        <CreateUser />
        <ChangeRole />
      </div>

      <Card>
        <div className="flex gap-3">
          <ShieldCheck className="shrink-0 text-blue-600" />
          <p className="text-sm leading-6 text-slate-600">
            تُدار المقررات والتسجيلات والجدول الدراسي من إعدادات النظام. يمكنك
            من هنا إنشاء حسابات المستخدمين وتحديث أدوار الحسابات الموجودة.
          </p>
        </div>
      </Card>
    </Page>
  );
}

function CreateUser() {
  const [form, setForm] = useState({
    username: "",
    fullName: "",
    password: "",
    role: "student",
  });

  const create = useMutation({
    mutationFn: api.createUser,
    onSuccess: () =>
      setForm({ username: "", fullName: "", password: "", role: "student" }),
  });

  function handleSubmit(event) {
    event.preventDefault();
    create.mutate(form);
  }

  return (
    <Card>
      <h2 className="flex items-center gap-2 font-bold">
        <UserPlus size={19} className="text-blue-600" /> إنشاء مستخدم
      </h2>

      <form className="mt-5 grid gap-3" onSubmit={handleSubmit}>
        <input
          required
          placeholder="الاسم الكامل"
          value={form.fullName}
          onChange={(event) =>
            setForm({ ...form, fullName: event.target.value })
          }
        />
        <input
          required
          placeholder="اسم المستخدم"
          value={form.username}
          onChange={(event) =>
            setForm({ ...form, username: event.target.value })
          }
        />
        <input
          required
          minLength="8"
          type="password"
          placeholder="كلمة المرور"
          value={form.password}
          onChange={(event) =>
            setForm({ ...form, password: event.target.value })
          }
        />

        <RoleSelect
          value={form.role}
          onChange={(role) => setForm({ ...form, role })}
        />

        {create.isError && (
          <p className="text-sm text-red-600">{create.error.message}</p>
        )}
        {create.isSuccess && (
          <p className="text-sm text-emerald-600">تم إنشاء الحساب بنجاح.</p>
        )}

        <Button disabled={create.isPending}>إنشاء الحساب</Button>
      </form>
    </Card>
  );
}

function ChangeRole() {
  const [id, setId] = useState("");
  const [role, setRole] = useState("student");

  const update = useMutation({
    mutationFn: () => api.updateUserRole(id, role),
    onSuccess: () => setId(""),
  });

  function handleSubmit(event) {
    event.preventDefault();
    update.mutate();
  }

  return (
    <Card>
      <h2 className="flex items-center gap-2 font-bold">
        <UserCog size={19} className="text-blue-600" /> تغيير دور مستخدم
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        أدخل معرّف المستخدم ثم اختر الدور الجديد.
      </p>

      <form className="mt-5 grid gap-3" onSubmit={handleSubmit}>
        <input
          required
          min="1"
          type="number"
          placeholder="معرّف المستخدم"
          value={id}
          onChange={(event) => setId(event.target.value)}
        />

        <RoleSelect value={role} onChange={setRole} />

        {update.isError && (
          <p className="text-sm text-red-600">{update.error.message}</p>
        )}
        {update.isSuccess && (
          <p className="text-sm text-emerald-600">تم تحديث الدور.</p>
        )}

        <Button disabled={update.isPending}>حفظ الدور</Button>
      </form>
    </Card>
  );
}

function RoleSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="student">طالب</option>
      <option value="lecturer">محاضر</option>
      <option value="admin">مسؤول</option>
    </select>
  );
}
