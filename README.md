# 🍦 Sweet Cream Concepción — Plataforma Web & Tienda Online

Aplicación web modular desarrollada en **Next.js (App Router)** y **Tailwind CSS** para la heladería artesanal **Sweet Cream** (Orompello 563, Concepción).

## ✨ Características Principales
- **SEO Local y Estructurado:** Metadatos optimizados para Concepción, `sitemap.xml`, `robots.txt` y datos estructurados **JSON-LD** (`IceCreamShop` y `FAQPage`).
- **Catálogo Rotativo y Carrito Seguro:** Selección de sabores disponibles cada 48 horas, cálculo de precios auditado en el servidor (`/api/pedidos`) e integración directa con WhatsApp.
- **Muro de Reseñas Moderado:** Formulario con sanitización contra ataques XSS y protección anti-spam (*Rate Limiting* en `/api/resenas`).
- **Vitrinas Visuales:** Banner dinámico de promociones especiales y carrusel automático de clientes.

## 📁 Arquitectura Modular (`src/`)
- `src/app/`: Páginas, layout global, API Routes seguras y generación SEO.
- `src/components/`: Componentes reutilizables (`catalogo`, `promos`, `galeria`, `resenas`).
- `src/data/catalogo.js`: Fuente única de verdad para productos, precios y rutas de imágenes.
- `src/lib/`: Módulos de seguridad (`seguridad.js`) y formateo de órdenes (`whatsapp.js`).

## 🚀 Instalación y Ejecución Local
1. Instalar dependencias: `npm install`
2. Iniciar servidor de desarrollo: `npm run dev`
3. Abrir `http://localhost:3000`
