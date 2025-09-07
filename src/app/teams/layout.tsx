import DashboardLayout from '../dashboard/layout';

export default function TeamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}