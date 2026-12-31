/**
 * @fileoverview Catálogo interactivo y personalizador de helados conectado a Supabase.
 * @module components/catalogo/TiendaInteractiva
 */

'use client';

import { useState, useEffect } from 'react';
import PersonalizadorHelado from '@/components/catalogo/PersonalizadorHelado';
import CarritoPedido from '@/components/catalogo/CarritoPedido';

const PAGOS_RESPALDO = [
  {
    id: 'junaeb',
    nombre: 'JUNAEB / Pagar en Local (Orompello 563)',
    instrucciones: 'Muestra tu código de pedido en caja y paga con tu tarjeta JUNAEB o efectivo.',
  },
  {
    id: 'tarjeta',
    nombre: 'Tarjeta Débito / Crédito en Local',
    instrucciones: 'Paga con Redcompra al retirar tu helado en el mostrador.',
  },
];

export default function TiendaInteractiva({
  saboresIniciales = [],
  productosIniciales = [],
}) {
  const [saboresDisponibles, setSaboresDisponibles] = useState(saboresIniciales);
  const [saborId, setSaborId] = useState(saboresIniciales[0]?.id || '');
  const [productosCarta, setProductosCarta] = useState(productosIniciales);
  const [productoDestacadoId, setProductoDestacadoId] = useState('');
  const [metodosPagoActivos, setMetodosPagoActivos] = useState(PAGOS_RESPALDO);
  const [carrito, setCarrito] = useState([]);
  const [datosPersonalizador, setDatosPersonalizador] = useState({ bases: [], incluidos: [], extras: [] });
  const [personalizando, setPersonalizando] = useState(null);
  const [nombreCliente, setNombreCliente] = useState('');
  const [telefonoCliente, setTelefonoCliente] = useState('');
  const [metodoPago, setMetodoPago] = useState(PAGOS_RESPALDO[0].nombre);
  const [ordenConfirmada, setOrdenConfirmada] = useState(null);
  const [itemsBoleta, setItemsBoleta] = useState([]);
  const [errorPedido, setErrorPedido] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    const cargarDatosTienda = async () => {
      try {
        const [resSabores, resProductos, resPagos] = await Promise.all([
          fetch('/api/sabores'),
          fetch('/api/productos'),
          fetch('/api/pagos'),
        ]);
        const dataSabores = await resSabores.json();
        const dataProductos = await resProductos.json();
        const dataPagos = await resPagos.json();

        if (dataSabores.sabores && dataSabores.sabores.length > 0) {
          setSaboresDisponibles(dataSabores.sabores);
          setSaborId((prev) => prev || dataSabores.sabores[0].id);
        }
        if (dataProductos.productos && dataProductos.productos.length > 0) {
          setProductosCarta(dataProductos.productos);
        }
        if (dataPagos.metodos) {
          const activos = dataPagos.metodos.filter((m) => m.activo);
          if (activos.length > 0) {
            setMetodosPagoActivos(activos);
            setMetodoPago(activos[0].nombre);
          }
        }
      } catch {}
    };

    cargarDatosTienda();

    fetch('/api/ingredientes')
      .then((r) => r.json())
      .then((d) =>
        setDatosPersonalizador({
          bases: d.bases || [],
          incluidos: d.incluidos || [],
          extras: d.extras || [],
        })
      )
      .catch(() => {});

    const abrirDesdeCero = () => setPersonalizando({ desdeCero: true });
    const destacarProducto = (e) => {
      setProductoDestacadoId(e.detail);
      setTimeout(() => setProductoDestacadoId(''), 4000);
    };
    const reiniciarTiendaKiosco = () => {
      setCarrito([]);
      setPersonalizando(null);
      setNombreCliente('');
      setTelefonoCliente('');
      setOrdenConfirmada(null);
      setItemsBoleta([]);
      setErrorPedido('');
      if (saboresDisponibles[0]?.id) setSaborId(saboresDisponibles[0].id);
    };

    window.addEventListener('abrir-personalizador-cero', abrirDesdeCero);
    window.addEventListener('destacar-producto', destacarProducto);
    window.addEventListener('reiniciar-tienda-kiosco', reiniciarTiendaKiosco);
    return () => {
      window.removeEventListener('abrir-personalizador-cero', abrirDesdeCero);
      window.removeEventListener('destacar-producto', destacarProducto);
      window.removeEventListener('reiniciar-tienda-kiosco', reiniciarTiendaKiosco);
    };
  }, []);

  const saborActual = saboresDisponibles.find((s) => s.id === saborId) || saboresDisponibles[0];
  const pagoActual = metodosPagoActivos.find((m) => m.nombre === metodoPago);

  const agregarDirecto = (producto) => {
    setOrdenConfirmada(null);
    setCarrito((prev) => {
      const existe = prev.find(
        (item) =>
          item.id === producto.id &&
          (!item.extrasIds || item.extrasIds.length === 0) &&
          !item.personalizado
      );
      if (existe) {
        return prev.map((item) =>
          item.uid === existe.uid ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: producto.id,
          uid: `${producto.id}-${Date.now()}`,
          nombre: producto.nombre,
          precio: producto.precio,
          extrasIds: [],
          cantidad: 1,
        },
      ];
    });
  };

  const agregarPersonalizado = (itemPersonalizado) => {
    setOrdenConfirmada(null);
    setCarrito((prev) => [...prev, { ...itemPersonalizado, personalizado: true }]);
    setPersonalizando(null);
  };

  const quitarDelCarrito = (uid) => {
    setCarrito((prev) => prev.filter((item) => item.uid !== uid));
  };

  const totalEstimado = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const confirmarPedido = async (e) => {
    e.preventDefault();
    setErrorPedido('');
    setProcesando(true);

    try {
      const res = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreCliente,
          telefonoCliente,
          saborSeleccionado: saborActual ? saborActual.nombre : 'Tradicional',
          metodoPago,
          items: carrito.map((item) => ({
            id: item.id,
            nombre: item.nombre,
            cantidad: item.cantidad,
            extrasIds: item.extrasIds || [],
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorPedido(data.error || 'No se pudo procesar el pedido.');
      } else {
        setItemsBoleta([...carrito]);
        setOrdenConfirmada(data);
        setCarrito([]);
      }
    } catch {
      setErrorPedido('Error de red al enviar el pedido.');
    } finally {
      setProcesando(false);
    }
  };

    return (
    <section id="carta" className="w-full py-12 px-4 max-w-6xl mx-auto scroll-mt-36">
      <div
        style={{ borderColor: 'var(--color-primario-suave)' }}
        className="bg-white rounded-3xl p-6 md:p-8 shadow-md border-2 mb-10"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between items-center text-center md:text-left gap-3 mb-4">
          <div>
            <span
              style={{ color: 'var(--color-primario)' }}
              className="text-xs font-extrabold uppercase tracking-wider"
            >
              Rotación cada 48 horas
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-[#2D232E]">
              1. Elige tu Sabor Artesanal de Hoy
            </h2>
          </div>
          <span
            style={{
              backgroundColor: 'var(--color-primario-suave)',
              color: 'var(--color-primario)',
            }}
            className="font-bold text-xs px-3 py-1.5 rounded-full"
          >
            🍓 Opciones 100% Fruta y Sin Azúcar
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 min-h-[76px]">
          {saboresDisponibles.map((sabor) => {
            const seleccionado = sabor.id === saborId;
            return (
              <button
                key={sabor.id}
                type="button"
                onClick={() => setSaborId(sabor.id)}
                style={seleccionado ? { borderColor: 'var(--color-primario)' } : undefined}
                className={`p-3.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                  seleccionado ? 'bg-gray-50 shadow-xs' : 'border-gray-100 hover:border-gray-300'
                }`}
              >
                <p className="font-extrabold text-sm text-[#2D232E]">{sabor.nombre}</p>
                <span className="inline-block mt-1 text-[11px] font-bold text-gray-500">
                  {sabor.tipo} {sabor.sinAzucar ? '• Sin Azúcar' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-2xl md:text-3xl font-bold text-[#2D232E] text-center md:text-left">
            2. Elige tu Formato o Especialidad
          </h2>

          <div className="grid sm:grid-cols-2 gap-5">
            {productosCarta.map((prod) => {
              const destacado = prod.id === productoDestacadoId;
              return (
                <article
                  key={prod.id}
                  id={`producto-${prod.id}`}
                  style={{
                    borderColor: destacado ? 'var(--color-primario)' : 'var(--color-primario-suave)',
                    boxShadow: destacado ? '0 0 0 4px var(--color-primario-suave)' : undefined,
                  }}
                  className={`bg-white rounded-3xl overflow-hidden shadow-md border-2 transition flex flex-col scroll-mt-[136px] ${
                    destacado ? 'scale-[1.01]' : ''
                  }`}
                >
                  <div className="relative h-48 bg-gray-100">
                    <img src={prod.imagen} alt={prod.alt} className="w-full h-full object-cover" />
                    {prod.enPromocion && (
                      <span
                        style={{ backgroundColor: 'var(--color-primario)' }}
                        className="absolute top-3 left-3 text-white text-xs font-extrabold px-3 py-1 rounded-full shadow-xs"
                      >
                        ⭐ PROMO
                      </span>
                    )}
                    {prod.aceptaJunaeb && (
                      <span
                        style={{ backgroundColor: 'var(--color-secundario)' }}
                        className="absolute top-3 right-3 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs"
                      >
                        JUNAEB
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex justify-center md:grid md:grid-cols-2 items-baseline gap-2.5 md:gap-2">
                        <h3 className="font-extrabold text-lg text-[#2D232E] text-center">
                          {prod.nombre}
                        </h3>
                        <span
                          style={{ color: 'var(--color-primario)' }}
                          className="font-extrabold text-lg text-center shrink-0"
                        >
                          ${prod.precio.toLocaleString('es-CL')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1.5 leading-relaxed text-center">
                        {prod.descripcion}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setPersonalizando(prod)}
                        className="border-2 border-gray-200 hover:border-gray-400 text-[#2D232E] font-bold text-xs py-2.5 rounded-xl transition cursor-pointer"
                      >
                        ✨ Ingredientes
                      </button>
                      <button
                        type="button"
                        onClick={() => agregarDirecto(prod)}
                        style={{ backgroundColor: 'var(--color-primario)' }}
                        className="hover:opacity-90 text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer"
                      >
                        + Agregar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <CarritoPedido
          saborActual={saborActual}
          carrito={carrito}
          quitarDelCarrito={quitarDelCarrito}
          totalEstimado={totalEstimado}
          confirmarPedido={confirmarPedido}
          nombreCliente={nombreCliente}
          setNombreCliente={setNombreCliente}
          telefonoCliente={telefonoCliente}
          setTelefonoCliente={setTelefonoCliente}
          metodoPago={metodoPago}
          setMetodoPago={setMetodoPago}
          metodosPagoActivos={metodosPagoActivos}
          pagoActual={pagoActual}
          errorPedido={errorPedido}
          procesando={procesando}
          ordenConfirmada={ordenConfirmada}
          itemsBoleta={itemsBoleta}
          alCancelarOrden={() => {
            setOrdenConfirmada(null);
            setItemsBoleta([]);
          }}
        />
      </div>

      {personalizando && (
        <PersonalizadorHelado
          productoBase={personalizando.desdeCero ? null : personalizando}
          datosIniciales={datosPersonalizador}
          alCerrar={() => setPersonalizando(null)}
          alConfirmar={agregarPersonalizado}
        />
      )}
    </section>
  );
}

