// Mensajes "flash": permiten mostrar un aviso de éxito en la página a la que
// se redirige después de crear, actualizar o eliminar un registro.
const KEY = "habitosapp:flash";

export function setFlash(message) {
  try {
    sessionStorage.setItem(KEY, message);
  } catch {
    // sessionStorage no disponible: simplemente no se muestra el aviso.
  }
}

export function consumeFlash() {
  try {
    const message = sessionStorage.getItem(KEY);
    if (message) sessionStorage.removeItem(KEY);
    return message;
  } catch {
    return null;
  }
}
