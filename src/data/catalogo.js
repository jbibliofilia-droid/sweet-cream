/**
 * @fileoverview Fuente única de verdad para sabores rotativos, productos y fotografías.
 * @module data/catalogo
 */

export const SABORES_DEL_DIA = [
  {
    id: 'sab-frambuesa',
    nombre: 'Frambuesa Natural del Sur',
    tipo: '100% Fruta',
    sinAzucar: true,
    colorBadge: '#FF4D79',
  },
  {
    id: 'sab-vainilla',
    nombre: 'Vainilla Artesanal Cremosa',
    tipo: 'Leche Fresca',
    sinAzucar: false,
    colorBadge: '#FFB800',
  },
  {
    id: 'sab-pistacho',
    nombre: 'Pistacho Tostado',
    tipo: 'Especialidad',
    sinAzucar: false,
    colorBadge: '#2EC4B6',
  },
];

export const CATALOGO_PRODUCTOS = [
  {
    id: 'prod-cono-simple',
    nombre: 'Cono Artesanal Clásico',
    descripcion: 'Barquillo crocante relleno con tu sabor favorito o mixto del día.',
    precio: 2500,
    aceptaJunaeb: true,
    imagen: '/images/cono.png',
    alt: 'Cono artesanal de helado soft en Sweet Cream Concepción',
  },
  {
    id: 'prod-canastillo',
    nombre: 'Canastillo Gigante Familiar',
    descripcion: 'Canastillo de galleta artesanal con doble porción de helado, salsa y 2 toppings.',
    precio: 4200,
    aceptaJunaeb: true,
    imagen: '/images/cono.png',
    alt: 'Canastillo gigante de helado artesanal con toppings en Concepción',
  },
  {
    id: 'prod-frappuccino',
    nombre: 'Frappuccino Sweet Cream',
    descripcion: 'Batido helado cremoso con café de grano o base frutal y crema batida.',
    precio: 3800,
    aceptaJunaeb: true,
    imagen: '/images/cono.png',
    alt: 'Frappuccino helado cremoso en Sweet Cream Concepción',
  },
  {
    id: 'prod-medio-litro',
    nombre: 'Envase Térmico 1/2 Litro',
    descripcion: 'Ideal para compartir en familia en casa. Incluye 2 barquillos de regalo.',
    precio: 5500,
    aceptaJunaeb: false,
    imagen: '/images/cono.png',
    alt: 'Envase térmico medio litro de helado artesanal para llevar',
  },
];
