import "@fontsource-variable/inter";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";

export const metadata = {
  title: {
    default: "HabitosApp Pro",
    template: "%s · HabitosApp Pro",
  },
  description: "Plataforma web para la gestión de hábitos saludables.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <Navbar />
        <div className="app-content">
          <main className="app-main">{children}</main>
        </div>
      </body>
    </html>
  );
}
