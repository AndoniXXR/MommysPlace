# Migración de PostgreSQL a MySQL

## Estado Actual
- ✅ Base de datos MySQL creada en puerto 3307
- ✅ Password: hola123  
- ✅ Tablas creadas correctamente

## Tareas Pendientes

### 1. Actualizar Backend Database Connection
**Archivo**: `backend/src/database/Database.ts`
- Cambiar de `pg` (PostgreSQL) a `mysql2`
- Actualizar configuración de conexión:
  ```typescript
  host: 'localhost',
  port: 3307,
  user: 'root',
  password: 'hola123',
  database: 'rule34app_db'
  ```

### 2. Instalar Dependencias MySQL
**Comando**:
```bash
cd backend
npm uninstall pg @types/pg
npm install mysql2 @types/mysql2
```

### 3. Actualizar Consultas SQL
**Archivos a modificar**:
- `backend/src/controllers/CollectionsController.ts`
- `backend/src/services/UserService.ts` 
- `backend/src/services/CacheService.ts`

**Cambios necesarios**:
- Parámetros: `$1, $2, $3` → `?, ?, ?`
- UUID: `gen_random_uuid()` → `UUID()`
- JSON: `JSONB` → `JSON`
- Timestamps: `NOW()` → `CURRENT_TIMESTAMP`

### 4. Actualizar Manejo de JSON
- MySQL usa `JSON_EXTRACT()` para consultas JSON
- Cambiar `safeParseJsonb()` por función MySQL equivalente
- Verificar inserción de arrays JSON

### 5. Actualizar Variables de Entorno
**Archivo**: `backend/.env`
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3307
DB_USER=root
DB_PASSWORD=hola123
DB_NAME=rule34app_db
```

### 6. Testing
- Probar registro/login de usuarios
- Probar creación de colecciones
- Probar guardado de bookmarks
- Verificar que los posts guardados aparezcan en /bookmarks

### 7. Limpiar Archivos PostgreSQL
- Remover `setup_postgres.sql`
- Remover `debug_bookmarks.js`
- Actualizar README con nueva configuración

## Prioridades
1. **CRÍTICO**: Actualizar Database.ts para MySQL
2. **CRÍTICO**: Cambiar parámetros SQL en todos los controladores  
3. **IMPORTANTE**: Instalar dependencias mysql2
4. **IMPORTANTE**: Probar funcionalidad completa de bookmarks

## Notas
- El frontend no necesita cambios (APIs siguen iguales)
- Mantener mismo puerto backend (8081)
- UUID format compatible entre ambas bases de datos