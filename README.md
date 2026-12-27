# Gestionnaire de contacts : JWT et service worker

Application web React qui permet de se connecter à l'API Contacts de l'IUT de Reims et de consulter la liste de ses contacts.

Son intérêt principal est la façon dont elle gère l'authentification : **les jetons JWT sont pris en charge par un service worker**, et le code React ne les manipule jamais. L'application est aussi une PWA installable.

Projet réalisé dans le cadre du module R5.05.

## Fonctionnalités

- Connexion et déconnexion
- Session restaurée au rechargement de la page
- Liste des contacts, avec avatar, nom, identifiant et types de contact
- Page de profil affichant l'identifiant de l'utilisateur connecté
- Thème clair ou sombre, mémorisé d'une visite à l'autre
- Installation comme application (PWA) et mise en cache des fichiers de l'interface

La consultation des contacts nécessite une connexion au réseau : les réponses de l'API ne sont pas mises en cache.

## Démarrage

Prérequis : Node.js 22.12 ou plus récent, et un compte sur l'API Contacts.

```bash
npm install
npm run build
npm run preview
```

L'application est ensuite disponible sur <http://localhost:4173>.

> **La connexion ne fonctionne pas avec `npm run dev`.** Le service worker n'est pas activé sur le serveur de développement, or c'est lui qui gère l'authentification. Ce mode convient pour travailler sur le formulaire de connexion ou les styles. Pour tester le reste, utilisez `build` puis `preview`.

Pour reconstruire automatiquement à chaque modification, lancez `npm run watch` dans un terminal et `npm run preview` dans un autre.

## Fonctionnement de l'authentification

Le service worker se place entre l'application et l'API :

1. **Connexion.** Le formulaire envoie les identifiants à `/token/auth`. Le service worker intercepte la réponse, garde les jetons, récupère l'utilisateur via `/me`, puis prévient l'application. La page ne reçoit qu'une réponse vide.
2. **Requêtes.** Il ajoute l'en-tête `Authorization: Bearer …` à chaque appel à l'API.
3. **Expiration.** Si l'API répond 401, il demande un nouveau jeton à `/token/refresh` et rejoue la requête une fois. Plusieurs requêtes simultanées partagent le même rafraîchissement. En cas d'échec, l'utilisateur est déconnecté.
4. **Déconnexion.** Les jetons sont effacés et tous les onglets ouverts sont prévenus.

| Jeton | Stockage | Raison |
| --- | --- | --- |
| JWT | Mémoire du service worker | Il n'est jamais écrit sur le disque |
| Jeton de rafraîchissement | Mémoire et IndexedDB | Il permet de restaurer la session |

### Messages échangés

| Message | Sens | Rôle |
| --- | --- | --- |
| `INIT` | Application → service worker | Restaurer la session au chargement |
| `LOGOUT` | Application → service worker | Demander la déconnexion |
| `LOGGED_IN` | Service worker → application | Transmettre l'utilisateur connecté |
| `LOGGED_OUT` | Service worker → application | Signaler la fin de session |

## Structure du projet

```text
src/
├── api/          Appels à l'API et URL de base
├── components/   Composants d'interface et routes
│   └── views/    Contacts, profil et page introuvable
├── context/      Utilisateur connecté et thème
├── sw/           Service worker, stockage du jeton et manifeste PWA
└── types/        Types TypeScript partagés
```

L'adresse de l'API se modifie dans `src/api/config.ts`. Le service worker n'intercepte que les chemins commençant par `/contacts-api` : si ce préfixe change, adaptez aussi `API_PATH` dans `src/sw/sw.ts`.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement, sans service worker |
| `npm run build` | Vérification des types et build de production dans `dist/` |
| `npm run preview` | Sert le build de production |
| `npm run watch` | Relance le build à chaque modification |
| `npm run lint` | Vérifie le code TypeScript avec ESLint |
| `npm run fix` | Corrige automatiquement les erreurs ESLint |
| `npm run lint:css` | Vérifie les feuilles de style avec Stylelint |
| `npm run lint:css:fix` | Corrige automatiquement les feuilles de style |
| `npm test` | Lance les vérifications ESLint et Stylelint |

`npm test` s'exécute aussi avant chaque commit, grâce à Husky. Le projet ne contient pas de tests unitaires.

## Technologies

React 19 (avec React Compiler), TypeScript, Vite, Wouter pour le routage, Workbox et `vite-plugin-pwa` pour le service worker.