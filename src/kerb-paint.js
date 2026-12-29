// Manual estimates from consecutive Carte.ma frames (2014). Only the
// existing stretches with matching ends and directions are recoloured.
// One key per start, in decimetres. Neither node IDs nor tile order persist
// when loading a different ride. Payload: z, end x/z, left and right finishes.
// 0 natural, 1 faded red, 2 red, 3 blue, 4 green, 5 ochre. null keeps
// the district finish on a side not visible enough in the photographs.
const corners=new Map([
  // Tiznit, 1003047–1003051
  [-9149,[-11449,-9442,-11308,[2, 2]]],
  [-9442,[-11308,-9608,-11226,[2, 2]]],
  [-9608,[-11226,-9886,-11095,[2, 2]]],
  // Fès, 3004316–3004322. The parking side is mostly hidden.
  [5627,[56454,7298,56084,[2, null]]],
  // Panoramique, 3004420–3004426
  [14274,[46111,12547,46654,[2, 2]]],
  // Sidi Abderrahmane, 1003535–1003540. Continuous yellow on the median.
  [-75548,[21812,-75513,21875,[5, 0]]],
  [-75513,[21875,-74791,23347,[5, 0]]],
  [-74791,[23347,-74745,23522,[5, 0]]],
  [-74745,[23522,-74725,23707,[5, 0]]],
  // Pasteur, 1001513–1001517. Inner rim of the Mirabeau roundabout only.
  [15532,[-1354,15456,-1423,[2, 0]]],
  [15456,[-1423,15343,-1432,[2, 0]]],
  [15343,[-1432,15263,-1384,[2, 0]]],
  // Rida Gdira, 3002487–3002493. OSM Torres. Leave the newer roundabout alone.
  [62786,[5346,63100,4654,[2, 4]]],
  [63100,[4654,63163,4499,[2, 4]]],
  [63163,[4499,63223,4409,[2, 4]]],
  [63313,[4179,63282,4013,[2, 4]]],
  [63282,[4013,63292,3363,[2, 4]]],
  // Oued Oum Rabia, 2000692–2000697. Bare concrete by the palms.
  [-44318,[33495,-44294,33313,[0, 0]]],
  [-44294,[33313,-44124,32125,[0, 0]]],
  // Anoual, 000655–000659. Bare tram kerb.
  [-7785,[28244,-7117,28271,[0, 0]]],
]);
export function observedKerb(e) {
  const p=e.pts,mark=corners.get(Math.round(p[0]*10));
  if(mark && Math.round(p[1]*10)===mark[0] &&
    Math.round(p[p.length-2]*10)===mark[1] &&
    Math.round(p[p.length-1]*10)===mark[2])return mark[3];
}
