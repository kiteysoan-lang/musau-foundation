# Fondation Musau ASBL — Portail web & CMS

React 18 + Vite + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage) + PWA.

## Installation

```bash
npm install
cp .env.example .env     # puis renseigner l'URL et la clé anon Supabase
npm run dev
```

## Configuration Supabase

1. Créez un projet sur https://supabase.com
2. Ouvrez **SQL Editor** et exécutez tout le fichier `supabase/schema.sql`
   (tables, triggers, RLS, bucket Storage `media`, contenus éditables).
   Si la base existait déjà, exécutez uniquement `supabase/002_site_content.sql`.
3. **Authentication > Users > Add user** : créez le compte administrateur.
4. Promouvez-le :
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@fondationmusau.org';
   ```
5. Copiez `Project URL` et `anon public key` (Settings > API) dans `.env`.

## Accès administration

`/admin/login` — réservé aux profils dont `role = 'admin'`.

## À personnaliser avant la mise en ligne

- `src/pages/Donate.jsx` : numéros Mobile Money et coordonnées bancaires (valeurs fictives).
- `src/components/Footer.jsx` et `src/pages/Contact.jsx` : téléphone, email, adresse.
- `src/pages/About.jsx` : textes d'histoire et de présentation de la fondatrice.
- `public/icons/` : remplacez les icônes PWA par le logo officiel (192x192 et 512x512).

## Build & déploiement

```bash
npm run build     # génère dist/ avec service worker et manifest
npm run preview
```

Sur Netlify/Vercel/Cloudflare Pages, ajoutez une règle de réécriture SPA vers `/index.html`
et définissez les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.

## Contenus éditables

Dans `/admin/contenus` : section « Maman Nathalie Musau » (accueil) et page « Prix Thérèse Ndelela »
(titre, sous-titre, texte, citation, photo). Les administrateurs connectés voient aussi un bouton
« Modifier cette section » directement sur le site public.

## Charte graphique

Palette tirée du logo : `navy` (bleu du texte), `sun` (orange du t-shirt), `earth` (brun des mains)
dans `tailwind.config.js`. Logo : `public/logo.jpeg`.
