# ⚡ Relay - White-Label Client Portal Framework

![Build Status](https://github.com/RMILIAchref/RELAY/actions/workflows/ci.yml/badge.svg?branch=main)
![License](https://img.shields.io/github/license/RMILIAchref/RELAY)
![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)

Relay is a scalable, multi-tenant portal Next.js framework built specifically for agencies. It offers total data segregation via PostgreSQL Row-Level Security, sub-domain workspace resolution via Next.js middleware, and dynamic CSS white-labeling injection per workspace.

## 📚 Architecture Overview

### 1. Database & Security Model (Prisma + RLS)
Instead of relying strictly on Prisma's standard query parameters, Relay leverages deep **PostgreSQL Row-Level Security (RLS)** to enforce absolute multi-tenant data isolation.
- Every tenant table applies a `workspace_isolation` policy checking `current_setting('relay.workspace_id', true)`.
- Using Prisma Client Extensions (`createPrismaClient`), every transaction executed on behalf of a user initiates with a `SET LOCAL ROLE relay_app;` and sets the session context config. This makes cross-tenant data leaks impossible at the database engine level.

### 2. White-Label Theming Engine
Relay implements visual customization by dynamically injecting CSS variable tokens straight into the `<head>` of the DOM depending on the resolved workspace.
- **Middleware Domain Resolution**: Next.js Edge Middleware checks the incoming HTTP request hostname (`req.headers.get('host')`).
- **Dynamic Theming Validation**: The Next Layout component (`app/layout.tsx`) determines the branding constraints assigned to that domain/subdomain and generates specific `--color-primary-` palettes using Server Components mapping.
- **Tailwind Application**: All `.bg-primary-600` or `.text-primary-700` utility classes automatically absorb the overriding CSS hex keys for that particular tenant.

### 3. Authentication & RBAC (NextAuth v5)
Relay utilizes the beta version of NextAuth configured aggressively for multiple entity scenarios (`Agency Members` vs `Workspace Clients`).
- Through customized NextAuth hooks, we pack the user's `memberships` directly into the JWT.
- Routes verify the `portalType` (Admin vs Client). Even if an Agency attempts to access an individual client workspace, they are filtered through authorization barriers.

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+
- Docker Engine & Docker Compose
- PostgreSQL (via Docker)

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/RMILIAchref/RELAY.git
   cd RELAY
   ```

2. **Install Workspace Dependencies**
   ```bash
   npm install
   ```

3. **Initialize the Docker Infrastructure**
   ```bash
   docker-compose up -d
   ```

4. **Synchronize Database & RLS Policies**
   ```bash
   # Generates Prisma client and runs migrations
   npm run db:generate
   npm run db:push
   ```

5. **Database Seed**
   ```bash
   # Seeds the initial workspace and admin data
   cd packages/db && npx ts-node prisma/seed.ts
   ```

6. **Start Development Server**
   ```bash
   npm run dev
   ```

### 🌍 Local Testing Considerations
You must manually bypass Windows/Mac `hosts` boundaries if testing custom subdomains on localhost without a proxy. Add `127.0.0.1 acme.relay.app` to your hosts file to view the white-labeled portal experience.

## 🛠 Contributing
We welcome contributions! Please see our [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
