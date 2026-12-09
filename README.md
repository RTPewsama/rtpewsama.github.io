# Herbier des végétaux d’ornement

Ouvre `index.html` dans le navigateur. Les cartes, les filtres et la recherche fonctionnent à partir des fichiers locaux. Les liens Canva nécessitent une connexion Internet.

## Modifier les données

Les catégories et les plantes se trouvent dans `data/plantes.js`. Les identifiants sont des clés stables, distinctes des libellés visibles.

### Ajouter une plante

1. Ajoute une entrée dans `plantes` avec un `id` unique, les noms et les identifiants de sa catégorie et sous-catégorie.
2. Mets le numéro d’origine dans `position`. Dans une même sous-catégorie, chaque position doit être unique. Mets à jour `nbPlantes` dans la sous-catégorie. L’interface calcule ses compteurs à partir des entrées disponibles.
3. Renseigne `nomVernaculaire`, `note` et `famille_botanique` uniquement lorsque tu connais ces informations. Une valeur vide s’écrit `""`. Le nom botanique sera affiché en titre si le nom vernaculaire est vide.
4. Pour un cultivar, écris les apostrophes simples dans `nomBotanique`, par exemple `Rosa 'Nozomi'`. Le site met en italique la partie botanique et conserve le cultivar en caractères droits.

### Ajouter une sous-catégorie ou un lien Canva

Dans la catégorie principale, ajoute une entrée à `sousCategories` avec un `id` unique, un `nom`, un `nbPlantes` et si possible une `couverture` sous `images/canva/`.

Inscris l’URL HTTPS de partage, sans fragment, dans `lienCanva`. Le code ouvre cette adresse pour la plante n°1 et ajoute automatiquement `#2`, `#3`, etc. pour les suivantes. Si le lien est absent, laisse `lienCanva` vide et la carte restera consultable. Le lien du lexique se renseigne dans `lexique`.

### Ajouter ou remplacer une photo

Consulte `photos_manquantes.txt` pour retrouver le nom attendu. Dépose la photo dans `images/` en respectant le chemin `photo` de la plante, par exemple `images/cercidiphyllum-japonicum.jpg`. Utilise des noms en minuscules sans espaces ni accents. Le site affiche une feuille sur un fond aux couleurs de la catégorie lorsqu’aucune photo ne charge.

Les photos locales sont chargées à mesure que le visiteur défile. Une taille d’environ 500 à 800 pixels sur le plus grand côté suffit pour les cartes. Ajoute le crédit, le lien d’origine et la licence dans `credits.html` pour toute photo réutilisée.

Les sept cartes avec `photoIA: true` utilisent une illustration générée et portent la mention « Illustration IA ». Si tu remplaces l’une de ces images par une photo réelle, retire ce champ et mets à jour les crédits.

## Publier sur GitHub Pages

1. Crée un dépôt GitHub pour l’herbier.
2. Envoie **le contenu de ce dossier** à la racine de la branche `main`. Le fichier `index.html` doit être à la racine du dépôt.
3. Dans **Settings → Pages**, choisis **Deploy from a branch**, puis `main` et `/ (root)`. Enregistre avec **Save**.
4. Une fois le site publié, l’adresse apparaît dans **Settings → Pages**.

## Import initial

- 10 catégories, 40 sous-catégories, 380 plantes et 1 lien Lexique.
- 36 listes de 10 et 4 listes aquatiques de 5. Numéros d’origine conservés.
- Aucun lien Canva de sous-catégorie manquant dans le Word. Les liens sont enregistrés une fois chacun.
- Catégories précisées pour les plantes herbacées et les rosiers. Divers regroupe Écorce décorative, Graminées, Plantes rampantes et Plantes de terre de bruyère.
- Coquilles corrigées dans le site. Cactées, Plantes grimpantes, Juniperus horizontalis et Rosa 'Albéric Barbier'.
- Le champ `famille_botanique` est à éditer dans les données lorsque tu disposes des familles. Les photos disponibles et leurs licences sont détaillées dans [les crédits](credits.html).

La copie de sauvegarde `index_ancien.html` se trouve à côté du dossier du site.
