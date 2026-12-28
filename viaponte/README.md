# Viaponte

Site de mise en relation, en français (`/`), anglais (`/en/`) et portugais (`/pt/`). Statique, sans dépendance.

## Mettre en ligne
1. Compléter `config.mjs` : `owner`, `siret`, `address` (mentions légales obligatoires), `siteUrl`, et `publicEmail` dès que la boîte existe.
2. `node build.mjs` (Node 18+) régénère `dist/`.
3. Déposer `dist/` sur https://app.netlify.com/drop, ou relier le dépôt avec `viaponte` comme *base directory*.
4. **Activer l'envoi** : remplir le formulaire une fois sur le site en ligne, puis cliquer sur le lien reçu de FormSubmit (vérifier les spams). Avant cela, le visiteur voit l'écran de secours, pas un faux « merci ». Refaire ensuite un envoi de contrôle.
5. Remplacer l'adresse par l'alias FormSubmit dans `formEndpoint`, puis reconstruire.

## Modifier
- Textes : `src/i18n.mjs`, chaque clé contient `[fr, en, pt]`. Le build échoue s'il manque une langue.
- Taux de parrainage : `referralPct` dans `config.mjs`.
- `node build.mjs --preview` : aperçu en un seul fichier, sans envoi.

- Preuves : `testimonial`, `avgDelay`, `replyTime` dans `config.mjs`. Uniquement du réel ; vides, l'accueil montre un exemple marqué « fictif ».
- Couleurs par rôle dans `src/style.css` : corail = action principale, aubergine = sélection, vert = succès, rouge = erreur, jaune = avertissement. Six tailles de texte (`--s1` à `--s6`).

## Lire les e-mails
« Cette semaine (choix par défaut, à confirmer) » signifie que le visiteur n'a pas touché au délai proposé.

## Liens utiles
- Bio Instagram : `/?utm_source=ig` ou `/pt/?utm_source=ig`. L'origine apparaît dans l'e-mail reçu.
- Parrainage : `/?de=Marie-7K2F`. Le code apparaît dans l'e-mail reçu.

Polices Gabarito et Figtree, licence SIL OFL, hébergées localement.
