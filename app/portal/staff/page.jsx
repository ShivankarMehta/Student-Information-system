import { RolePortal } from "../RolePortal";
import { getDashboardSnapshot } from "../../lib/dataServer";

export const metadata = {
  title: "Staff Portal | CampusOS",
  description: "Staff landing page for attendance, timetable, lesson plans, marks and payroll.",
};

export default async function StaffPortalPage() {
  const dashboard = await getDashboardSnapshot();
  return <RolePortal role="staff" dashboard={dashboard} />;
}
