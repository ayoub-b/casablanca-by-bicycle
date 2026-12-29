import {carShape as original,parkedSilhouette} from '../src/cars.js?game';
import {PHONE} from '../src/device.js';
export * from '../src/cars.js?game';
export function carShape(name,lod,taxi,parked){
  const shape=original(name,lod,taxi,parked);
  return !PHONE&&parked&&lod===2 ? parkedSilhouette(shape) : shape;
}
