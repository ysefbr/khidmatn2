# Khidma.tn - Service Marketplace Platform

Welcome to the Khidma.tn project. This is a full-stack platform for service providers and clients in Tunisia.

## Project Structure
- **/frontend**: Next.js application for the user interface.
- **/backend**: NestJS API for business logic and data management.
- **/DOCS**: Project documentation and requirements.

## Prerequisites
- [Node.js](https://nodejs.org/) (v20 or later)
- [Docker](https://www.docker.com/) & Docker Compose

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/ysefbr/khidmatn.git
cd khidmatn
```

### 2. Setup Environment Variables
- Copy `backend/.env.example` to `backend/.env` and update the database credentials.
- Copy `frontend/.env.local` (or create one) with required API URLs.

### 3. Run with Docker
```bash
docker-compose up -d
```

### 4. Direct Development
**Backend:**
```bash
cd backend
npm install
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Documentation
For detailed features and system requirements, see [DOCS/requirements.md](./DOCS/requirements.md).
