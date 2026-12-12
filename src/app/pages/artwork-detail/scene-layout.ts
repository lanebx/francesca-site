export const scenes = {
  close: { file: 'close-up', width: 1398, height: 1125, x: 699, y: 575, maxW: 980, maxH: 790, pxPerCm: 0 },
  exhibition: { file: 'exhibition', width: 1398, height: 1125, x: 699, y: 597, maxW: 1040, maxH: 630, pxPerCm: 1220 / 400 },
  room: { file: 'interior', width: 1536, height: 1024, x: 827, y: 461, maxW: 1040, maxH: 700, pxPerCm: 1536 / 450 },
};

export type Scene = keyof typeof scenes;

export function layoutScene(scene: Scene, dimensions: string, ratio: number) {
  const wall = scenes[scene];
  const sides = dimensions.match(/[\d.,]+/g)?.map(n => Number(n.replace(',', '.')));
  // Catalogue entries mix width-first and height-first measurements.
  const longest = sides?.length === 2 ? Math.max(...sides) : 0;
  const longEdge = scene === 'close' ? 780 : (longest || 90) * wall.pxPerCm;
  const target = longEdge * Math.min(1, ratio);
  const width = Math.min(target, wall.maxW, wall.maxH * ratio);
  const height = width / ratio;
  const x = wall.x - width / 2;
  const y = wall.y - height / 2;
  const label = scene === 'close' ? 54 : 26;
  return {
    x, y, width, height, label,
    labelX: x + width + label * 0.85,
    labelY: wall.y + Math.min(height * 0.27, 105),
    approximate: scene !== 'close' && (!longest || width < target),
  };
}
