"use client";

import { useEffect, useState } from "react";
import { consumeFlash } from "@/lib/flash";

// Devuelve el mensaje de éxito dejado por la página anterior (si lo hay).
// Solo se actualiza el estado cuando existe un mensaje: en modo desarrollo React
// ejecuta el efecto dos veces y la segunda lectura (ya vacía) no debe borrarlo.
export default function useFlash() {
  const [message, setMessage] = useState(null);
  useEffect(() => {
    const pending = consumeFlash();
    if (pending) setMessage(pending);
  }, []);
  return [message, () => setMessage(null)];
}
