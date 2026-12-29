// Some long footprints are flats over shops, others are industrial sheds.
// Match the original corner and seed after City has constructed solid rings.
// No change to tile records, corners or the IDs of neighbouring addresses.
const runKey=(x,z)=>x*1048576+z;
const runs=new Map([
  // Avenue de Nice, 000113–15. The standard 20 m height across
  // this OSM block overstates the central red and white civic frontage.
  [-23223,[-3480,80,'squares',200,-0.225,-0.974]],
  [-23731,[-3516,91,'redwings',123,-0.225,-0.974]],
  [-23889,[-3491,61,'squares',200,-0.225,-0.974]],
  [-23308,[-3857,173,'bank',200,0.225,0.974]],
  [-23831,[-4072,66,'lintels',200,0.225,0.974]],
  // Bouchaib Doukkali, 001001–04. Long plots, white render, red
  // courses and a narrower blue panel turning onto the cross street.
  [33410,[28718,88,'squares',167,0.616,0.788]],
  [34279,[27260,108,'piers',167,0.616,0.788,-0.788,0.616]],
  [33252,[29283,99,'courses',135,-0.616,-0.788]],
  [34320,[28455,61,'courses',135,-0.616,-0.788]],
  [35107,[27807,80,'courses',135,-0.616,-0.788]],
  // Réda Guédira, 001665–67. Contrasting frames rising above the
  // stalls, with deep sunshades on the opposite side.
  [43394,[43074,82,'frames',167,0.588,0.809]],
  [42876,[43677,96,'courses',167,0.588,0.809]],
  [43032,[44372,85,'bazaar',167,-0.588,-0.809]],
  [43677,[43415,246,'stall',103,-0.588,-0.809]],
  // Mhamed Boucetta, 2000825–27. Low premises on the west side
  // versus taller flats and shaded shops across the divided avenue.
  [-59353,[31237,254,'arcade',103,0.906,-0.423]],
  [-59209,[31535,255,'arcade',103,0.906,-0.423]],
  [-59164,[31692,1,'arcade',103,0.906,-0.423]],
  [-59131,[31765,0,'arcade',103,0.906,-0.423]],
  [-59311,[31235,211,'arcade',103,0.906,-0.423]],
  [-59122,[32037,72,'arcade',103,0.906,-0.423]],
  [-59088,[31048,78,'squares',167,-0.906,0.423]],
  [-58829,[31504,76,'squares',167,-0.906,0.423]],
  [-58226,[31441,71,'squares',167,-0.906,0.423]],
  // Moulay Mohamed Baamrani, 3001057–59. Pale institutional
  // blocks across the palms from a salmon-coloured corner.
  [93026,[-14512,246,'plain',135,-0.875,0.485]],
  [93051,[-14234,247,'rosebay',135,-0.875,0.485]],
  [92885,[-14745,1,'stall',103,-0.875,0.485]],
  [92954,[-14814,244,'strip',135,-0.875,0.485]],
  [92319,[-14772,245,'squares',199,0.875,-0.485]],
  [92348,[-15017,175,'squares',199,0.875,-0.485]],
  // Imam Elayt Ibn Saad, 3000313–15. The Dar Chabab side and
  // low white campus frame across from the peach residential bays.
  [122488,[-29103,157,'oriel',167,0.857,-0.515]],
  [122604,[-29580,168,'campus',73,-0.857,0.515]],
  // Mekdad Lahrizi 3003327–30. Ivory horizontal bands, apricot
  // stucco and round-headed openings above the next row of shops.
  [48185,[60269,147,'lintels',167,0.588,0.809]],
  [47472,[60102,154,'lintels',167,0.588,0.809]],
  [47534,[60915,69,'loges',167,0.588,0.809]],
  [47095,[61034,184,'lintels',167,0.588,0.809]],
  [48083,[61059,31,'strip',167,-0.588,-0.809]],
  [47979,[61266,23,'strip',71,-0.588,-0.809]],
  [47905,[61321,3,'plain',167,-0.588,-0.809]],
  [47730,[61449,211,'rosebay',167,-0.588,-0.809]],
  [47522,[61596,27,'strip',167,-0.588,-0.809]],
  // Ahl Loghlam 3002812–15. Industrial roofline, high horizontal
  // factory lights and cream piers. Preserve the existing stepped plans.
  [112085,[-3786,240,'works',90,0.276,-0.961]],
  [111980,[-4529,60,'works',67,-0.276,0.961]],
  [111466,[-3998,75,'works',76,0.276,-0.961]],
  // Al Joulane 001702–06. Small shutters opposite the vacant parcel,
  // then the five-storey corner block with two salmon-coloured bays.
  [40967,[37916,120,'stall',103,-0.829,0.559]],
  [41013,[37821,41,'strip',103,-0.829,0.559]],
  [41057,[37711,60,'stall',103,-0.829,0.559]],
  [40813,[37532,37,'stall',103,-0.829,0.559]],
  [40352,[37552,192,'towers',167,0.829,-0.559,0.559,0.829]],
  // Al Imam Chafii 3000257–61. Projecting stucco frames and small
  // paired bays over the metal shutters. Magenta trim at the junction.
  [119487,[-22616,250,'strip',135,0.988,0.156]],
  [119361,[-22708,121,'oriel',135,0.988,0.156]],
  [119384,[-22788,214,'oriel',135,0.988,0.156]],
  [119537,[-23040,87,'oriel',135,0.988,0.156]],
  [119450,[-23098,112,'oriel',135,0.988,0.156]],
  [119570,[-23254,232,'strip',135,0.988,0.156]],
  [119497,[-23590,175,'florist',135,0.988,0.156,-0.156,0.988]],
  [119657,[-23823,157,'plain',135,0.988,0.156]],
  // Mustapha Salamat 2001827–30. Cafés with a glazed mezzanine
  // facing a run of plain, white apartment buildings and workshops.
  // White end walls facing the vacant lot and its side street, 2001827–28.
  [-60589,[57341,220,'gableEnd',135,.866,-.5,-.5,-.866]],
  [-60002,[57128,248,'plain',135,-0.866,0.5]],
  [-59736,[57486,235,'strip',135,-0.866,0.5]],
  [-59697,[57564,236,'strip',135,-0.866,0.5]],
  [-59653,[57633,237,'plain',135,-0.866,0.5]],
  [-59603,[57713,238,'plain',135,-0.866,0.5]],
  [-59562,[57779,239,'plain',135,-0.866,0.5]],
  [-59721,[57878,234,'plain',135,-0.866,0.5]],
  [-60267,[57466,200,'salon',135,0.866,-0.5,-0.5,-0.866]],
  [-60127,[57931,15,'salon',135,0.866,-0.5]],
  [-59954,[58165,230,'strip',135,0.866,-0.5]],
  // 3001784–88. Youssef Ibn Tachafine. The long sunshades face the
  // industrial building across the avenue. Both share the OSM outlines.
  [44871,[12881,94,'slats',167,.454,-.891]],
  [42179,[11005,167,'slats',167,.454,-.891]],
  [44126,[11514,85,'cornermarket',167,-.454,.891]],
  [43777,[10980,83,'archedgate',69,-.454,.891]],
  [43629,[11076,86,'strip',167,-.454,.891]],
  // 2001757–61. Oued Daoura. The residential row with red and cream
  // lintels faces shuttered garages on the other side of the shrubs.
  [-60516,[51447,28,'strip',135,.438,-.899]],
  [-60577,[51568,29,'strip',135,.438,-.899]],
  [-60687,[51361,30,'plain',135,.438,-.899]],
  [-60728,[51443,31,'plain',135,.438,-.899]],
  [-60872,[51260,33,'plain',135,.438,-.899]],
  [-60940,[51376,34,'plain',135,.438,-.899]],
  [-61058,[51316,38,'brick',135,.438,-.899]],
  [-61111,[51292,51,'brick',135,.438,-.899]],
  [-61157,[51125,40,'brick',135,.438,-.899]],
  [-60289,[51301,217,'plain',135,-.438,.899]],
  [-61157,[50764,194,'plain',135,-.438,.899]],
  [-61351,[50621,196,'plain',135,-.438,.899]],
  // 3003807–10. Boulevard du Nil. A public forecourt and white wings,
  // then the one-storey building across the side street. No added signs.
  [50269,[39242,83,'civic',111,-.99,-.16,.16,-.99]],
  [49063,[39436,218,'office',43,-.588,-.809,.809,-.588]],
  [49564,[38815,154,'strip',135,.588,.809]],
  [49555,[38831,208,'rosebay',135,.588,.809]],
  [49438,[38935,170,'rosebay',135,.588,.809]],
  [49316,[38875,126,'strip',135,.588,.809]],
  [49199,[39018,62,'rosebay',103,.588,.809]],
  [49177,[39122,72,'rosebay',103,.588,.809]],
  [49059,[39103,84,'strip',135,.588,.809]],
  // 3001698l–1701l. Separate plaster panels and arched window surrounds.
  [57632,[13843,221,'gallery',167,-.156,-.988]],
  [57468,[13860,222,'roses',167,-.156,-.988]],
  [57244,[13883,223,'strip',135,-.156,-.988]],
  [57346,[13469,248,'rosebay',71,.156,.988]],
  [57218,[13472,157,'strip',71,.156,.988]],

  // Carte.ma 3003704–06, boulevard Mohamed Bouziane.
  [69369,[28520,133,'shops',167]],
  [68462,[28340,131,'gable',167]],
  [68043,[28559,110,'gable',167]],
  [67578,[28778,150,'gable',167]],
  // 3002579–83, the adjoining sheds along boulevard Ali Yata.
  [72465,[-4756,102,'yard',66]],
  [72547,[-4550,120,'yard',66]],
  // Archive fronts. Width, position and height are estimates per envelope.
  // Pairs after the eave give observed outward normals, excluding rear elevations.
  // Oued Tensift, Moulouya and Rue 127. 2001695–99, 2001702–06.
  [-58693,[46006,105,'row',103,.32,.95]],
  [-55883,[45532,110,'corner',103,-.93,.37,-.37,-.93]],
  [-55718,[46078,105,'corner',103,-.93,.37,-.37,-.93]],
  [-55761,[44618,138,'hall',43,.38,.93,-.93,.37]],
  // Souk Selk 2000780–82 and Kissariat Hay Mohammadi 3002402–08.
  [-53886,[25749,66,'hall',42,.48,.88]],
  [53683,[9162,196,'hall',42,-.97,.26]],
  // 3000053–55, 3000212–16, 3003550–53, 3000023–25, 3000270–73.
  [122173,[-21408,181,'row',167,-.99,-.13,.13,-.99]],
  [122819,[-21303,207,'row',167,.13,-.99]],
  [63637,[37712,22,'arches',167,-.54,-.84,-.97,-.23]],
  [114697,[-16133,96,'row',135,-.45,-.89,-.81,.59]],
  [119961,[-25795,215,'row',135,.52,.86]],
  // 3002136–39, 3003736–38, 3003743–46, 2001526–28, 3001879–81.
  [24208,[1795,36,'row',135,.84,.55,.66,-.75]],
  [61838,[31106,77,'ribbon',135,.54,.84,-.84,.55]],
  [60559,[31707,67,'row',167,-1,0,0,-1]],
  [-51104,[36923,130,'row',135,-.99,.15]],
  [23877,[8122,76,'row',167,.79,.61,-.31,.95]],
  // 3001286–88, apartments behind the palm garden.
  [84927,[-20527,13,'flats',199,.35,.94]],
  // Corniche 1003342–46. The small buildings beside the clubs are low
  // pavilions. Shoreward the skyline opens beyond their roofs.
  [-46799,[-1692,91,'sandstone',54,.92,-.39]],
  [-47147,[-1868,135,'rose',42,-.01,-1]],
  [-47447,[-1611,41,'sandstone',53,0,-1]],
  [-46750,[-2501,146,'club',43,-.97,.2]],
  [-46749,[-2520,6,'club',43,-.97,.2]],
  [-46426,[-2390,108,'club',47,-.97,.2]],
  [-47096,[-2689,235,'club',43,-.32,.95,.95,.33]],
  [-47887,[-2366,12,'club',47,.11,.99]],
].map(([x,row])=>[runKey(x,row[0]),row]));

// These walls carry a colour sample only. Reuse the corner lookup that
// already runs for every lot. The style and height stay exactly as supplied.
// See data/network/plaster.csv for each archive view and footprint.
for(const [x,z,seed,style,tint] of [
  [-22912,-9729,27,2,0xeae4df],
  [-19301,-6038,10,2,0xeee2d4],
  [-19420,-5790,20,2,0xeee3de],
  [-20523,-5416,208,2,0xf2d5d2],
  [-22120,-4810,37,2,0xefe1d5],
  [-23140,-3412,193,2,0xeae5df],
  [-20862,3564,113,2,0xefe2d4],
  [-21357,7652,13,2,0xebdcd6],
  [-20473,7319,135,2,0xebe2dc],
  [-19537,6992,204,2,0xeee4d9],
  [-19213,6806,127,2,0xeee2d0],
  [-18909,6680,84,2,0xefdfd3],
  [-18673,9168,201,2,0xe2dcd9],
  [-21408,8246,190,2,0xeedede],
  [-16628,20102,33,2,0xeee4db],
  [-16258,19888,118,2,0xede5d8],
  [-13226,19778,241,2,0xefd0c7],
  [-13095,19924,156,2,0xf1cdc3],
  [-13680,21931,232,2,0xefdece],
  [-13684,22182,54,2,0xeee3d7],
  [-13201,19525,34,2,0xf3d3cb],
  [-15021,9382,99,2,0xeee4d9],
  [-14114,9504,219,2,0xece4e0],
  [-15469,3729,6,3,0xece2d6],
  [-15272,4078,61,2,0xebe7dd],
  [-16699,2756,196,3,0xeedab5],
  [-13421,-6749,197,2,0xefe1d8],
  [-13543,-6696,163,2,0xefe1d7],
  [-13697,-6644,182,2,0xece5de],
  [-14120,-6813,131,2,0xeae4e1],
  [-14189,-6128,202,2,0xe8ded7],
  [-12256,-11016,161,2,0xebe4e1],
  [-3938,-2064,70,2,0xefe2df],
  [-6511,135,216,2,0xefdfcb],
  [-7708,748,98,2,0xede6da],
  [-5939,-56,88,2,0xeadfdc],
  [-2308,879,161,2,0xebe1d4],
  [1029,1903,124,1,0xf0e0db],
  [3940,3329,108,1,0xefe0d2],
  [3849,3619,124,1,0xe9e6e1],
  [4463,1704,124,1,0xeadfdc],
  [10913,-1508,238,1,0xeee3de],
  [5326,4121,51,1,0xede4dc],
  [9949,1167,67,3,0xece5df],
  [10344,-1094,245,1,0xede4de],
  [10620,5484,215,1,0xeee2d7],
  [9398,6517,140,1,0xf0ded3],
  [9803,12361,98,2,0xeae2dc],
  [10259,9359,124,1,0xf0decd],
  [11341,9911,88,1,0xeee4dc],
  [19528,11516,83,2,0xe5dccf],
  [18773,7277,124,2,0xece5de],
  [15074,6481,234,1,0xe9e5e0],
  [13488,10412,88,2,0xe9e5e0],
  [13440,9970,124,2,0xece4cf],
  [15376,3489,161,1,0xe9e6e0],
  [21695,1670,64,2,0xece4df],
  [21100,-1158,120,2,0xe8e4e0],
  [20324,2647,88,2,0xede4de],
  [20939,2388,89,2,0xeee4db],
  [-46601,24654,97,2,0xeedbd1],
  [-49146,28232,161,2,0xeae5e0],
  [-49268,28402,242,2,0xece4dd],
  [-48810,27533,51,2,0xece5df],
  [-44724,33829,101,3,0xead8cb],
  [-44714,33744,81,3,0xe8ddd0],
  [-39903,22768,150,5,0xece5de],
  [-23237,27944,240,2,0xeee3d5],
  [-25286,26380,205,2,0xeee4dd],
  [-18948,23666,124,2,0xeee0d3],
  [-45252,40107,30,3,0xeeddce],
  [-45442,39858,239,3,0xecdfd6],
  [-46057,39868,130,3,0xe1d3d5],
  [-45870,38794,7,3,0xf0deca],
  [-13839,27248,168,2,0xeee4dd],
  [-3684,44920,100,2,0xefe0d5],
  [-4288,42169,19,2,0xeee0d5],
  [29512,31617,207,2,0xebe4e0],
  [22331,32329,56,2,0xece5de],
  [16756,36869,74,2,0xece4e0],
  [12238,35857,0,2,0xede1d5],
  [23144,36977,161,2,0xe6e0db],
  [16801,62946,93,2,0xf2c4b5],
  [8045,66510,112,2,0xf0d4bf],
  [-26810,-834,13,2,0xefe1d6],
  [-29172,43,91,2,0xede1dc],
  [-24513,-2088,241,2,0xede3d1],
  [-25025,-1891,252,2,0xece6dd],
  [-24846,-1938,253,2,0xede5dd],
  [-44761,213,5,2,0xe7e2de],
  [-44498,241,6,2,0xeae5dc],
  [-25589,69257,120,3,0xefded1],
  [-42376,68042,121,2,0xe6ddd6],
  [-40821,64700,251,2,0xe8d9c9],
  [-41521,67478,124,2,0xebddd7],
  [-41516,67405,48,2,0xe8deda],
  [-51245,15044,171,2,0xe5d9d9],
  [-53029,46965,249,2,0xeddab8],
  [-59918,47159,185,2,0xeae4e1],
  [-60197,46797,220,2,0xeae5df],
  [-58041,29445,85,2,0xece5de],
  [-58785,33842,88,2,0xf2d3ca],
  [-63782,46263,200,2,0xebe4e0],
  [-51487,45742,90,2,0xeedccd],
  [-65900,45304,147,2,0xebe5df],
  [-64813,46675,187,2,0xeae6df],
  [-59598,30814,121,2,0xf6cac0],
  [-68419,26828,79,5,0xede3de],
  [-59463,51975,8,2,0xe9e6e0],
  [-59525,52097,9,2,0xeae4de],
  [-57741,52848,92,2,0xedd5c4],
  [-54596,50998,108,2,0xebe4dc],
  [-55817,51471,121,2,0xe9e5e1],
  [-57167,61201,173,2,0xf0decd],
  [-53677,58758,138,2,0xf1d9bd],
  [-58110,52858,138,2,0xeed7b4],
  [24113,5668,212,2,0xede2d2],
  [35921,-8610,53,2,0xede1d3],
  [28880,-1690,74,2,0xefe0d3],
  [46135,12964,159,2,0xeee3d9],
  [46822,1145,90,2,0xebdaca],
  [42416,40518,88,2,0xede4d2],
  [43519,41998,92,2,0xede3cf],
  [39655,45934,102,2,0xeee0d1],
  [39719,46017,116,2,0xeee3d7],
  [47547,40621,106,2,0xefe0d4],
  [33601,47675,53,2,0xeee2d8],
  [40076,46268,207,2,0xe8e3dc],
  [42490,40812,222,2,0xeac1bd],
  [31659,47539,203,2,0xefe1d6],
  [46478,41382,160,2,0xeed9c9],
  [32129,47690,211,2,0xeee0d6],
  [42443,40751,168,2,0xefcac4],
  [36696,49256,124,2,0xefd3ce],
  [48856,13871,174,2,0xf7ccba],
  [58997,13597,214,2,0xeee1da],
  [68542,8288,245,2,0xebe4df],
  [61585,13458,139,2,0xf0dad3],
  [57848,13782,151,2,0xefe0d2],
  [61577,13457,2,2,0xe6e0d9],
  [55994,13551,235,5,0xf0ddcf],
  [71684,27183,54,2,0xefe0d4],
  [64076,31246,117,2,0xecddd0],
  [69914,28101,137,2,0xeadad1],
  [66517,29907,169,2,0xe7d3c5],
  [70068,28164,216,2,0xf0ded1],
  [53105,35858,241,2,0xecd1af],
  [51468,37219,238,2,0xeee1cf],
  [61844,49310,91,2,0xede3d6],
  [61805,49129,92,2,0xf1d9c8],
  [78142,-5426,130,2,0xefe1e0],
  [80417,-6506,70,2,0xeee4dd],
  [79356,-5990,98,2,0xefe0d2],
  [93541,-10596,184,2,0xebe7dc],
  [92025,-3456,99,2,0xeee1d0],
  [92678,-3950,122,2,0xece4e0],
  [71973,-8870,31,2,0xeae5e0],
  [88019,29958,173,2,0xece5dd],
  [88237,29787,116,2,0xeee4da],
  [108437,-22701,29,2,0xedcacc],
  [119189,-26922,229,2,0xeeded9],
  [96386,19449,65,2,0xe8d6c5],
  [111800,7831,215,2,0xe6d2cc],
  [127287,-24148,169,2,0xebe4df],
  [125807,-22326,236,2,0xe9e3dd],
  [124480,-26662,133,2,0xe5ded6],
  [124391,-26786,156,2,0xeaddd9],
  [-42716,46196,5,2,0xeadfd3],
  [-58768,33696,190,2,0xeeddd1],
  [28116,8890,72,2,0xeee3d8],
  [34180,47193,95,2,0xefdbc2],
  [58631,10510,87,2,0xefd6d8],
  [48060,40395,200,2,0xedddca],
  [80036,28449,6,2,0xf0dbca],
  [112049,-21136,43,2,0xebe4e0],
  [-6301,28027,118,2,0xeee0c6],
  [25036,34953,70,2,0xe6d4c6],
  [35867,26675,32,2,0xeee5db],
  [21922,29235,69,2,0xeae5e0],
  [19613,50183,80,2,0xeae2de],
  [32503,47321,41,2,0xeee1cf],
  [34021,47541,139,2,0xece4df],
  [-187,6804,161,1,0xeae5e0],
  [4852,13512,51,2,0xede5da],
  [14819,8161,135,1,0xece8da],
  [-1910,953,46,2,0xece1ce],
  [-4515,77,24,2,0xeae3dd],
  [-4207,-121,88,2,0xece5de],
  [-19201,3886,160,2,0xede1cc],
  [-17817,14997,242,2,0xe7e1de],
  [10215,2589,51,1,0xede5db],
  [-22743,8209,171,2,0xe9ddd7],
  [-54868,59706,186,2,0xf1c9bf],
  [-31339,29394,38,2,0xeae4e1],
  [-59710,47611,110,2,0xeae5e0],
  [127423,-27429,71,2,0xf3cfcc],
  [121782,-26326,46,2,0xeedbce],
  [118836,-26764,4,2,0xede4cd],
  [109360,-22732,101,2,0xebe1db],
  [56155,13424,74,2,0xf7cec7],
  [23483,2937,129,2,0xece5de],
  [33993,1647,206,2,0xeee0db],
  [58517,10843,74,2,0xeed4c6],
  [58593,10519,162,2,0xeedbd0],
  [92315,-2994,102,2,0xede3d1],
  [93041,-3180,124,2,0xece4df],
  [86494,23800,169,2,0xece5de],
  [44721,42644,99,2,0xede0d4],
  [-9851,-3707,88,2,0xefdfd1],
  [-22311,-4092,28,2,0xebe6df],
  [26501,33847,250,2,0xedd6d4],
  [29188,31921,23,2,0xebe3e0],
  [31786,30589,113,5,0xede4d2],
  [-10814,-2831,14,2,0xe9e0cf],
  [-11696,-5111,125,2,0xeae6df],
  [-16824,216,103,2,0xeee4d9],
  [9373,6413,255,1,0xf0dacf],
  [3343,3471,14,1,0xece6de],
  [-6072,-1331,124,2,0xede4de],
  [-38934,-5624,6,2,0xe9e6e0],
  [-52692,58579,233,2,0xefe1dd],
  [-59650,43048,245,2,0xeedec3],
  [-51416,38756,108,2,0xeae5e0],
  [-28229,27378,108,2,0xeddfd3],
  [126115,-29278,117,2,0xe9ddd1],
  [74819,-11397,52,2,0xede4de],
  [112554,289,38,2,0xe9d7d0],
  [112549,279,234,2,0xe9d6c7],
  [54434,57119,201,2,0xece2d6],
  [51043,59143,4,2,0xeedcc0],
  [38156,55920,246,2,0xefe0d6],
  [60873,38478,114,2,0xebe6de],
  [65947,36116,51,2,0xeeded3],
  [70585,32994,59,2,0xebd7cb],
  [74540,25813,0,2,0xecded1],
  [66938,29034,107,2,0xf0ddc8],
  [-19744,-5667,152,2,0xeee1da],
  [-24472,-3527,238,2,0xecdacc],
  [-24246,-3895,240,2,0xf1decd],
  [-25276,-1589,240,2,0xeae6df],
  [-37417,-7135,16,2,0xeae5e0],
  [-13266,20974,221,2,0xf0ded4],
  [-13296,21103,71,2,0xede6dc],
  [25085,15674,54,2,0xe8e1d8],
  [12068,5863,187,1,0xf0dccb],
  [10372,7921,51,1,0xeee3db],
  [34932,47590,30,2,0xefe0d4],
  [34112,24770,119,2,0xece4df],
  [5764,28551,73,2,0xebe5df],
  [-4671,28204,243,2,0xeee5dc],
  [-19084,9056,62,2,0xefe2d8],
  [13699,-992,162,1,0xebe0dd],
  [-18681,3081,234,2,0xebe5df],
  [3478,8407,88,1,0xefe1dd],
  [-7687,-9717,109,2,0xeee3d8],
  [-31358,28638,91,2,0xecdfce],
  [-29383,27690,182,2,0xeee4d8],
  [-55099,51195,112,2,0xe9e5e1],
  [-8670,43863,184,2,0xeee2db],
  [-3698,44673,198,2,0xece6dd],
  [125150,-25378,186,2,0xebdfd2],
  [78823,-6231,92,2,0xede3d1],
  [91301,-2220,251,5,0xefcec9],
  [-13556,-5266,127,2,0xefe0cd],
  [-23910,-2536,95,2,0xeaded5],
  [19360,10923,88,2,0xe9dcd0],
  [-15448,-6171,167,2,0xe8dbd2],
  [-18700,23216,124,2,0xede5dd],
  [-6500,-1565,152,2,0xf0dcc4],
  [3854,8595,67,1,0xece0d5],
  [-12037,-10505,236,2,0xefdfd4],
  [-52910,61096,97,2,0xecd7ca],
  [-44702,34500,239,3,0xecd0c3],
  [-44657,34515,55,3,0xf0dfd0],
  [-50400,25324,135,2,0xeae6df],
  [-32156,29234,197,2,0xede0d6],
  [-22936,28203,124,2,0xeedfd1],
  [-57018,47931,160,2,0xefdecb],
  [-61974,51016,45,2,0xeee4da],
  [-62068,51002,46,2,0xecc7c8],
  [-62166,50988,47,2,0xeae3df],
  [47777,13427,159,2,0xe9e5e1],
  [15222,4541,127,1,0xebe6de],
  [22359,2733,168,2,0xefdfca],
  [26218,6665,243,2,0xede5dd],
  [25906,5990,42,2,0xeae4e0],
  [33238,1231,179,2,0xeee4de],
  [87553,-3374,107,2,0xede5de],
  [85605,32323,221,2,0xefccc0],
  [66906,35411,52,2,0xefdbcd],
  [-25415,68956,253,2,0xeee2d4],
  [-9048,-2829,14,2,0xefe2d7],
  [-8952,-3159,52,2,0xeee4de],
  [-21396,-4854,24,2,0xeee4db],
  [21831,42511,149,2,0xece5de],
  [33181,47784,224,2,0xefc8c8],
  [-13601,-6310,124,2,0xece6dd],
  [-15905,3282,67,2,0xece4df],
  [-15812,3454,234,2,0xeee3d8],
  [-11563,13826,88,2,0xeee3dc],
  [10903,4778,127,1,0xebe6de],
  [710,2250,161,1,0xede5dd],
  [-58708,42969,223,2,0xf0decf],
  [-24569,26806,209,2,0xeee0d3],
  [-24698,26693,86,2,0xefddcf],
  [123133,-28551,164,2,0xefded6],
  [14988,2929,161,1,0xede5da],
  [92743,-3390,123,2,0xece4df],
  [-14326,27091,197,2,0xede5de],
  [33008,47665,227,2,0xebccce],
  [-52195,13853,14,2,0xefe3dd],
  [-56978,61062,176,2,0xebe5e0],
  [-56909,61012,177,2,0xe9e5e1],
  [-52238,57986,99,2,0xefdfd0],
  [-45540,35740,106,3,0xeedfd2],
  [-57103,29171,86,2,0xeee4d6],
  [-55617,51154,138,2,0xebe4e0],
  [-55548,51126,139,2,0xebe5df],
  [-42998,61676,121,2,0xefdfc9],
  [112843,-18930,35,2,0xede4df],
  [113162,-18772,51,2,0xefdbc9],
  [46906,2978,225,2,0xf1dbc8],
  [89194,-3694,133,2,0xebe5df],
  [88857,-3065,229,2,0xebe6de],
  [90297,28662,52,2,0xebe4dd],
  [90410,28541,74,2,0xebe3d6],
  [72649,26692,105,2,0xeee3d7],
  [72286,26977,155,2,0xf6cfc5],
  [33541,57156,102,2,0xebe5e0],
]){
  const key=runKey(x,z);
  if(!runs.has(key))runs.set(key,[z,seed,null,style,tint]);
}

import {boulevardWall} from './boulevards/elevation.js';
export function observedHeight(b){
  if(b.boulevard&&!b.skip){
    const p=b.boulevard;
    if(p.kind==='tint')b.plaster=p.paint;
    else {b.color=p.paint;b.observed='boulevard'}
    return p.h;
  }
  const r=b.rings[0],run=runs.get(runKey(Math.round(r[0]*10),Math.round(r[1]*10)));
  if(!run||Math.round(r[1]*10)!==run[0]||b.seed*256!==run[1]||b.bare||b.skip)return;
  if(run[2]===null){
    if(!b.color&&b.style===run[3])b.plaster=run[4];
    return;
  }
  b.observed=run[2];
  if(run.length>4)b.frontage=run;
  b.style=run[2]==='yard'?4:2;
  return run[3]/10;
}

const plaster=['#efe4ce','#f6ecd8','#e6d7bf','#f2e7d4','#ede0ca'];
// Ordinary walls and mouldings share the existing building buffers. One
// long retail front is divided at the changes of paint, not into new lots.
export function observedWall(b,t,x,z,X,Z,{wall,colour,flat,fine,free},ledge){
  if(b.boulevard)return boulevardWall(b,t,x,z,X,Z,{wall,colour,flat,fine,free},ledge);
  // A repeated endpoint on a rounded corner has no wall surface.
  if(x===X&&z===Z)return true;
  const H=b.h,L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  const panel=(a,c,y,h,seed,style,paint)=>wall(t,x+a*dx,z+a*dz,x+c*dx,z+c*dz,
    y,h,H+.5,seed,style,colour(paint));
  if(b.frontage){
    const [,,kind,,nx,nz,rx,rz]=b.frontage;
    const front=L>(kind==='rosebay'?4.5:5)&&(dz*nx-dx*nz>.9||rx!=null&&dz*rx-dx*rz>.9);
    const cap=(u,v,y,h,d,tint)=>ledge(t,x+u*dx,z+u*dz,x+v*dx,z+v*dz,dz,-dx,
      y,h,d,b.seed,colour(tint));
    // The white building on Boulevard du Nil has a diagonal plan. The
    // side and front photographs show narrow grouped vertical openings.
    if(kind==='civic'||kind==='office'){
      const paint=kind==='civic'?'#f8f3e8':'#e6d3ad';
      if(!front){panel(0,L,0,H+.86,b.seed,8,paint);return true}
      const count=Math.max(2,Math.round(L/(kind==='civic'?2.08:4.7)));
      for(let j=0;j<count;j++){
        const a=L*j/count,c=L*(j+1)/count,w=(c-a)*.31,door=j===(count>>1);
        panel(a,a+w,0,H+.86,b.seed,8,paint);
        let last=0;
        panel(c-w,c,0,H+.86,b.seed,8,paint);
        for(let f=0;f<(kind==='civic'?3:1);f++){
          const base=f?4+(f-1)*3.2:0,y=base+(door&&!f?.08:.72);
          panel(a+w,c-w,last,y,b.seed,8,paint);
          panel(a+w,c-w,y,base+3,b.seed,15,j%3?'#3b454b':'#596568');
          last=base+3;
        }
        panel(a+w,c-w,last,H+.86,b.seed,8,paint);
      }
      cap(0,L,3.55,.18,.55,paint);
      return true;
    }
    if(kind==='archedgate'){
      const ivory='#eee7d9',stone='#b99672',door='#504c51';
      const side=(a,c)=>{
        panel(a,c,0,1.52,b.seed,6,'#a69b90');
        panel(a,c,1.52,H+.86,b.seed,8,ivory);
      };
      if(!front||L<44){side(0,L);return true}
      // A closed arched door at 3001787. Short chord sections form
      // the voussoirs without adding another material or draw pass.
      const m=L*.55,r=2.86;
      side(0,m-r);side(m+r,L);
      for(let j=0;j<20;j++){
        const a=m-r+2*r*j/20,c=a+r*.10;
        const h=2.46+Math.sqrt(r*r-((a+c)*.5-m)**2);
        panel(a,c,0,h,b.seed,7,door);
        panel(a,c,h,h+.34,b.seed,8,stone);
        panel(a,c,h+.34,H+.86,b.seed,8,ivory);
      }
      for(const u of [m-r-.28,m+r])cap(u,u+.28,0,2.95,.22,stone);
      cap(0,L,H+.54,.31,.29,'#e6ddcd');
      return true;
    }
    if(kind==='gableEnd'||kind==='plain'&&b.frontage[1]===248&&b.frontage[0]===57128&&
      dz*(-.5)+dx*.866>.9){
      const blank=front||kind==='plain';
      panel(0,L,0,H+.86,b.seed+(blank?0:14),blank?8:2,'#efe6d9');
      return true;
    }
    if(kind==='plain'||kind==='brick'){
      const colour=kind==='brick'?'#b46154':plaster[b.frontage[1]%5];
      if(!front){panel(0,L,0,H+.85,b.seed+14,2,colour);return true}
      const n=Math.max(1,Math.round(L/10.5));
      for(let j=0;j<n;j++){
        const a=j*L/n,c=(j+1)*L/n,t=(b.seed+j*.683)%1;
        // White and clay frames, small upper windows, no invented text.
        const skin=kind==='brick'?colour:plaster[(b.frontage[1]+j)%5];
        panel(a,c,3.8,H+.85,t+16,2,skin);
        const hue=kind==='brick'?'#925856':['#94827a','#a59d93','#988778'][(b.frontage[1]+j)%3];
        for(let i=0;i<3;i++){
          const u=a+i*(c-a)/3,v=u+(c-a)/3;
          panel(u,u+.24,0,3.8,t,8,skin);
          panel(u+.24,v,0,2.95,(t+i*.38)%1,13,hue);
          panel(u+.24,v,2.95,3.8,t,8,skin);
        }
        cap(a,c,3.7,.26,.55,skin);
        cap(a+.19,c-.19,2.91,.16,.15,'#855c48');
      }
      return true;
    }
    // The frontage survey records openings, not names of businesses.
    // Keep the existing shop lighting, clock and shelves, without signage.
    const bay=(u,v,t,paint,accent,shut,cafe)=>{
      const market=kind==='cornermarket',w=v-u;
      panel(u,v,0,2.77,t,shut?13:cafe?14:12,paint);
      panel(u,v,2.77,3.17,t,8,shut?paint:accent);
      panel(u,v,3.17,3.98,t,8,paint);
      if(!fine||shut||market||(!cafe&&t<.22))return;
      const nx=dz,nz=-dx,depth=cafe?1.18:.78+.31*t;
      const m=(u+v)*.5;
      if(free(x+dx*m+nx*depth,z+dz*m+nz*depth))return;
      const edgeA=nx*depth,edgeB=nz*depth,h=2.91,k=h-depth*.39;
      const colour1=colour(cafe?'#ac3b3b':t<.43?'#5c7975':t<.71?'#af6951':'#3b6481');
      const count=!cafe&&t>.8?5:1,span=(w-.32)/count;
      for(let j=0;j<count;j++){
        const a=u+.16+span*j,r=a+span;
        const A=x+a*dx,B=z+a*dz,C=x+r*dx,D=z+r*dz,tint=j%2?colour('#f5e1ba'):colour1;
        flat([A,h,B,C,h,D,C+edgeA,k,D+edgeB,A+edgeA,k,B+edgeB],[.36*nx,.93,.36*nz],tint,t);
        flat([A+edgeA,k-.18,B+edgeB,C+edgeA,k-.18,D+edgeB,C+edgeA,k,D+edgeB,A+edgeA,k,B+edgeB],
          [nx,0,nz],tint,t);
      }
    };
    const storefront=(a,c,seed,paint,accent)=>{
      const n=Math.max(1,Math.round((c-a)/4.3));
      for(let j=0;j<n;j++){
        const t=(seed+j*.618)%1,shut=kind!=='cornermarket'&&(seed*19+j*.618)%1>.78;
        bay(a+j*(c-a)/n,a+(j+1)*(c-a)/n,t,paint,accent,shut,false);
      }
    };
    // The white civic facade on Avenue de Nice is divided into two
    // dark, red-edged wings and a taller central entrance (000114l).
    if(kind==='redwings'){
      const paint='#eee7d9',edge='#ac3844',dark='#343e4a';
      if(!front||L<12){panel(0,L,0,H+.86,b.seed,8,paint);return true}
      const span=L*.215;
      for(const a of [0,L-span]){
        const u=a+.33,v=a+span-.33,m=(u+v)*.5;
        panel(a,u,0,H+.86,b.seed,8,edge);
        panel(v,a+span,0,H+.86,b.seed,8,edge);
        panel(u,v,0,3.54,b.seed,8,paint);
        panel(u,v,3.54,H+.86,b.seed,15,dark);
        cap(a,u,3.54,H-2.68,.22,edge);
        cap(m-.045,m+.045,3.54,H-2.68,.22,'#817a78');
        cap(v,a+span,3.54,H-2.68,.22,edge);
        for(let i=0;i<5;i++)cap(u,v,3.54+i*(H-2.78)/4,.1,.19,'#958e8a');
      }
      const w=(L-2*span)/4;
      for(let j=0;j<4;j++){
        const a=span+j*w,c=a+w;
        panel(a,c,0,.33,b.seed,8,'#aa9484');
        panel(a,c,.33,6.65,b.seed,15,j===0||j===3?'#3b3b40':'#515866');
        panel(a,c,6.65,7.64,b.seed,8,paint);
        panel(a,a+.26,7.64,10.15,b.seed,8,paint);
        panel(a+.26,c-.26,7.64,10.15,b.seed,15,'#5d5851');
        panel(c-.26,c,7.64,10.15,b.seed,8,paint);
        panel(a,c,10.15,H+.86,b.seed,8,paint);
        cap(a,a+.25,.32,6.57,.49,'#ccbeaa');
        cap((a+c)*.5-.042,(a+c)*.5+.042,7.64,2.51,.12,'#8e8573');
      }
      for(const y of [2.83,6.58,10.2])cap(span,L-span,y,.19,.59,'#d7c9b9');
      cap(span,L-span,11.02,.16,.13,'#41647b');
      return true;
    }
    if(kind==='bank'||kind==='campus'){
      const bank=kind==='bank',paint=bank?'#d8cbb7':'#f3efe3';
      if(!front){panel(0,L,0,H+.86,b.seed,8,paint);return true}
      const n=Math.max(2,Math.round(L/(bank?4.1:2.55)));
      for(let i=0;i<n;i++){
        const a=i*L/n,c=a+L/n,v=a+.28;
        const door=i===Math.floor(n/2),base=door?.1:bank?.58:1.04;
        panel(a,v,0,7,b.seed,8,paint);
        panel(v,c,0,base,b.seed,8,paint);
        panel(v,c,base,bank?3.5:2.65,b.seed,15,bank?'#6c9094':'#705953');
        panel(v,c,bank?3.5:2.65,4.86,b.seed,8,paint);
        panel(v,c,4.86,6.58,b.seed,15,bank?'#454b51':'#685e58');
        panel(v,c,6.58,7,b.seed,8,paint);
        cap(a,v,0,6.98,.2,paint);
        cap((v+c)*.5-.05,(v+c)*.5+.05,base,(bank?3.5:2.65)-base,.12,'#ddd7c8');
      }
      panel(0,L,7,H+.86,b.seed+(bank?14:0),bank?2:8,bank?'#f0e2c9':paint);
      cap(0,L,3.58,.22,.59,paint);
      cap(0,L,6.89,.3,.5,paint);
      return true;
    }
    if(kind==='courses'||kind==='frames'||kind==='squares'||kind==='piers'||kind==='bazaar'||kind==='arcade'){
      const ivory='#efe5d2',red='#a34c49',blue='#505f78',frames=kind==='frames',arcade=kind==='arcade';
      if(!front){panel(0,L,0,H+.86,b.seed+14,2,ivory);return true}
      const n=Math.max(1,Math.round(L/(arcade?8.6:13.8)));
      for(let i=0;i<n;i++){
        const a=i*L/n,c=a+L/n,w=c-a,t=(b.seed+i*.618)%1;
        const pale=i%4===2?'#e4c4ae':i%4===1?'#e7d8c3':ivory;
        const paint=arcade?'#f4eddd':frames?'#eedabc':pale;
        const accent=kind==='piers'||kind==='courses'&&i===1?blue:frames||kind==='courses'?red:'#b69a79';
        const shade=kind==='bazaar'?['#95363d','#9c804e','#2f7670','#5b627a'][i%4]:accent;
        // Two banks and a laboratory on Boucetta have glazed lobbies,
        // not displays of merchandise. The signs in the archive are dated.
        const unit=arcade&&[0,1,255].includes(b.frontage[1]);
        if(unit){
          const stripe=b.frontage[1]===0?'#37775e':b.frontage[1]===1?'#bf7338':'#803c40';
          const step=w/3;
          for(let j=0;j<3;j++){
            const l=a+j*step,r=l+step;
            panel(l,l+.17,0,3.1,t,8,'#c4bcb0');
            panel(l+.17,r,0,3.1,t,15,j===1?'#344d59':'#719497');
          }
          panel(a,c,3.1,3.38,t,8,stripe);
          panel(a,c,3.38,3.98,t,8,paint);
        }else storefront(a,c,t,paint,shade);
        cap(a,c,3.62,.26,arcade?.81:.43,shade);
        if(arcade){
          panel(a,c,3.98,H+.86,t+14,2,paint);
          for(const y of [4.1,7.3]){
            const u=a+w*.31,v=c-w*.31;
            cap(u,v,y,.26,.56,'#dacbb9');
            for(let j=0;j<5;j++){
              const x=u+(v-u)*j/5;
              cap(x,x+.09,y+.26,.57,.45,'#c8af97');
            }
            cap(u,v,y+.83,.09,.46,'#9b795a');
          }
        }else{
          const band=kind==='courses';
          panel(a,c,3.98,H+.86,t+(band||kind==='bazaar'?8:i%2?14:16),2,paint);
          if(band||frames)for(let y=6.9;y<H;y+=3.2)cap(a,c,y,frames?.21:.27,frames?.18:.38,accent);
          if(frames||kind==='piers'){
            const m=Math.max(1,Math.floor(w/3.4));
            for(let j=0;j<=m;j++){
              const x=a+(w-.19)*j/m;
              cap(x,x+.19,3.86,H-3.42,.23,accent);
            }
          }
          if(kind==='squares'&&i%3===1){
            const u=a+w*.28,v=c-w*.28;
            for(let y=6.9;y<H;y+=3.2)cap(u,v,y,.34,.58,'#ded1bf');
          }
        }
      }
      return true;
    }
    if(kind==='works'){
      const paint=b.frontage[1]===240?'#e4d7bf':'#f0ebdf';
      if(!front){panel(0,L,0,H+.86,b.seed,8,paint);return true}
      const span=L/Math.max(1,Math.round(L/5.6));
      for(let a=0;a<L-.01;a+=span){
        const c=a+span,m=(a+c)*.5;
        panel(a,c,0,H*.48,b.seed,8,paint);
        panel(a,a+.48,H*.48,H*.75,b.seed,8,paint);
        panel(a+.48,m,H*.48,H*.75,b.seed,15,'#465256');
        panel(m,m+.12,H*.48,H*.75,b.seed,8,paint);
        panel(m+.12,c,H*.48,H*.75,b.seed,15,'#505356');
        panel(a,c,H*.75,H+.86,b.seed,8,paint);
        cap(a,a+.48,H*.44,H*.42,.23,paint);
      }
      cap(0,L,H+.34,.23,.48,'#bdb4a6');
      cap(0,L,H*.47,.17,.22,'#d7c6ad');
      return true;
    }
    if(kind==='lintels'||kind==='oriel'||kind==='towers'||kind==='salon'||
      kind==='florist'||kind==='loges'||kind==='stall'){
      const salmon=kind==='oriel',pair=kind==='towers',cafe=kind==='salon';
      const frontPaint=salmon?'#eec39d':pair?'#ebd1ac':kind==='florist'?'#d69883':'#f2e7d5';
      if(!front){panel(0,L,0,H+.86,b.seed+14,2,frontPaint);return true}
      const count=Math.max(1,Math.round(L/(kind==='lintels'?10.4:kind==='loges'?11.6:15)));
      for(let i=0;i<count;i++){
        const a=i*L/count,c=(i+1)*L/count,w=c-a,t=(b.seed+i*.618)%1;
        const paint=kind==='lintels'&&i%3===2?'#e6ae98':frontPaint;
        const accent=cafe?'#473c37':kind==='florist'?'#b84070':kind==='stall'?'#527473':'#9c5948';
        // Distinguish the brighter shopfronts from the closed workshops.
        // Leave the shutters legible, with a cloth shade over the open bays.
        const shops=Math.max(1,Math.round(w/4.5));
        for(let j=0;j<shops;j++){
          const u=a+j*w/shops,v=a+(j+1)*w/shops,m=(u+v)*.5;
          const shut=!cafe&&kind!=='florist'&&(salmon?j%3!==1:(j+i+b.frontage[1])%3===1);
          bay(u,v,(t+j*.37)%1,paint,accent,shut,cafe);
        }
        cap(a,c,3.76,.21,.38,paint);
        if(cafe){
          const n=Math.max(1,Math.round(w/3.6));
          for(let j=0;j<n;j++){
            const l=a+j*w/n,r=l+w/n;
            panel(l,l+.25,3.98,7.14,t,8,accent);
            panel(l+.25,r,3.98,4.52,t,8,accent);
            panel(l+.25,r,4.52,6.54,t,15,j%2?'#425c5a':'#3e4c57');
            panel(l+.25,r,6.54,7.14,t,8,accent);
          }
          panel(a,c,7.14,H+.86,t+14,2,paint);
          cap(a,c,6.92,.21,.52,paint);
        }else if(salmon||pair){
          const left=a+w*.18,right=a+w*.82,m=(a+c)*.5;
          const trim=pair?'#be625a':b.frontage[1]%2?'#cd8c77':'#e0ae87';
          panel(a,left,3.98,H+.86,t+14,2,paint);
          panel(right,c,3.98,H+.86,t+14,2,paint);
          panel(m-.18,m+.18,3.98,H+.86,t,8,paint);
          for(const [u,v]of [[left,m-.18],[m+.18,right]]){
            panel(u,v,3.98,H+.86,t+16,2,trim);
            if(salmon)for(const y of [6.9,10.1])cap(u,v,y,.24,.46,trim);
          }
          cap(left-.12,right+.12,3.98,.24,.5,trim);
          cap(left-.12,right+.12,H+.51,.28,.5,trim);
          for(const u of [left,m-.1,right-.2])cap(u,u+.2,4.22,H-3.71,.32,paint);
        }else{
          panel(a,c,3.98,H+.86,t+(kind==='lintels'&&i%3!==2?8:16),2,paint);
          if(kind==='lintels'&&i%3!==2)for(const y of [6.9,10.1,13.3,16.5])
            cap(a,c,y,.19,.44,'#a46355');
          if(kind==='loges'&&i===1){
            // Short cream archivolts in front of the central loggia stack.
            for(const y of [3.98,7.18,10.38,13.58]){
              for(let j=0;j<10;j++){
                const u=a+w*(.32+j*.036),z=(j+.5)/5-1;
                const rise=.7*Math.sqrt(1-z*z);
                cap(u,u+.036*w,y+2.35+rise,.85-rise,.37,'#e1ba91');
              }
              cap(a+w*.32,a+w*.68,y,.4,.47,'#eacfa9');
            }
          }
        }
      }
      return true;
    }
    if(kind==='strip'||kind==='rosebay'){
      const paint=kind==='rosebay'?'#d18b7c':plaster[b.frontage[1]%5];
      if(!front){panel(0,L,0,H+.86,b.seed+14,2,paint);return true}
      const accent=kind==='rosebay'?'#963843':'#b38969';
      storefront(0,L,b.seed,paint,accent);
      panel(0,L,3.98,H+.86,b.seed+(H>11?8:16),2,paint);
      cap(.08,L-.08,3.03,.22,.85,accent);
      for(let y=6.9;y<H;y+=3.2)cap(0,L,y,.24,.34,paint);
      return true;
    }
    if(kind==='slats'||kind==='cornermarket'){
      const n=Math.max(1,Math.round(L/12));
      const market=kind==='cornermarket';
      if(!front){panel(0,L,0,H+.86,b.seed+14,2,'#efe5d2');return true}
      for(let i=0;i<n;i++){
        const a=i*L/n,c=(i+1)*L/n,t=(b.seed+i*.618)%1;
        const paint=market?'#f8edd9':['#dbc7a6','#ece2d0','#cb8069','#f3e8d5','#e7d4be'][i%5];
        cap(a,c,3.55,.35,.68,market?'#9c3438':'#d4c9bd');
        storefront(a,c,t,paint,market?'#a93037':'#a38769');
        if(!market&&L>24){
          const u=a+(i%2?.14:.43)*(c-a),v=u+.39*(c-a);
          panel(a,u,3.98,H+.86,t+14,2,paint);
          panel(v,c,3.98,H+.86,t+14,2,paint);
          panel(u,v,3.98,H+.86,t,4,i%5===2?'#914c49':'#736867');
          for(let f=0;f<4;f++){
            const y=4.14+f*3.2;
            cap(u-.06,v+.06,y-.14,.22,.26,'#dcd3bf');
          }
        }else panel(a,c,3.98,H+.86,t+(market?8:14),2,paint);
      }
      return true;
    }
    if(kind==='gallery'||kind==='roses'){
      const rose=kind==='roses',cream='#eee0c8',dark=rose?'#dc9886':'#744e41';
      if(!front){panel(0,L,0,H+.86,b.seed,8,cream);return true}
      storefront(0,L,b.seed,cream,dark);
      if(!rose){
        panel(0,L,3.98,7.15,b.seed+14,2,cream);
        panel(0,L,7.15,13.4,b.seed+8,2,dark);
        panel(0,L,13.4,H+.86,b.seed+14,2,cream);
        for(const y of [7.03,13.38,16.75])cap(0,L,y,.25,.58,cream);
      }else{
        const bays=Math.round(L/3.6),span=L/bays;
        for(let i=0;i<bays;i++){
          const a=i*span,c=a+span,r=span*.365;
          panel(a,a+.135*span,3.98,H+.86,b.seed,8,cream);
          panel(c-.135*span,c,3.98,H+.86,b.seed,8,cream);
          const left=a+.135*span,right=c-.135*span;
          for(let f=0;f<4;f++){
            const y=3.98+f*3.2;
            panel(left,right,y,y+1.23,b.seed,8,dark);
            panel(left,right,y+1.23,y+2.68,b.seed,8,'#644a41');
            if(f<3)panel(left,right,y+2.68,y+3.2,b.seed,8,dark);
            else for(let j=0;j<12;j++){
              const u=left+j*r/6,v=u+r/6,m=(u+v-a-c)*.5;
              const h=y+2.71+.85*Math.sqrt(1-(m/r)**2);
              panel(u,v,y+2.68,h,b.seed,8,dark);
              panel(u,v,h,H+.86,b.seed,8,cream);
            }
            cap(left,right,y+1.14,.11,.21,'#ad7568');
          }

        }
      }
      cap(0,L,3.5,.31,.72,'#b07860');
      return true;
    }
    if(kind==='sandstone'||kind==='rose'||kind==='club'){
      const stone=kind==='sandstone',rose=kind==='rose';
      const face=stone?'#caa46d':rose?'#c74854':'#f6efe3';
      if(!front||rose){
        panel(0,L,0,H+.48,b.seed,8,face);
        if(rose&&front)cap(0,L,H,.21,.23,'#9b2934');
      }else if(stone){
        const n=Math.max(2,Math.floor(L/1.94));
        for(let i=0;i<n;i++){
          const a=i*L/n,c=(i+1)*L/n;
          panel(a,c,0,1.02,b.seed,8,face);
          panel(a,a+.35,1.02,H-.66,b.seed,8,face);
          panel(a+.35,c-.35,1.02,H-.66,b.seed,15,'#465056');
          const m=(a+c)*.5;
          cap(m-.038,m+.038,1.02,H-1.68,.17,'#856950');
          cap(a+.35,c-.35,H-1.34,.08,.19,'#9b7955');
          panel(c-.35,c,1.02,H-.66,b.seed,8,face);
          panel(a,c,H-.66,H+.48,b.seed,8,face);
          cap(a+.16,c-.16,1.02,.16,.28,'#b08756');
        }
      }else panel(0,L,0,H+.48,b.seed+46,2,face);
      if(front)cap(0,L,H+.31,.16,.26,face);
      return true;
    }
    if(kind==='hall'){
      if(!front){panel(0,L,0,H+.48,b.seed,8,'#eadac0');return true}
      // A stepped portal opposite Oued Tensift. This is a closed facade.
      const gate=b.frontage[1]===138&&L>43;
      const street=(a,c)=>{
        panel(a,c,0,H+.48,b.seed+46,2,'#efe3cf');
        const n=Math.max(1,Math.round((c-a)/6));
        for(let i=0;i<n;i++){
          const u=a+i*(c-a)/n,v=a+(i+1)*(c-a)/n;
          cap(u+.08,v-.08,3.06,.22,.85+i%3*.15,['#c7af85','#974a46','#e6dfc5','#6a8176'][i%4]);
        }
      };
      if(gate){
        const a=L*.5-3,c=a+6;
        street(0,a);
        panel(a,c,0,4.52,b.seed,7,'#473c37');
        panel(a,c,4.52,5.86,b.seed,8,'#dfded3');
        cap(a-.35,c+.35,4.42,.19,.54,'#859388');
        street(c,L);
      }else street(0,L);
      return true;
    }
    const n=Math.max(1,Math.round(L/(kind==='row'?10.5:13)));
    for(let i=0;i<n;i++){
      const a=i*L/n,c=(i+1)*L/n,seed=(b.seed+i*.618)%1;
      const shade=kind==='corner'?(b.frontage[0]===45532?'#e7bc88':i?'#fbf2e7':'#f1cebd'):
        kind==='row'&&H<11&&i%5===1?'#bd635b':plaster[(i+b.frontage[1])%plaster.length];
      const shop=front&&kind!=='flats';
      const form=kind==='corner'?16:kind==='ribbon'?8:i%3===0?10:14;
      panel(a,c,0,H+.9,seed+form+(shop?32:0),shop&&kind==='arches'?1:2,shade);
      if(!front)continue;
      if(shop)cap(a+.12,c-.12,3.32,.19,i%2?.54:.83,kind==='corner'?'#9e444d':'#dbc6a7');
      if(kind==='ribbon'||kind==='arches'||kind==='flats')
        for(let y=6.9;y<H;y+=3.2)
          cap(a,kind==='ribbon'?c:a+(c-a)*.44,y,.32,.45,kind==='ribbon'?'#b87a6c':'#dfcfbc');
    }
    return true;
  }
  if(b.observed==='yard'){
    // The whitewash turns onto the long west return seen on approach.
    // Retain the delivery doors on the back of the warehouses.
    const street=dz*.375-dx*.927,approach=-dz*.927-dx*.375;
    if(street<.6&&approach<.6)return false;
    panel(0,L,0,2.4,b.seed,8,'#f3eddf');
    panel(0,L,2.4,H+.2,b.seed,6,'#c7af91');
    return true;
  }
  if(b.observed==='gable'){
    // A blank red end wall perpendicular to the residential elevation.
    if(Math.abs(dx*.883-dz*.47)>.36)return false;
    panel(0,L,0,H+.9,b.seed,7,'#bd3741');
    return true;
  }
  const front=L>170, n=Math.max(1,Math.round(L/14.3));
  for(let i=0;i<n;i++){
    const a=i*L/n,c=(i+1)*L/n,seed=(b.seed+i*.618)%1,paint=plaster[i%plaster.length];
    panel(a,c,0,H+.9,seed+(front?48:14),2,paint);
    if(!front)continue;
    const trim=colour(i%4===2?'#a25244':'#e0cbb6');
    // Raised loggia aprons on the broad street front, using near LOD only.
    for(const y of [6.9,10.1,13.3]){
      const u=a+(i%2?.2:(c-a)*.49),v=u+(c-a)*.48;
      ledge(t,x+u*dx,z+u*dz,x+v*dx,z+v*dz,dz,-dx,y,.46,.54,seed,trim);
    }
  }
  if(front)ledge(t,x,z,X,Z,dz,-dx,3.54,.18,.7,b.seed,colour('#c6b59e'));
  return true;
}
