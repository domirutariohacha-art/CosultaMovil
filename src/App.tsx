import { useState } from 'react';
import { Logo } from './componentes/Logo';
import { ESTADOS, type Estado, imeiValido, requiereConfirmacion } from './dominio/imei';
import { cargarConsultas, guardarConsulta, type Consulta } from './datos/consultas';
import { PORTAL_CONSULTA_IMEI } from './config';

type Pantalla = 'consultar' | 'historial';

export default function App() {
  const [pantalla, setPantalla] = useState<Pantalla>('consultar');
  const [consultas, setConsultas] = useState<Consulta[]>(() => cargarConsultas());

  return (
    <div className="app">
      <div className="barra-estado" />
      <header className="encabezado">
        <Logo variante="blanco" alto={32} />
      </header>

      <main className="contenido">
        {pantalla === 'consultar' && (
          <Consultar
            onGuardar={(nuevas) => setConsultas(nuevas)}
          />
        )}
        {pantalla === 'historial' && <Historial consultas={consultas} />}
      </main>

      <nav className="menu-inferior" aria-label="Principal">
        <button type="button" aria-current={pantalla === 'consultar' ? 'page' : undefined} onClick={() => setPantalla('consultar')}>
          Consultar
        </button>
        <button type="button" aria-current={pantalla === 'historial' ? 'page' : undefined} onClick={() => setPantalla('historial')}>
          Historial
        </button>
      </nav>
    </div>
  );
}

function Consultar({ onGuardar }: { onGuardar: (lista: Consulta[]) => void }) {
  const [imei, setImei] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [estado, setEstado] = useState<Estado | null>(null);
  const [confirmado, setConfirmado] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const imeiLimpio = imei.replace(/\s/g, '');
  const esValido = imeiValido(imeiLimpio);
  const errorImei = imeiLimpio.length === 15 && !esValido ? 'El IMEI no es válido. Revisa los dígitos.' : '';

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(imeiLimpio);
      setMensaje('IMEI copiado. Pégalo en la consulta oficial.');
    } catch {
      setMensaje('No se pudo copiar. Selecciónalo y cópialo a mano.');
    }
  };

  const abrirPortal = () => {
    window.open(PORTAL_CONSULTA_IMEI, '_blank', 'noopener');
  };

  const puedeGuardar =
    esValido && estado !== null && (!requiereConfirmacion(estado) || confirmado);

  const guardar = () => {
    if (!puedeGuardar || estado === null) return;
    const consulta: Consulta = {
      id: crypto.randomUUID(),
      imei: imeiLimpio,
      estado,
      fecha: new Date().toISOString(),
      confirmado,
    };
    onGuardar(guardarConsulta(consulta));
    setGuardado(true);
    setImei('');
    setEstado(null);
    setConfirmado(false);
    setMensaje('');
  };

  return (
    <>
      <section className="tarjeta">
        <h2 className="titulo-seccion">Consultar IMEI</h2>
        <label className="etiqueta" htmlFor="imei">Número IMEI</label>
        <input
          id="imei"
          className="campo"
          inputMode="numeric"
          maxLength={17}
          value={imei}
          onChange={(e) => {
            setImei(e.target.value);
            setGuardado(false);
          }}
          placeholder="15 dígitos (marca *#06#)"
        />
        {errorImei && <p className="alerta-error">{errorImei}</p>}

        <div className="fila-acciones">
          <button type="button" className="btn-secundario" onClick={copiar} disabled={!esValido}>
            Copiar IMEI
          </button>
          <button type="button" className="btn-secundario" onClick={abrirPortal}>
            Abrir consulta oficial
          </button>
        </div>
        {mensaje && <p className="ayuda">{mensaje}</p>}
        <p className="ayuda">Copia el IMEI, consúltalo en el portal oficial y vuelve aquí para registrar el resultado.</p>
      </section>

      {esValido && (
        <section className="tarjeta">
          <h2 className="titulo-seccion">Resultado</h2>
          <div role="radiogroup" aria-label="Estado del equipo">
            {ESTADOS.map((e) => (
              <button
                key={e.id}
                type="button"
                role="radio"
                aria-checked={estado === e.id}
                className="opcion"
                onClick={() => {
                  setEstado(e.id);
                  setConfirmado(false);
                }}
              >
                <span className={e.clase}>{e.texto}</span>
              </button>
            ))}
          </div>

          {estado && requiereConfirmacion(estado) && (
            <label className="confirmacion">
              <input type="checkbox" checked={confirmado} onChange={(e) => setConfirmado(e.target.checked)} />
              <span>Confirmo que quiero registrar este equipo con estado {ESTADOS.find((e) => e.id === estado)?.texto.toLowerCase()}.</span>
            </label>
          )}

          <div className="fila-acciones">
            <button type="button" className="btn-principal" onClick={guardar} disabled={!puedeGuardar}>
              Guardar consulta
            </button>
          </div>
          {guardado && <p className="ayuda">Consulta guardada.</p>}
        </section>
      )}
    </>
  );
}

function Historial({ consultas }: { consultas: Consulta[] }) {
  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion">Historial</h2>
      {consultas.length === 0 && <p>Aún no hay consultas guardadas.</p>}
      {consultas.map((c) => {
        const info = ESTADOS.find((e) => e.id === c.estado);
        return (
          <div key={c.id} className="fila-historial">
            <div className="imei">{c.imei}</div>
            <div className={info?.clase}>{info?.texto}</div>
            <div className="fecha">{new Date(c.fecha).toLocaleString('es-CO')}</div>
          </div>
        );
      })}
    </section>
  );
}
