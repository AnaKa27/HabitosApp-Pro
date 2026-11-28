"use client";

import { useEffect, useState } from "react";
import { consumeFlash } from "@/lib/flash";

// Devuelve el mensaje de éxito dejado por la página anterior (si lo hay).
export default function useFlash() {
  const [message, setMessage] = useState(null);
  useEffect(() => {
    setMessage(consumeFlash());
  }, []);
  return [message, () => setMessage(null)];
}
