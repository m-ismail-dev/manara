import { useState } from "react";
import { useOutletContext } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../lib/api";
import { Button, Card, Page, QueryState } from "./PortalUI";

export default function FilesPage() {
  const { user } = useOutletContext();
  const client = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const materials = useQuery({
    queryKey: ["materials"],
    queryFn: () => api.getMaterials(),
  });
  const refresh = () => {
    setShowForm(false);
    client.invalidateQueries({ queryKey: ["materials"] });
  };
  return (
    <Page
      title="الملفات"
      action={
        user.role !== "student" && (
          <Button onClick={() => setShowForm(!showForm)}>رفع ملف</Button>
        )
      }
    >
      {showForm && <MaterialForm onSaved={refresh} />}
      <QueryState query={materials}>
        <div className="grid gap-3">
          {(materials.data || []).map((material) => (
            <Card key={material.id}>
              <h2 className="font-bold">{material.title}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {material.course.code} · {material.file.name}
              </p>
              <a
                className="mt-3 inline-block text-sm font-semibold text-blue-600"
                href={material.file.url}
              >
                تنزيل الملف
              </a>
            </Card>
          ))}
        </div>
      </QueryState>
    </Page>
  );
}

function MaterialForm({ onSaved }) {
  const courses = useQuery({ queryKey: ["courses"], queryFn: api.getCourses });
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const save = useMutation({
    mutationFn: () => api.uploadMaterial({ courseId, title }, file),
    onSuccess: onSaved,
  });
  return (
    <form
      className="grid gap-3 rounded-xl border bg-white p-5"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
    >
      <select
        required
        value={courseId}
        onChange={(event) => setCourseId(event.target.value)}
      >
        <option value="">اختر المقرر</option>
        {(courses.data || []).map((course) => (
          <option key={course.id} value={course.id}>
            {course.code} - {course.name}
          </option>
        ))}
      </select>
      <input
        required
        value={title}
        placeholder="عنوان الملف"
        onChange={(event) => setTitle(event.target.value)}
      />
      <input
        required
        type="file"
        onChange={(event) => setFile(event.target.files[0])}
      />
      {save.isError && <p className="text-red-600">{save.error.message}</p>}
      <Button disabled={save.isPending}>رفع</Button>
    </form>
  );
}
