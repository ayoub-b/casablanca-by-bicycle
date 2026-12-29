// Two real junctions just beyond the network clip. Restore them only
// when both approach roads are present, never on a central start.
// Input paths are delta-coded in decimetres, the same as the tiles.
export function outerJunctions(data,ids,node,styles,first){
  const from=ids.get('152200,-29654'),to=ids.get('151966,-29651');
  if(from!==undefined&&to!==undefined){
    // RN9. The long arc follows OSM 1111578613, 1111578612, 1111599212,
    // 1111578607, 1111578611. Close the other side with 1111578610.
    const exit=node(152044,-29811);
    data.edges.push(
      [from,exit,0,70,0,1,0,[152200,-29654,41,-18,33,-30,14,-33,13,-50,-9,-43,-9,-16,-12,-19,-31,-27,-38,-16,-40,-4,-40,9,-35,21,-27,31,-16,38]],
      [exit,from,0,70,0,1,0,[152044,-29811,-3,41,11,43,25,36,36,27,43,12,44,-2]],
      [exit,to,0,70,28,1,0,[152044,-29811,-78,160]]
    );
    styles.push('W','W','W');
  }
  // RP3009. Both OSM nodes are already interior vertices of the two
  // one-way carriageways. Split there, leaving the other tile indices
  // intact. OSM 463281348 permits either direction between those nodes.
  const a=ids.get('-50080,112758'),b=ids.get('-50872,115532');
  const c=ids.get('-50808,115499'),d=ids.get('-49960,112751');
  if([a,b,c,d].some(i=>i===undefined))return;
  let p,q;
  for(let i=first;i<data.edges.length;i++){
    const e=data.edges[i];
    if(e[0]===a&&e[1]===b)p=e;
    if(e[0]===c&&e[1]===d)q=e;
  }
  if(!p||!q||!p[5]||!q[5])return;
  function corner(e,X,Z){
    const t=e[7];
    for(let i=0,x=0,z=0;i<t.length-2;i+=2){
      x+=t[i];z+=t[i+1];
      if(x===X&&z===Z)return i;
    }
  }
  const i=corner(p,-50911,114948),j=corner(q,-50839,114944);
  if(i===undefined||j===undefined)return;
  function split(e,k,X,Z){
    const v=node(X,Z),tail=e.slice();
    tail[0]=e[1]=v;
    tail[7]=[X,Z,...e[7].slice(k+2)];
    e[7]=e[7].slice(0,k+2);
    data.edges.push(tail);
    styles.push('B');
    return v;
  }
  const left=split(p,i,-50911,114948),right=split(q,j,-50839,114944);
  data.edges.push([left,right,3,66,0,0,0,[-50911,114948,72,-4]]);
  styles.push('');
}
