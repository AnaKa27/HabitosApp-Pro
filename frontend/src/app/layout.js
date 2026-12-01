import "@fontsource-variable/inter";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import AppShell from "@/components/auth/AppShell";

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
        {/* AuthProvider comparte el usuario de la sesión con toda la aplicación;
            AppShell protege las rutas y dibuja el menú y el contenido. */}
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
