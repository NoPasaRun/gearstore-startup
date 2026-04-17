# Gearstore - Advanced Automotive Marketplace Platform

A revolutionary, full-stack marketplace platform for automotive parts and accessories built with cutting-edge technologies and extraordinary architectural patterns.

## 🚀 Platform Overview

**Gearstore** is a sophisticated e-commerce platform connecting automotive enthusiasts, sellers, and mechanics. The platform features real-time chat, advanced product management, notification systems, and comprehensive admin capabilities—all built with a modern, scalable microservices-inspired architecture.

### Key Features

- 🛍️ **Advanced Product Marketplace** - Full-featured e-commerce with filtering, search, and recommendations
- 💬 **Real-time WebSocket Chat** - Instant messaging between buyers and sellers with Redis pub/sub
- 🔔 **Real-time Notifications** - Push notifications via WebSocket with persistence
- 👤 **Comprehensive User Profiles** - Business profiles, personal information, and verification
- 🚗 **Automotive Database** - Car brands, models, generations, and detailed specifications
- 📱 **Responsive Frontend** - Modern Next.js 16 with server-side rendering
- 🔐 **Enterprise-Grade Security** - JWT authentication, CORS, rate limiting, and input validation
- 📊 **Admin Dashboard** - SQLAdmin integration for data management
- 🌍 **Multi-language Support** - Built-in i18n with Babel translations
- 📦 **Media Management** - Efficient file handling with FFmpeg support
- 📧 **Email & SMS Services** - Integrated mailer and verification system
- 🤖 **Telegram Integration** - Bot communication for notifications
- 💾 **Automated Backups** - Hourly PostgreSQL backups with retention policies

---

## 🏗️ Extraordinary Architectural Solutions

### 1. **Hybrid Async/Sync ORM Pattern with Custom Queryset**
```python
# service/orm/base.py
```

**Revolutionary Aspect:** The project implements a custom ORM wrapper over SQLAlchemy that creates a unified async-first interface while maintaining backward compatibility with synchronous operations. This includes:

- **Custom `Queryset` class** that extends Python's native list, providing ORM-like chainable query methods
- **Error handling decorator** (`@raise_if_error`) that automatically logs failures and returns sensible defaults
- **Generic representation** using `@generic_repr` for intelligent model debugging
- **Raw SQL execution** with parameterized queries alongside ORM methods

This pattern eliminates the need to context-switch between SQLAlchemy's async and sync modes, providing a single unified API.

### 2. **Distributed Real-time Communication via Redis Pub/Sub Channels**
```python
# modules/ws/tasks.py + modules/ws/routes.py
```

**Revolutionary Aspect:** Instead of traditional WebSocket-only implementations, Gearstore uses a **hybrid Redis pub/sub + WebSocket** architecture:

- **Dual-channel system**: Separate channels for `CHAT` and `NOTIFICATION` messages
- **Decoupled consumer pattern**: `send_messages()` and `send_notifications()` run as independent async tasks
- **Connection registry with Redis**: Active connections stored in Redis hashes (`CHAT_ACTIVE_CONNECTIONS`) for scalability across multiple servers
- **Intelligent deduplication**: Prevents duplicate notifications via `notification_cache_key` with TTL
- **Server-agnostic**: Allows horizontal scaling—multiple backend instances can subscribe to the same pub/sub channel

This enables true horizontal scalability where any frontend client can reach any backend instance.

### 3. **Composite Middleware Stack with Request State Management**
```python
# service/middleware/routes.py
```

**Revolutionary Aspect:** The middleware architecture uses a `ReverseRouter` pattern combined with multiple decorator-based middleware layers:

- **Rate limiting middleware**: IP-based throttling (300 requests/minute) with in-memory tracking
- **Language negotiation middleware**: Auto-loads translation files based on `Accept-Language` headers
- **Unified exception handling**: Three specialized exception handlers (validation, HTTP, general) that automatically translate error messages
- **Request state injection**: Stores language translations in `request.state` for downstream handlers
- **Babel integration**: Dynamic translation loading without recompilation

This allows the API to seamlessly support multiple languages while maintaining consistent error handling.

### 4. **Singleton Pattern with Async Connection Pooling for Cache**
```python
# service/redis/base.py
```

**Revolutionary Aspect:** Redis integration uses a sophisticated singleton pattern with async connection pooling:

- **Thread-safe singleton**: `__new__` method ensures only one `CacheManager` instance exists application-wide
- **Async connection pool**: Max 40 connections with automatic management
- **JSON serialization wrapper**: Transparent JSON encoding/decoding for all cache operations
- **Decorator-based caching**: `@cache()` decorator with dynamic key generation based on function arguments
- **Automatic expiration**: Built-in TTL management for cache entries

Example:
```python
@cache_manager.cache("user_profile", "user_id", expire=300)
async def get_user(session, user_id: int):
    return await session.query(User).get(user_id)
```

### 5. **APScheduler with SQLAlchemy Job Store**
```python
# service/scheduler/base.py
```

**Revolutionary Aspect:** The scheduler is configured with distributed job persistence:

- **Database-backed job store**: Jobs persist in PostgreSQL (survives server restarts)
- **Multi-executor pattern**: Thread pool (20 workers) for I/O tasks + Process pool (5 workers) for CPU-bound tasks
- **Job coalescing**: Prevents concurrent execution of the same job via `max_instances=3`
- **Timezone-aware scheduling**: All scheduled tasks run in UTC

This enables reliable task scheduling across service restarts and horizontal scaling.

### 6. **Factory Pattern with Lifespan Context Manager**
```python
# main.py: create_app() and create_test_app()
```

**Revolutionary Aspect:** The FastAPI application uses the factory pattern with lifecycle management:

- **Factory functions**: `create_app()` and `create_test_app()` for different environments
- **Async lifespan context manager**: Manages startup/shutdown of long-running tasks
- **Graceful task management**: WebSocket message and notification tasks start on app startup, cancel on shutdown
- **Dynamic router composition**: Routes are loaded via `__all_routers__` from modules, enabling plugin-like architecture

### 7. **Dynamic Admin Dashboard Generation**
```python
# service/admin/base.py + service/admin/views.py
```

**Revolutionary Aspect:** Automatically generates admin views from ORM models:

- **Model-driven UI**: Views are generated from SQLAlchemy models without manual view registration
- **Authentication-aware**: Admin interface protected with JWT-based authentication
- **Automatic CRUD**: All models get create, read, update, delete capabilities automatically
- **Extensible**: Custom views can override generated ones

### 8. **Server-Side vs Client-Side API Routing**
```python
# api.ts (frontend)
```

**Revolutionary Aspect:** Clever axios configuration for Next.js SSR:

```typescript
baseURL: typeof window === 'undefined' ? SERVER_API_URL : CLIENT_API_URL
```

- **Server-side requests** (`/api` internal Docker route): Bypass CORS by calling backend directly
- **Client-side requests** (frontend proxy): Route through Next.js API layer
- **Automatic environment detection**: Single code path works for both SSR and browser execution
- **Response normalization**: Custom transformer normalizes all API responses consistently

### 9. **Global Event Emitter for Authentication State**
```python
# lib/hooks/auth.ts
```

**Revolutionary Aspect:** Uses browser events for reactive authentication state management:

```typescript
window.addEventListener('unauthorized', handleUnauthorized)
```

- **Cross-component communication**: Authentication changes broadcast via CustomEvent
- **No provider hell**: Avoids deeply nested providers while maintaining state consistency
- **Graceful degradation**: Works with or without Redux/Zustand
- **Automatic cleanup**: Event listeners removed on unmount

### 10. **Modular Route Organization with Auto-Loading**
```python
# modules/__init__.py: __all_routers__
```

**Revolutionary Aspect:** Routes are auto-discovered and composed:

- **Convention-based discovery**: Each module has a `__init__.py` that exports its router
- **Zero manual registration**: New modules automatically added to API without touching main.py
- **Namespace isolation**: Each module operates under its own prefix (e.g., `/api/auth/*`, `/api/product/*`)
- **Circular dependency prevention**: Routes compiled at app startup

---

## 🛠️ Tech Stack

### Backend
| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | FastAPI | 0.111.1 |
| Database | PostgreSQL | 16 |
| ORM | SQLAlchemy | 2.0.21 |
| Cache | Redis | 7 |
| WebSockets | websockets | 12.0 |
| Task Scheduling | APScheduler | 3.10.4 |
| Admin Dashboard | SQLAdmin | 0.16.0 |
| Authentication | Authlib + JWT | 1.3.0 + 2.8.0 |
| Async Runtime | asyncpg | 0.30.0 |
| Password Hashing | bcrypt | 4.0.1 |
| Translation | Babel | 2.17.0 |
| Server | Uvicorn | 0.23.2 |
| Monitoring | Prometheus Instrumentator | 7.0.0 |
| Migration | Alembic | 1.12.0 |
| Python | 3.13 | - |

### Frontend
| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | Next.js | 16.1.1 |
| React Version | React | 19.2.0 |
| Type Safety | TypeScript | 5 |
| HTTP Client | Axios | 1.13.2 |
| State Management | TanStack React Query | 5.90.10 |
| Animation | Framer Motion | 12.24.0 |
| Token Handling | jose | 6.1.2 |
| Styling | Tailwind CSS | 4.1.17 |
| Carousel | Swiper | 12.0.3 |
| Video Player | video.js | 8.23.4 |

### Infrastructure
| Component | Technology |
|-----------|-----------|
| Containerization | Docker & Docker Compose |
| Reverse Proxy | Nginx |
| Database Backup | postgres-backup-local |
| Messaging | Redis Pub/Sub |
| Process Management | Telegram Bot (optional) |

---

## 📋 Project Structure

```
gearstore-startup/
├── backend/                          # Python/FastAPI backend
│   ├── app/
│   │   ├── main.py                  # App factory & lifespan management
│   │   ├── settings.py              # Configuration
│   │   ├── alembic.ini              # Database migrations
│   │   ├── modules/                 # Feature modules
│   │   │   ├── auth/                # Authentication (JWT, phone verification)
│   │   │   ├── product/             # Product management & catalog
│   │   │   ├── chat/                # Real-time messaging
│   │   │   ├── notification/        # Push notifications
│   │   │   ├── profile/             # User profiles & business accounts
│   │   │   ├── car/                 # Vehicle database (brands, models, generations)
│   │   │   ├── garage/              # User garage/favorites
│   │   │   ├── detail/              # Product details & specifications
│   │   │   ├── location/            # Geographic data
│   │   │   ├── subscription/        # Premium subscriptions
│   │   │   └── ws/                  # WebSocket handlers
│   │   ├── service/                 # Cross-cutting services
│   │   │   ├── orm/                 # Custom ORM wrapper (SQLAlchemy)
│   │   │   ├── redis/               # Cache manager
│   │   │   ├── scheduler/           # Job scheduling (APScheduler)
│   │   │   ├── admin/               # Dynamic admin dashboard
│   │   │   ├── middleware/          # Request/response middleware
│   │   │   ├── logdan/              # Logging service
│   │   │   ├── mailer/              # Email service
│   │   │   ├── media/               # File upload/processing
│   │   │   ├── verification/        # SMS/Email verification
│   │   │   └── cli/                 # CLI commands
│   │   ├── utils/                   # Utilities
│   │   │   ├── dependencies.py      # Dependency injection
│   │   │   ├── schemes.py           # Pydantic schemas
│   │   │   ├── validators.py        # Custom validators
│   │   │   └── enums.py             # Enumerations
│   │   ├── translations/            # i18n files (Babel)
│   │   ├── templates/               # Email templates
│   │   └── logs/                    # Application logs
│   ├── bluetooth/                   # Bluetooth service
│   ├── Dockerfile
│   └── pyproject.toml               # Poetry dependencies
│
├── frontend/                         # Next.js frontend
│   ├── app/
│   │   ├── (root)/                  # Main app layout
│   │   │   ├── layout.tsx           # Root layout
│   │   │   ├── provider.tsx         # React Query provider
│   │   │   ├── (pages)/             # Dynamic pages
│   │   │   ├── header/              # Header component
│   │   │   └── footer/              # Footer component
│   │   ├── (legal)/                 # Legal pages (agreement, policy, etc)
│   │   ├── globals.css              # Global styles
│   │   └── themes.css               # Theme definitions
│   ├── components/
│   │   ├── complex/                 # Complex components (forms, modals, navigation)
│   │   ├── products/                # Product-specific components
│   │   └── simple/                  # UI primitives
│   ├── lib/
│   │   ├── hooks/                   # React hooks
│   │   │   ├── api.ts               # Data fetching (React Query)
│   │   │   └── auth.ts              # Authentication state
│   │   ├── types/                   # TypeScript types
│   │   └── functions/               # Utility functions
│   ├── models/                      # TypeScript data models
│   ├── public/                      # Static assets
│   ├── api.ts                       # Axios instance configuration
│   ├── constants.ts                 # App constants & routes
│   ├── package.json
│   └── tsconfig.json
│
├── nginx/                            # Nginx reverse proxy
│   ├── config/
│   │   ├── default.conf.template    # Dev configuration
│   │   └── prod.conf.template       # Production configuration
│   └── Dockerfile
│
├── telegram/                         # Telegram bot service
│   ├── app/
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── media/                            # Media storage
│   ├── products/                    # Product images
│   └── attachments/                 # Message attachments
│
├── backup/                           # Database backups
│
├── docker-compose.yaml              # Container orchestration
├── makefile                         # Build automation
├── dev.env                          # Development environment
└── README.md                        # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Bash shell
- Port 80, 3000, 8000 available (or modify `docker-compose.yaml`)

### First-Time Setup

```bash
# Load development environment
export STAGE=dev

# Start all services
make server

# Enter backend container and initialize data
docker compose exec backend bash
python3 -m service.cli init-data
exit
```

### Running the Application

```bash
# Start services
export STAGE=dev
make server

# Access the platform
Frontend:  http://localhost
API Docs:  http://localhost/api/docs
API ReDoc: http://localhost/api/redoc
Admin:     http://localhost/admin/
```

### Database Migrations

```bash
# Create a new migration
make migration "add_user_status_field"

# Apply migrations
make migrate

# Generate translation files
make translations ru
```

### Docker Compose Profiles

- **dev** (default): Frontend, Backend, Nginx, PostgreSQL, Redis
- **prod**: Includes backup service, Telegram bot, SSL configuration

```bash
# Run production profile
export STAGE=prod
make server

# Stop services
export STAGE=dev  # or prod
make down
```

---

## 📡 API Architecture

### Endpoint Organization

The API follows a modular, prefix-based structure:

```
/api/
├── /auth/               # Authentication & authorization
│   ├── POST /login/     # Phone-based login
│   ├── POST /logout/
│   └── POST /confirm-phone/
├── /profile/            # User profiles & accounts
│   ├── GET  /           # Current user profile
│   ├── POST /           # Create user account
│   └── POST /business/  # Business account
├── /product/            # Product management
│   ├── GET  /list/      # Product catalog
│   ├── GET  /{id}/      # Product details
│   ├── POST /           # Create product (seller)
│   ├── PATCH /{id}/     # Update product
│   └── DELETE /{id}/    # Delete product
├── /chat/               # Messaging
│   ├── GET  /room/      # List conversations
│   ├── POST /room/{id}/ # Send message
│   └── GET  /room/{id}/ # Message history
├── /notification/       # Notifications
│   ├── GET  /           # User notifications
│   └── DELETE /{id}/    # Mark as read
├── /car/                # Vehicle database
│   ├── GET  /brand/list/              # All car brands
│   ├── GET  /brand/{id}/model/list/   # Models by brand
│   └── GET  /model/{id}/gen/list/     # Generations by model
└── /ws/                 # WebSocket endpoints
    ├── /chat/           # Real-time chat
    └── /notify/         # Real-time notifications
```

### Documentation

Interactive API documentation available at:
- **Swagger UI**: http://localhost/api/docs
- **ReDoc**: http://localhost/api/redoc
- **OpenAPI JSON**: http://localhost/api/openapi.json

---

## 🔐 Security Features

### Authentication & Authorization
- **JWT tokens** with expiration & refresh
- **Phone verification** via SMS
- **Password hashing** with bcrypt (12-round salt)
- **Session middleware** for CSRF protection
- **Dependency injection** for authentication checks

### API Protection
- **CORS middleware** with whitelisted origins
- **Rate limiting** (300 requests/minute per IP)
- **Input validation** with Pydantic schemas
- **SQL injection prevention** via parameterized queries
- **WebSocket authentication** via JWT tokens

### Data Protection
- **Encrypted passwords** (bcrypt)
- **HTTPS enforced** in production
- **Secure cookie settings** (httponly, secure flags)
- **Environment-based secrets** (no hardcoded credentials)

---

## 🌍 Internationalization (i18n)

The platform supports multiple languages via Babel:

```python
# Backend automatically loads translations from Accept-Language header
GET /api/profile/ HTTP/1.1
Accept-Language: ru

# Response errors are automatically translated
{
  "detail": [{"message": "Пользователь не найден"}]
}
```

### Adding a New Language

```bash
# Initialize Russian translations
make translations ru

# Files created:
# - backend/app/translations/ru/LC_MESSAGES/messages.po
# - backend/app/translations/ru/LC_MESSAGES/messages.mo
```

---

## 📊 Monitoring & Logging

### Logging Infrastructure

- **Logdan logger**: Custom logging service with file rotation
- **Log files**: `/app/logs/`
  - `info.log` - Application information
  - `error.log` - Errors and exceptions
  - `warning.log` - Warning messages
- **Log level**: Configurable via environment variables

### Metrics & Observability

- **Prometheus integration**: Metrics exported via Prometheus Instrumentator
- **API execution time**: Latency tracking per endpoint
- **Request counts**: Total requests tracked

---

## 💾 Database

### Schema Management

- **Alembic**: Version control for database schema
- **Auto-migrations**: `--autogenerate` flag creates migrations from ORM changes
- **Async ORM**: SQLAlchemy 2.0 with asyncpg driver

### Backup Strategy

- **Hourly backups**: Automatic PostgreSQL backups (production only)
- **Retention policy**: 7 days daily, 4 weeks weekly, 6 months monthly
- **Backup location**: `/backup/` volume
- **Health check**: Backup service has its own health endpoint

---

## 🔄 Real-time Features

### WebSocket Channels

**Chat Channel** (`/ws/chat/`)
```python
# Connects authenticated user to chat server
# Sends/receives messages in real-time
# Messages persisted in PostgreSQL
# Client list tracked in Redis
```

**Notification Channel** (`/ws/notify/`)
```python
# Subscribes to user's notification stream
# Receives notifications via Redis pub/sub
# Notifications marked as read on click
```

### Redis Pub/Sub Architecture

```
Publisher: Backend event triggers
    ↓
Redis Pub/Sub Channel (e.g., "chat_messages")
    ↓
Subscribers: All connected WebSocket clients
    ↓
ClientMessage: JSON payload sent to client
```

---

## 🎨 Advanced Frontend Component System

### Smart UI Components

#### **1. Intelligent Input Components**
- **Phone Input** - Automatic formatting (`+7 (XXX) XXX-XX-XX`)
- **Password Input** - Show/hide toggle with real-time validation
- **Length Tracker** - Visual feedback for character count with color indicators
- **Input Validation** - Multi-rule regex patterns with custom error messages
- **Debounced Inputs** - Configurable delays for expensive operations

#### **2. Advanced File Upload Component**
```typescript
// Drag-and-drop enabled with:
- Multiple file selection
- Drag-over visual feedback
- Base64 encoding for instant preview
- Size validation (80MB total limit, 10MB per file)
- Automatic image removal
- Custom reset functionality
```

#### **3. Video Player Integration**
- **video.js** based streaming player
- Responsive, fluid layouts
- Autoplay with controls
- Support for HLS (`.m3u8`) streaming formats
- Efficient memory management with cleanup

#### **4. Complex Search & Filter System**
```
Dynamic Cascading Filters:
├── Brand → Model → Generation
├── Price Range (min/max validation)
├── Condition (New/Used toggle)
├── Location/City Select
├── Sorting (6 configurable options)
└── Expandable/Collapsible UI
```

- **Lazy-loaded dropdowns** - Data fetched only when needed
- **Query param persistence** - URL-based state management
- **Real-time validation** - Prevents invalid filter combinations

#### **5. Modal System**
Multiple pre-built modal templates:
- **SMS Verification Modal** - Phone verification flows
- **Business Registration Modal** - Company signup forms
- **Complaint Modal** - User complaint submission
- **Garage Modal** - Favorite vehicle management
- **Profile Modal** - User profile editing
- **Alert/Redirect Modal** - Confirmation dialogs

#### **6. Checkbox Component with Variants**
- Multi-option selection with visual states
- Active state highlighting (orange background)
- Supports both boolean and numeric values
- Required field validation

#### **7. Select Component with Advanced Features**
- **Searchable selects** - Filter options by typing
- **Tree-structured data** - Hierarchical options (brands → cities)
- **Custom height management** - Scrollable dropdowns
- **Lazy loading** - Options loaded on demand

#### **8. Product Card System**
- **Responsive image galleries** - 2-4 columns based on screen size
- **Image carousel** - Built-in image preview system
- **Product metadata** - Price, condition, location display
- **Container mode** - Flexible product list layouts

#### **9. Ad Creation Form**
Comprehensive product listing form with:
- Brand/Model/Generation cascading selects
- OEM number field
- Price input with validation
- Product description (length-tracked)
- Location/address input
- Condition toggle (New/Used)
- Multi-image upload integration
- Dynamic field dependencies

#### **10. Chat Message Input Form**
- **Message input** with character limit
- **Attachment handling** - File/image uploads inline
- **Rich attachment preview** - Thumbnails and metadata
- **Blocked user detection** - Prevents communication with blocked profiles
- **Real-time form validation**

#### **11. Navigation Components**
- **Profile dropdown** - User account menu
- **Notification dropdown** - Real-time notification list with count badge
- **Notification items** - Clickable alerts with dismissal

#### **12. WebSocket Hook (`useWebsocket`)**
```typescript
// Auto-reconnecting WebSocket client with:
- Automatic retry logic (5 retries, 3s timeout)
- Exponential backoff on connection failure
- Response type safety
- Lifecycle-aware cleanup
- Success/Error/Settled callbacks
- Custom close codes for graceful unmounting
```

### Component Architecture Patterns

| Pattern | Example | Benefit |
|---------|---------|---------|
| **ForwardRef** | Upload, Input, Checkbox | Expose imperative methods |
| **DataRef Interface** | All form inputs | Unified form state management |
| **Uncontrolled Components** | Inputs, Selects | Performance optimization |
| **Custom Hooks** | useWebsocket, useQueryParams | Reusable logic extraction |
| **Composition** | FormAd → Upload → Input | Modular, testable components |

### Form State Management

All form components implement the `DataRef` interface:
```typescript
interface DataRef<T> {
  name: string;           // Field name
  data: T;               // Current value
  isValid: boolean;      // Validation state
  required: boolean;     // Required flag
  repr: string;          // Display representation
  setError(msg: string); // Error display
  reset(initial?: T);    // Reset to initial
}
```

This enables forms to:
- Collect all field data with a single sweep
- Validate all fields before submission
- Reset multiple fields atomically
- Display field-specific errors

---

## 🛠️ Development

### Code Quality

- **Type checking**: MyPy for Python type safety
- **Code formatting**: Black for Python code formatting
- **Linting**: Flake8 for style compliance
- **ESLint**: Frontend code quality

### Running Tests

```bash
docker compose exec backend pytest
```

### Debugging

The backend includes hot-reload via watchdog:
```python
# main.py: run_debug()
# Monitors file changes and restarts uvicorn automatically
```

---

## 📦 Deployment

### Environment Variables

Create `prod.env` for production:

```env
APP_SECRET=<your-secret>
APP_DEBUG=false
APP_DOMAIN=yourdomain.com

DB_USER=postgres
DB_PASSWORD=<strong-password>
DB_NAME=gearstore
DB_HOST=postgres

MEDIA_ROOT=/media/

# Optional services
TELEGRAM_BOT_TOKEN=<token>
REDIS_PASSWORD=<password>
```

### Production Deployment

```bash
export STAGE=prod
make server
./nginx/generate-prod.sh
```

This will:
1. Start all services with SSL certificate generation
2. Enable database backups
3. Start Telegram bot service
4. Configure Nginx for production

---

## 🤝 Contributing

### Adding a New Module

1. Create module directory: `backend/app/modules/mymodule/`
2. Add files: `__init__.py`, `routes.py`, `schemes.py`, `models.py`
3. Export router in `__init__.py`:
   ```python
   from .routes import router
   __all__ = ['router']
   ```
4. Router automatically included in API

---

## 📄 License

Proprietary software. All rights reserved.

---

## 🙋 Support

For issues, questions, or contributions, please open an issue in the project repository.

---

## 🎓 Learning Resources

### Key Architectural Patterns Used

1. **Factory Pattern**: FastAPI app creation
2. **Singleton Pattern**: Redis connection manager
3. **Decorator Pattern**: Rate limiting, caching, error handling
4. **Observer Pattern**: WebSocket pub/sub architecture
5. **Strategy Pattern**: Multiple auth backends (JWT, OAuth)
6. **Middleware Pattern**: Request processing pipeline
7. **Repository Pattern**: ORM abstraction layer
8. **Dependency Injection**: FastAPI dependencies

### Further Reading

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLAlchemy 2.0 Async](https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html)
- [Redis Pub/Sub Pattern](https://redis.io/topics/pubsub)
- [Next.js App Router](https://nextjs.org/docs/app)
- [APScheduler](https://apscheduler.readthedocs.io/)

---

**Built with ❤️ using FastAPI, Next.js, PostgreSQL, and Redis**
