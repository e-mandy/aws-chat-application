# AWS Chat Application

**AWS Chat Application** (affichée dans l'interface sous le nom **ESGI - Chat**) est une application web de discussion en temps réel.

L'utilisateur choisit un pseudonyme, voit la liste des autres utilisateurs et leur statut (en ligne / hors ligne), puis échange des messages privés avec eux. Les messages arrivent instantanément et l'historique de chaque conversation est conservé.

Le projet a deux parties :

- un **frontend** en React (ce dépôt) ;
- un **backend serverless** hébergé sur **AWS** : API Gateway en mode WebSocket, fonctions Lambda et base de données DynamoDB.

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Architecture](#architecture)
3. [Le backend AWS](#le-backend-aws)
4. [Protocole de communication](#protocole-de-communication)
5. [Le frontend](#le-frontend)
6. [Installation et lancement](#installation-et-lancement)
7. [Scripts disponibles](#scripts-disponibles)

---

## Fonctionnalités

- **Connexion par pseudonyme** : pas de mot de passe, il suffit d'un pseudo de 3 à 20 caractères (lettres, chiffres ou `_`).
- **Liste des utilisateurs** avec leur statut en ligne, rafraîchie automatiquement toutes les 15 secondes.
- **Messagerie privée en temps réel** entre deux utilisateurs.
- **Historique des conversations**, chargé à l'ouverture d'une discussion.
- **Gestion des erreurs** : notifications en cas de connexion refusée, de perte de connexion ou d'erreur renvoyée par le serveur.
- **Déconnexion propre** : fermer la connexion prévient le serveur, qui passe l'utilisateur hors ligne.

---

## Architecture

Le projet suit une architecture **n-tiers** :

| Couche | Technologie | Rôle |
| --- | --- | --- |
| Présentation | React + TypeScript (Vite) | Interface utilisateur, état local de l'application |
| Communication | API Gateway (WebSocket API) | Connexion bidirectionnelle et persistante entre le navigateur et AWS |
| Logique métier | AWS Lambda | Traitement de chaque action (connexion, envoi de message, etc.) |
| Données | Amazon DynamoDB | Stockage des connexions, des utilisateurs et des messages |
| Sécurité | AWS IAM | Permissions des Lambda sur les tables DynamoDB |

```text
┌──────────────────────┐        WebSocket (wss://)        ┌──────────────────────────┐
│   Frontend React     │ ◄──────────────────────────────► │   API Gateway WebSocket  │
│  (navigateur)        │   JSON : { "action": "..." }     │   (routage par "action") │
└──────────────────────┘                                  └────────────┬─────────────┘
                                                                       │ déclenche
                                                                       ▼
                                                          ┌──────────────────────────┐
                                                          │      Fonctions Lambda    │
                                                          │ chatConnect, chatDisconnect,
                                                          │ sendMessage, listUsers,  │
                                                          │ getHistory               │
                                                          └────────────┬─────────────┘
                                                                       │ lecture / écriture
                                                                       │ (autorisées par IAM)
                                                                       ▼
                                                          ┌──────────────────────────┐
                                                          │        DynamoDB          │
                                                          │ chatConnections,         │
                                                          │ chatUsers, chatMessages  │
                                                          └──────────────────────────┘
```

### Pourquoi WebSocket ?

Avec une API HTTP classique, le client doit interroger le serveur à intervalles réguliers pour savoir s'il a reçu un message. Une connexion **WebSocket** reste ouverte : le serveur peut **pousser** un message vers le destinataire dès qu'il arrive. C'est ce qui rend la discussion instantanée.

---

## Le backend AWS

### Base de données DynamoDB (3 tables)

| Table | Contenu |
| --- | --- |
| `chatConnections` | Les connexions WebSocket ouvertes (identifiant de connexion API Gateway ↔ pseudo). Permet au serveur de savoir à quelle connexion envoyer un message. |
| `chatUsers` | Les utilisateurs connus et leur statut en ligne / hors ligne. |
| `chatMessages` | Tous les messages échangés (expéditeur, destinataire, contenu, date). Sert à reconstituer l'historique. |

### Fonctions Lambda

Chaque route de l'API WebSocket déclenche une fonction Lambda :

| Route API Gateway | Lambda | Rôle |
| --- | --- | --- |
| `$connect` | `chatConnect` | Appelée à l'ouverture de la connexion. Lit le pseudo passé en paramètre d'URL, enregistre la connexion et marque l'utilisateur en ligne. Refuse la connexion si le pseudo est invalide. |
| `$disconnect` | `chatDisconnect` | Appelée à la fermeture de la connexion. Supprime la connexion et passe l'utilisateur hors ligne. |
| `sendMessage` | `sendMessages` | Enregistre le message dans `chatMessages`, puis l'envoie au destinataire **et** à l'expéditeur (qui l'affiche ainsi seulement quand le serveur l'a bien reçu). |
| `listUsers` | `listUsers` | Renvoie la liste des utilisateurs avec leur statut. |
| `getHistory` | `getHistory` | Renvoie les messages échangés entre l'utilisateur et un interlocuteur donné. |

### API Gateway

Une **API WebSocket** API Gateway sert de point d'entrée unique. Elle maintient les connexions ouvertes avec les navigateurs et dirige chaque message vers la bonne Lambda selon la valeur du champ `action` (*route selection expression* : `$request.body.action`).

### IAM

Un ensemble de **policies IAM** donne à chaque Lambda les droits dont elle a besoin, et seulement ceux-là : lecture/écriture sur les tables DynamoDB, et droit de renvoyer des messages aux clients via l'API de gestion des connexions d'API Gateway.

---

## Protocole de communication

Toute communication passe par la connexion WebSocket et se fait en **JSON**.

### Connexion

```text
wss://<id-api>.execute-api.<region>.amazonaws.com/<stage>?username=<pseudo>
```

Le pseudo est transmis dans l'URL et reçu par la Lambda `chatConnect`.

### Messages envoyés par le client

Le champ `action` choisit la route :

```json
{ "action": "listUsers" }
{ "action": "getHistory", "with": "bob" }
{ "action": "sendMessage", "to": "bob", "message": "Salut !" }
```

### Messages reçus du serveur

Le champ `type` indique comment traiter la réponse :

| `type` | Exemple | Traitement côté frontend |
| --- | --- | --- |
| `users` | `{ "type": "users", "users": [{ "username": "bob", "online": true }] }` | Met à jour la liste des utilisateurs |
| `history` | `{ "type": "history", "with": "bob", "messages": [ ... ] }` | Remplace l'historique de la conversation |
| `message` | `{ "type": "message", "from": "alice", "to": "bob", "message": "Salut !", "timestamp": "..." }` | Ajoute le message à la bonne conversation |
| `error` | `{ "type": "error", "error": "..." }` | Affiche une notification d'erreur |

Si une action n'existe pas, API Gateway renvoie `{ "message": "Forbidden" }`, que le frontend affiche aussi comme une erreur.

### Déroulement type

1. L'utilisateur saisit son pseudo → le navigateur ouvre la connexion WebSocket → `chatConnect` l'enregistre.
2. La page des discussions s'affiche et envoie `listUsers` (puis toutes les 15 s).
3. L'utilisateur clique sur un contact → `getHistory` charge les anciens messages.
4. Il envoie un message → `sendMessage` le stocke et le pousse aux deux participants.
5. Il ferme l'onglet ou se déconnecte → `chatDisconnect` le passe hors ligne.

---

## Le frontend

### Stack technique

- **React 19** + **TypeScript**, compilé avec **Vite**
- **Tailwind CSS 4** + **daisyUI** pour le style
- **Zustand** pour l'état global
- **React Router** pour la navigation
- **react-hot-toast** pour les notifications
- **lucide-react** pour les icônes
- API **WebSocket** native du navigateur pour parler à AWS

### Pages

| Route | Page | Accès |
| --- | --- | --- |
| `/accueil` | `ProfileInformation` : saisie du pseudo | Utilisateur non connecté (sinon redirection vers `/`) |
| `/` | `DiscussionsPage` : liste des contacts + conversation | Utilisateur connecté (sinon redirection vers `/accueil`) |

### Organisation du code

Le code est découpé **par fonctionnalité** : chaque dossier regroupe ses composants, ses hooks (logique) et son store (état).

```text
src/
├── App.tsx                  # Routes et redirections selon l'état de connexion
├── main.tsx                 # Point d'entrée React
├── index.css                # Styles globaux / Tailwind
├── components/
│   └── Sidebar.tsx          # Barre latérale (profil + liste des discussions)
├── user/                    # Identité et connexion WebSocket
│   ├── pages/ProfileInformation.tsx
│   ├── components/Profile.tsx
│   ├── hooks/user.hooks.ts  # Ouverture / fermeture de la connexion, validation du pseudo
│   └── store/user.store.ts  # Utilisateur, socket, fonction send()
├── discussions/             # Liste des contacts
│   ├── pages/DiscussionsPage.tsx
│   ├── components/ChatList.tsx, Conversation.tsx
│   ├── hooks/discussions.hooks.ts  # Écoute des messages du serveur, rafraîchissement
│   └── store/conversation.store.ts # Contacts et conversation sélectionnée
├── messages/                # Bulles de discussion et envoi
│   ├── components/MessagesContainer.tsx, MessagesHeader.tsx, MessageInput.tsx
│   ├── hooks/messages.hooks.ts
│   └── store/message.store.ts      # Messages rangés par interlocuteur
└── lib/                     # Clients axios et socket.io (prévus, non utilisés pour l'instant)
```

### Gestion de l'état (Zustand)

| Store | Contenu |
| --- | --- |
| `user.store` | Utilisateur connecté, instance WebSocket, état de la connexion, `send()` qui envoie un JSON si la connexion est ouverte |
| `conversation.store` | Liste des utilisateurs (`username`, `online`) et interlocuteur sélectionné |
| `message.store` | Messages rangés par interlocuteur : `{ bob: [...], carla: [...] }` |

Un seul écouteur (`useDiscussionsSocket`) reçoit toutes les réponses du serveur et les distribue aux stores selon leur `type`. Quand la connexion se ferme, tous les stores sont vidés et l'utilisateur revient sur la page d'accueil.

---

## Installation et lancement

### Prérequis

- **Node.js** (version récente, compatible avec Vite 8) et **npm**
- Le backend AWS déployé, avec l'URL de son API WebSocket

### Étapes

```bash
# 1. Cloner le dépôt
git clone <url-du-depot>
cd aws-chat-application

# 2. Installer les dépendances
npm install

# 3. Configurer l'URL du backend
echo "VITE_WS_URL=wss://<id-api>.execute-api.<region>.amazonaws.com/<stage>" > .env

# 4. Lancer en développement
npm run dev
```

L'application est ensuite disponible sur `http://localhost:5173`.

### Variables d'environnement

| Variable | Description |
| --- | --- |
| `VITE_WS_URL` | URL `wss://` de l'API WebSocket API Gateway (sans le paramètre `username`) |

Le fichier `.env` est ignoré par git : ne le commitez pas.

---

## Scripts disponibles

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Vérification TypeScript puis build de production dans `dist/` |
| `npm run preview` | Sert localement le build de production |
| `npm run lint` | Analyse du code avec ESLint |
