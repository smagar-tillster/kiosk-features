---
layout: default
title: Mermaid Test
nav_exclude: true
---

{% include mermaid.html %}

# Mermaid Diagram Test

This page tests if Mermaid diagrams are rendering correctly.

## Simple Flowchart

```mermaid
graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Check configuration]
    D --> A
    C --> E[End]
```

## System Architecture Test

```mermaid
graph TB
    subgraph "Client Layer"
        Web[Web Browser]
        Mobile[Mobile App]
    end
    
    subgraph "API Layer"
        Gateway[API Gateway]
        Auth[Authentication]
    end
    
    subgraph "Service Layer"
        MenuService[Menu Service]
        PricingService[Pricing Service]
    end
    
    subgraph "Data Layer"
        DB[(Database)]
        Cache[Redis Cache]
    end
    
    Web --> Gateway
    Mobile --> Gateway
    Gateway --> Auth
    Auth --> MenuService
    Auth --> PricingService
    MenuService --> DB
    MenuService --> Cache
    PricingService --> DB
```

## Sequence Diagram Test

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Service
    participant Database
    
    Client->>API: GET /menu
    API->>Service: getMenu()
    Service->>Database: queryMenu()
    Database-->>Service: menu data
    Service-->>API: processed menu
    API-->>Client: JSON response
```

If you can see the diagrams above, Mermaid is working correctly!