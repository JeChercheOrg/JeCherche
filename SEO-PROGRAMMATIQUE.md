# SEO programmatique — Pages hub `/recherche`

> Branche : `feat/programmatic-seo-hubs` (partie du dernier commit de `develop`).
> Objectif : générer automatiquement des pages d'atterrissage longue traîne pour
> capter le trafic organique des acheteurs **et** des vendeurs, sans intervention
> manuelle et sans modifier la base Supabase.

## 1. Idée

VendsMoi est une marketplace inversée : **la demande est le contenu**. On expose
donc chaque intention de recherche sur une URL dédiée, indexable et maillée, au
lieu de la cacher derrière les filtres de `/listings` (`noindex` et
exclusion de l’exploration dans `robots.txt`). La pagination seule n’est pas
un filtre.

Deux intentions captées :

- **Acheteurs** : « recherche `<catégorie>` (à `<ville>`) ».
- **Vendeurs** (angle inédit) : « qui cherche `<catégorie>` à `<ville>` ? » — un
  vendeur qui google cela tombe sur une page pleine d'acheteurs potentiels.

## 2. Architecture des URLs

Toutes les routes sont préfixées par la locale (`localePrefix: "always"`).

| Type | Route | Exemple |
| --- | --- | --- |
| Annuaire (hub d'entrée) | `/[locale]/recherche` | `/fr/recherche` |
| Catégorie | `/[locale]/recherche/[category]` | `/fr/recherche/jeux-video` |
| Ville | `/[locale]/recherche/villes/[city]` | `/fr/recherche/villes/auboue` |
| Catégorie × ville | `/[locale]/recherche/[category]/[city]` | `/fr/recherche/jeux-video/auboue` |

**Désambiguïsation des routes** : le segment statique `villes` a priorité sur le
segment dynamique `[category]` dans Next. `/recherche/villes/lyon` résout donc la
route ville, et `/recherche/velos/lyon` la route catégorie×ville. Aucune
catégorie ne s'appelle « villes » (garde défensive `slug === CITY_SEGMENT →
notFound()` en plus).

## 3. Slugs — sans modification de la base

La table `categories` n'a **pas** de colonne `slug` (le filtre existant utilise
l'UUID `category_id`). Plutôt que d'ajouter une colonne (donc une migration +
sauvegarde), les slugs sont **dérivés à la volée** :

- `slugify(nom localisé)` → slug **localisé** par langue :
  `Jeux vidéo → jeux-video` (fr), `Video Games → video-games` (en), etc.
- Résolution slug → catégorie : on charge les 10 catégories et on compare les
  slugs (peu coûteux). Idem pour les villes, dérivées des valeurs `listings.city`
  (texte libre) en regroupant par slug et en gardant l'orthographe la plus
  fréquente comme libellé canonique.

Les hubs et le sitemap ne réalisent aucune écriture Supabase.

## 4. Anti « thin content »

Règles appliquées :

- **Catégorie** : la page existe toujours (hub de navigation), mais passe en
  `noindex, follow` quand elle n’a aucune demande admissible.
- **Ville** : absente sans demande admissible ; **catégorie × ville** :
  absente à zéro, accessible en `noindex, follow` à une ou deux, et indexable
  à partir de trois. Le sitemap applique les mêmes seuils.
- Une demande admissible est active, publiée depuis moins de 365 jours et
  satisfait les mêmes critères que la publication : titre de 8 caractères et
  description de 30 caractères minimum, catégorie existante, absence de termes
  interdits et de doublon titre + description (après espaces extérieurs et
  normalisation Unicode). Les deux fiches d’un doublon historique sont exclues.
- Les fiches historiques de qualité insuffisante, clôturées ou expirées
  restent accessibles sans indexation si leur contenu est autorisé. Les
  demandes interdites ne s’affichent qu’au propriétaire ou à l’administrateur.

La durée est calculée à partir de `created_at` : aucun statut ni contenu n’est
réécrit. Le filtre de contenu textuel est heuristique et ne remplace pas la
modération humaine. Le contrôle de publication s’applique aux Server Actions ;
les requêtes directes à la Data API et les écritures concurrentes demandent
des garanties en base avant de pouvoir être bloquées au même niveau.

Chaque page hub est unique : H1 + intro dynamique (compteur pluralisé), encart
vendeur, grille d'annonces, FAQ (JSON-LD `FAQPage`), maillage interne, fil
d'Ariane.

## 5. Données structurées & metadata

- `generateMetadata` par page : `title`/`description` (namespace `SEO`, avec
  placeholders), `canonical` auto-référent (avec la page de pagination),
  `alternates.languages` (hreflang avec les slugs localisés et `x-default` en
  français), Open Graph.
- Les en-têtes `Link` automatiques de next-intl sont désactivés : seuls les
  gabarits qui connaissent leurs traductions publient des alternates HTML.
  Les pages uniquement françaises conservent leur canonical, sans hreflang.
- JSON-LD : `ItemList` (les annonces), `FAQPage`, `BreadcrumbList` (via
  `Breadcrumbs`).

## 6. Maillage interne (crawlabilité)

- Nouvel **annuaire** `/recherche` : toutes les catégories + top 30 villes.
- `/listings` (page indexée) : bloc de liens vers chaque hub catégorie + lien vers
  l'annuaire.
- Chaque page hub : sections « Autres catégories », « `<cat>` par ville »,
  « Villes populaires », « Catégories à `<ville>` » — uniquement vers des combos
  non vides.
- `sitemap.ts` : index + catégories + villes + catégories×villes × 4 locales.
- Une fiche peut renvoyer vers ses hubs catégorie et ville, plus trois
  demandes admissibles de la même catégorie si elles existent.

## 7. i18n

Nouvelles clés dans `messages/{fr,en,es,de}.json` :

- namespace `SEO` : titres/descriptions des 4 types de hub.
- namespace `Hub` (35 clés) : libellés on-page, intros pluralisées (ICU
  `plural` avec `=0/=1/other`), CTA vendeur, FAQ.

## 8. Fichiers

**Ajoutés**

- `lib/hubs.ts` — slugify, résolution catégorie/ville, requêtes hub (lecture seule).
- `components/hub-view.tsx` — corps partagé d'une page hub.
- `app/[locale]/recherche/page.tsx` — annuaire.
- `app/[locale]/recherche/[category]/page.tsx` — hub catégorie.
- `app/[locale]/recherche/villes/[city]/page.tsx` — hub ville.
- `app/[locale]/recherche/[category]/[city]/page.tsx` — hub catégorie×ville.

**Modifiés**

- `components/pagination.tsx` — prop `basePath` optionnelle (rétro-compatible).
- `app/sitemap.ts` — fiches et hubs admissibles, pages statiques canoniques et guides francophones.
- `app/[locale]/listings/page.tsx` — bloc de maillage vers les hubs.
- `messages/{fr,en,es,de}.json` — traductions `SEO` + `Hub`.

## 9. Validation

- `npm test` couvre la modération, les doublons, l’expiration et les statuts.
- Vérification HTTP locale, avec données réelles en lecture seule : les URL
  annoncées par le sitemap répondent 200 sans `noindex`, les huit guides sont
  présents et la demande interdite citée au backlog est masquée dans les
  quatre locales.

## 10. Limites & pistes

- **Soft-404** (HTTP 200) sur slug invalide : comportement déjà connu du projet
  (réponse streamée via `loading.tsx`), atténué par le `noindex` automatique.
- Les villes sont regroupées par slug : les variantes produisant le même slug
  sont associées au même hub.
- **Échelle** : le décompte exact de la première page évite une requête vide
  pour les petits catalogues. Les lots suivants restent paginés par identifiant.
  Le calcul est partagé dans la requête React, sans réutiliser un état périmé
  entre requêtes. Le tri public et l’index de doublons ne sont calculés qu’à
  leur première utilisation.
- La publication et les fiches publiques doivent encore lire les titres et
  descriptions historiques : un doublon expiré ou clôturé compte aussi.
  À plus grande échelle, il faudra une clé de contenu normalisée et indexée
  en base (mêmes règles d’espaces et d’Unicode), une vérification atomique à
  la publication et un index adapté à la découverte publique. Filtrer les
  lignes actives avant le dédoublonnage changerait la règle. Scinder également
  le sitemap avant le seuil de 50 000 URL.
- Les introductions courtes et FAQ existantes ont été conservées. Les
  introductions éditoriales propres à chaque catégorie restent à rédiger.
- Prochaine brique possible : images Open Graph dynamiques par hub.
