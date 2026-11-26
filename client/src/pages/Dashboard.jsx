import { useEffect } from "react";
import DashboardActivities from "../components/DashboardActivities";
import DashboardAnnouncement from "../components/DashboardAnnouncements";
import DashboardCourses from "../components/DashboardCourses";
import { BASE_URL } from "../lib/api";

export default function Dashboard() {
  useEffect(function () {
    async function getAnnouncements() {
      const res = await fetch(`${BASE_URL}/announcements?scope=forYou`, {
        credentials: "include",
      });

      const data = await res.json();

      console.log(data);
    }

    getAnnouncements();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">أهلا بعودتك حسام</h1>
        <p className="text-slate-500 mt-1">استمر في التعلم حتى نبني السودان</p>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="xl:col-span-2 space-y-8">
          {/* Announcements */}
          <DashboardAnnouncement />
          {/* Courses */}
          <DashboardCourses />
        </div>

        {/* Upcoming Activities */}
        <DashboardActivities />
      </div>
    </div>
  );
}
