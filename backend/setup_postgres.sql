-- Script para configurar PostgreSQL para el proyecto Rule34App
-- Ejecutar como usuario postgres

-- Crear base de datos
CREATE DATABASE rule34app_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Spain.1252'
    LC_CTYPE = 'Spanish_Spain.1252'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Conectar a la nueva base de datos
\c rule34app_db;

-- Crear usuario específico para la aplicación
CREATE USER rule34app_user WITH
    PASSWORD 'rule34app_2024'
    CREATEDB
    NOSUPERUSER
    NOCREATEROLE
    INHERIT
    LOGIN
    NOREPLICATION
    NOBYPASSRLS;

-- Dar permisos al usuario sobre la base de datos
GRANT ALL PRIVILEGES ON DATABASE rule34app_db TO rule34app_user;
GRANT ALL ON SCHEMA public TO rule34app_user;

-- Mostrar información
\l rule34app_db
\du rule34app_user

COMMENT ON DATABASE rule34app_db IS 'Base de datos para la aplicación Rule34App - Bookmarks y colecciones';