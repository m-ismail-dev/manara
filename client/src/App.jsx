import { Route, Routes } from "react-router";
import "./App.css";

import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Announcements from "./pages/AnnouncementsPage";
import Assignments from "./pages/AssignmentsPage";
import Courses from "./pages/CoursesPage";
import Files from "./pages/FilesPage";
import Settings from "./pages/SettingsPage";
import Timetable from "./pages/TimetablePage";
import CourseDetail from "./pages/CourseDetailPage";
import LectureDetail from "./pages/LectureDetailPage";
import AdminPage from "./pages/AdminPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<CourseDetail />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/lectures/:lectureId" element={<LectureDetail />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/files" element={<Files />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
    </Routes>
  );
}

export default App;
