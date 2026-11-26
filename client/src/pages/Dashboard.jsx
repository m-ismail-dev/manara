import DashboardActivities from "../components/DashboardActivities";
import DashboardAnnouncement from "../components/DashboardAnnouncements";
import DashboardCourses from "../components/DashboardCourses";

export default function Dashboard() {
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
