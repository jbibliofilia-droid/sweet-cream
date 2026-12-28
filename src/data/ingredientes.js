/**
 * @fileoverview Catálogo maestro de ingredientes base, salsas y toppings para personalización.
 * @module data/ingredientes
 */

export const INGREDIENTES_EXTRAS = [
  { id: 'ing-crema', nombre: 'Crema Batida Artesanal', categoria: 'Base', precio: 500 },
  { id: 'ing-salsa-choco', nombre: 'Salsa de Chocolate Belga', categoria: 'Salsa', precio: 400 },
  { id: 'ing-salsa-framb', nombre: 'Salsa de Frambuesa Natural', categoria: 'Salsa', precio: 400 },
  { id: 'ing-manjar', nombre: 'Manjar Casero', categoria: 'Salsa', precio: 400 },
  { id: 'ing-oreo', nombre: 'Galleta Oreo Triturada', categoria: 'Topping', precio: 600 },
  { id: 'ing-mani', nombre: 'Maní Tostado Crocante', categoria: 'Topping', precio: 500 },
  { id: 'ing-chispas', nombre: 'Chispas de Colores', categoria: 'Topping', precio: 300 },
  { id: 'ing-fruta', nombre: 'Fruta Fresca de Estación', categoria: 'Topping', precio: 700 },
];

/** Ingredientes incluidos por defecto al personalizar un helado predeterminado */
export const INGREDIENTES_BASE_INCLUIDOS = [
  'Crema Batida Artesanal',
  'Salsa a elección',
  'Topping crocante',
  'Barquillo de galleta',
];

/** Formatos base para armar un helado 100% desde cero */
export const BASES_DESDE_CERO = [
  { id: 'base-cono', nombre: 'Armar desde cero: Cono Artesanal', precio: 2200 },
  { id: 'base-canastillo', nombre: 'Armar desde cero: Canastillo Gigante', precio: 3200 },
  { id: 'base-vaso', nombre: 'Armar desde cero: Vaso Térmico 12 oz', precio: 2800 },
];
