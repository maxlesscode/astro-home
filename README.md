# Astro Starter

Base statique pour portfolios et sites de présentation. La route `/` présente un catalogue technique responsive. Ses champs permettent de tester les contrôles sans transmettre de données.

## Démarrer

Créez un dépôt avec « Use this template » si cette option est activée, ou copiez les sources et le lockfile dans un nouveau dépôt. Utilisez Node 24 (testé avec 24.22.3) et npm 11.

```sh
npm ci
npm run dev
```

Ouvrez l’adresse locale indiquée par Astro. Décrivez le site dans un fichier PROJECT.md distinct des conventions AGENTS.md. Remplacez le catalogue et ses liens ensemble, puis adaptez le nom dans package.json et wrangler.json. Après modification de package.json, synchronisez package-lock.json avec npm install --package-lock-only.

## Versions verrouillées

- Astro 7.5.2 en mode statique, TypeScript strict 6.0.3 et @astrojs/check 0.9.12. Le vérificateur accepte TypeScript 5 ou 6. Attendez la prise en charge de la version 7 avant de migrer.
- Tailwind CSS et @tailwindcss/vite 4.3.5 via le [plugin Vite](https://docs.astro.build/fr/guides/styling/).
- [Starwind UI pour Astro](https://www.npmjs.com/package/@starwind-ui/astro) 1.6.0, [Lucide](https://lucide.dev/guide/astro) 1.94.0 et Motion 15.0.3. Aucun framework client requis.
- Prettier 3.10.3, prettier-plugin-astro 1.1.2 et Wrangler 4.175.0.

## Personnaliser

- src/config/site.ts centralise langue, nom, description et navigation. src/layouts/BaseLayout.astro reçoit title et description. Définissez SITE_URL à la compilation avec l’origine HTTPS publique pour générer les URL canoniques.
- src/pages contient les routes. public/mark.svg sert de logo et de favicon. Ajoutez src/assets pour les images à transformer et src/lib quand une logique doit être partagée.
- src/styles/global.css définit les couleurs, la police, les espacements et les rayons. Modifiez :root et [data-theme=dark] ensemble. Le thème suit la préférence système au premier chargement, puis le choix enregistré dans localStorage.
- Dans src/components, layout contient Header, Footer et Container. sections/Foundations présente la palette, la typo et les icônes. animations/Replay charge motion/mini au clic si le mouvement est autorisé. Les transitions et l’apparition restent en CSS.
- ui utilise les primitives officielles Starwind pour Button (primary, outline, quiet), Input, Dialog et Accordion avec des styles locaux. Select, Checkbox et Textarea gardent les contrôles natifs pour le clavier et les formulaires. Card, Badge et Separator utilisent du HTML simple.

```astro
---
import Button from "../components/ui/Button.astro";
---

<Button variant="outline" type="reset">
  Réinitialiser
</Button>
```

## Vérifier

```sh
npm run format:check
npm run check
npm run build
npm run dry-run
npm run preview
```

Corrigez la mise en forme avec npm run format. Sur la prévisualisation, vérifiez les deux thèmes, les ancres et les champs au clavier, le retour du focus après Échap, la réduction des mouvements et les largeurs mobile et bureau.

## Cloudflare

Wrangler sert dist/ comme [Static Assets](https://developers.cloudflare.com/workers/static-assets/binding/). Le dry-run simule le déploiement. Pour publier un projet dérivé après autorisation, vérifiez le nom unique du Worker et le compte cible avec npx wrangler whoami, reconstruisez avec SITE_URL puis lancez npx wrangler deploy. Aucun compte ni secret dans le dépôt.

Pour une API, ajoutez un point d’entrée Worker dans main de wrangler.json, configurez assets.binding sur ASSETS et assets.run_worker_first sur ["/api/*"]. Traitez ces routes dans fetch et déléguez le reste à env.ASSETS.fetch(request). Testez avec npx wrangler dev après le build. Pour des routes Astro exécutées sur le serveur, installez plutôt un adaptateur Cloudflare compatible et revoyez le build.

Ajoutez au besoin une liaison D1 et ses migrations, validez les jetons Turnstile côté Worker avec Siteverify et protégez les routes privées avec Cloudflare Access. Gardez les secrets locaux dans .dev.vars et utilisez les secrets Workers en production.
