import "@fontsource-variable/inter";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { AuthProvider } from "@/context/AuthContext";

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
        {/* AuthProvider comparte el usuario de la sesión con toda la aplicación */}
        <AuthProvider>
          <Navbar />
          <div className="app-content">
            <main className="app-main">{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}