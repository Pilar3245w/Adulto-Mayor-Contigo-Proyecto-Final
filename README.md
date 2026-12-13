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
Las fotos en `/uploads` se sirven sin inicio de sesión (con nombres aleatorios).
Protégelas, configura HTTPS y limita los intentos de inicio de sesión.
