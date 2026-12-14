import { useState } from 'react';
import { ESTADOS, type Estado, requiereConfirmacion } from '../dominio/imei';
import {
  crearEmpeno,
  TIPOS,
  validarFormulario,
  type Empeno,
  type Errores,
  type Formulario,
  type TipoArticulo,
} from '../dominio/empeno';
import { guardarEmpenos } from '../datos/empenos';

const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const vacio = (imei: string): Formulario => ({
  tipo: 'celular',
  marca: '',
  modelo: '',
  identificador: imei,
  nombre: '',
  cedula: '',
  celular: '',
  direccion: '',
  avaluo: '',
  prestamo: '',
  fechaEmpeno: hoyISO(),
  fechaVencimiento: '',
  estadoIMEI: null,
  confirmado: false,
});

export function NuevoEmpeno({
  imeiInicial,
  lista,
  onGuardado,
}: {
  imeiInicial: string;
  lista: Empeno[];
  onGuardado: (nueva: Empeno[]) => void;
}) {
  const [f, setF] = useState<Formulario>(() => vacio(imeiInicial));
  const [errores, setErrores] = useState<Errores>({});
  const [tiquete, setTiquete] = useState<string | null>(null);

  const cambiar = <K extends keyof Formulario>(campo: K, valor: Formulario[K]) =>
    setF((prev) => ({ ...prev, [campo]: valor }));

  const guardar = () => {
    const e = validarFormulario(f);
    setErrores(e);
    if (Object.keys(e).length > 0) return;
    const nuevo = crearEmpeno(f, lista);
    const actualizada = [nuevo, ...lista];
    guardarEmpenos(actualizada);
    onGuardado(actualizada);
    setTiquete(nuevo.tiquete);
    setF(vacio(''));
    setErrores({});
  };

  if (tiquete) {
    return (
      <section className="tarjeta">
        <h2 className="titulo-seccion">Empeño registrado</h2>
        <p>
          Tiquete <strong>{tiquete}</strong>. Quedó guardado en el teléfono.
        </p>
      </section>
    );
  }

  const campo = (
    id: keyof Formulario,
    etiqueta: string,
    tipo: 'text' | 'number' | 'date' | 'tel' = 'text',
    extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {},
  ) => (
    <div style={{ marginTop: 10 }}>
      <label className="etiqueta" htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        className="campo"
        type={tipo}
        value={String(f[id] ?? '')}
        onChange={(e) => cambiar(id, e.target.value as never)}
        {...extra}
      />
      {errores[id] && <p className="alerta-error">{errores[id]}</p>}
    </div>
  );

  return (
    <>
      <section className="tarjeta">
        <h2 className="titulo-seccion">Artículo</h2>
        <div role="radiogroup" aria-label="Tipo de artículo">
          {TIPOS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={f.tipo === t.id}
              className="opcion"
              onClick={() => cambiar('tipo', t.id as TipoArticulo)}
            >
              {t.texto}
            </button>
          ))}
        </div>
        {campo('marca', 'Marca')}
        {campo('modelo', 'Modelo')}
        {campo(
          'identificador',
          f.tipo === 'celular' ? 'IMEI (15 dígitos)' : 'Número de serie o chasis (opcional)',
          'text',
          { inputMode: f.tipo === 'celular' ? 'numeric' : 'text', maxLength: f.tipo === 'celular' ? 15 : 40 },
        )}

        {f.tipo === 'celular' && (
          <div style={{ marginTop: 10 }}>
            <label className="etiqueta">Resultado de la consulta del IMEI</label>
            <div role="radiogroup" aria-label="Estado del IMEI">
              {ESTADOS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  role="radio"
                  aria-checked={f.estadoIMEI === e.id}
                  className="opcion"
                  onClick={() => {
                    setF((prev) => ({ ...prev, estadoIMEI: e.id as Estado, confirmado: false }));
                  }}
                >
                  <span className={e.clase}>{e.texto}</span>
                </button>
              ))}
            </div>
            {errores.estadoIMEI && <p className="alerta-error">{errores.estadoIMEI}</p>}
            {f.estadoIMEI && requiereConfirmacion(f.estadoIMEI) && (
              <label className="confirmacion">
                <input type="checkbox" checked={f.confirmado} onChange={(e) => cambiar('confirmado', e.target.checked)} />
                <span>Confirmo que quiero registrar este equipo con ese estado.</span>
              </label>
            )}
            {errores.confirmado && <p className="alerta-error">{errores.confirmado}</p>}
          </div>
        )}
      </section>

      <section className="tarjeta">
        <h2 className="titulo-seccion">Cliente</h2>
        {campo('nombre', 'Nombre completo')}
        {campo('cedula', 'Cédula', 'text', { inputMode: 'numeric' })}
        {campo('celular', 'Teléfono', 'tel', { inputMode: 'tel' })}
        {campo('direccion', 'Dirección (opcional)')}
      </section>

      <section className="tarjeta">
        <h2 className="titulo-seccion">Préstamo</h2>
        {campo('avaluo', 'Avalúo (COP)', 'number', { inputMode: 'numeric', min: 0 })}
        {campo('prestamo', 'Dinero prestado (COP)', 'number', { inputMode: 'numeric', min: 0 })}
        {campo('fechaEmpeno', 'Fecha de empeño', 'date')}
        {campo('fechaVencimiento', 'Fecha de vencimiento', 'date')}

        <button type="button" className="btn-principal" onClick={guardar}>
          Guardar empeño
        </button>
      </section>
    </>
  );
}
