// Run at the repository root before updating Pages. Only publish the game
// and its route planner. Keep all review material outside this checkout.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
for(const path of ['facades','compare.html','comparison','pilote'])
  assert.ok(!existsSync(path),path+' must stay outside the public site');
const files=['index.html','plan/index.html','plan/reseau.js','README.md',
  ...readdirSync('src',{recursive:true}).filter(p=>p.endsWith('.js')).map(p=>'src/'+p)];
for(const path of files){
  const source=readFileSync(path,'utf8');
  assert.doesNotMatch(source,/\b(?:facades\/|compare\.html|comparison\/|pilote\/|media\.carte\.ma)/i,path);
  if(path.startsWith('plan/'))assert.doesNotMatch(source,/<img\b|new Image\b|\.(?:jpe?g|webp|png)\b/i,path);
}
for(const path of ['data/reseau.json','data/atlas.json','data/traversees.json'])
  assert.doesNotMatch(readFileSync(path,'utf8'),/https?:|data:image|\.(?:jpe?g|webp|png)\b/i,path);
console.log('Checked', files.length, 'public sources and three routing data files');
