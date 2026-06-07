import { RolePortal } from "../RolePortal";
import { getDashboardSnapshot } from "../../lib/dataServer";

export const metadata = {
  title: "Student Portal | CampusOS",
  description: "Student landing page for timetable, assignments, grades and library.",
};

export default async function StudentPortalPage() {
  const dashboard = await getDashboardSnapshot();
  return <RolePortal role="student" dashboard={dashboard} />;
}
