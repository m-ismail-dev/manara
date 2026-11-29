import { useState } from "react";
import { useOutletContext } from "react-router";
import { useMutation } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Card, Page } from "./PortalUI";

export default function SettingsPage() {
  const { user } = useOutletContext();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const save = useMutation({
    mutationFn: api.changePassword,
    onSuccess: () => setForm({ currentPassword: "", newPassword: "" }),
  });
  return (
    <Page title="الإعدادات">
      <Card>
        <h2 className="font-bold">الحساب</h2>
        <p className="my-3 text-slate-600">
          {user.fullName} · {user.username}
        </p>
        {user.role === "student" && (
          <form
            className="grid max-w-lg gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              save.mutate(form);
            }}
          >
            <input
              required
              type="password"
              placeholder="كلمة المرور الحالية"
              value={form.currentPassword}
              onChange={(event) =>
                setForm({ ...form, currentPassword: event.target.value })
              }
            />
            <input
              required
              minLength="8"
              type="password"
              placeholder="كلمة المرور الجديدة"
              value={form.newPassword}
              onChange={(event) =>
                setForm({ ...form, newPassword: event.target.value })
              }
            />
            {save.isError && (
              <p className="text-red-600">{save.error.message}</p>
            )}
            {save.isSuccess && (
              <p className="text-green-600">تم تغيير كلمة المرور</p>
            )}
            <Button disabled={save.isPending}>حفظ كلمة المرور</Button>
          </form>
        )}
      </Card>
    </Page>
  );
}
