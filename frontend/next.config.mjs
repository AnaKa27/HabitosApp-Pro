// Configuración de Next.js.
//
// El API REST (Tarea 2) no habilita CORS, por lo que el navegador no puede
// llamarlo directamente desde otro origen. Para no modificar el backend, el
// frontend usa un "proxy" (rewrite): las peticiones a /backend-api/* se
// reenvían en el servidor de Next.js a BACKEND_URL/api/*.
// BACKEND_URL se lee desde .env.local (ver README.md).
const BACKEND_URL = process.env.BACKEND_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    if (!BACKEND_URL) {
      console.warn(
        "[HabitosApp] Falta BACKEND_URL en frontend/.env.local: el proxy hacia el API no está activo."
      );
      return [];
    }
    return [
      {
        source: "/backend-api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
