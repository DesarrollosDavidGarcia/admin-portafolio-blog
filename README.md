# 🔐 Admin Blog - Panel de Administración

Panel de administración para gestionar posts del blog almacenados en Supabase.

## 📚 Documentación Completa

**👉 Ver [../portafolio-blog/PROJECT_INFO.md](../portafolio-blog/PROJECT_INFO.md)** para documentación completa del proyecto.

## 🚀 Quick Start

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
# Editar .env y agregar:
PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  # ⚠️ SERVICE ROLE KEY (no anon key)

# Desarrollo
npm run dev  # http://localhost:4322
```

## ✨ Características

- ✅ **CRUD completo** de posts
- ✅ **Editor WYSIWYG** con Quill.js
- ✅ **Categorías y tags** multi-select
- ✅ **SEO fields** completos
- ✅ **Draft/Published** status
- ✅ **Featured posts** toggle
- ✅ **Responsive UI** con Bootstrap 5

## 📁 Estructura

```
admin-blogs/
├── src/
│   ├── pages/
│   │   └── index.astro          # Dashboard principal
│   ├── components/admin/
│   │   ├── PostList.astro       # Sidebar lista
│   │   └── PostEditor.astro     # Formulario
│   └── lib/
│       ├── blog-service.ts      # Supabase queries
│       └── supabase.ts          # Client con SERVICE ROLE KEY
└── .env                         # ⚠️ Service Role Key aquí
```

## 🔑 Variables de Entorno IMPORTANTES

```env
# .env
PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  # ⚠️ NO usar anon key!
```

**⚠️ CRÍTICO**: Este panel usa `SUPABASE_SERVICE_ROLE_KEY` (NO anon key) para bypass RLS y poder crear/editar/eliminar sin restricciones.

## 🎯 Cómo Usar

### Crear Post
1. Click **"+ Nuevo"**
2. Llenar **slug** (ej: `mi-post`), título, descripción
3. Escribir contenido en editor Quill
4. Seleccionar categorías y tags (Ctrl+click múltiple)
5. Toggle **Publicado** / **Destacado** si aplica
6. **Guardar**

### Editar Post
1. Click en post de la lista sidebar
2. Editar campos
3. **Guardar**

### Eliminar Post
1. Seleccionar post
2. Click **"Eliminar"** (botón rojo)
3. Confirmar

## 🐛 Troubleshooting

### Error: "Quill is not defined"
Ya resuelto con `waitForQuill()` polling function.

### Error: "Functions not defined"
Ya resuelto exponiendo funciones a `window` object.

### Error: RLS Policy
Verificar que usas `SUPABASE_SERVICE_ROLE_KEY` en `.env` (NO anon key).

## 🔒 Seguridad

**⚠️ IMPORTANTE**:
- Este panel NO tiene autenticación
- Solo para uso interno
- NO exponer a producción sin auth
- Service Role Key tiene permisos totales

## 📦 Stack

- **Astro** 5.1.1
- **Bootstrap** 5.3.3
- **Quill.js** 1.3.6 (CDN)
- **Supabase** (@supabase/supabase-js)
- **TypeScript**

---

**Portafolio**: [../portafolio-blog/](../portafolio-blog/)
**Documentación**: [PROJECT_INFO.md](../portafolio-blog/PROJECT_INFO.md)
