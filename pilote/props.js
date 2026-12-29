import {buildProps as original} from '../src/props.js?game';
import {streetShadows} from './shade.js';
import {near} from '../src/kit.js';
export * from '../src/props.js?game';
export async function buildProps(scene,city,...args){
  const result=await original(scene,city,...args);
  streetShadows(scene,city.pilotSky,city);
  // A direct link can open at the other end of the map. Finish the first
  // visibility pass before submitting that frame, then restore the normal
  // incremental budget. Keep the game's own render callbacks intact.
  const before=scene.onBeforeRender;
  scene.onBeforeRender=function(...params){
    if(window.ride?.G?.scene===scene){
      const {bike}=window.ride.G;
      near(bike.x,bike.z);
      this.onBeforeRender=before;
    }
    before.apply(this,params);
  };
  return result;
}
