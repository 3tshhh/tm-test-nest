# Ticket Master Backend

A NestJS-based ticket booking system API with PostgreSQL, Redis, session authentication, and background job processing.

## Features

- **Session-based Authentication** - Login/register with secure sessions
- **Event Management** - Create, update, publish, cancel events
- **Ticket Booking** - Book tickets with queue-based processing
- **Background Jobs** - Bull queue for async ticket processing
- **Cron Jobs** - Automated cleanup and reminders
- **API Documentation** - Swagger/OpenAPI UI

## Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with TypeORM
- **Queue**: Bull with Redis
- **Auth**: express-session + Passport
- **Docs**: Swagger/OpenAPI

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL
- Redis

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Configure .env with your database/redis credentials
```

### Running

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## API Endpoints

### Authentication

| Method | Endpoint       | Description                 |
| ------ | -------------- | --------------------------- |
| POST   | `/auth/signup` | Register new user           |
| POST   | `/auth/login`  | Login (sets session cookie) |
| POST   | `/auth/logout` | Logout                      |
| GET    | `/auth/me`     | Get current user            |

### Events

| Method | Endpoint              | Description                   |
| ------ | --------------------- | ----------------------------- |
| GET    | `/events`             | List published events         |
| GET    | `/events/search?q=`   | Search events                 |
| GET    | `/events/:id`         | Get event by ID               |
| POST   | `/events`             | Create event (auth required)  |
| PATCH  | `/events/:id`         | Update event (auth required)  |
| DELETE | `/events/:id`         | Delete event (auth required)  |
| POST   | `/events/:id/publish` | Publish event (auth required) |
| POST   | `/events/:id/cancel`  | Cancel event (auth required)  |

### Tickets

| Method | Endpoint              | Description        |
| ------ | --------------------- | ------------------ |
| GET    | `/tickets`            | Get user's tickets |
| GET    | `/tickets/:id`        | Get ticket by ID   |
| POST   | `/tickets`            | Book tickets       |
| POST   | `/tickets/:id/cancel` | Cancel ticket      |

### Users (Admin)

| Method | Endpoint     | Description    |
| ------ | ------------ | -------------- |
| GET    | `/users`     | List all users |
| GET    | `/users/:id` | Get user by ID |

## Database Schema

### Users

- id, email, password, firstName, lastName, role, isActive, createdAt, updatedAt

### Events

- id, title, description, venue, city, eventDate, price, totalTickets, availableTickets, status, imageUrl, createdAt, updatedAt

### Tickets

- id, userId, eventId, quantity, totalPrice, status, bookingReference, createdAt, updatedAt

## Status Enums

**UserRole**: `admin`, `user`

**EventStatus**: `draft`, `published`, `cancelled`, `completed`

**TicketStatus**: `pending`, `confirmed`, `cancelled`, `used`

## Cron Jobs

- **Daily at midnight** - Mark expired events as completed
- **Hourly** - Clean up stale pending tickets (release availability)
- **Weekly** - Delete old cancelled tickets
- **Daily at 1 AM** - Send event reminders

## API Documentation

Once running, visit: `http://localhost:3000/api/docs`

## Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=ticketmaster

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# App
PORT=3000
NODE_ENV=development

# Session
SESSION_SECRET=your-secret-key
```
