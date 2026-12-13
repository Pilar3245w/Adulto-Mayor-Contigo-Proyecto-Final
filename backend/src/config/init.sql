CREATE TABLE IF NOT EXISTS usuarios(
 id SERIAL PRIMARY KEY, nombres VARCHAR(80) NOT NULL, apellidos VARCHAR(80) NOT NULL,
 correo VARCHAR(120) NOT NULL UNIQUE, username VARCHAR(40) NOT NULL UNIQUE, password_hash TEXT NOT NULL,
 rol VARCHAR(20) NOT NULL CHECK (rol IN ('administrador','trabajador_social')));
CREATE TABLE IF NOT EXISTS adultos_mayores(
 id SERIAL PRIMARY KEY, nombres VARCHAR(80) NOT NULL, apellidos VARCHAR(80) NOT NULL,
 dni CHAR(8) NOT NULL UNIQUE CHECK (dni ~ '^[0-9]{8}$'), fecha_nacimiento DATE NOT NULL,
 sexo VARCHAR(10) NOT NULL CHECK (sexo IN ('Femenino','Masculino')), direccion VARCHAR(200) NOT NULL,
 telefono VARCHAR(15), situacion_vulnerabilidad TEXT NOT NULL, observaciones TEXT, fotografia TEXT NOT NULL,
 estado_caso VARCHAR(20) NOT NULL DEFAULT 'Pendiente' CHECK (estado_caso IN ('Pendiente','En seguimiento','Atendido')),
 fecha_registro TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS seguimientos(
 id SERIAL PRIMARY KEY,
 adulto_mayor_id INT NOT NULL REFERENCES adultos_mayores(id) ON DELETE CASCADE,
 usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
 fecha DATE NOT NULL, tipo_atencion VARCHAR(30) NOT NULL CHECK (tipo_atencion IN ('Visita domiciliaria','Llamada','Otra')),
 descripcion TEXT NOT NULL,
 estado_caso VARCHAR(20) NOT NULL CHECK (estado_caso IN ('Pendiente','En seguimiento','Atendido')));
