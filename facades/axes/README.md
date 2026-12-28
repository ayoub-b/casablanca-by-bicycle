# Casablanca à vélo · Contrôle des vingt axes

[Comparer les scènes et démarrer un trajet](https://ayoub-b.github.io/casablanca-by-bicycle/facades/axes.html)

Les deux versions utilisent les mêmes 20 caméras, à 2,38 m du sol, avec un champ de 90°. La base est le jeu publié à la révision `68f72d0`. La comparaison porte sur des vues fixes sous Chromium 156, SwiftShader, 416 × 416, niveau 1, démarrage léger. Après 54 pas de simulation de 30 ms et le chargement des textures locales, le premier rendu actualise les ombres. Les deux colonnes de temps donnent la médiane des trois rendus suivants, avec synchronisation WebGL, pour six scènes témoins. Les versions ont été exécutées séparément. La charge de la machine et la variation des passants et des véhicules peuvent changer les résultats. Ces mesures ne permettent pas de prédire les FPS sur téléphone ou carte graphique dédiée.

| Axe | Triangles avant | Après | Appels avant | Après | ms avant | Après |
|---|---:|---:|---:|---:|---:|---:|
| Boulevard Mohammed V | 354293 | 303309 | 99 | 94 | 1274,7 | 1143,9 |
| Avenue des Forces Armées Royales | 744780 | 708033 | 199 | 205 | 3712,3 | 1905,4 |
| Boulevard d'Anfa | 650666 | 598460 | 121 | 121 | 2854 | 2322,7 |
| Boulevard Mohamed Zerktouni | 514021 | 454058 | 139 | 133 | 2822,8 | 1837,7 |
| Boulevard Abdelmoumen | 638294 | 547694 | 246 | 248 | — | — |
| Avenue Hassan II | 834818 | 761100 | 280 | 269 | — | — |
| Boulevard Brahim Roudani | 644424 | 653804 | 240 | 240 | — | — |
| Boulevard Moulay Youssef | 635390 | 622854 | 130 | 130 | 2772,2 | 1523,9 |
| Boulevard Mohammed VI | 296868 | 322333 | 105 | 105 | — | — |
| Boulevard Ghandi | 556576 | 427796 | 128 | 118 | — | — |
| Boulevard Anoual | 483998 | 444033 | 121 | 129 | 1818,8 | 1450,8 |
| Boulevard El Fida | 663618 | 630598 | 146 | 151 | — | — |
| Boulevard de la Résistance | 493873 | 425133 | 126 | 121 | — | — |
| Boulevard Yacoub El Mansour | 744081 | 732301 | 272 | 267 | — | — |
| Boulevard de Bordeaux | 616896 | 575516 | 120 | 125 | — | — |
| Boulevard de Fès | 984407 | 909547 | 125 | 134 | — | — |
| Boulevard Al Quds | 469268 | 436130 | 109 | 116 | — | — |
| Boulevard Panoramique | 692564 | 670297 | 121 | 128 | — | — |
| Boulevard Abdelkrim El Khattabi | 681164 | 696336 | 274 | 282 | — | — |
| Boulevard Sidi Abderrahmane | 444523 | 438395 | 123 | 122 | — | — |

Somme sur les vingt vues, avec une image par axe

- Triangles · 12144522 → 11357727 (-6,48 %)
- Appels de dessin · 3224 → 3238 (+0,43 %)

Les planches WebP et les photos distantes sont réservées à la galerie. Le jeu utilise des matériaux procéduraux, un index spatial par nom de voie et des éléments de mobilier instanciés. Les contrôles de géométrie, de dégagement des départs et de visibilité sont accessibles avec `node scripts/check-avenues.mjs` et `node scripts/check-axis-culling.mjs`.
