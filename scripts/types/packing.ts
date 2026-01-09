export type PackingLinea = {
  codigo: string;
  descripcion: string;
  cantidad: number;
};

export type PackingPage = {
  etiqueta: string;
  lineas: PackingLinea[];
};
