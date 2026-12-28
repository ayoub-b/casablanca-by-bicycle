// Curated stops for the map. IDs survive translations and name changes.
export const highlights=new Set([
  40,41,43,341,945,117,510,45,36,104,141,169,310,404,479,492,52,
  1279,115,188,76,94,118,315,834,234,766,333,97,87,186,248,394,418,
  13,34,278,1276,869,99,1047,156,318,211,985,428,861,144,1021,501
]);

// The directory keeps its original spelling. Accept local names and point
// riders to the rendered entrance even when a chain has multiple branches.
export const localNames={
  501:['Villa des Arts','فيلا الفنون'],
  156:['Église Notre-Dame de Lourdes','كنيسة نوتردام دي لورد'],
  318:['Synagogue Beth El','معبد بيت إيل'],
  99:['Musée Slaoui','متحف السلاوي'],
  869:['Casa Oasis','محطة الوازيس'],
  278:['Aeria Mall','أيريا مول'],
  1276:['Technopark','تكنوبارك'],
  115:['La Scala','السقالة'],
  315:['Bennis','حلويات بنيس'],
  834:['Marché Badr','سوق بدر'],
  36:['Barcelo Anfa','بارسيلو أنفا'],
  45:['Movenpick','موفنبيك'],
  141:['Hôtel Farah','فندق فرح'],
  188:['Dar Dada','دار دادا'],
  211:['Institut français','المعهد الفرنسي'],
  234:['Oliveri','أوليفيري']
};
