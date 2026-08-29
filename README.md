# Nestoria

Plateforme immobilière multi-agences : vitrine publique pour la recherche de biens, back-office par agence pour la gestion locative, et back-office super-admin pour piloter les agences et leurs abonnements.

## Fonctionnalités

**Vitrine publique**
- Recherche et filtrage de biens, fiches détaillées, carte interactive (Leaflet)
- Favoris, pages agences, témoignages
- Assistant de recherche propulsé par l'IA (Claude)

**Back-office agence (`/admin`)**
- Gestion des biens, locataires et baux
- Suivi des paiements avec génération de quittances PDF
- Messagerie temps réel (agence ↔ locataires), tickets de support
- Agent IA (relances, prospection, aide à la décision)
- Notifications WhatsApp planifiées
- Tableau de bord avec KPI et graphiques

**Back-office super-admin**
- Gestion des agences, plans d'abonnement et facturation
- Suivi des paiements plateforme et relances
- Statistiques globales et journal d'audit

**Authentification**
- NextAuth (connexion/inscription utilisateurs)
- Accès admin/super-admin sécurisé avec 2FA (TOTP)

## Stack technique

- [Next.js 14](https://nextjs.org) (App Router), React 18, TypeScript
- Tailwind CSS, Radix UI
- [Prisma](https://www.prisma.io) + PostgreSQL
- NextAuth v5 (beta)
- Leaflet / react-leaflet, Recharts, pdf-lib
- SDK Anthropic (Claude) pour l'agent IA

## Prérequis

- Node.js 18+
- PostgreSQL (local ou distant)

## Installation

```bash
git clone https://github.com/Parfait-Yao/Nestoria.git
cd Nestoria
npm install
```

## Configuration

Créer un fichier `.env.local` à la racine (ignoré par git, ne jamais committer de vraies valeurs) :

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/nestoria"
AUTH_SECRET=""
ANTHROPIC_API_KEY=""
PAYMENT_WEBHOOK_SECRET=""
SUBSCRIPTION_GRACE_DAYS=""
```

## Base de données

```bash
npm run db:migrate   # applique les migrations Prisma
npm run db:seed      # charge un jeu de données de démo
npm run db:studio    # ouvre Prisma Studio
```

## Développement

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts disponibles

| Script | Description |
| --- | --- |
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Lance le serveur en mode production |
| `npm run lint` | Vérifie le code avec ESLint |
| `npm run db:migrate` | Applique les migrations Prisma |
| `npm run db:seed` | Charge les données de démo |
| `npm run db:studio` | Ouvre Prisma Studio |

## Structure du projet

```
src/
  app/
    (main)/       # vitrine publique
    (auth)/       # connexion / inscription
    admin/        # back-office agence
    super-admin/  # back-office super-admin
    api/          # routes API (auth, webhooks, messagerie)
  components/     # composants UI, admin, propriété, etc.
  lib/            # accès données, logique métier, intégrations
prisma/
  schema.prisma   # modèle de données
  migrations/     # migrations Prisma
  seed.ts         # jeu de données de démo
```

## Déploiement

Le projet est compatible [Vercel](https://vercel.com), à condition de fournir une base PostgreSQL accessible en production et de configurer les variables d'environnement listées ci-dessus.
