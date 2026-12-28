# Vérification des façades à hauteur de vélo

[Comparer sept rues dans le jeu](https://ayoub-b.github.io/casablanca-by-bicycle/facades/visite.html#341-compare)

## Temps de rendu

Pour les deux vues qui avaient ralenti lors de la première comparaison, nous avons repris les mesures avec la version finale. La référence est le jeu principal à 240 adresses, version `93b57a3`. Les vues fixes utilisent Chromium 156 et le moteur de rendu logiciel SwiftShader, 512 × 320 pixels, démarrage léger, qualité 1. Le temps est mesuré autour du rendu de la scène et de son post-traitement avec une lecture de pixel pour attendre le GPU. Les textures locales sont chargées au préalable. La première image avec mise à jour des ombres est exclue.

| Vue | Médiane avant | Médiane après | Écart | Triangles avant → après | Appels de dessin avant → après |
| --- | ---: | ---: | ---: | ---: | ---: |
| Novotel | 1 574,4 ms | 1 724,8 ms | +9,6 % | 244 710 → 246 206 | 109 → 108 |
| Prince de Paris | 2 101,2 ms | 2 345,4 ms | +11,6 % | 666 820 → 576 662 | 205 → 197 |

Cinq temps à chaud par version, en millisecondes et dans l’ordre de mesure.

| Vue | Avant | Après |
| --- | --- | --- |
| Novotel | 2600,3 · 1574,4 · 1686,5 · 1399,1 · 1484,5 | 2294,9 · 1724,8 · 1368,5 · 1490,9 · 2613,0 |
| Prince de Paris | 2101,2 · 1619,2 · 1863,5 · 2610,0 · 2272,1 | 3306,8 · 2099,1 · 1564,3 · 2594,3 · 2345,4 |

L’heure simulée est 15 h 12, la hauteur 1,71 m, la cible à 5,8 m et le champ vertical 62°. Pour le Novotel, la caméra est en (567,3481 · −373,1240) vers (573,5208 · −369,4805). Pour le Prince, elle est en (−17,8343 · 182,7816) vers (−15,2079 · 170,5317). Cette seconde mesure regarde le bâtiment de biais. Le comparateur montre aussi l’arrivée face à la porte.

Ces mesures sont dispersées. L’ensemble des objets dépend du lieu et de la version. Le mode léger utilise l’éclairage diffus, les ombres et une approximation des reflets, le mode normal conserve aussi les reflets spéculaires. La fluidité sur GPU physique et sur téléphone reste à mesurer.

## Contrôles de géométrie

- `node scripts/check-addresses.mjs` vérifie les 432 arrivées, les 60 élévations, les 19 segments latéraux, les matériaux et les budgets des deux niveaux de détail.
- `node scripts/check-facade-details.mjs` vérifie la conservation des 3 822 triangles de neuf modèles instanciés. Leurs tampons passent de 504 504 à 283 456 octets, indices compris.
- `node scripts/check-scatter-uploads.mjs` simule 504 rendus. Les mises à jour partielles des matrices et couleurs transfèrent 16 324 404 octets contre 19 924 616 pour les mises à jour complètes. Le suivi ajoute quatre octets de mémoire processeur par emplacement.
- `node scripts/check-visibility.mjs` teste 900 vues et passes d’ombres.
- `node scripts/check-discovery.mjs` teste trois thèmes et 432 circuits par thème.
