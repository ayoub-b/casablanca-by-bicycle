import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {perimeters} from '../src/perimeters.js';

const house=(x,style)=>({style,rings:[[x,0,x+6,0,x+6,2,x,2]]});
const strips=perimeters([house(0,0),house(5000,5),house(-5000,0)]);
const layers=[strips.side,strips.lawn,strips.hem];
const geometry=layers.map((layer,i)=>layer.build(new THREE.ShaderMaterial(),i,0,i===2).geometry);
const data=geometry.map(g=>g.attributes.aEnds.array);
assert.deepEqual(layers.map(l=>l.count),[4,2,12]);
for(let n=0;n<100;n++){
  for(const [x,expected] of [[0,[2,0,4]],[5000,[0,2,4]],[-5000,[2,0,4]],[2500,[0,0,0]]]){
    strips.focus(x,0,.8);
    assert.deepEqual(geometry.map(g=>g.instanceCount),expected);
    for(const [i,g] of geometry.entries()){
      assert.equal(g.attributes.aEnds.array,data[i]);
      assert.equal(g.attributes.aEnds.updateRanges.length,Number(expected[i]>0));
      if(expected[i]){
        assert.equal(g.attributes.aEnds.updateRanges[0].count,expected[i]*4);
        assert.equal(g.attributes.aEnds.array[0],x);
      }
    }
  }
}
strips.focus(600,0,1);
assert.equal(geometry[0].instanceCount,2);
strips.focus(600,0,.4);
assert.equal(geometry[0].instanceCount,0);
console.log('Perimeters, 400 district changes, buffer reuse and quality changes passed');
