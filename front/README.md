# R34 ⭐ APP Frontend

Frontend recreado desde cero basado en la imagen de referencia `imagen2.PNG`.

## Características Implementadas

- ✅ Diseño exacto según la imagen de referencia
- ✅ Colores y estilos oscuros coincidentes
- ✅ Menú hamburguesa funcional
- ✅ Selector de idioma (inglés seleccionado por defecto)
- ✅ Sección de búsqueda con icono y campo de input
- ✅ Secciones de dominios: rule34.xxx, rule34.paheal.net, e621.net
- ✅ Grid de categorías para cada dominio
- ✅ Estructura preparada para integración con backend
- ✅ Responsive design
- ✅ TypeScript para tipado seguro

## Tecnologías Utilizadas

- **Next.js 14** - Framework de React
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **React Hooks** - Manejo de estado

## Comandos

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Construir para producción
npm run build

# Ejecutar en producción
npm start
```

## Estructura de Archivos

```
src/
├── app/
│   ├── globals.css     # Estilos globales
│   ├── layout.tsx      # Layout principal
│   └── page.tsx        # Página principal
├── components/
│   ├── Header.tsx      # Header con menú y selector de idioma
│   ├── SearchSection.tsx  # Sección de búsqueda
│   └── DomainSection.tsx   # Sección de dominio con categorías
└── types/
    └── index.ts        # Tipos TypeScript
```

## Próximos Pasos

- [ ] Conectar con el backend para obtener imágenes reales
- [ ] Implementar navegación entre páginas
- [ ] Añadir funcionalidad de búsqueda
- [ ] Implementar carga de imágenes lazy loading
- [ ] Añadir filtros avanzados

## Configuración del Backend

El frontend está configurado para conectarse al backend en `http://localhost:3001/api/*` a través del proxy de Next.js.

## Acceso

La aplicación estará disponible en: http://localhost:3000