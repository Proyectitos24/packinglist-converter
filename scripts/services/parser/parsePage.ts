import { PackingLinea, PackingPage } from "@/scripts/types/packing";

const RX_ETIQUETA = /ETIQUETA.*?:\s*(\d+)/i;
// Ejemplo: "276676 PAPEL HIGIENICO ... 3"
const RX_LINEA = /^\s*(\d{5,})\s+(.+?)\s+(\d+)\s*$/;

export function parsePageText(pageText: string): PackingPage | null {
  const m = pageText.match(RX_ETIQUETA);
  if (!m?.[1]) return null;

  const etiqueta = m[1];
  const lineas: PackingLinea[] = [];

  for (const raw of pageText.split(/\r?\n/)) {
    const mm = raw.match(RX_LINEA);
    if (!mm) continue;

    const codigo = mm[1];
    const descripcion = mm[2].trim();
    const cantidad = Number(mm[3]);

    if (!Number.isFinite(cantidad)) continue;

    lineas.push({ codigo, descripcion, cantidad });
  }

  return { etiqueta, lineas };
}
