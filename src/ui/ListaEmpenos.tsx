import { useState } from 'react';
import {
  alertaDe,
  buscarEmpenos,
  diasHastaVencimiento,
  ordenarPorVencimiento,
  type Empeno,
} from '../dominio/empeno';

const COP = (n: number) => n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

function textoAlerta(e: Empeno): { texto: string; clase: string } {
  const dias = diasHastaVencimiento(e.fechaVencimiento);
  const a = alertaDe(e);
  if (a === 'VENCIDO') return { texto: `Vencido hace ${Math.abs(dias)} día(s)`, clase: 'estado-error' };
  if (a === 'POR_VENCER') return { texto: dias === 0 ? 'Vence hoy' : `Vence en ${dias} día(s)`, clase: 'estado-aviso' };
  return { texto: 'Vigente', clase: 'estado-ok' };
}

export function ListaEmpenos({ lista }: { lista: Empeno[] }) {
  const [termino, setTermino] = useState('');
  const visibles = ordenarPorVencimiento(buscarEmpenos(lista, termino));

  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion">Empeños</h2>
      <label className="etiqueta" htmlFor="buscar">Buscar por IMEI, cédula, nombre o tiquete</label>
      <input id="buscar" className="campo" value={termino} onChange={(e) => setTermino(e.target.value)} />

      {visibles.length === 0 && <p className="ayuda">No hay empeños para mostrar.</p>}
      {visibles.map((e) => {
        const al = textoAlerta(e);
        return (
          <div key={e.id} className="fila-historial">
            <div className="imei">Tiquete {e.tiquete} · {e.marca} {e.modelo}</div>
            <div>{e.cliente.nombre} · CC {e.cliente.cedula}</div>
            <div>Préstamo {COP(e.prestamo)} · vence {e.fechaVencimiento}</div>
            <div className={al.clase}>{al.texto}</div>
          </div>
        );
      })}
    </section>
  );
}
