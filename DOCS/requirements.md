# Khidma.tn - Requirements & Specifications

## 1. Project Overview
Khidma.tn is a production-ready, scalable, and secure online service marketplace platform tailored for the Tunisian market. It connects service providers (professionals) with clients looking for specific services.

## 2. Technical Stack
- **Frontend**: Next.js (TypeScript, Tailwind CSS)
- **Backend**: NestJS (TypeScript, Prisma ORM)
- **Database**: PostgreSQL
- **Real-time**: Socket.io for live chat
- **Containerization**: Docker & Docker Compose

## 3. Core Features (Functional Requirements)
- **User Management**:
    - Registration and Login (JWT based).
    - User Profiles (Client/Provider).
    - Role-based Access Control (Admin, Provider, Client).
- **Service Marketplace**:
    - Service browsing and searching.
    - Provider portfolios and reviews.
    - Booking system.
- **Communication**:
    - Real-time live chat system between clients and providers.
- **Admin Dashboard**:
    - User management.
    - Service moderation.
    - System health monitoring.
- **Security**:
    - Secure authentication.
    - Data encryption.
    - Input validation and sanitization.

## 4. System Requirements
- Node.js >= 20.x
- Docker & Docker Compose
- PostgreSQL (via Docker)
