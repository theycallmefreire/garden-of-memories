export interface CameraConfig { visibleShortSide: number; minZoom: number; maxZoom: number }

/**
 * Zoom da câmera em pixels CSS: o lado menor da tela mostra cerca de `visibleShortSide`
 * unidades do mundo. Assim o celular (em pé ou deitado) e o computador mostram o visitante grande.
 */
export function viewZoom(cssWidth: number, cssHeight: number, camera: CameraConfig): number {
  const shortSide = Math.max(1, Math.min(cssWidth, cssHeight));
  return Math.min(camera.maxZoom, Math.max(camera.minZoom, shortSide / camera.visibleShortSide));
}

/** Resolução de desenho: nítida em telas densas, mas limitada a 2x para não pesar no celular. */
export function renderScale(devicePixelRatio: number): number {
  return Math.min(2, Math.max(1, devicePixelRatio || 1));
}
