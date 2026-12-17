# Growth Horde : site growth-horde.com

## Ce qu'est la Growth Horde (à ne jamais déformer)
- Un collectif de freelances growth SENIORS, humains, sélectionnés par Mehdi Naceri (Growth Consult) sur fiche puis en visio.
- Ce n'est PAS une plateforme de freelances, PAS une marketplace, PAS une équipe d'agents IA. Si un texte peut laisser croire à des agents IA ou à un algorithme de matching automatique, réécris-le.
- Le garant : Mehdi Naceri, freelance growth depuis 2012, CEO de Growth Consult (280+ clients accompagnés, 2 750+ personnes formées).
- Promesse entreprise : « Un profil fiable, vite. » Promesse freelance : « Des missions qui collent. »
- Signature de marque : « La croissance ne se hacke pas. Elle se construit. »

## Deux publics, deux parcours (le site entier tourne autour de ça)
1. Entreprises (startups, PME, scale-ups) qui cherchent un freelance growth senior → CTA principal : réserver 20 min en visio (Calendly).
2. Freelances growth seniors qui veulent rejoindre la Horde → CTA : candidater (formulaire 2 minutes).
Chaque page doit dire en 5 secondes à quel public elle parle, et renvoyer l'autre public vers son parcours.

## Faits de référence (source : growthconsult.net/growth-horde, à reprendre sans les modifier)
### Les 10 terrains
Paid ads (Google, Meta, LinkedIn, TikTok Ads) · SEO et GEO (Google et moteurs de réponse IA) · Outbound (cold email, LinkedIn, séquences, prise de RDV) · Growth engineering (expériences, scraping, boucles d'acquisition) · Automatisation et IA (n8n, agents IA, workflows) · Contenu et copywriting (copy de conversion, contenu SEO, newsletters) · Créa et vidéo (créas pub, motion, montage, thumbnails) · Data et CRO (tracking, dashboards, A/B tests, funnels) · Social media (LinkedIn, Instagram, TikTok, communauté) · Développement web (Webflow, Next.js, intégrations API).

### Matching
Par terrain, TJM, disponibilité et rythme, parmi des profils déjà vus en visio. Une mission ne part que vers les membres dont la fiche correspond. Pas une liste de 40 CV à trier.

### Parcours entreprise
1. Vous décrivez le besoin : 20 min en visio (terrain, périmètre, budget, rythme).
2. Mehdi sélectionne le bon membre.
3. On signe, vous démarrez : le cadre est écrit avant le premier jour.
Zéro engagement : si aucun profil ne colle, Mehdi le dit franchement, ou oriente vers un autre format.

### Parcours freelance
1. La fiche : terrain, TJM, rythme, statut. Deux minutes.
2. La visio : on se découvre, explication complète, mini-audit de positionnement offert.
3. La validation : réponse sous deux jours ouvrés, oui ou non, avec la raison.
4. La mission : une mission colle à la fiche, Mehdi la propose, le freelance dit oui ou non.
Zéro exclusivité, le freelance garde son statut, ses autres clients et son TJM. Entrée gratuite.

### Origine des missions
Veille quotidienne LinkedIn, Collective, Codeur.com et Malt, réseau Growth Consult, demandes entrantes des entreprises. À distance par défaut : France, Belgique, Suisse, Luxembourg ou full remote.

### Les deux formules (zéro frais d'entrée, commission écrite dans le contrat)
- Formule pilotée : le client signe avec Growth Consult, le freelance intervient en sous-traitance acceptée sous pilotage de Mehdi. Le freelance touche 80 % du prix HT de la mission. Growth Consult se porte garant.
- Formule placée : le client signe en direct avec le freelance et verse à Growth Consult 10 % HT des factures pendant 12 mois (50 € HT par jour si le client est une ESN). 0 € à la charge du freelance, son tarif reste intact.
- Clause de non-contournement de 12 mois côté client.

### Ce que la Horde apporte aux membres
Missions filtrées sur terrain/TJM/rythme · contrat tripartite clair (client, freelance, Growth Consult) · ressources (communauté Skool Growth Loupe, playbooks et templates, newsletter Led Growth, formations Growth Loupe) · parrainage rémunéré quand un membre apporte une mission.

### La culture (5 règles)
Franchise (réponse sous 2 jours ouvrés, avec la raison) · Preuve avant promesse · L'argent sur la table · Système plutôt que hack · Loyauté.

### Qui on recherche
Seniors experts d'UN terrain, track record réel, autonomie, raisonnement système. Pas de débutants : on les renvoie vers le blog, Led Growth et les formations.

## Liens et intégrations
- Calendly entreprises : https://calendly.com/growth-consult-mehdi/growth-horde-votre-besoin-en-freelance-20-min (paramètres d'embed : hide_gdpr_banner=1, couleurs alignées sur la palette).
- Formulaires : POST en FormData vers un webhook n8n. Utilise `PUBLIC_N8N_WEBHOOK_URL` (variable d'environnement). Valeur par défaut pour les tests : le webhook existant https://mdn.app.n8n.cloud/webhook/growthconsult-lead avec `lead_magnet=candidature-horde` (freelances) ou `lead_magnet=besoin-horde` (entreprises), plus `source_url`, `canal` (déduit des UTM/référent), `timestamp`. Honeypot anti-spam obligatoire, pas de CAPTCHA.
- Site mère : https://growthconsult.net (lien « Par Growth Consult » dans header et footer). Mentions légales, CGV et confidentialité : lien vers growthconsult.net tant que la Horde n'a pas les siennes.
- Analytics : GA4 avec Consent Mode v2 (bannière de consentement, refus par défaut des cookies non essentiels). Événements : `generate_lead` (candidature), `book_call_click`, `calendly_booked` (event postMessage de Calendly).

## Voix et règles d'écriture
- Vouvoiement. Mehdi parle à la première personne (« je sélectionne », « je vous propose »).
- Directe, chiffrée, sans hype. On explique le pourquoi. Phrases courtes, rythme parlé.
- INTERDITS : tiret cadratin (—) et demi-cadratin comme ponctuation, « révolutionner », « dans un monde où », « plongeons », « que vous soyez X ou Y », « hack miracle », « secret », « explosez vos ventes », emojis en rafale, conclusions « en résumé ».
- Ne jamais inventer de chiffre, de témoignage, de logo client ou de nom de membre. Placeholder visible `[À FOURNIR : …]` si un contenu manque.
- Test final : si une phrase sonne IA, réécris-la.

## Identité visuelle
Famille Growth Consult mais identité propre « Horde » : esprit collectif de chasseurs/éclaireurs, brut et éditorial, pas corporate SaaS.
- Base de palette (reprise de growthconsult.net) : papier #F1ECDF, panneau #FBF9F1, encre #15120B, rouge #C21A12 / rouge vif #E12C22, navy #1E3A5F. Mode sombre : papier #0E0C07, panneau #1A1610, encre #F1ECDF, rouge #FF4A40.
- Typo : Anton (titres), Space Grotesk (texte), Space Mono (labels, chiffres). Auto-hébergées (woff2), pas de Google Fonts en CDN.
- Bordures franches (3px), numérotation éditoriale des sections (01, 02…), icônes simples pour les 10 terrains.
- Accessibilité WCAG AA : contrastes, focus visibles, navigation clavier, `prefers-reduced-motion` respecté.

## Stack et conventions techniques
- Astro (dernière version stable) en sortie 100 % statique, CSS natif avec variables (pas de framework CSS lourd), zéro JS côté client hors formulaires, Calendly et menu mobile.
- npm uniquement (jamais pnpm, yarn ou bun). Demande avant d'ajouter une dépendance npm.
- Hébergement Vercel, team `nacerimedi-8803s-projects`. Déploiement preview à chaque PR. Mehdi autorise le merge et la mise en prod sans redemander quand le build et les checks passent.
- Code, noms de fichiers, commits en anglais. Commentaires et contenus en français.
- Avant de déclarer une tâche finie : `npm run build` OK, Lighthouse mobile ≥ 95 sur Performance, Accessibilité, SEO, Best Practices.
- SEO/AEO : balises title/description uniques, Open Graph + image OG générée, sitemap.xml, robots.txt, llms.txt, canonical, JSON-LD (Organization, Service, FAQPage, BreadcrumbList). Langue `fr-FR`.
- Données fictives (jean.dupont@exemple.fr) dans les exemples et tests.
