import { useState } from 'react';
import { Logo } from './componentes/Logo';
import { ESTADOS, type Estado, extraerImeis, imeiValido, requiereConfirmacion } from './dominio/imei';
import { cargarConsultas, guardarConsulta, type Consulta } from './datos/consultas';
import { cargarEmpenos } from './datos/empenos';
import type { Empeno } from './dominio/empeno';
import { PORTAL_CONSULTA_IMEI } from './config';
import { EscanearImei } from './ui/EscanearImei';
import { NuevoEmpeno } from './ui/NuevoEmpeno';
import { ListaEmpenos } from './ui/ListaEmpenos';

type Pantalla = 'consultar' | 'nuevo' | 'empenos' | 'historial';

export default function App() {
  const [pantalla, setPantalla] = useState<Pantalla>('consultar');
  const [consultas, setConsultas] = useState<Consulta[]>(() => cargarConsultas());
  const [empenos, setEmpenos] = useState<Empeno[]>(() => cargarEmpenos());
  const [imeiParaEmpeno, setImeiParaEmpeno] = useState('');

  const ir = (p: Pantalla) => setPantalla(p);

  const menu: { id: Pantalla; texto: string }[] = [
    { id: 'consultar', texto: 'Consultar' },
    { id: 'nuevo', texto: 'Nuevo empeño' },
    { id: 'empenos', texto: 'Empeños' },
    { id: 'historial', texto: 'Historial' },
  ];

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
            onRegistrar={(imei) => {
              setImeiParaEmpeno(imei);
              ir('nuevo');
            }}
          />
        )}
        {pantalla === 'nuevo' && (
          <NuevoEmpeno
            key={imeiParaEmpeno}
            imeiInicial={imeiParaEmpeno}
            lista={empenos}
            onGuardado={(nueva) => {
              setEmpenos(nueva);
              setImeiParaEmpeno('');
            }}
          />
        )}
        {pantalla === 'empenos' && <ListaEmpenos lista={empenos} />}
        {pantalla === 'historial' && <Historial consultas={consultas} />}
      </main>

      <nav className="menu-inferior" aria-label="Principal" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {menu.map((m) => (
          <button key={m.id} type="button" aria-current={pantalla === m.id ? 'page' : undefined} onClick={() => ir(m.id)}>
            {m.texto}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Consultar({
  onGuardar,
  onRegistrar,
}: {
  onGuardar: (lista: Consulta[]) => void;
  onRegistrar: (imei: string) => void;
}) {
  const [imei, setImei] = useState('');
  const [texto, setTexto] = useState('');
  const [candidatos, setCandidatos] = useState<string[]>([]);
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
        <EscanearImei
          onEncontrados={(lista) => {
            setCandidatos(lista);
            if (lista.length === 1) setImei(lista[0]);
          }}
        />
        <label className="etiqueta" htmlFor="imei" style={{ display: 'block', marginTop: 12 }}>Número IMEI</label>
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
        {candidatos.length > 1 && (
          <div role="radiogroup" aria-label="IMEI encontrados">
            {candidatos.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={imeiLimpio === c} className="opcion" onClick={() => setImei(c)}>
                {c}
              </button>
            ))}
          </div>
        )}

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
        <>
          <section className="tarjeta">
            <h2 className="titulo-seccion">Buscar en un correo</h2>
            <textarea
              className="campo"
              style={{ height: 96, padding: 10 }}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Pega aquí el texto del correo"
            />
            <div className="fila-acciones">
              <button
                type="button"
                className="btn-secundario"
                onClick={() => {
                  const lista = extraerImeis(texto);
                  setCandidatos(lista);
                  if (lista.length === 1) setImei(lista[0]);
                  if (lista.length === 0) setMensaje('No encontré un IMEI válido en el texto.');
                }}
                disabled={!texto.trim()}
              >
                Buscar IMEI
              </button>
            </div>
          </section>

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
              <button type="button" className="btn-secundario" onClick={() => onRegistrar(imeiLimpio)}>
                Registrar empeño
              </button>
            </div>
            {guardado && <p className="ayuda">Consulta guardada.</p>}
          </section>
        </>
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
