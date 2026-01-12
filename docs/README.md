# Kiosk Menu Service Documentation

## Overview

The **Kiosk Menu Service** is a comprehensive Java-based REST API service that provides menu data management, pricing, and product availability functionality for kiosk systems. This service is part of the Tillster kiosk ecosystem and serves as the central hub for menu-related operations across various Point of Sale (POS) systems.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Key Features](#key-features)
3. [API Endpoints](#api-endpoints)
4. [System Components](#system-components)
5. [Error Handling](#error-handling)
6. [Configuration](#configuration)
7. [Developer Guide](#developer-guide)

## Architecture Overview

```mermaid
graph TB
    subgraph "External Systems"
        POS[POS Systems]
        MenuM8[Menu M8 Service]
        Redis[Redis Cache]
        DB[(Database)]
    end
    
    subgraph "Kiosk Menu Service"
        API[REST API Endpoints]
        Service[Menu Content Service]
        Cache[Cache Layer]
        Pricing[Pricing Service]
        Sync[Menu Sync Service]
    end
    
    subgraph "Core Components"
        MenuProcessor[Menu Processor]
        SkuMapper[SKU Mapper]
        Availability[Availability Service]
        DayPart[Day Part Service]
    end
    
    API --> Service
    Service --> Cache
    Service --> Pricing
    Service --> MenuProcessor
    MenuProcessor --> SkuMapper
    MenuProcessor --> Availability
    Service --> DayPart
    Cache --> Redis
    Service --> DB
    Sync --> MenuM8
    Pricing --> POS
```

## Key Features

### 🍽️ Menu Management
- Dynamic menu retrieval based on time, day, and locale
- Menu caching and optimization
- Multi-language menu support
- Day-part specific menu filtering
--

### 💰 Pricing Integration
- Multi-POS system pricing support (NCR Aloha, Micros, Simphony, etc.)
- Real-time price calculation
- Combo and modifier pricing
- Simulated pricing for testing

### 📦 Product Availability
- Real-time inventory status
- Product availability filtering
- Early opt-in product management
- Unavailable item tracking

### 🔄 Caching & Performance
- Redis-based caching
- Menu data optimization
- Cache invalidation strategies
- Background cache population

### 🔧 Administrative Tools
- Cache management endpoints
- Menu synchronization
- Configuration management
- Health check endpoints

## System Components

### Core Services

| Service | Purpose | Location |
|---------|---------|----------|
| **MdmMenuContentService** | Main menu business logic | `com.tillster.kiosk.menu.ws` |
| **PricingService** | Price calculation and POS integration | `com.tillster.kiosk.menu.ws` |
| **DayPartService** | Time-based menu filtering | `com.tillster.kiosk.menu.ws` |
| **CalorieService** | Nutritional information processing | `com.tillster.kiosk.menu.ws` |
| **ProductAvailabilityService** | Inventory and availability management | `com.tillster.kiosk.service` |

### POS Integrations

The service supports multiple POS systems through dedicated offerings:

- **NCR Aloha** - Restaurant POS system
- **Micros Simphony** - Oracle hospitality platform
- **Toshiba Antara** - Retail POS solution
- **Win Rest** - Restaurant management system
- **TCE/TCPOS** - Point of sale systems
- **Brink** - Cloud-based POS
- **And more...**

### Cache Management

- **Menu Cache** - Stores processed menu data
- **SKU Map Cache** - Product identifier mappings
- **Pricing Cache** - Calculated prices from POS systems
- **Availability Cache** - Real-time inventory status

## Configuration

### Key Configuration Properties

```properties
# Application Server
appserver.base.url=http://localhost:8080

# Menu M8 Service
menum8.webservice.url=http://menu-service:8080

# Redis Cache
redis.host=localhost
redis.port=6379

# Database
database.url=jdbc:mysql://localhost:3306/kiosk
database.username=kiosk_user
database.password=********

# Menu Metadata Service
menu.metadata.service.base.url=http://metadata-service:8080
```

### Environment-Specific Settings

The service supports multiple deployment environments with externalized configuration management through the `configuration-properties` framework.

## Technology Stack

- **Framework**: Spring Framework 5.1.6
- **Web Services**: JAX-RS with Apache CXF 3.2.6
- **Caching**: Redis with Spring Data Redis
- **Database**: MySQL with Spring Data JPA
- **Serialization**: Jackson 2.9.8, Apache Avro 1.8.2
- **Build Tool**: Maven 3.x
- **Java Version**: Java 8+

## Deployment

The service is packaged as a WAR file and can be deployed to any Java servlet container (Tomcat, Jetty, etc.).

### Build Command
```bash
mvn clean package
```

### Runtime Requirements
- Java 8 or higher
- Servlet container (Tomcat 8+)
- Redis server
- MySQL database
- Access to external POS systems

## Security Considerations

- Service-to-service authentication
- Input validation on all endpoints
- SQL injection protection through parameterized queries
- XSS protection in JSON responses
- Rate limiting capabilities

## Monitoring & Observability

- Structured logging with Logback
- Health check endpoints
- Cache statistics
- Performance metrics
- Error tracking and alerting

## Contributing

See the [Developer Guide](developer-guide.md) for detailed information on:
- Setting up the development environment
- Code standards and best practices
- Testing strategies
- Deployment procedures

---

**Version**: 26.31-SNAPSHOT  
**Last Updated**: October 2025  
**Maintainer**: Tillster Development Team