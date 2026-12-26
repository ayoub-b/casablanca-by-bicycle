// Named destinations on through streets. Their own links are independent of
// the optional tour and race checkpoints. Coordinates are metres east/south.
export const south=[
  ['californie','Californie','كاليفورنيا',-341.1,5941.01,-1.85,'area','California','california casa'],
  ['ain-chock','Aïn Chock','عين الشق',2044.68,6407.42,-.57,'area','Ain Chok','Ain Chock'],
  ['marjane','Marjane Californie','مرجان كاليفورنيا',-1883.26,5712.97,-.10,'shop','Marjane','Marjane California'],
  ['marjane-mers-sultan','Marjane Mers Sultan','مرجان مرس السلطان',2349.95,3680.16,1.71,'shop','Marjane Drissia','Marjane Derb Soltane']
].map(([slug,fr,ar,x,z,yaw,kind,...aliases])=>({
  slug,fr,en:fr,ar,x,z,kind,aliases,w:1.26,arrival:{x,z,yaw},elevation:kind==='shop'?.16:.09
}));
export function southernPlace(slug) {
  return south.find(p=>p.slug===slug || p.slug===({california:'californie',ainchock:'ain-chock'})[slug]);
}
