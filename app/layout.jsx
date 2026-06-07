import "./globals.css";

export const metadata = {
  title: "Complete School Management System",
  description: "Operational dashboard for fees, attendance, payroll, exams, admissions and finance.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
