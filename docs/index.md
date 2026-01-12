---
layout: default
title: Kiosk Menu Service Documentation
nav_order: 1
-----

<!-- Include Mermaid support -->
{% include mermaid.html %}

# Kiosk Menu Service Documentation

Welcome to the comprehensive documentation for the Kiosk Menu Service - a robust Java-based REST API service that provides menu data management, pricing, and product availability functionality for kiosk systems.

## Quick Navigation

<div class="grid-container">
  <div class="grid-item">
    <h3>🚀 Getting Started</h3>
    <ul>
      <li><a href="developer-guide.html">Developer Guide</a></li>
      <li><a href="api-endpoints.html">API Reference</a></li>
      <li><a href="modules-documentation.html">System Modules</a></li>
    </ul>
  </div>
  
  <div class="grid-item">
    <h3>📋 Architecture</h3>
    <ul>
      <li><a href="architecture-diagrams.html">System Diagrams</a></li>
      <li><a href="modules-documentation.html">Component Overview</a></li>
      <li><a href="error-handling.html">Error Management</a></li>
    </ul>
  </div>
  
  <div class="grid-item">
    <h3>🔧 Operations</h3>
    <ul>
      <li><a href="api-endpoints.html">REST APIs</a></li>
      <li><a href="error-handling.html">Error Codes</a></li>
      <li><a href="developer-guide.html">Best Practices</a></li>
    </ul>
  </div>
</div>

## Overview

The **Kiosk Menu Service** is a comprehensive Java-based REST API service that provides menu data management, pricing, and product availability functionality for kiosk systems. This service is part of the Tillster kiosk ecosystem and serves as the central hub for menu-related operations across various Point of Sale (POS) systems.

### Key Features

- **🍽️ Menu Management** - Dynamic menu retrieval, caching, and multi-language support
- **💰 Pricing Integration** - Multi-POS system pricing with real-time calculation  
- **📦 Product Availability** - Real-time inventory and availability management
- **🔄 Caching & Performance** - Redis-based caching with optimization strategies
- **🔧 Administrative Tools** - Cache management, synchronization, and health checks

### Architecture Overview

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

## System Components

### Core Services

| Service | Purpose | Documentation |
|---------|---------|---------------|
| **Menu Content Service** | Main menu business logic | [Modules Documentation](modules-documentation.html#core-service-modules) |
| **Pricing Service** | Price calculation and POS integration | [API Reference](api-endpoints.html#pricing-endpoints) |
| **Day Part Service** | Time-based menu filtering | [Developer Guide](developer-guide.html#day-part-service) |
| **Product Availability Service** | Inventory and availability management | [Error Handling](error-handling.html#availability-errors) |

### POS Integrations

The service supports multiple POS systems through dedicated offerings:

- **NCR Aloha** - Restaurant POS system
- **Micros Simphony** - Oracle hospitality platform  
- **Toshiba Antara** - Retail POS solution
- **Win Rest** - Restaurant management system
- **TCE/TCPOS** - Point of sale systems
- **Brink** - Cloud-based POS
- **And more...** - See [complete list](modules-documentation.html#pos-integrations)

## Technology Stack

- **Framework**: Spring Framework 5.1.6
- **Web Services**: JAX-RS with Apache CXF 3.2.6
- **Caching**: Redis with Spring Data Redis
- **Database**: MySQL with Spring Data JPA
- **Serialization**: Jackson 2.9.8, Apache Avro 1.8.2
- **Build Tool**: Maven 3.x
- **Java Version**: Java 8+

## Quick Start

### For Developers
1. **Setup Environment** - Follow the [Developer Guide](developer-guide.html#development-environment-setup)
2. **Understand Architecture** - Review [System Modules](modules-documentation.html)
3. **Explore APIs** - Check [API Endpoints](api-endpoints.html)
4. **Handle Errors** - Learn [Error Management](error-handling.html)

### For Operations
1. **API Reference** - Use [REST Endpoints](api-endpoints.html) for integration
2. **Error Codes** - Reference [Error Handling](error-handling.html#error-code-reference)
3. **System Health** - Monitor via [Architecture Diagrams](architecture-diagrams.html#monitoring-architecture)

## Common Use Cases

### Menu Retrieval
```bash
# Get menu for specific locale and time
GET /rest/menuservice/menu/en-US/monday/14:30

# Get menu with custom parameters  
GET /rest/menuservice/menu?storeName=store001&language=en-US&datetime=14:30&dayoftheWeek=monday
```

### Cache Management
```bash
# Flush menu cache
GET /rest/menuservice/flushmenucache

# Populate cache proactively
GET /rest/menuservice/populateMenuCache?storeName=store001&language=en-US
```

### Product Information
```bash
# Get product details
GET /rest/menuservice/products?sku=BURGER001&locale=en-US

# Check availability
GET /rest/menuservice/getUnavailableMenuItems?storeName=store001&language=en-US
```

## Documentation Sections

### 📚 Core Documentation
- **[README](README.html)** - Project overview and getting started
- **[Developer Guide](developer-guide.html)** - Comprehensive development primer
- **[API Endpoints](api-endpoints.html)** - Complete REST API reference
- **[System Modules](modules-documentation.html)** - Component architecture
- **[Error Handling](error-handling.html)** - Error codes and exception management
- **[Architecture Diagrams](architecture-diagrams.html)** - Visual system design

### 🔄 Quick Links
- [System Architecture](architecture-diagrams.html#high-level-system-architecture)
- [REST API Reference](api-endpoints.html#menu-content-endpoints)  
- [Error Code Reference](error-handling.html#error-code-reference)
- [Development Setup](developer-guide.html#development-environment-setup)
- [POS Integration](modules-documentation.html#pricing-and-pos-integration)
- [Cache Management](modules-documentation.html#cache-management)

## Contributing

This documentation is maintained alongside the codebase. For updates or corrections:

1. **Code Changes** - Follow the [Development Workflow](developer-guide.html#development-workflow)
2. **Documentation Updates** - Update relevant sections in `/docs`
3. **API Changes** - Update [API Endpoints](api-endpoints.html) documentation
4. **Architecture Changes** - Update [Architecture Diagrams](architecture-diagrams.html)

---

**Version**: 26.31-SNAPSHOT  
**Last Updated**: October 2025  
**Maintainer**: Tillster Development Team

<style>
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin: 20px 0;
}

.grid-item {
  border: 1px solid #e1e4e8;
  border-radius: 6px;
  padding: 16px;
  background-color: #f6f8fa;
}

.grid-item h3 {
  margin-top: 0;
  color: #0366d6;
}

.grid-item ul {
  list-style-type: none;
  padding-left: 0;
}

.grid-item li {
  margin: 8px 0;
}

.grid-item a {
  text-decoration: none;
  color: #586069;
  font-weight: 500;
}

.grid-item a:hover {
  color: #0366d6;
  text-decoration: underline;
}
</style>