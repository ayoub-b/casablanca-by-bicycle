# Casablanca · Secteurs de l’atlas

[Parcourir les rues](https://ayoub-b.github.io/casablanca-by-bicycle/facades/atlas.html) · [Voir les 20 premières comparaisons](https://ayoub-b.github.io/casablanca-by-bicycle/facades/axes.html)

## Périmètre

Le catalogue public de [Carte.ma](https://carte.ma/) pour Casablanca regroupe 9 570 positions de prise de vue d’août 2014 sous 154 libellés, dont des variantes orthographiques et une entrée sans nom. L’atlas présente une sélection de 917 liens vers les images hébergées par Carte.ma. Le jeu ne télécharge aucune de ces photos. Les noms actuels et ceux du catalogue peuvent différer.

- 4 764 positions dans les quatre périmètres initiaux, dont 4 509 proches d’une chaussée compatible.
- 4 806 positions hors de ces périmètres, dont 4 642 rapprochées d’une voie sur le nouvel extrait.
- 419 positions sans rapprochement suffisant. Les vues de ces secteurs restent des références.
- 91 départs sur la carte initiale et 90 dans les nouveaux secteurs. 27 entrées ont les deux. Les 181 points de départ sont des échantillons.

La projection utilise le repère du jeu. Les candidats sont retenus à moins de 15 m de la ligne de voie, dans une bande d’une demi-chaussée plus 7 m, avec un écart maximal d’environ 35° dans un sens ou l’autre. Un sens inverse, une voie sans nom ou une desserte secondaire coûtent davantage au classement. Un rapprochement spatial peut confondre deux voies parallèles ou un ouvrage et sa contre-allée. Ces itinéraires de jeu ne servent pas à se déplacer dans la ville réelle.

## Données géographiques

© [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright), extrait Maroc du 28 décembre 2026 via [Geofabrik](https://download.geofabrik.de/africa/morocco.html). Les 29 fichiers de secteur contiennent 27 950 tronçons de voirie, dont les voies de service et piétonnes, 12 005 contours de bâtiments OSM, 480 surfaces végétalisées ou sportives, 37 arbres cartographiés et 760 points d’intérêt nommés. Le jeu utilise aussi les données Overture Maps de la carte initiale.

8 214 empreintes supplémentaires proviennent de [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), dalle 033112303 du Maroc, publiée le 23 février 2026. Les empreintes détectées sur les images aériennes ont été simplifiées et filtrées pour éviter le chevauchement avec les bâtiments OSM, les rues et les parcs. Des erreurs de détection restent possibles. Les hauteurs non renseignées et l’aspect des façades sont estimés. Les 760 lieux complètent la recherche locale, sans modélisation individuelle de chaque devanture.

Les données géographiques dérivées sont mises à disposition ici sous [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Chaque fichier x_z.json correspond à une maille de 2 800 m, indices arrondis vers le bas. Il contient les voies, les bâtiments, les espaces verts, les arbres et les lieux. Les géométries utilisent des décimètres et des coordonnées différentielles depuis 33,595° N, 7,62° O, x vers l’est et z vers le sud. Les points d’intérêt utilisent des mètres. Les positions des départs et les noms de secteurs sont dans stops.json.

## Limites du rendu

Les secteurs sont chargés à la demande en fonction du lien de départ. Le réseau autour des vues s’interrompt à la limite du relevé. Les départs extérieurs peuvent être isolés du réseau central. Le relief des trémies, les différentes hauteurs des échangeurs et les mises à jour de chaque commerce ne sont pas reconstitués. Les photos représentent une époque et les données de carte une autre.

Les douze nouvelles comparaisons utilisent le même cadrage, la même heure et le même niveau de détail avant et après. Le point de comparaison est la vue 1. Sur les douze vues fixes de la carte initiale, 7 387 591 triangles passent à 7 195 192 et 2 106 appels de dessin passent à 2 143. Chromium avec SwiftShader en 416 × 416, niveau 1, n’est pas un téléphone physique. Cette mesure ne s’étend pas aux nouveaux secteurs, qui chargent plus de données à l’ouverture.

Pour contrôler les géométries et tous les départs, exécuter `node scripts/check-atlas.mjs --all` à la racine du dépôt.
