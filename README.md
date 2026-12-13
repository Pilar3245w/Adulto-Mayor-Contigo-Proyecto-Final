# Adulto Mayor Contigo

## Ejecutar
    cp .env.example .env      # cambia las claves antes de iniciar
    docker compose up --build

Abrir http://localhost:8080

| Rol | Usuario | Contraseña inicial |
|---|---|---|
| Administrador | admin | Admin123* |
| Trabajador social | social | Social123* |

- Las contraseñas iniciales y la de PostgreSQL solo se aplican la primera vez.
- Reiniciar desde cero (borra todo): `docker compose down -v`
- El estado del caso se toma del seguimiento con fecha más reciente.
- Las 5 fotos de ejemplo son ilustraciones SVG ficticias.

## Antes de usar datos reales
Las fotos solo se ven con sesión iniciada y el inicio de sesión limita los intentos fallidos (5 por usuario, 15 minutos).
Falta configurar HTTPS (la cookie de sesión se marca `Secure` solo si el proxy envía `X-Forwarded-Proto: https`).
