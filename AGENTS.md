# AGENTS.md

## Socle commun

Ce dépôt sert de base à des sites Astro légers, adaptés au mobile et destinés à Cloudflare. Garde le rendu statique par défaut. Ajoute du rendu serveur, des Workers, D1 ou une intégration tierce uniquement si la tâche en a besoin. Ce fichier décrit des conventions, pas des dépendances déjà installées.

Lis le README avant de commencer. S’il existe, lis aussi `PROJECT.md` : c’est le brief du site (public visé, objectif, ton, identité visuelle, pages et contraintes). Sur un nouveau site, garde ce fichier séparé pour que les règles communes restent réutilisables. N’invente pas de contenu métier manquant : signale clairement les textes provisoires.

## Architecture et design

- Suis la structure existante. Sur un site neuf, mets les routes dans `src/pages/`, les gabarits dans `src/layouts/` et les composants partagés dans `src/components/`.
- Réutilise les composants et styles du dépôt. Extrais un composant quand plusieurs pages en ont réellement besoin ; évite d’ajouter une bibliothèque pour un seul effet.
- Privilégie HTML sémantique, CSS et composants Astro. N’envoie du JavaScript au navigateur que pour une interaction qui le nécessite.
- Garde les couleurs, la typo et les espacements cohérents. Les animations doivent rester sobres et respecter `prefers-reduced-motion`.
- Vérifie la navigation clavier, le focus visible, le contraste, les libellés de formulaire et les textes alternatifs utiles. Soigne le titre et la description de chaque page publique.

## Travailler dans le dépôt

- Limite les changements à la demande. Préserve le travail en cours et évite les refontes ou mises à niveau sans rapport.
- Utilise le gestionnaire de paquets indiqué par le fichier de verrouillage. N’en introduis pas un deuxième. Justifie toute nouvelle dépendance.
- Ne publie pas, ne pousse pas sur une branche distante et ne modifie pas Cloudflare, le DNS ou une base de production sans demande explicite.
- Ne commite jamais de secrets. Si une configuration est nécessaire, documente les noms de variables dans un exemple sans valeurs réelles. Un formulaire ne doit pas afficher un faux succès s’il n’envoie rien.

## Vérifier avant de rendre

- Lance le build et, s’ils existent, les scripts de vérification ou de test concernés. Si le projet n’est pas encore initialisé, indique-le au lieu d’inventer des commandes.
- Pour un changement visuel, vérifie au moins une largeur mobile et une largeur bureau si tu as accès à un navigateur. Pour un parcours modifié, teste les liens et interactions concernés.
- Termine par un résumé court : ce qui a changé, les vérifications réellement exécutées et ce qu’il reste à valider. Ne présente pas une compilation réussie comme un test visuel ou un déploiement.
