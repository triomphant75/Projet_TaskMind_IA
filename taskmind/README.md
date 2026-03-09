# TaskMind - IA Générative de Gestion de Tâches

Application web intelligente de gestion de tâches et de planning, propulsée par Claude (Anthropic).

## 🎯 Fonctionnalités

- **Chat IA intelligent** : Décrivez vos tâches en langage naturel, TaskMind les structure automatiquement
- **Planification automatique** : L'IA génère un planning optimisé en respectant vos contraintes
- **Gestion des priorités** : Priorisation intelligente basée sur les échéances et dépendances
- **Vue calendrier** : Visualisation hebdomadaire de votre planning
- **Profils personnalisés** : Adaptation au contexte (étudiant, développeur, chef de projet, manager)

## 🛠️ Stack Technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Base de données | MongoDB + Mongoose |
| IA | Anthropic Claude API |
| Authentification | JWT + bcrypt |
| Conteneurisation | Docker + Docker Compose |

## 📋 Prérequis

- Docker et Docker Compose
- OU Node.js 20 LTS + MongoDB 7
- Clé API Anthropic (Claude)

## 🚀 Installation

### Option 1 : Docker (Recommandé)

```bash
# Cloner le projet
git clone <repo-url>
cd taskmind

# Configurer les variables d'environnement
cp .env.example .env
cp backend/.env.example backend/.env
# Éditer backend/.env avec votre clé API Anthropic

# Lancer l'application
docker-compose up --build
```

L'application sera accessible sur :
- Frontend : http://localhost:3000
- Backend API : http://localhost:5000
- MongoDB : localhost:27017

### Option 2 : Installation manuelle

```bash
# Backend
cd backend
cp .env.example .env
# Éditer .env avec vos configurations
npm install
npm run dev

# Frontend (dans un autre terminal)
cd frontend
npm install
npm run dev
```

## 📁 Structure du Projet

```
taskmind/
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── package.json
│   ├── Dockerfile
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── config/
│       ├── models/
│       ├── routes/
│       ├── controllers/
│       ├── middleware/
│       ├── services/
│       └── utils/
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── Dockerfile
    └── src/
        ├── api/
        ├── context/
        ├── hooks/
        ├── pages/
        └── components/
```

## 🔒 Sécurité

- Authentification JWT avec tokens httpOnly
- Hachage des mots de passe avec bcrypt
- Rate limiting sur les endpoints sensibles
- Validation et sanitisation des entrées
- Headers de sécurité avec Helmet
- CORS configuré strictement

## 📝 API Endpoints

### Auth (`/api/auth`)
- `POST /register` - Inscription
- `POST /login` - Connexion
- `POST /logout` - Déconnexion
- `GET /me` - Profil utilisateur

### Tasks (`/api/tasks`)
- `GET /` - Liste des tâches
- `POST /` - Créer une tâche
- `PUT /:id` - Modifier une tâche
- `PATCH /:id/status` - Changer le statut
- `DELETE /:id` - Supprimer une tâche
- `DELETE /` - Supprimer toutes les tâches

### Chat (`/api/chat`)
- `POST /message` - Envoyer un message à l'IA
- `GET /history` - Historique de conversation
- `DELETE /history` - Réinitialiser la conversation

### User (`/api/user`)
- `PUT /profile` - Mettre à jour le profil
- `PUT /password` - Changer le mot de passe
- `DELETE /` - Supprimer le compte

## 🎨 Interface

L'interface est divisée en 3 colonnes :
1. **Liste des tâches** (25%) - Gestion manuelle des tâches
2. **Chat IA** (45%) - Interaction avec TaskMind
3. **Planning** (30%) - Vue calendrier hebdomadaire

## 🤖 Utilisation de l'IA

Exemples de commandes naturelles :
- "J'ai un examen lundi et un projet à rendre mercredi"
- "Ajoute une tâche urgente pour corriger le bug de connexion"
- "Réorganise mon planning, j'ai une réunion imprévue demain matin"
- "Quelles sont mes priorités pour cette semaine ?"

## 👥 Profils Utilisateur

- **Étudiant** : Vocabulaire simple, focus sur les révisions et projets académiques
- **Développeur** : Terminologie technique, sprints, bugs, features
- **Chef de projet** : Gestion d'équipe, jalons, livrables
- **Manager** : Vision stratégique, KPIs, reporting

## 📄 Licence

Projet académique - Master 2 MIAGE ACSI, Université de Lorraine




