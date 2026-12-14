import { useState } from 'react';
import { leerImeisDeFoto } from '../servicios/ocrImei';

// Abre la cámara del teléfono, lee la foto y devuelve los IMEI válidos.
export function EscanearImei({ onEncontrados }: { onEncontrados: (imeis: string[]) => void }) {
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const alCapturar = async (archivo: File | undefined) => {
    if (!archivo) return;
    setOcupado(true);
    setMensaje('Leyendo la foto…');
    try {
      const imeis = await leerImeisDeFoto(archivo);
      onEncontrados(imeis);
      setMensaje(
        imeis.length === 0
          ? 'No encontré un IMEI válido en la foto. Acércate al número y vuelve a intentar.'
          : imeis.length === 1
            ? 'IMEI leído. Revísalo antes de continuar.'
            : 'Encontré varios IMEI. Elige el correcto.',
      );
    } catch {
      setMensaje('No pude leer la foto. Intenta de nuevo o escribe el IMEI.');
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div>
      <label className="btn-secundario" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        {ocupado ? 'Leyendo…' : 'Escanear IMEI con la cámara'}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          disabled={ocupado}
          onChange={(e) => alCapturar(e.target.files?.[0])}
        />
      </label>
      {mensaje && <p className="ayuda">{mensaje}</p>}
    </div>
  );
}
