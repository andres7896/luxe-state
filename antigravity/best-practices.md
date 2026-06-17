# Mejores Prácticas: Next.js & Supabase (Bienes Raíces / Luxe-State)

## 1. Arquitectura & Fetching de Datos
*   **React Server Components (RSC):** Úsalos para consultas iniciales de propiedades (esencial para SEO y tiempos de carga).
*   **Client Components:** Resérvalos exclusivamente para interactividad (filtros, mapas, calculadoras).
*   **Caché (ISR):** Emplea `revalidatePath` o `revalidateTag` al actualizar o crear propiedades en Supabase.

## 2. Estética Visual y Rendimiento (Frontend)
*   **Componente `<Image>`:**
    *   Usa formatos modernos (WebP/AVIF).
    *   Agrega `priority={true}` a la imagen principal (Hero) para mejorar el *LCP*.
    *   Usa el CDN de Supabase (o externo) para las galerías.
*   **Video Tours:** Evita GIFs. Usa MP4/WebM en silencio (`autoplay`, `playsInline`) alojados externamente.
*   **Animaciones Premium:** Usa **Framer Motion** para transiciones de página fluidas y *fade-ins* de imágenes.
*   **Tipografía:** Implementa `next/font` para prevenir saltos de diseño (Layout Shift).

## 3. Base de Datos (Supabase)
*   **Row Level Security (RLS) Estricto:**
    *   *Lectura pública* solo permitida para propiedades con estado "activo".
    *   *Escritura* restringida a usuarios autenticados (agentes/admins).
*   **Índices (Postgres):** Crea índices (`CREATE INDEX`) en las columnas de mayor búsqueda (`price`, `location`, `bedrooms`).
*   **Búsquedas Complejas:** Si usas filtros geográficos (PostGIS), muévelos a funciones RPC de Postgres para mejor rendimiento.

## 4. SEO & Compartición
*   **Metadata Dinámica:** Genera títulos/descripciones desde `app/properties/[id]/page.tsx` usando `generateMetadata`.
*   **Open Graph (OG):** Crea previsualizaciones hermosas (`og:image`) dinámicas para WhatsApp y Redes Sociales usando `@vercel/og`.
*   **Sitemap Dinámico:** Genera automáticamente el `sitemap.xml` con todas las propiedades publicadas.

## 5. Integraciones (Mapas & 3D)
*   **Mapas (Mapbox/Google Maps):**
    *   **Lazy Loading:** Cárgalos de forma diferida usando `next/dynamic` (son scripts pesados).
    *   **Clustering:** Agrupa los marcadores en vista de mapa general para no saturar el navegador.
*   **Recorridos 3D (Matterport):**
    *   Oculta el `iframe` pesado de WebGL detrás de una "Imagen de portada". Cárgalo solo cuando el usuario haga click en "Iniciar Recorrido".
