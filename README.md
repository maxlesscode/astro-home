# astro-home

Vitrine Astro statique dérivée d’astro-starter ; formulaire traité séparément par un Worker Cloudflare. « Place au calme » est un nom provisoire.

```sh
npm ci
npm run dev
npm run check
npm run build
npm run dry-run
node --test tests/contact.test.mjs
```

Utiliser Node 24 et npm 11. Le serveur Astro permet de relire la vitrine. Pour tester la réception complète, utiliser Wrangler avec la configuration D1 locale ci-dessous. Sans base liée, le Worker ne prétend jamais avoir reçu une demande.

## Personnaliser

- `src/config/site.ts` : nom, navigation et `bookingUrl`. Laisser ce dernier vide pour envoyer les visiteurs au formulaire, ou renseigner le lien HTTPS Cal.com confirmé pour proposer un rendez-vous. Aucun service tiers n’est embarqué.
- `src/config/site.ts`, objet `profile` : renseigner le prénom ou le nom et remplacer la bio provisoire. Déposer le portrait avec autorisation dans `public/portrait.webp` et mettre `photoUrl` à `/portrait.webp`. Si le champ est vide, le site garde un cadre de remplacement.
- `src/pages/index.astro` : texte, offres, méthode et formulaire. `src/styles/global.css` : palette crème, pêche, lilas et prune. `public/interieur.svg` : illustration décorative d’origine.
- Ajuster le nom, les prestations et la zone avant publication. Compléter les informations relatives à la confidentialité, à la durée de conservation et à l’exploitation des demandes. Le dépôt ne contient pas de données de test réelles.

## Activer la réception sur Cloudflare

Le Worker ne gère que `POST /api/contact` ; le reste reste statique. Il valide les champs, vérifie l’origine, limite la taille et n’écrit qu’au moyen d’une requête paramétrée. Pas d’e-mail automatique ni de transmission à un service tiers. Le formulaire ne doit pas être publié comme disponible avant que la réception soit configurée, testée et que les demandes puissent être relevées.

1. Créer une base D1 dans le compte Cloudflare choisi et ajouter à `wrangler.json` un bloc `"d1_databases": [{"binding":"CONTACT_DB","database_name":"astro-home-contact","database_id":"ID-FOURNI-PAR-CLOUDFLARE","migrations_dir":"migrations"}]`. L’identifiant de base n’est pas une clé API. Rien n’est provisionné par ce dépôt.
2. Pour un essai local, lancer `npm run build`, `npx wrangler d1 migrations apply astro-home-contact --local`, puis `npx wrangler dev`. Soumettre une demande fictive et vérifier la ligne dans D1 local. Les tests Node emploient une base SQLite en mémoire.
3. Avant mise en ligne, décider qui consulte les messages et à quelle fréquence, appliquer la migration distante dans le compte voulu, protéger le formulaire contre les abus (par exemple Turnstile validé côté serveur), puis vérifier le parcours de bout en bout sur une prévisualisation. Ne créer aucune ressource distante sans accord.
