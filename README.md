# SpringFit — Gym Management Microservices System

A Spring Boot 3 microservices application for managing gym users, membership plans, subscriptions, fitness classes, and class bookings through a Spring Cloud API Gateway and React frontend.

## Architecture Overview

- **Frontend (View):** React + Vite (`frontend/`) calling the API Gateway
- **API Gateway:** Spring Cloud Gateway (`api-gateway/`) — single entry point on port `8080`
- **Service Discovery:** Netflix Eureka Server (`eureka-server/`) on port `8761`
- **Microservices (MVC: Controller -> Service -> Repository):**
  - `user-service` (port `8081`, DB: `springfit_users`)
  - `membership-service` (port `8082`, DB: `springfit_memberships`)
  - `class-service` (port `8083`, DB: `springfit_classes`)
  - `booking-service` (port `8084`, DB: `springfit_bookings`) — includes Spring AOP aspects (`@Before` + `@Around`) and `@LoadBalanced` `RestClient` calls to `membership-service` and `class-service`
- **Database:** Microsoft SQL Server 2022 (`springfit-sqlserver`, port `1433`)

## Services & Ports

| Component | Container / Folder | Port | Purpose |
|---|---|---|---|
| Frontend (Nginx / Vite) | `frontend/` | `5173` | Admin, Coach, and Member web UI |
| API Gateway | `api-gateway/` | `8080` | Single entry point & dynamic `lb://` routing |
| Eureka Server | `eureka-server/` | `8761` | Service registry & discovery |
| User Service | `user-service/` | `8081` | Authentication, JWT, BCrypt, Users & Roles |
| Membership Service | `membership-service/` | `8082` | Membership plans, subscriptions, renew & cancel |
| Class Service | `class-service/` | `8083` | Gym classes, schedule overlap check, capacity |
| Booking Service | `booking-service/` | `8084` | Class bookings, cross-service validation, AOP |
| SQL Server 2022 | `docker-compose.yml` | `1433` | Relational database (`springfit_*` databases) |

## How to Run (Docker Compose)

1. Make sure **Docker Desktop** is running.
2. From the project root folder, run:
   ```bash
   docker compose up -d
   ```
   *(On the first build, or after code changes, build images sequentially to avoid Docker Desktop memory spikes, or run `docker compose up -d --build`.)*
3. Wait ~30 seconds for SQL Server initialization (`springfit-sqlserver-init` creates the 4 databases automatically) and Eureka registration.
4. Stop containers when done:
   ```bash
   docker compose down
   ```

## Important URLs & Links

- **Frontend Application:** http://localhost:5173
- **API Gateway Base URL:** http://localhost:8080
- **Eureka Dashboard:** http://localhost:8761
- **Swagger UIs:**
  - User Service: http://localhost:8081/swagger-ui.html
  - Membership Service: http://localhost:8082/swagger-ui.html
  - Class Service: http://localhost:8083/swagger-ui.html
  - Booking Service: http://localhost:8084/swagger-ui.html

## Default Seeded Accounts (`user-service`)

| Role | Email | Password |
|---|---|---|
| `ADMIN` | `admin@springfit.com` | `Admin@123` |
| `COACH` | `coach@springfit.com` | `Coach@123` |
| `MEMBER` | Register via `/api/auth/register` or `/login` UI | *(user-chosen, min 8 chars)* |

## Documentation & Postman Collection

- [SRS PDF (Software Requirements Specification)](docs/SRS.pdf) ([Markdown](docs/SRS.md))
- [Final Project Report & Cover Sheet PDF](docs/FINAL_REPORT.pdf)
- [OCL Constraints & Code Mapping](docs/OCL_CONSTRAINTS.md)
- [Diagrams Folder](docs/diagrams)
- [Postman Collection](docs/SpringFit.postman_collection.json) (import into Postman and set collection variable `baseUrl` to `http://localhost:8080`)
