export async function extractPdfPagesText(_pdfUri: string): Promise<string[]> {
  // TODO: Implementación real (Android).
  // En Expo managed no hay una forma fiable de extraer texto por página.
  // Por eso este paso queda preparado para cuando hagamos prebuild/native.
  throw new Error("PDF text extraction not implemented yet (needs Android native / prebuild).");
}
