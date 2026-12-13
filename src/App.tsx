import { useState } from 'react';
import { Logo } from './componentes/Logo';

type Pantalla = 'consultar' | 'historial' | 'ajustes';

const destinos: { id: Pantalla; nombre: string }[] = [
  { id: 'consultar', nombre: 'Consultar' },
  { id: 'historial', nombre: 'Historial' },
  { id: 'ajustes', nombre: 'Ajustes' },
];

export default function App() {
  const [pantalla, setPantalla] = useState<Pantalla>('consultar');
  const [imei, setImei] = useState('');

  return (
    <div className="app">
      <div className="barra-estado" />
      <header className="encabezado">
        <Logo variante="blanco" alto={32} />
      </header>

      <main className="contenido">
        {pantalla === 'consultar' && (
          <section className="tarjeta">
            <h2 className="titulo-seccion">Consultar IMEI</h2>
            <label className="etiqueta" htmlFor="imei">Número IMEI</label>
            <input
              id="imei"
              className="campo"
              inputMode="numeric"
              value={imei}
              onChange={(e) => setImei(e.target.value)}
              placeholder="15 dígitos"
            />
            <button className="btn-principal" type="button" disabled={imei.length !== 15}>
              Consultar
            </button>
          </section>
        )}
        {pantalla === 'historial' && (
          <section className="tarjeta">
            <h2 className="titulo-seccion">Historial</h2>
            <p>Aún no hay consultas.</p>
          </section>
        )}
        {pantalla === 'ajustes' && (
          <section className="tarjeta">
            <h2 className="titulo-seccion">Ajustes</h2>
            <p>Próximamente.</p>
          </section>
        )}
      </main>

      <nav className="menu-inferior" aria-label="Principal">
        {destinos.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-current={pantalla === d.id ? 'page' : undefined}
            onClick={() => setPantalla(d.id)}
          >
            {d.nombre}
          </button>
        ))}
      </nav>
    </div>
  );
}
