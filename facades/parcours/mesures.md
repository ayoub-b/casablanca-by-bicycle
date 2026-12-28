# Vérification des façades à hauteur de vélo

## Passage de 432 à 864 adresses

Comparaison avec la version publique `3b3149a`, dans Chromium sous SwiftShader, rendu logiciel en mode léger à 512 × 320 pixels. Pour chaque rue, la caméra, l’heure et le niveau de détail sont identiques. Une première image avec mise à jour des ombres précède cinq rendus à chaud synchronisés par lecture d’un pixel. Chaque ligne donne la variation de la médiane des cinq temps. Une valeur négative indique un rendu plus rapide.

| Caméra | Essai 1 | Essai 2 |
| --- | ---: | ---: |
| Novotel | +27,2 % | −43,6 % |
| Prince | −28,8 % | −43,8 % |
| Snack Amine | −11,9 % | −17,7 % |
| Mövenpick | +43,2 % | +32,5 % |
| Moyenne des quatre médianes | +2,1 % | −28,8 % |

Le premier essai utilise 48 pas de simulation. Pour le second, les pages sont chargées dans l’ordre inverse, chacune passe au premier plan et la simulation tourne 120 pas avant capture. Les quatre médianes passent en moyenne de 1 839 à 1 310 ms au second essai. La somme des temps de première image augmente de 4,8 %. Le Mövenpick passe d’un bloc générique à un hôtel avec hall et façades latérales. La régression sur cette vue reste à traiter.

Pour les quatre vues du second essai réunies, 1 950 012 triangles sont soumis contre 2 038 792, et 559 appels de rendu contre 569. Les deux essais précèdent les dernières retouches locales à La Sqala et à la Villa des Arts. Les mesures varient avec la charge du processeur. Il manque des mesures sur téléphone et GPU physique pour conclure sur la fluidité réelle.

Contrôles automatisés depuis la racine du dépôt

```sh
node scripts/check-addresses.mjs
node scripts/check-discovery.mjs
node scripts/check-visibility.mjs
node scripts/check-floor-cull.mjs
node scripts/check-wall-cover.mjs
node scripts/check-scatter-uploads.mjs
```

## Archive du passage de 240 à 432 adresses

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
