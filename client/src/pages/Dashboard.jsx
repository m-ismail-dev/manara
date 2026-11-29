import { useOutletContext } from "react-router";
import DashboardActivities from "../components/DashboardActivities";
import DashboardAnnouncement from "../components/DashboardAnnouncements";
import DashboardCourses from "../components/DashboardCourses";

export default function Dashboard() {
  const { user } = useOutletContext();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          أهلاً بعودتك، {user.fullName}
        </h1>
        <p className="text-slate-500 mt-1">
          تابع محاضراتك ومقرراتك وإعلاناتك الجامعية.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-8">
          <DashboardAnnouncement />
          <DashboardCourses />
        </div>
        <DashboardActivities />
      </div>
    </div>
  );
}
