// The image 2000965r shows the entrance wing, not the rear of the lot.
// Continue the rear block's two outer walls to the surviving western
// frontage of the adjacent Microsoft footprint. The other wings cross
// mapped roads and are deliberately omitted. Preserve the origin and
// corner count used for facade indexing and the existing building ID.
export function oumTerrace(buildings){
  const ring=buildings[20658]?.rings[0];
  if(ring?.length===16 && Math.abs(ring[0]+4960.7)<.05 &&
      Math.abs(ring[12]+4980.1)<.05 && Math.abs(ring[15]-3892.7)<.05)
    ring.set([-4984.5,3880.2,-4971.6,3875.9],12);
}
