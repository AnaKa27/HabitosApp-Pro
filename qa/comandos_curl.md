# Pruebas manuales con curl (para capturas)

Reemplace `TOKEN_NUTRI`, `TOKEN_ENTRENADOR`, etc. por el access token que devuelve el login de cada rol.
Ajuste `localhost:3000` si el backend usa otro puerto.

```bash
# Login (devuelve los dos tokens)
curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"CORREO","password":"CLAVE"}'

# 401: sin token
curl -i http://localhost:3000/api/alimentos

# 401: token inválido
curl -i http://localhost:3000/api/alimentos -H "Authorization: Bearer abc.def.ghi"

# 401: refresh token usado como access
curl -i http://localhost:3000/api/habitos -H "Authorization: Bearer REFRESH_TOKEN"

# 200: cualquier rol consulta
curl -i http://localhost:3000/api/ejercicios -H "Authorization: Bearer TOKEN_NUTRI"

# 403: nutricionista intenta crear un ejercicio
curl -i -X POST http://localhost:3000/api/ejercicios \
  -H "Authorization: Bearer TOKEN_NUTRI" -H "Content-Type: application/json" \
  -d '{"nombre":"Prueba","grupo_muscular":"Core"}'

# 403: entrenador intenta crear un alimento
curl -i -X POST http://localhost:3000/api/alimentos \
  -H "Authorization: Bearer TOKEN_ENTRENADOR" -H "Content-Type: application/json" \
  -d '{"nombre":"Prueba","grupo":"QA","calorias_100g":10}'

# 201: el dueño sí puede (nutricionista crea alimento)
curl -i -X POST http://localhost:3000/api/alimentos \
  -H "Authorization: Bearer TOKEN_NUTRI" -H "Content-Type: application/json" \
  -d '{"nombre":"Prueba","grupo":"QA","calorias_100g":10}'

# 403: administrador intenta eliminar un ejercicio
curl -i -X DELETE http://localhost:3000/api/ejercicios/1 -H "Authorization: Bearer TOKEN_ADMIN"
```
En Postman: pestaña Authorization > Bearer Token, y capture la respuesta con el código de estado visible.
