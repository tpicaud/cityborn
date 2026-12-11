const degreesPerRadian: number = 180 / Math.PI;

export function mercatorY(lat: number): number {
  return Math.log(Math.tan(Math.PI / 4 + lat / degreesPerRadian / 2));
}

export function latitudeAtMercatorY(y: number): number {
  return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * degreesPerRadian;
}
