import { createWorker, type Worker } from 'tesseract.js';
import { extraerImeis } from '../dominio/imei';

let trabajador: Promise<Worker> | null = null;

// Crea el lector una sola vez y lo reutiliza en las siguientes fotos.
function obtenerTrabajador(): Promise<Worker> {
  if (!trabajador) {
    trabajador = (async () => {
      const w = await createWorker('eng');
      await w.setParameters({ tessedit_char_whitelist: '0123456789' });
      return w;
    })();
  }
  return trabajador;
}

// Lee una foto de la cámara y devuelve los IMEI válidos que encuentre.
export async function leerImeisDeFoto(archivo: File): Promise<string[]> {
  const w = await obtenerTrabajador();
  const { data } = await w.recognize(archivo);
  return extraerImeis(data.text);
}
