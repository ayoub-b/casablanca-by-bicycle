# Casablanca à vélo · Les grands axes

[Ouvrir le plan](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html) · [Zerktouni](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#wl) · [Driss El Harti](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#1fe) · [Route de Rabat](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#1o9) · [Route d’Azemmour](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#1n7)

## Traverser la ville

[La grande traversée](https://ayoub-b.github.io/casablanca-by-bicycle/?place=traversee-atlantique) relie la route d’Azemmour à la route de Rabat sur 26,6 km. Depuis le plan, choisir l’une des 16 traversées, puis la balade libre dans le jeu. On peut pédaler ou laisser le vélo suivre le tracé avec G ou le menu. Un virage volontaire permet de reprendre le guidon.

Les trajets totalisent 228,9 km, sections communes comprises. Le jeu charge les secteurs utiles au départ. Il conserve les rues dans une bande d’environ 265 m de part et d’autre de la ligne, élargie près des extrémités, avec des marges suivant les objets. Il n’y a aucun changement de carte à une limite de secteur le long de la ligne. Les excursions lointaines peuvent sortir du décor.

Les tracés ont été calculés sur les voies du jeu en tenant compte des sens uniques encodés, en privilégiant les grands axes et en évitant les autoroutes et trémies identifiées. Les lignes précises des fichiers traversee-*.json utilisent les décimètres. La carte présente une version simplifiée. Le test `node scripts/check-crossings.mjs --all` assemble chaque trajet séparément et vérifie tous les mètres la chaussée et le dégagement des bâtiments, murs et zones maritimes. Il ne simule ni chaque rencontre avec la circulation ni les changements de direction du joueur.

Sur 100 sites, des alignements, clôtures et accotements sont interprétés à partir des vues de référence de Carte.ma et des emprises disponibles. Les identifiants des vues sont consignés dans `src/road-observations.js`. Les 882 arbres, 52 murs et 19 bandes de terre de ce relevé artistique sont distincts des éléments cartographiés ci-dessous. Le chargement est limité aux sites proches du parcours.

## Choisir ses deux extrémités

[Ouvrir un trajet personnalisé](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#traversee-1n7-1o9). Choisir un départ A puis une arrivée B. Inverser les points relance le calcul en tenant compte des sens uniques. Le lien du jeu contient les deux identifiants. Le graphe utilisé pour le calcul (915 314 octets) ne se charge que pour les itinéraires personnalisés.

Sur 3 313 points, 3 219 rejoignent la même composante dans les deux sens. Les 94 autres restent accessibles en balade locale. Le plan propose un point connecté à moins de 800 m à vol d’oiseau et attend une confirmation. Deux points confondus ou un trajet de moins de 15 m ne donnent pas de traversée. Ce calcul est propre au jeu et ne sert pas au guidage dans la rue.

Le fichier `routing.bin` encode 56 639 nœuds et 77 147 arêtes. Les sommets et les tracés intermédiaires sont en décimètres. Les sens autorisés partagent la géométrie d’une même arête. Le calcul de Dijkstra privilégie les voies principales. Le test `node scripts/check-itinerary.mjs --all` contrôle les allers et retours depuis un point de référence, puis le dégagement de 16 itinéraires au mètre. Ces contrôles géométriques ne garantissent pas la conduite automatique sans incident. Les vérifications de projection et de découpage de la mini-carte sont dans `scripts/check-projection.mjs` et `scripts/check-mini.mjs`.

Les deux raccordements de la RN9 et de la RP3009 reprennent les nœuds OSM listés dans `src/outer-junctions.js`. Les rues sont chargées avec les secteurs limitrophes. Sur la RP3009, le [tronçon de 700 m](../../facades/reseau.html#traversee-1ji-1jk) remplace l’aperçu de 295 m. Pour traverser la ville, essayer [la RP3009 vers la RN9](../../facades/reseau.html#traversee-1ji-1ih) ou [le retour](../../facades/reseau.html#traversee-1ih-1ji). Les sens uniques expliquent les distances différentes.

La construction des trottoirs regroupe les recherches de chaussées par intervalle de quatre mètres. Le contrôle `node scripts/check-pavement.mjs --all` compare le graphe piéton obtenu à celui de la méthode initiale, y compris les franchissements. Il prend plusieurs minutes.

## Sens de circulation sur les giratoires

Le graphe central conserve les coordonnées de ses voies. Le fichier `src/roundabouts.js` rétablit le sens implicite de 141 tronçons sur 24 anneaux complets, en vérifiant les identifiants des deux nœuds avant application. Le sens correspond aux voies OpenStreetMap portant `junction=roundabout`. Les bretelles et les liaisons entre giratoires sont traitées séparément. Les données de circulation, sept traversées prédéfinies et le graphe du planificateur ont été mis en cohérence.

Le contrôle `node scripts/check-roundabouts.mjs` examine les cycles, leurs raccordements et les segments de chaque parcours publié. En mode `--all`, il examine aussi les trajets aller et retour entre chaque point connecté et le centre du réseau.

## Suivre une rue

Sur le [plan des grands axes](../../facades/reseau.html#1cz), les distances dans la liste des voies indiquent les sections proposées. Par exemple, la [Grande Ceinture](../../facades/reseau.html#traversee-1cp-1dd) propose 5,26 km, [Zerktouni](../../facades/reseau.html#traversee-wl-wx) 3,92 km et [Abdellah Cherkaoui](../../facades/reseau.html#traversee-27p-27q) 2,20 km. Choisir le parcours affiche son tracé avant de partir. Les points A et B peuvent différer du départ affiché, y compris si on filtre sur les départs avec photo. Le bouton de retour restaure ce départ et les filtres.

**427 sections** totalisent 581,719 km dans le jeu, tronçons communs compris. 89 font moins de 500 m. Le trajet ne recouvre pas forcément la totalité de la voie. Ces distances ne mesurent ni la couverture photographique ni le kilométrage unique du réseau.

Parmi ces sections, 11 suivent des voies sans nom dans leur quartier, soit 9,356 km. Chaque sélection se limite à une suite vérifiée de tronçons OSM identifiés dans le script. Les repères de début et de fin sont indiqués avec leur distance à vol d’oiseau arrondie à 5 m. Le parcours suit la chaussée et ne fait aucun détour par ces lieux. Voir [Hay Mohammadi](../../facades/reseau.html#traversee-223-222), [Aïn Chock](../../facades/reseau.html#traversee-206-201) ou [Sidi Moumen](../../facades/reseau.html#traversee-24e-24d).

Le script `node scripts/check-axis-rides.mjs` examine les deux sens dans le graphe orienté. Il conserve les trajets d’au moins 240 m sans demi-tour brutal, avec un départ et une arrivée à moins de 20 m de leurs repères. Il échantillonne chaque segment tous les 5 m au maximum. L’écart d’orientation des tangentes doit rester sous 37° modulo 180°. Au moins 92 % du tracé doit suivre la rue à moins de 18 m, dont au moins 78 % à moins de 7 m. Aucun écart continu ne doit dépasser 80 m. Les noms voisins sont indicatifs et viennent du plan, dans un rayon de 55 m.

Après un changement du graphe, régénérer les suggestions avec `node scripts/check-axis-rides.mjs --write`. Seuls deux identifiants et une distance s’ajoutent aux fiches concernées. Le navigateur charge le graphe à la demande. Les liens de reprise conservent le trajet aussi dans le centre, où le jeu peut se passer des tuiles supplémentaires.

Le catalogue conserve les 2 772 identifiants de départ d’origine. Les 541 nouvelles extrémités, dont celles de [Ghandi](../../facades/reseau.html#traversee-29z-2a0) et de [Strasbourg](../../facades/reseau.html#traversee-2eq-2er), sont sélectionnables sur le plan. Le champ `corridorCount` limite la construction des couloirs de décor aux repères d’origine pour préserver la quantité de données chargée en balade libre.

## Ce que couvre le plan

Le périmètre suit le contour extérieur de la [commune de Casablanca](https://www.openstreetmap.org/relation/4072985) et présente ses 16 arrondissements. Il comprend l’enclave du Méchouar. Le plan s’arrête aux limites communales, même si une route continue dans les communes voisines.

Sur l’extrait Maroc du 28 décembre 2026, 5 547 tronçons de plus d’un mètre répondent aux critères suivants.

- 1 725 tronçons OSM de classes motorway, trunk ou primary, 1 405 secondary et 1 943 tertiary. Même les voies sans nom sont prises en compte.
- 474 tronçons résidentiels, non classés, partagés ou piétonniers dont le nom latin commence par Boulevard, Bd, Avenue, Av, Route, Corniche ou Rocade.
- Les bretelles, accès privés ou interdits et voies en construction ne constituent pas des axes du répertoire.

Les 549 fiches regroupent 507 noms ou références et 42 groupes sans nom classés par catégorie et arrondissement. Les accents, espaces, apostrophes, points et traits d’union sont ignorés pour regrouper les noms. Une fiche peut réunir des homonymes, un boulevard peut aussi changer de nom. On compte les deux chaussées séparément lorsqu’elles sont cartographiées comme telles. Ces données servent exclusivement au jeu.

## Comment lire les deux pourcentages

Chaque tracé est divisé en intervalles d’au plus 30 m. Le milieu et l’orientation locale de chaque intervalle servent au rapprochement. Les longueurs sont pondérées par la taille des intervalles puis arrondies au mètre par fiche.

| Indicateur | Longueur | Mesure |
|---|---:|---|
| Réseau de référence | 1 164,0 km | Ensemble des tronçons retenus |
| Voie proche dans le jeu | 1 151,9 km | 99,0 % des tracés, tous secteurs assemblés |
| Position photo compatible | 430,9 km | 37,0 % des tracés, dans les deux sens |

Une voie du jeu doit se trouver dans une demi-largeur de chaussée plus 5 m, plafonnée à 13 m, avec un écart de direction d’environ 33° au maximum. Deux sens uniques explicitement opposés sont exclus. Les intervalles en pointillé violet sur 42 fiches comprennent environ 8,2 km de tunnels écartés et 4,2 km sans correspondance suffisante. Ils sont localisés à la précision de l’échantillonnage. Cette mesure compare des géométries souvent issues de la même source. Elle ne mesure ni la fidélité des façades ni la possibilité de tout parcourir en continu.

Les 9 570 positions de [Carte.ma](https://carte.ma/) d’août 2014 servent à rechercher les images à moins de 26 m, orientées à environ 32° près dans l’un des deux sens. La mesure porte uniquement sur ce relevé archivé. Un rapprochement peut confondre deux chaussées parallèles. Le plan permet aussi de sélectionner directement les 1 046 départs avec une image orientée dans le sens de la balade, sur 219 fiches. Les images restent hébergées par Carte.ma. Le jeu ne télécharge aucune de ces photos. Les comparaisons avant/après montrent des captures du jeu prises au même départ à 14 h. Les versions récentes placent le vélo plus à droite si la voie est libre.

## Raccords de voirie

Le jeu ajoute 46 raccords sur 30 voies, notamment les avenues Pasteur et Mehdi Ben Barka et les boulevards Émile Zola et Abdellatif Ben Kaddour. Les lignes reprennent les sommets de 44 voies OSM. Leur identifiant est le septième champ de chaque segment rétabli. Les largeurs sont estimées ou resserrées pour garder une marge au pied des façades.

Les raccords mesurent 5 639 m. Ils sont chargés à proximité de 1 376 départs. Le test `node scripts/check-street-links.mjs` vérifie les jonctions aux deux bouts, la place disponible tous les 50 cm, le chargement effectif et trois nouvelles paires aller-retour vers Zerktouni. La carte ne compte toujours pas le tronçon piéton de Mohammed V comme une route carrossable.

Les trois raccords des boulevards Yafa et de la Croix et de la rue Youssoufia reprennent 214,4 m de tracé, dont 189,1 m auparavant sans correspondance. Les deux parties de la jonction côté La Croix sont chargées ensemble. Deux segments de la rue Jalal Addine Assayouti suivent également le sens explicite de la voie OSM 1597979793.

Sur les 433 intervalles sans correspondance, environ 8,17 km sont des tunnels et 3,97 km restent en surface. Ceux-ci comprennent des chaussées étroites visibles sous le seuil de largeur de 3,60 m, une promenade piétonne et des ouvrages de franchissement ferroviaire. La proximité géométrique de 99,0 % ne mesure ni la continuité d’une balade ni la fidélité des façades.

## Données et limites du rendu

Les 57 mailles de 2 400 m contiennent 55 377 segments de voirie, voies secondaires et dessertes comprises, 21 634 contours de bâtiments OSM, 24 744 emprises Microsoft complémentaires, 727 espaces verts ou sportifs, 83 arbres cartographiés et 1 291 lieux nommés. Ces secteurs recouvrent une partie des [secteurs de l’atlas](../atlas/README.md). Les décomptes ne s’additionnent pas.

Au-delà de la carte de base, les rues sont retenues à proximité des axes, généralement dans les 300 m. Les bâtiments OSM sont sélectionnés jusqu’à 205 m et les emprises Microsoft jusqu’à 158 m après exclusion des conflits avec les rues, les parcs et les constructions existantes. La géométrie, les hauteurs absentes, les matériaux et les commerces restent des approximations. Le relief des échangeurs n’est pas reproduit.

Sur la route d’Azemmour, les emprises individuelles disponibles sont rares. Le fichier west.json contient 200 volumes résidentiels, 349 éléments de clôture et 681 arbres **interprétés** à partir de l’occupation des sols OSM, ainsi que 12 surfaces de terrain. Les alignements et les jardins de trois autres vues sont estimés d’après les archives 3003522, 3000323 et 1001156. Six façades générées du boulevard Zerktouni ont été reculées pour le jardin.

Les liens de départ chargent seulement les mailles voisines. Un rayon de 1 050 m est conservé autour du départ et des bandes de 480 m autour de points voisins de la même rue, jusqu’à 4 km du départ. Des secteurs peuvent être isolés. Le plan permet de reprendre la balade sur un autre tronçon. Les géométries des mailles sont encodées par différences en décimètres depuis 33,595° N, 7,62° O, x vers l’est, z vers le sud. Les départs et les lieux utilisent des mètres. Les tableaux contiennent successivement rues, bâtiments, espaces verts, arbres et lieux.

Depuis la racine, lancer `node scripts/check-network.mjs` pour contrôler les correspondances entre fiches et départs, la présence de la route dans la découpe locale et les dégagements sur le réseau assemblé. Ces tests ne remplacent pas une balade en 3D sur chaque rue.

## Façades en bord de chaussée

Parmi les emprises Microsoft, 4 669 volumes proches des axes sont conservés dans le sixième champ des mailles. Pour 4 528, on a retiré des parties en conflit avec le trottoir, une construction ou un autre obstacle en préservant au moins 70 % de la surface. Le jeu les charge à moins de 320 m des points du secteur en balade locale et au voisinage du tracé en traversée. Les 4 669 apparaissent dans les données chargées depuis au moins un départ. Les secteurs de 2 008 départs de 344 fiches en contiennent, parfois hors champ. Le script `node scripts/check-frontage-clearance.mjs` sonde les contours au maximum tous les deux mètres contre le reste de la ville.

Une correction porte sur la typologie de 573 volumes. Les indications d’usage OSM guident directement 133 corrections. Les autres reposent sur le tissu urbain, les parcelles mitoyennes et la lecture de trois secteurs. Les vues frontales et latérales de Carte.ma 3001698, 001630 et 2000887 guident les teintes et les vitrines de la Grande Ceinture, de l’avenue Réda Guédira et du rond-point Georges. Les enseignes, les hauteurs estimées et l’activité commerciale ne constituent pas un relevé actuel des adresses.

## Tramway et bus

Les départs du réseau et les traversées utilisent les relations T1 à T4 d’OpenStreetMap pour compléter les tronçons déjà modélisés. Sur 106,63 km supplémentaires étudiés, 82,8 km de voies de surface ont été retenus, les deux sens étant comptés séparément. 27,76 km sont affleurants, sans ballast. Le tracé est interrompu en cas de conflit avec les constructions et la voirie. Les tronçons ajoutés sont statiques et n’engendrent pas de rames supplémentaires. Les 44 quais partiels couvrent 32 noms d’arrêts, dont 17 quais reposant sur une géométrie de plateforme. Les autres sont estimés à partir des points d’arrêt.

[Zefzaf](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-wb), [Facultés](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-17z) et [Chouhada](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-nj) ont été comparés aux archives Carte.ma 3002968, 2000315, 2000317, 3002336 et 3002338. Les rails ont été recentrés localement sur les terre-pleins de Zefzaf et Chouhada. L’arrêt Technopark visible sur la photo 2000087 n’a pas pu être placé en conservant la chaussée dégagée.

Les [Irizar](https://commons.wikimedia.org/wiki/File:Casabus-irizar-2020.jpg), le bus [devant le garage ALSA](https://commons.wikimedia.org/wiki/File:Bus_Casabus_devant_le_garage_ALSA.jpg) et la [ligne 306](https://commons.wikimedia.org/wiki/File:Casabus-L306.jpg) ont servi de références visuelles. Les faces sont dessinées par le jeu, avec des plaques fictives, une girouette générique et un arrière interprété. Le trafic ne reproduit pas les horaires ou les itinéraires d’exploitation. Contrôles locaux avec `node scripts/check-trackwork.mjs` et `node scripts/check-bus.mjs`.

## Le long des axes

[Comparer vingt-huit rues avant et après](https://ayoub-b.github.io/casablanca-by-bicycle/facades/comparaisons.html). Les vues montrent deux étapes du travail à la même heure dans le jeu. Les comparaisons de Zefzaf, Chouhada et Facultés portent sur les aménagements du tram et de ses abords. Les prises de Bouziane, de Grande Ceinture, de Réda Guédira, de Bourgogne et du rond-point Georges montrent aussi le changement de position du vélo dans la voie.

Le fichier `verges.json` conserve les identifiants OpenStreetMap des objets retenus. Les 1 033 tronçons de mur et de clôture totalisent 47,06 km, après interruption aux accès, chaussées et constructions. Les 206 positions d’arbres sont déduites d’alignements cartographiés. Les 131 zones de végétation, 125 terrains de sport, 76 parkings et 142 surfaces de terre incluent des secteurs déjà représentés en vert dans les données de base. Les objets portant un identifiant négatif sont des détails interprétés d’après une prise Carte.ma. Le terrain sec et les 112 arbustes de Zefzaf se réfèrent à la vue 3002968. Sur 2 772 départs, 2 351 chargent au moins un de ces éléments dans le secteur, qui peut dépasser le champ de vision du joueur.

À Chouhada, la géométrie des deux files reprend les voies OSM 423507446 et 518363547. Les emprises Microsoft sont ajustées en retrait des chaussées, au lieu de supprimer un bâtiment entier pour un coin en conflit avec le trottoir. Les 18 volumes, les teintes et le découpage des façades viennent d’une interprétation des vues 3002335 à 3002341. Aux Facultés, la clôture du campus et la terre sèche sont estimées d’après les vues 2000314 à 2000317.

## Carnet de vues

En balade libre, le menu de pause propose un carnet. Il charge les repères à la première ouverture. Vise une rue à faible vitesse pour retrouver un des 3 313 cadrages du plan, ou enregistre un point de vue libre. La miniature est conservée localement. Un lien partagé ouvre le jeu au même endroit et sous le même angle. L’heure de la journée, la circulation et les passants peuvent différer.

Le test `node scripts/check-ride-book.mjs` vérifie les cadrages, les vitesses, la lecture et l’écriture locales et le décodage des liens. Les liens Carte.ma du plan renvoient à des archives extérieures au carnet.

## Pendant la balade

En balade locale, le repère du plan reste fixe et la position du vélo se décale à droite si la chaussée, les rails et les obstacles le permettent. Le jeu vérifie les quatre premiers mètres. Une vue partagée conserve ses coordonnées. Les marcheurs alternent les déplacements seuls et en binômes. Le pilote anticipe le passage des rames en mouvement et la circulation tient compte du guidon pendant un virage.

Contrôles de simulation avec `node scripts/check-road-starts.mjs`, `node scripts/check-tram-drive.mjs --full`, `node scripts/check-rider-clearance.mjs` et `node scripts/check-strollers.mjs`.

Dans le menu d’une traversée, le guidage au sol propose **Carte**, **Virages** et **Continu**. Virages est le réglage de départ. Le bouton 360° indique la direction du vélo quand on regarde sur le côté. Les groupes de pigeons réagissent à l’approche et à la sonnette sur certains trottoirs de jour et par temps sec. Le guidage automatique teste le dégagement entre le guidon et plusieurs points de passage. La circulation reste simulée et des collisions restent possibles.

Contrôles supplémentaires avec `node scripts/check-verges.mjs`, `node scripts/check-leaf-trim.mjs`, `node scripts/check-gap.mjs`, `node scripts/check-route-guide.mjs` et `node scripts/check-street-flock.mjs`.

## Passages piétons et façades des boulevards de l’est

Les départs du réseau ajoutent au total 848 passages piétons issus de nœuds OpenStreetMap. Pour 266, les attributs signalent explicitement un marquage. Pour les 582 autres, le tag historique `crossing=uncontrolled` est interprété comme un passage marqué sans feux. La peinture et son état actuel restent incertains. Les archives Carte.ma 2001702 et 1003341 montrent des bandes au sol, alors que le marquage est peu lisible sur la vue 3003320.

La sélection écarte les nœuds éloignés de plus de 90 cm de l’axe, les changements de direction ambigus aux carrefours et les conflits avec le bâti, les clôtures ou le tram. Le jeu oriente les bandes selon la chaussée locale et ménage les bordures, sans ajouter de lien de circulation piétonne. Sur la carte assemblée, 2 091 départs ont au moins un passage dans leur secteur de chargement, parfois hors du champ de vision. Le contrôle `node scripts/check-road-crossings.mjs` teste neuf points par traversée et vérifie aussi les six volumes suivants.

Sur le [boulevard Mohamed Bouziane](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-va), les archives 3003704 à 3003706 montrent une longue rangée de commerces sous les appartements et trois pignons rouges en face. Sur le [boulevard Ali Yata](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-k4), les vues 3002579 à 3002583 ont guidé le traitement de deux bâtiments industriels. Les emprises sont conservées. Les hauteurs, le découpage des devantures et les teintes restent estimés. Le talus à droite d’Ali Yata demeure plat dans le jeu.

## Corniche, Oulfa et grandes emprises

Sur la [Corniche](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-1c5), les archives Carte.ma 1003339 à 1003347 montrent deux rangées de grands palmiers et des sujets plus bas côté promenade dans le virage. La reconstitution répartit 45 grands et 12 petits palmiers sur environ 340 m. Le jeu conserve le trait de côte, les passages et les emprises des bâtiments de plage. Les hauteurs de huit pavillons sont estimées, notamment à partir de la silhouette basse des clubs sur les vues latérales.

Au [croisement Oued Tensift et Moulouya](https://ayoub-b.github.io/casablanca-by-bicycle/?place=route-11q), la voiture qui a pris les images 2001702 à 2001706 tourne à droite. Les immeubles ocre et rose visibles après le virage appartiennent à deux îlots distincts. L’enceinte, les terre-pleins plantés et la halle du marché Al Oulfa sont interprétés d’après ces vues. Les ouvertures de la halle sont décoratives.

Les grandes emprises ont été présélectionnées en fonction de leur largeur, des bâtiments voisins, de l’usage du sol et des angles dégagés. La vérification visuelle de chaque cas retenu a permis de différencier des barres de logements, des marchés couverts et des hangars. Les repères des clichés et les directions des façades traitées figurent dans `src/observed-blocks.js`. Les couleurs, les divisions entre commerces et les plantations sont des estimations. Les images d’archives ne sont pas redistribuées.

## Raccords vers la route Panoramique et le boulevard Mohamed Smiha

Sur la [route Panoramique](https://ayoub-b.github.io/casablanca-by-bicycle/?place=traversee-1n7-1mv), deux chaussées à sens unique rejoignent la bretelle OSM [1411442317](https://www.openstreetmap.org/way/1411442317). Ces trois segments ajoutent 222 m à la limite du secteur. Les deux autres voies OSM sont 1360413678 et 1361127245. Deux maisons estimées qui empiétaient sur la chaussée ont été retirées de la simulation. La couverture des grands axes à l’intérieur de la commune reste inchangée.

Sur le [boulevard Mohamed Smiha](https://ayoub-b.github.io/casablanca-by-bicycle/?place=traversee-w1-wl), un tronçon de 3,1 m à sens unique existait déjà. Le calcul d’itinéraires accepte désormais les voies tertiaires de ce type à partir de 3,05 m si leur axe présente au moins 1,31 m de dégagement à chaque mètre. Les tests contrôlent le trajet dans les deux sens en tenant compte des sens uniques. La rue des Oudayas reste interrompue au niveau du tunnel OSM 157691894.

## Stationnement et rez-de-chaussée

Sur 29 rues du réseau, `src/parking-rows.js` décrit 615 emplacements possibles. Les références numériques renvoient à des voies OpenStreetMap avec une indication de stationnement longitudinal ou latéral (345 emplacements). Les autres références renvoient à des vues Carte.ma (270 emplacements). Ce sont des estimations de densité, de côté et d’espacement. Certains emplacements restent vides lorsqu’un objet du décor en occupe déjà une partie.

Le calcul réserve la largeur de circulation existante et place les voitures en retrait. Boulevard Mohamed Bouziane, le chemin piéton suit le trottoir extérieur de la voie de desserte. Sur la Corniche, la promenade cartographiée limite le stationnement avant le carrefour, malgré les véhicules visibles sur la vue 1003341. Le contrôle `node scripts/check-parking.mjs` vérifie les dégagements par rapport aux rues, aux voies ferrées et aux liens de marche.

Le fichier `src/shopping-rows.js` situe 79 façades supplémentaires sur les portions commerçantes. Les vitrines et les stores suivent les murs tournés vers la rue. Les occupants, les enseignes et les baies individuelles sont interprétés à partir du contexte.

## Cinq séquences de rue

Les [comparaisons en jeu](../../facades/comparaisons.html#15y) gardent la même heure et le même départ. Les vues Carte.ma sont des archives de 2014. Les panneaux, les couleurs, les hauteurs et le mobilier restent des estimations. Les 31 volumes retravaillés dans cette passe comprennent 26 bâtiments déjà présents et cinq ajouts. Les numéros Microsoft désignent les lignes du fichier 033112303 de Global ML Building Footprints, comptées à partir de zéro.

- **Youssef Ibn Tachafine** — Vues 3001784 à 3001788 et voies OSM 420308830 et 420308903. Cinq volumes, brise-soleil, grand portail en arc, bandeau rouge et jeunes palmiers.
- **Oued Daoura** — Vues 2001757 à 2001761, voies OSM 596611778 et 596611780 et partie avant du contour Microsoft 189401. Douze volumes dont un alignement de garages. Les plantations s’interrompent avant que la chaussée ne se resserre.
- **Boulevard du Nil** — Vues 3003807 à 3003810, voies OSM 467008595 et 1226653146 et fraction du contour Microsoft 81491. Neuf volumes et deux portions de clôture laissant l’entrée du parvis libre.
- **Grande Ceinture** — Vues 3001698 à 3001701. Trois façades imbriquées dans le contour Microsoft 30523 et deux immeubles bas en face. La bordure suit la forme de l’îlot central.
- **Corniche** — Vues 1003341 et 1003342. Bancs, corbeilles, bornes, fosses de plantation et passage de briques sous le marquage existant. Les cheminements OSM restent dégagés.

## Onze séquences de rue supplémentaires

Les numéros de vues renvoient aux archives Carte.ma. La lecture des vues sert à estimer les niveaux, les retraits, les travées, les couleurs des murs et les alignements de végétation. Les commerces ont pu changer depuis la prise de vue. Les 66 emprises de cette étude sont recoupées avec les contours OpenStreetMap et Microsoft. MS désigne le numéro de ligne, compté à partir de zéro, du fichier Microsoft Global ML Building Footprints `033112303.gz`. Les alignements de parcelle permettent de situer les volumes. Ils ne donnent pas la hauteur exacte des fenêtres ou des enseignes.

| parcours | référence | emprises recoupées | interprétation |
| --- | --- | --- | --- |
| 7a | 3003327–30 | OSM 483129747, 483129754, 483114527, 483969559, 483969539, 483969491, 483880219 et MS 35397, 111544 | 9 volumes, enduits clairs ou abricot sur boutiques. Linteaux filants et loggias. |
| gp | 3002812–15 | OSM 401298416, 483717451 et MS 316 | 3 volumes industriels, baies hautes, neuf palmiers et quatre arbres en retrait. La largeur actuelle du terre-plein ne permet pas de planter les ficus médians du cliché. |
| iv | 001702–06 | OSM 589978304 et MS 119160, 172585, 55612, 133669 | 5 volumes. Échoppes basses face au terrain nu, haut bâtiment d'angle bicolore. Emprises MS locales fragmentées. |
| ij | 3000257–61 | MS 110330, 40057, 79279, 9047, 143984, 114152, 178095, 174237 | 8 volumes, maisons sur garages et angle à bandeaux colorés. Une insertion de 147,9 m² à l'intérieur de MS 79279. Mur côté terrain en chantier OSM 768558105. |
| za | 2001827–30 | OSM 1562102520, 1562102507 à 1562102511, 1562102506, 1562101704, 1562101990 et MS 58895 | 10 volumes, vitrages en mezzanine, blanc cassé et portes d'ateliers. Dix palmiers sur le terre-plein et deux arbres. |

| Parcours | Référence | Parcelles | Éléments identifiés |
| --- | --- | --- | --- |
| 9u – Avenue de Nice | 000113–15 | OSM 415872429, 415872573, 415872578, 415872592, 415872603 | Bureau blanc avec deux ailes vitrées encadrées de rouge, baies verticales et porche central. Guichets vitrés en face. |
| lz – Bouchaib Doukkali | 001001–04 | OSM 420362301, 420362328, 420362339, 420390252 et 483492432 | Immeubles alignés, bandeaux blancs à liserés rouges, piédroits bleus et terre-plein engazonné avec onze palmiers. |
| uk – Mhamed Boucetta | 2000825–27 | OSM 594720510–13, 1110929735, 1110929736, 1110929740, 1110929742, MS 131180 | Bâtiments bas, balcons, deux agences et un laboratoire en face d’une rangée de grands immeubles. Dix palmiers et cinq arbres. |
| 8r – Réda Guédira | 001665–67 | OSM 483136850, 483136853, 483136864, MS 74742 | Encadrements rouges face aux devantures colorées et stores en saillie. Huit arbres à couronne taillée. |
| 86 – Moulay Mohamed Baamrani | 3001057–59 | OSM 1111848692–95, 1111848705 et 1296582319 | Façades planes sur ateliers, angle saumon et petits vitrages clairs en retrait. |
| sb – Imam Elayt Ibn Saad | 3000313–15 | OSM 1571217565 et MS 37032 | Travées pêche face au bâtiment bas et à son parvis. Sept palmiers et trois arbres. |

Deux volumes complètent les lots existants sur les parcours ij et uk. Les murs de clôture sur gp et ij couvrent environ 265 m. Les 29 palmiers de gp, za et uk ont une silhouette plus basse que les grands sujets sur les autres avenues. Sur les chaussées étroites de Bouskoura, Chouhada et Al Joulane, le roulement et le revêtement asphalté utilisent le même critère.

## Crédits

© [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright), via [Geofabrik](https://download.geofabrik.de/africa/morocco.html). © [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), Maroc, dalle 033112303 publiée le 23 février 2026. Aucune emprise supplémentaire n’a été retenue dans la dalle 033112302. La carte de base utilise aussi Overture Maps. Les données géographiques dérivées sont publiées sous [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

## Regarder une rue et reprendre sa balade

En balade, ouvre **360°** et touche **Regarder** ou appuie sur **N**. Le jeu vise une enseigne ou un bâtiment proche, s’il est visible depuis le vélo. La commande ne braque pas le guidon. Tourner soi-même la caméra interrompt le suivi. Utilise **O** ou **Carnet** pour retrouver et partager ces points de vue.

Depuis le [plan](https://ayoub-b.github.io/casablanca-by-bicycle/facades/reseau.html#traversee-ww-wz-ww), choisis un départ, une étape et une arrivée. L’arrivée peut être le départ. Essaie la [boucle Zerktouni et Mohammed V](https://ayoub-b.github.io/casablanca-by-bicycle/?place=traversee-ww-wz-ww). Le trajet passe par un point du réseau à proximité de l’étape. Une destination dont l’accès imposerait un demi-tour peut nécessiter un autre point. Le jeu vérifie aussi la taille estimée des quartiers à charger avant de proposer le départ. Les enregistrements conservent la branche de la boucle, même sur une rue empruntée deux fois.

Les tests des étapes se lancent avec `node scripts/check-waypoint.mjs`, `node scripts/check-via-budget.mjs`, `node scripts/check-ride-book.mjs` et `node scripts/check-ride-sights.mjs`. La table de coût de 66 848 octets est chargée à la demande. Les 427 propositions du plan, le choix libre de deux points et les anciennes adresses restent disponibles.

## Façades, jardins et chaussées

L’[album de 100 façades](https://ayoub-b.github.io/casablanca-by-bicycle/facades/relief.html#771) associe chaque élévation à une position et à un axe de visée dans le jeu. Les deux captures sont des rendus du jeu. Le lien vers Carte.ma ouvre séparément la référence de 2014. Les commerces ont pu changer, les enseignes datent de la prise de vue et la hauteur des étages hors champ reste estimée. Les 25 nouvelles études couvrent environ 585 m de façades. Sur le boulevard Oued Oum Rabia, la vue 693 utilise l’aile d’entrée d’après l’emprise Microsoft 161251 contiguë au bâtiment 142690. La vue 546 retrouve la chaussée OSM 174297761.

Le fichier [plaster.csv](plaster.csv) recense 236 autres teintes. Le relevé hors ligne croise 1 451 vues d’archives (912 puis 539) et les contours du jeu. Une segmentation des murs avec SegFormer B0 et une projection depuis la caméra d’archive isolent les parties hautes. Les couleurs très saturées, les reflets bleus et les zones surexposées sont écartés. Le contrôle visuel porte sur les candidats conservés. Une couleur sRGB estime la teinte de l’enduit et ne permet pas de déduire le matériau actuel. Les identifiants de vue se terminent par f, l et r pour les vues de face, de gauche et de droite. Les identifiants OSM désignent des chemins OpenStreetMap et MS3 la ligne à partir de zéro du fichier Microsoft 033112303. Le recouvrement est le rapport entre intersection et union des emprises. Certains contours du jeu proviennent déjà de la même source.

Le contrôle par coin, style et graine empêche de recolorer un voisin quand les quartiers changent. La couleur emprunte le canal existant. Les vitrages des élévations proches utilisent la hauteur des toits en face pour calculer un reflet approximatif. Végétation et devantures sont reconstituées. Aucun panorama ni modèle de segmentation n’est chargé par le jeu.

Les cinq liens vers Oued Laou et les dix raccords d’Ibn Tachafine, Ifni, Émile Zola et Ben Kaddour reprennent les géométries dirigées des tuiles existantes. Ils complètent les tronçons absents de la scène, sans compter deux fois une même rue dans la couverture métropolitaine.

Contrôles supplémentaires avec `node scripts/check-edge-links.mjs`, `node scripts/check-plaster.mjs` et `node scripts/check-view-focus.mjs`. Les plafonds de géométrie se vérifient avec `node scripts/check-elevation-budget.mjs` et sa variante `--phone`.

### Références des élévations supplémentaires

| Identifiant | Cliché Carte.ma | Voie | Détails interprétés | Accord géométrique de l’empreinte |
|---|---|---|---|---|
| 771 | 1003049r | Tiznit | Académie des arts traditionnels, trois arcs, zellige, baie haute, inscription bilingue | OSM 58213957, 99,9 % |
| 784 | 1000583r | Houmane El Fetouaki | Enseigne du magasin de vaisselle, présentoirs et lisses noires des logements | contour du jeu, support partiel |
| 785 | 1000593r | Strasbourg | Commerces bas, corniche à modillons et stores de couleurs différentes | contour du jeu, implantation approximative |
| 693 | 2000965r | Oued Oum Rabii | Portique en brique, baies jumelles et balcon arrondi à droite | Microsoft 142690, prolongement partiel sur 161251 |
| 708 | 2000693l | Oued Oum Rabii | Deux ailes brique et balcons encadrant un corps blanc à baies filantes | Microsoft 62569, 99,8 % |
| 567 | 2000763l | Afghanistan | Pâtisserie Hassani et montant du garage bicolore | OSM 1117680168, 98,8 % |
| 563 | 2000655l | Complexe administratif | Cages verticales foncées, trumeaux ocres et socle rouge | Microsoft 31878, 99,7 % |
| 615 | 001499r | Panoramique | Trois séquences de teinte, enduits vieillis, volets et stores | contour du jeu, support partiel |
| 521 | 3004411r | 2 Mars | Balcons à garde-corps pleins, corps central et rideaux de garages | contour du jeu, implantation approximative |
| 572 | 3004423l | Panoramique | Maisons basses et ateliers sous la terrasse par secteurs de couleur | OSM 643584024, 100 % |
| 546 | 2000966l | Oued Oum Rabii | Cadres saumon, enduit clair, climatiseurs et boutiques sous store | OSM 588233072, 100 % |

| Vue | Photo latérale | Secteur | Indice visuel retenu | Recouvrement du plan |
| --- | --- | --- | --- | --- |
| 1001 | 000656r | Anoual | Portes cloutées sous auvents verts et rangée de parasols de marché. | OSM 590835228 (99.3 %) |
| 1002 | 000655r | Anoual | Pharmacie Al Oum, croissants blancs et joue verte ajourée. | OSM 418378560 (100.0 %) |
| 1003 | 1002279r | Yassmine | Stone House, pans de pierre et miroir sous treille métallique. | OSM 1347207095 (99.8 %) |
| 1004 | 2001091r | Ghandi | Entrée cintrée, deux séries de balcons rouges et vitrines. | OSM 1436510701 (100.0 %) |
| 1005 | 2001090r | Yacoub El Mansour | Façade en biais des bureaux et bandeaux vitrés cobalt. | OSM 1436510700 (99.9 %) |
| 1006 | 3004319l | Fès | Casquette courbe et trois pans de verre sur un fond blanc et rouge. | OSM 1106184827 (100.0 %) |
| 1007 | 1002304r | Yassmine | Bandeau rouge de Miami Auto, ateliers et piles de béton rose. | MS 77814 (99.7 %) |
| 1008 | 1003110l | Corniche | Balcons blancs, petites joues grises et devanture Piaggio. | OSM 415673562 (100.0 %) |
| 1009 | 1002192l | Abdelatif Ben Kaddour | Balcons en arc, entrée centrale et retour strié sur socle brun. | OSM 1381948184 (99.9 %) |
| 1010 | 000541r | Stendhal | Librairie, volet bleu, petits profilés en fer sous les fenêtres. | OSM 1431125399 (99.0 %) |
| 1011 | 000094l | Mohamed El Meknessi | Maisons saumon et rose à bandeaux rouges et boutique sous l’angle. | OSM 415930174 (100.0 %) |
| 1012 | 1002748l | Moulay Ismaïl | Façade blanche, pilastres jumelés et grand arc commercial doré. | MS 100131 (99.7 %) |
| 1013 | 2001069r | Yacoub El Mansour | Rideaux chocolat sous marquise grise et enseigne Soldesign. | MS 143577 (99.5 %) |
| 1014 | 1003076r | Moulay Youssef | Jalousies gris perle et rideaux rouges et bleus sous imposte. | OSM 1394595435 (99.9 %) |

### Bordures par côté de rue

Les vues successives de 2014 guident le choix des coloris sur les vingt tronçons. Les variations d’usure sont estimées. Les teintes sont partagées entre les pierres proches et le ruban à distance.

| Séquence | Références, bornes incluses | Tronçons | Longueur | Côtés selon le sens de prise de vue |
| --- | --- | ---: | ---: | --- |
| Rue de Tiznit | 1003047–1003051 | 3 | 81,76 m | Rouge et blanc sur les deux trottoirs du parvis de l’Académie |
| Boulevard de Fès | 3004316–3004322 | 1 | 171,18 m | Rouge et blanc côté terre-plein, stationnement masquant l’autre bord, laissé au réglage du quartier |
| Boulevard Panoramique | 3004420–3004426 | 1 | 181,04 m | Rouge et blanc sur le terre-plein et au bord des devantures |
| Route de Sidi Abderrahmane | 1003535–1003540 | 4 | 208,17 m | Jaune continu côté palmiers, béton clair côté terrain libre |
| Place Mirabeau | 1001513–1001517 | 3 | 31,36 m | Rouge et blanc sur les arcs de l’îlot central rencontrés depuis Pasteur |
| Boulevard Abdelkhalek Torres (Rida Gdira dans les archives) | 3002487–3002493 | 5 | 185,69 m | Rouge et blanc au milieu, vert et blanc à droite. Les arcs du nouveau giratoire restent inchangés |
| Boulevard Oued Oum Rabia | 2000692–2000697 | 2 | 138,37 m | Béton clair près des palmiers et du stationnement |
| Boulevard Anoual | 000655–000659 | 1 | 66,85 m | Béton naturel près du tram, l’autre côté est partiellement masqué par les étals |

## Terre-pleins et vitrines

Les 20 bandes de terre, de gazon ou de sol usé couvrent 1 435 m entre des chaussées à sens unique. La forme est estimée à partir des vues Carte.ma de 2014 référencées dans `src/median-beds.js`, puis ajustée à la place disponible entre les voies du jeu. Sans les deux chaussées, la bande est omise. Les arbres du boulevard Panoramique et les jeunes palmiers de l’avenue Mohamed Taib Naciri sont des approximations des vues 3004423l et 2000655l. Seules des plantations procédurales sont remplacées.

Le contrôle `node scripts/check-median-beds.mjs` examine les bandes tous les 25 cm au maximum. Il vérifie la séparation avec les chaussées, les rails, les passages piétons et les bâtiments, et contrôle le budget de 78 triangles.

Sur ordinateur, les vitrines détaillées proches projettent la silhouette d’un véhicule parallèle au verre en fonction de la position réelle du cycliste et de la circulation. Le gabarit et les vitres des véhicules sont simplifiés. Le rendu mobile et le mode économique conservent les reflets existants. `node scripts/check-shop-traffic.mjs` vérifie les angles, l’occultation, le choix du véhicule et les transitions.


## Cadrages de quartier

Au passage sur un boulevard, la commande **Regarder** ou la touche **N** cadre aussi les façades du tableau suivant. La visée tient compte des murs pleins de 2,33 m lorsque le point visé se trouve au-dessus du couronnement. Une clôture reste un obstacle pour le vélo. Les noms français proviennent du plan et les noms arabes manquants ont été complétés à la main.

Les 38 clichés Carte.ma associés au premier groupe servent à interpréter 602 m de façades. Chaque ligne donne la vue principale et le numéro du départ dans le plan. Les contours existants correspondent à douze emprises OpenStreetMap et une emprise Microsoft avec un recouvrement supérieur à 96 %. Seuls les contours 1452639368 et 483773517 indiquent un nombre de niveaux. Ailleurs la hauteur est estimée. Les accès, vitrines et enseignes représentent une interprétation des archives de 2014.

|Ordre|Cadre|Départ|Plan|Hauteur initiale → retenue, m|Lecture|
|---|---|---|---|---|---|
|1|3000982r|1ok|OSM 421653280|10,3 → 17,6|Aïn Sebaâ Centre, passage à plafond haut, enseigne et barrière. Le fond de passage reste fermé, l’empreinte ne comporte aucune issue.|
|1|1004136r|rv|OSM 1110938415|20,2 → 7,25|Alignement de maisons à portails alternant tons rosés et blancs.|
|1|001759l|is|OSM 420357978|10,3 → 16,65|Jaune scandé de bandes sombres, puis logement de ton sable à travée saumon.|
|1|1003388r|1c9|OSM 660773617|13,5 → 6,6|Restaurant bas à porche sombre, fenêtres en bande et débord ocre.|
|1|1003675r|cs|OSM 1452639368|13,8 → 13,8|Trois rubans de verre fumé au-dessus des vitrines, césure d’escalier.|
|1|3000584l|1ox|OSM 1117849195|13,5 → 4,85|Front industriel rouge peu percé, portail décalé à gauche.|
|2|3000736r|yq|OSM 419544826|13,5 → 4,2|Socle crème très bas et petites baies en retrait.|
|2|2001199r|e3|OSM 419563912|16,7 → 7,05|Maison blanche, haie au-dessus des portails et encadrements.|
|2|2000377r|10m|OSM 1117677386|16,7 → 7,15|Villa à deux niveaux. Le cintre de la porte et l’avant-jardin restent approximatifs.|
|2|1003399l|1ay|OSM 1106160458|16,7 → 7,35|Front des restaurants ocre clair et auvents sombres.|
|2|3001504r|n6|MS3 100781|13,4 → 5,7|Portail rouille et liseré de tuiles, pignon non reproduit.|
|3|3002455l|26l|OSM 1218117413|16,7 → 16,7|Loggias creuses et entablement des boutiques.|
|3|3003650r|sr|OSM 483773517|13,5 → 13,5|Trame de 116 m cadencée par trois travées de peinture rouge. Quatre niveaux au total selon OSM.|

Les contrôles se lancent avec `node scripts/check-peripheral-fronts.mjs`, `node scripts/check-centre-hall.mjs` et `node scripts/check-view-focus.mjs`. L’option `--all` de `node scripts/check-city-transfer.mjs` vérifie que les trajets réseau restent identiques quand la ville libère les données encodées déjà décodées par le chargeur.

### Priorités et distances à vélo

Le pilote tient compte du gabarit et de l’orientation des véhicules, des files,
des dépassements et des scooters qui s’engagent dans un virage. Les essais
rejouent notamment des insertions, la pluie et les passages du tramway des FAR.
La liste des acteurs proches est partagée entre les trajectoires évaluées
pendant une même décision et recalculée à la décision suivante.

Sur le réseau de la version bd84543b0e avec ces changements, un essai à 20 Hz
sur 427 parcours et deux longues traversées, avec 14 véhicules dont un bus,
4 scooters et la graine 17, arrive 429 fois au bout sur 636,958 km simulés.
Le compteur de chocs et de chutes reste à zéro. On relève 186 pas de simulation
avec une correction de contact de plus de 2 mm. Plusieurs pas peuvent appartenir
à la même manœuvre. Ce banc spécifique exclut les piétons et les trams mobiles.
Il ne mesure ni les images par seconde sur téléphone ni toutes les densités.

Pour reproduire les contrôles ciblés depuis la racine, lancer
`node scripts/check-turns.mjs`, puis les scripts `check-junctions`,
`check-pinch`, `check-seam`, `check-taper` et `check-tram-drive` dans le même
dossier avec Node. Les contrôles `check-motion` et `check-ahead` vérifient les
calculs de déplacement et les prévisions. `check-axis-pilot` et
`check-parked-rides` isolent le guidage sans acteurs mobiles.

### Boucles par arrondissement et vues latérales

Le plan propose seize boucles qui reviennent à leur point de départ.
On peut les rouvrir par leur lien, par exemple
`facades/reseau.html#traversee-e3-1mc-e3` pour le Maârif.
Leur longueur cumulée de 133,761 km inclut les tronçons partagés.
Les seize sélections sont arrivées sans choc dans le même essai de
circulation à 20 Hz. Les autres paires de points du réseau restent accessibles.

Aux treize façades déjà relevées s’ajoutent dix-neuf bâtiments à dix-sept
points de vue. Les trente cadrages couvrent 1 481 m de façades. La largeur
suit les murs du jeu. La correspondance est le rapport entre intersection et
union des emprises en plan. Elle ne mesure pas la ressemblance photographique.
Les étages partiellement masqués, les intérieurs et le mobilier restent
interprétés. Les lettres arabes à Aïn Sebaâ Centre utilisent les contours de
la police Alexandria du jeu. Les deux restaurants ont une entrée en retrait,
des cadres en relief et une enseigne construite en géométrie.

|Voie|Cadre latéral|Emprise|Correspondance|Interprétation|
|---|---|---|---|---|
|Boulevard du Lieutenant Médecin Mohamed Bouafi|3003900r|OSM 483252347|98.1 %|Deux niveaux visibles seulement, haut conservé.|
|Route de Zenata|3000660l|OSM 419812580|99.7 %|Salle vitrée et rive de toit saillante.|
|Avenue de l'Ambassadeur Ben Aicha|3000755r|MS3 163818|99.3 %|Atelier, grilles et parapet.|
|Boulevard Moulay Ismail|3000886l|OSM 483807695|100.0 %|Bandeau ocre devant les ateliers.|
|Boulevard Chefchaouni|3001230r|OSM 420428279|100.0 %|Mur clôturé et bardage rayé.|
|Boulevard Moulay Ismail|3000886l|OSM 483807559|99.9 %|Retour des ateliers.|
|Boulevard Mokhtar Ben Ahmed Al Geurraoui|3000364l|OSM 1571218305|99.9 %|École saumon, trame de baies jumelées.|
|Voies principales · Aïn Sebaâ|3000728l|OSM 458156288|100.0 %|Mur haut à double rang de fenêtres.|
|Avenue Mekdad Lahrizi|3003320r|MS3 1535|99.6 %|Trois plans de logement et de commerce.|
|Boulevard Moulay Slimane|3000736l|OSM 419544922|100.0 %|Façade à compartiments clairs.|
|Avenue Abdelkader Sahraoui|3003120l|OSM 1377439504|100.0 %|Bloc d’habitation crème.|
|Avenue de l'Ambassadeur Ben Aicha|3000747l|MS3 50868|99.0 %|Maison ancienne à acrotère denticulé, usage actuel incertain.|
|Avenue Abdelkader Sahraoui|3003120l|OSM 1377438826|100.0 %|Mur bas percé d’une bande lumineuse.|
|Boulevard Yacoub El Mansour|2001051l|OSM 1395193755|100.0 %|Six niveaux conservés, travées brunes et balcons latéraux.|
|Boulevard Modibo Keita|000872r|OSM 1106183045|100.0 %|Claustra, portail et auvent.|
|Boulevard Abdellah Baha|2002036r|OSM 625865989|100.0 %|Deux faces et fenêtres cintrées.|
|Boulevard de la Grande Ceinture|3001555l|OSM 1111140451|100.0 %|Panneau central saumon, portes bleues.|
|Boulevard Mohamed Zefzaf|3003044r|OSM 547959450|100.0 %|Quatre niveaux conservés, ateliers automobiles.|
|Boulevard Al Bina|3000458r|OSM 1117923200|100.0 %|Rythme de piliers et enduit ocre.|

Une passe distincte ajoute 93 teintes d’enduit d’après 80 cadres de Carte.ma
répartis sur 56 noms de voie. Parmi ces emprises, 76 proviennent d’OpenStreetMap
et 17 des données de Microsoft. Les ambiguïtés de projection et les bâtiments
déjà traités à la main ont été écartés à la revue. Les 329 lignes de
`plaster.csv` ne changent ni la hauteur, ni la géométrie et se contrôlent par
`node scripts/check-plaster.mjs`.

### Balade libre au départ du centre

En ouvrant le jeu sans itinéraire, le chargement du centre conserve les
identifiants de ses 30 141 arêtes et complète le réseau avec 2 158 arêtes
supplémentaires. Les 30 sorties testées ont chacune un retour, dont deux
reprennent le réseau central existant. Les 33,578 km incluent les sections
communes aux allers et retours. Les 5 728 liens piétons représentent 39,609 km.
Ces extensions font partie de la scène chargée au départ. En dehors de leur
périmètre, le plan reste le moyen de charger un autre quartier.

Les données sont regroupées dans `rim.json`. Les rues reprennent les géométries
du réseau par secteur. Les murs, voies de tram, pistes, quais et enclos ont
été simplifiés pour préserver la chaussée et les chemins utilisables dans le jeu.
Sur la route des Ouled Ziane, les quais suivent les objets OSM 1319751390
et 1319751391. Les abris et les finitions sont estimés. Les voies de cette
extension sont statiques. L’ajout de rails ne représente pas un service animé.

Le fichier `rim-survey.csv` recense les 74 dernières emprises intégrées.
La colonne `network_iou` mesure la concordance avec une forme déjà utilisée
dans une autre scène du jeu. Les références MS3 indiquent la ligne à partir
de zéro dans la tuile 033112303 de Microsoft. Les hauteurs manquantes sont
estimées. Le carrefour Mohammed V et Mohamed Ben Ahmed Al Bakkal utilise
six volumes découpés à partir des trois lignes 126032, 161938 et 118247.
Les retraits et les balcons suivent les archives 3002022 à 3002029.

Le souk Selk suit le périmètre OSM 391064130 et des emprises Microsoft.
Les vues 2000779r à 2000783r servent de référence pour le porche, les rangs
d’étals, les parasols et la pharmacie. L’emplacement des clients, les portants,
les tissus et le chariot de jus constituent une interprétation. La place garde
une allée ouverte. Le commerce vocal reprend les interactions existantes.

Depuis la racine, `node scripts/check-central-rim.mjs --walks` vérifie les
routes, le stationnement, le marché et les chemins. Les scripts
`check-rim-walls`, `check-outer-trams`, `check-ziane` et
`check-junction-fill` contrôlent respectivement les murs, les rails, les quais et
la géométrie des carrefours. Les contrôles de distances ne mesurent pas les FPS.

### Photographie et orientation

[Album des quartiers](https://ayoub-b.github.io/casablanca-by-bicycle/facades/quartiers.html).
Les trente images locales sont des captures du jeu. Les vues de référence de
Carte.ma, datées de 2014, sont consultées en ligne. Le plan propose quatre
directions à 1 075 départs. Le cadrage par défaut utilise la face avant ou
arrière selon le sens de départ, à 32° et 26 m au maximum. Cette mesure
concerne la caméra, pas la ressemblance du bâtiment en jeu.

Dans une boucle, ouvrir le carnet avec O puis la promenade photo. Les
111 cadrages proposés mêlent des références et des compositions libres.
La plus grande distance entre deux occasions de cadrage mesurées est de
1 960 m. Le déclencheur tient compte de l’orientation du regard.
Lancer `node scripts/check-photo-details.mjs` pour contrôler les seize séries.
