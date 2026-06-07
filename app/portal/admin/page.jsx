import { RolePortal } from "../RolePortal";
import { getDashboardSnapshot } from "../../lib/dataServer";

export const metadata = {
  title: "Admin Portal | CampusOS",
  description: "Admin landing page for admissions, fees, finance, HR and operations.",
};

export default async function AdminPortalPage() {
  const dashboard = await getDashboardSnapshot();
  return <RolePortal role="admin" dashboard={dashboard} />;
}
