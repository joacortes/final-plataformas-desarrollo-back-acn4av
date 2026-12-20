CREATE DATABASE IF NOT EXISTS seguros_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE seguros_db;

CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE
);

INSERT INTO roles (nombre)
VALUES ('admin'), ('productor');


CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol_id INT NOT NULL,
    debe_cambiar_password BOOLEAN NOT NULL DEFAULT TRUE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (rol_id) REFERENCES roles(id)
);


CREATE TABLE asegurados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    dni VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(150),
    telefono VARCHAR(30),
    domicilio VARCHAR(200),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE coberturas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    tasa DECIMAL(8,2) NOT NULL
);

INSERT INTO coberturas (nombre, tasa)
VALUES
    ('Responsabilidad Civil', 8),
    ('Terceros Completo', 25),
    ('Todo Riesgo', 45);


CREATE TABLE polizas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(30) NOT NULL UNIQUE,
    asegurado_id INT NOT NULL,
    productor_id INT NOT NULL,
    cobertura_id INT NOT NULL,
    ramo VARCHAR(50) NOT NULL DEFAULT 'Automotor',
    patente VARCHAR(15) NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    anio SMALLINT NOT NULL,
    suma_asegurada DECIMAL(15,2) NOT NULL,
    tasa DECIMAL(8,2) NOT NULL,
    vigencia_desde DATE NOT NULL,
    vigencia_hasta DATE NOT NULL,
    prima DECIMAL(15,2) NOT NULL,
    comision DECIMAL(5,2) NOT NULL,
    importe_comision DECIMAL(15,2) NOT NULL,
    estado ENUM('Activa', 'Anulada')
        NOT NULL DEFAULT 'Activa',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (asegurado_id)
        REFERENCES asegurados(id),

    FOREIGN KEY (productor_id)
        REFERENCES usuarios(id),

    FOREIGN KEY (cobertura_id)
        REFERENCES coberturas(id)
);