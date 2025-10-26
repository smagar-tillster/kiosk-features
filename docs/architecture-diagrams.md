# System Architecture Diagrams

This document contains detailed Mermaid diagrams illustrating the architecture and data flow of the Kiosk Menu Service.

## 1. High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Applications"
        Kiosk[Kiosk Applications]
        Mobile[Mobile Apps] 
        Web[Web Clients]
    end
    
    subgraph "Load Balancer & Gateway"
        LB[Load Balancer]
        Gateway[API Gateway]
    end
    
    subgraph "Kiosk Menu Service Cluster"
        MS1[Menu Service Instance 1]
        MS2[Menu Service Instance 2]
        MS3[Menu Service Instance N]
    end
    
    subgraph "Cache Layer"
        Redis[Redis Cluster]
        RedisS1[Redis Slave 1]
        RedisS2[Redis Slave 2]
    end
    
    subgraph "Data Sources"
        DB[(MySQL Database)]
        MenuM8[Menu M8 Service]
        MetadataAPI[Menu Metadata API]
    end
    
    subgraph "POS Systems"
        NCR[NCR Aloha]
        Micros[Micros Simphony]
        Toshiba[Toshiba Antara]
        Others[Other POS Systems]
    end
    
    subgraph "External Services"
        AppServer[Application Server]
        FileStorage[File Storage]
    end
    
    Kiosk --> LB
    Mobile --> LB
    Web --> LB
    
    LB --> Gateway
    Gateway --> MS1
    Gateway --> MS2
    Gateway --> MS3
    
    MS1 --> Redis
    MS2 --> Redis
    MS3 --> Redis
    
    Redis --> RedisS1
    Redis --> RedisS2
    
    MS1 --> DB
    MS2 --> DB
    MS3 --> DB
    
    MS1 --> MenuM8
    MS2 --> MenuM8
    MS3 --> MenuM8
    
    MS1 --> MetadataAPI
    MS2 --> MetadataAPI
    MS3 --> MetadataAPI
    
    MS1 --> NCR
    MS1 --> Micros
    MS1 --> Toshiba
    MS1 --> Others
    
    MS1 --> AppServer
    MS2 --> AppServer
    MS3 --> AppServer
    
    MS1 --> FileStorage
    MS2 --> FileStorage
    MS3 --> FileStorage
```

## 2. Service Component Architecture

```mermaid
graph TB
    subgraph "REST API Layer"
        MenuEndpoints[Menu Content Endpoints]
        SyncEndpoints[Menu Sync Endpoints]
        AdminEndpoints[Admin Endpoints]
    end
    
    subgraph "Service Layer"
        MenuService[Menu Content Service]
        PricingService[Pricing Service]
        DayPartService[Day Part Service]
        CalorieService[Calorie Service]
        AvailabilityService[Availability Service]
    end
    
    subgraph "Business Logic Layer"
        MenuProcessor[Menu Processor]
        PriceCalculator[Price Calculator]
        AvailabilityChecker[Availability Checker]
        MenuTransformer[Menu Transformer]
        CacheManager[Cache Manager]
    end
    
    subgraph "Integration Layer"
        PosIntegration[POS Integration]
        MenuM8Client[Menu M8 Client]
        MetadataClient[Metadata Client]
        AppServerClient[App Server Client]
    end
    
    subgraph "Data Access Layer"
        CacheDAO[Cache DAO]
        DatabaseDAO[Database DAO]
        FileDAO[File DAO]
    end
    
    subgraph "External Systems"
        POS[(POS Systems)]
        MenuM8[(Menu M8)]
        Metadata[(Metadata API)]
        Cache[(Redis Cache)]
        Database[(MySQL DB)]
        FileSystem[(File Storage)]
    end
    
    MenuEndpoints --> MenuService
    MenuEndpoints --> PricingService
    MenuEndpoints --> DayPartService
    
    SyncEndpoints --> MenuService
    AdminEndpoints --> MenuService
    
    MenuService --> MenuProcessor
    MenuService --> CacheManager
    
    PricingService --> PriceCalculator
    PricingService --> PosIntegration
    
    MenuService --> AvailabilityChecker
    AvailabilityService --> AvailabilityChecker
    
    CalorieService --> MetadataClient
    
    MenuProcessor --> MenuTransformer
    PriceCalculator --> PosIntegration
    
    PosIntegration --> POS
    MenuM8Client --> MenuM8
    MetadataClient --> Metadata
    AppServerClient --> MenuM8
    
    CacheManager --> CacheDAO
    MenuProcessor --> DatabaseDAO
    MenuService --> FileDAO
    
    CacheDAO --> Cache
    DatabaseDAO --> Database
    FileDAO --> FileSystem
```

## 3. Menu Processing Data Flow

```mermaid
sequenceDiagram
    participant Client
    participant MenuAPI as Menu API
    participant MenuService as Menu Service
    participant Cache as Cache Layer
    participant Database as Database
    participant POS as POS System
    participant MenuM8 as Menu M8 Service
    
    Client->>MenuAPI: GET /menu/{locale}/{day}/{time}
    MenuAPI->>MenuService: getMenu(request)
    
    MenuService->>Cache: checkMenuCache(storeName, locale)
    
    alt Cache Hit
        Cache-->>MenuService: return cached menu
    else Cache Miss
        MenuService->>Database: getMenuData(storeName)
        MenuService->>MenuM8: getMenuItems(storeName)
        MenuM8-->>MenuService: raw menu data
        
        MenuService->>MenuService: processMenu(rawData, locale, time, day)
        
        MenuService->>POS: getPricing(menuItems)
        POS-->>MenuService: pricing data
        
        MenuService->>MenuService: applyPricing(menu, prices)
        MenuService->>MenuService: filterByAvailability(menu)
        MenuService->>MenuService: filterByDayPart(menu, time, day)
        
        MenuService->>Cache: cacheMenu(processedMenu)
    end
    
    MenuService-->>MenuAPI: MenuResult
    MenuAPI-->>Client: JSON Response
```

## 4. Cache Architecture

```mermaid
graph TB
    subgraph "Application Layer"
        Service[Menu Service]
    end
    
    subgraph "Cache Abstraction Layer"
        CacheManager[Cache Manager]
        CacheLoader[Cache Loader]
        CacheWriter[Cache Writer]
    end
    
    subgraph "Cache Types"
        MenuCache[Menu Cache]
        PriceCache[Price Cache]
        SkuCache[SKU Map Cache]
        AvailCache[Availability Cache]
        AssetCache[Asset Cache]
    end
    
    subgraph "Redis Cluster"
        RedisMaster[Redis Master]
        RedisSlave1[Redis Slave 1]
        RedisSlave2[Redis Slave 2]
    end
    
    subgraph "Cache Strategies"
        WriteThrough[Write-Through]
        WriteBack[Write-Back]
        Eviction[LRU Eviction]
        TTL[TTL Management]
    end
    
    subgraph "Data Sources"
        DB[(Database)]
        Files[(File System)]
        ExtAPI[External APIs]
    end
    
    Service --> CacheManager
    CacheManager --> CacheLoader
    CacheManager --> CacheWriter
    
    CacheLoader --> MenuCache
    CacheLoader --> PriceCache
    CacheLoader --> SkuCache
    CacheLoader --> AvailCache
    CacheLoader --> AssetCache
    
    MenuCache --> RedisMaster
    PriceCache --> RedisMaster
    SkuCache --> RedisMaster
    AvailCache --> RedisMaster
    AssetCache --> RedisMaster
    
    RedisMaster --> RedisSlave1
    RedisMaster --> RedisSlave2
    
    CacheManager --> WriteThrough
    CacheManager --> WriteBack
    CacheManager --> Eviction
    CacheManager --> TTL
    
    CacheLoader --> DB
    CacheLoader --> Files
    CacheLoader --> ExtAPI
```

## 5. POS Integration Architecture

```mermaid
graph TB
    subgraph "Pricing Service"
        PricingController[Pricing Controller]
        PriceProvider[Price Provider Interface]
    end
    
    subgraph "POS Offering Factory"
        OfferingFactory[POS Offering Factory]
        OfferingResolver[Offering Type Resolver]
    end
    
    subgraph "POS Implementations"
        NCROffering[NCR Aloha Offering]
        MicrosOffering[Micros Simphony Offering]
        ToshibaOffering[Toshiba Antara Offering]
        WinRestOffering[Win Rest Offering]
        SimulatedOffering[Simulated Offering]
        DefaultOffering[Default Offering]
    end
    
    subgraph "SKU Mappers"
        NCRMapper[NCR SKU Mapper]
        MicrosMapper[Micros SKU Mapper]
        ToshibaMapper[Toshiba SKU Mapper]
        WinRestMapper[Win Rest SKU Mapper]
    end
    
    subgraph "POS Systems"
        NCRSystem[NCR Aloha REST API]
        MicrosSystem[Micros Simphony API]
        ToshibaSystem[Toshiba XML API]
        WinRestSystem[Win Rest API]
        OtherSystems[Other POS Systems]
    end
    
    subgraph "Price Decorators"
        ConsolidatedDecorator[Consolidated Price Decorator]
        MenuDecorator[Menu Price Decorator]
        StoryboardDecorator[Storyboard Price Decorator]
    end
    
    PricingController --> PriceProvider
    PriceProvider --> OfferingFactory
    
    OfferingFactory --> OfferingResolver
    OfferingResolver --> NCROffering
    OfferingResolver --> MicrosOffering
    OfferingResolver --> ToshibaOffering
    OfferingResolver --> WinRestOffering
    OfferingResolver --> SimulatedOffering
    OfferingResolver --> DefaultOffering
    
    NCROffering --> NCRMapper
    MicrosOffering --> MicrosMapper
    ToshibaOffering --> ToshibaMapper
    WinRestOffering --> WinRestMapper
    
    NCROffering --> NCRSystem
    MicrosOffering --> MicrosSystem
    ToshibaOffering --> ToshibaSystem
    WinRestOffering --> WinRestSystem
    DefaultOffering --> OtherSystems
    
    PriceProvider --> ConsolidatedDecorator
    PriceProvider --> MenuDecorator
    PriceProvider --> StoryboardDecorator
```

## 6. Menu Synchronization Flow

```mermaid
sequenceDiagram
    participant Scheduler
    participant SyncService as Menu Sync Service
    participant MenuService as Menu Service
    participant MenuM8 as Menu M8 API
    participant POS as POS System
    participant Cache as Cache Layer
    participant DB as Database
    participant Notification as Alert Service
    
    Scheduler->>SyncService: trigger scheduled sync
    SyncService->>SyncService: check if sync in progress
    
    alt Sync Not In Progress
        SyncService->>MenuM8: fetchLatestMenu(storeName)
        MenuM8-->>SyncService: menu data
        
        SyncService->>POS: fetchPOSOffering()
        POS-->>SyncService: POS offering data
        
        SyncService->>DB: updateMenuData(newData)
        SyncService->>DB: updatePOSOffering(posData)
        
        SyncService->>Cache: invalidateMenuCache()
        SyncService->>Cache: invalidatePriceCache()
        
        SyncService->>MenuService: populateMenuCache()
        MenuService->>Cache: preloadMenu(storeName)
        
        SyncService->>Notification: sendSyncSuccessAlert()
    else Sync In Progress
        SyncService-->>Scheduler: sync already running
    end
    
    alt Sync Failed
        SyncService->>Notification: sendSyncFailureAlert(error)
    end
```

## 7. Database Schema Relationships

```mermaid
erDiagram
    STORE_TBL {
        string store_name PK
        string store_display_name
        string timezone
        string locale
        boolean active
        datetime created_date
        datetime modified_date
    }
    
    MENU_ITEM_DESC_TBL {
        string sku PK
        string store_name PK
        string locale PK
        string name
        string description
        string category
        decimal price
        boolean available
        datetime created_date
        datetime modified_date
    }
    
    STORE_CONFIG_TBL {
        string store_name PK
        string config_key PK
        string config_value
        string data_type
        datetime created_date
        datetime modified_date
    }
    
    PRODUCT_AVAILABILITY_TBL {
        string sku PK
        string store_name PK
        boolean available
        string reason
        datetime start_time
        datetime end_time
        datetime created_date
        datetime modified_date
    }
    
    SKU_MAP_TBL {
        string internal_sku PK
        string store_name PK
        string pos_sku
        string pos_name
        string category
        datetime created_date
        datetime modified_date
    }
    
    PRICE_CACHE_TBL {
        string sku PK
        string store_name PK
        string price_type PK
        decimal price
        string currency
        datetime expiry_date
        datetime created_date
    }
    
    STORE_TBL ||--o{ MENU_ITEM_DESC_TBL : contains
    STORE_TBL ||--o{ STORE_CONFIG_TBL : configures
    STORE_TBL ||--o{ PRODUCT_AVAILABILITY_TBL : manages
    STORE_TBL ||--o{ SKU_MAP_TBL : maps
    STORE_TBL ||--o{ PRICE_CACHE_TBL : prices
    MENU_ITEM_DESC_TBL ||--o{ PRODUCT_AVAILABILITY_TBL : availability
    MENU_ITEM_DESC_TBL ||--o{ SKU_MAP_TBL : mapping
    MENU_ITEM_DESC_TBL ||--o{ PRICE_CACHE_TBL : pricing
```

## 8. Error Handling Flow

```mermaid
graph TB
    subgraph "Request Processing"
        Request[Incoming Request]
        Validation[Input Validation]
        Processing[Business Logic]
    end
    
    subgraph "Error Detection"
        ValidationError[Validation Error]
        BusinessError[Business Logic Error]
        SystemError[System Error]
        ExternalError[External Service Error]
    end
    
    subgraph "Exception Handling"
        ExceptionMapper[Exception Mapper]
        ErrorHandler[Global Error Handler]
        LoggingService[Logging Service]
    end
    
    subgraph "Error Response"
        ErrorModel[Error Response Model]
        StatusCode[HTTP Status Code]
        ErrorMessage[Error Message]
        ErrorCode[Error Code]
    end
    
    subgraph "Monitoring & Alerts"
        MetricsCollector[Metrics Collector]
        AlertManager[Alert Manager]
        Dashboard[Monitoring Dashboard]
    end
    
    Request --> Validation
    Validation --> Processing
    
    Validation --> ValidationError
    Processing --> BusinessError
    Processing --> SystemError
    Processing --> ExternalError
    
    ValidationError --> ExceptionMapper
    BusinessError --> ExceptionMapper
    SystemError --> ExceptionMapper
    ExternalError --> ExceptionMapper
    
    ExceptionMapper --> ErrorHandler
    ErrorHandler --> LoggingService
    
    ErrorHandler --> ErrorModel
    ErrorModel --> StatusCode
    ErrorModel --> ErrorMessage
    ErrorModel --> ErrorCode
    
    LoggingService --> MetricsCollector
    MetricsCollector --> AlertManager
    AlertManager --> Dashboard
```

## 9. Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        subgraph "Load Balancer Tier"
            ALB[Application Load Balancer]
            SSL[SSL Termination]
        end
        
        subgraph "Application Tier"
            Tomcat1[Tomcat Instance 1]
            Tomcat2[Tomcat Instance 2]
            Tomcat3[Tomcat Instance 3]
        end
        
        subgraph "Cache Tier"
            RedisCluster[Redis Cluster]
            RedisNode1[Redis Node 1]
            RedisNode2[Redis Node 2]
            RedisNode3[Redis Node 3]
        end
        
        subgraph "Database Tier"
            MySQLMaster[MySQL Master]
            MySQLSlave1[MySQL Slave 1]
            MySQLSlave2[MySQL Slave 2]
        end
        
        subgraph "File Storage"
            NFS[Network File System]
            S3[AWS S3 Storage]
        end
    end
    
    subgraph "External Dependencies"
        MenuM8Service[Menu M8 Service]
        POSSystems[POS Systems]
        MetadataAPI[Metadata API]
    end
    
    subgraph "Monitoring & Logging"
        APM[Application Performance Monitoring]
        Logs[Centralized Logging]
        Metrics[Metrics Collection]
    end
    
    ALB --> SSL
    SSL --> Tomcat1
    SSL --> Tomcat2
    SSL --> Tomcat3
    
    Tomcat1 --> RedisCluster
    Tomcat2 --> RedisCluster
    Tomcat3 --> RedisCluster
    
    RedisCluster --> RedisNode1
    RedisCluster --> RedisNode2
    RedisCluster --> RedisNode3
    
    Tomcat1 --> MySQLMaster
    Tomcat2 --> MySQLMaster
    Tomcat3 --> MySQLMaster
    
    MySQLMaster --> MySQLSlave1
    MySQLMaster --> MySQLSlave2
    
    Tomcat1 --> NFS
    Tomcat1 --> S3
    
    Tomcat1 --> MenuM8Service
    Tomcat1 --> POSSystems
    Tomcat1 --> MetadataAPI
    
    Tomcat1 --> APM
    Tomcat1 --> Logs
    Tomcat1 --> Metrics
```

## 10. Security Architecture

```mermaid
graph TB
    subgraph "Security Layers"
        WAF[Web Application Firewall]
        LoadBalancer[Load Balancer with SSL]
        APIGateway[API Gateway]
    end
    
    subgraph "Authentication & Authorization"
        AuthService[Authentication Service]
        JWTValidator[JWT Token Validator]
        RoleManager[Role-Based Access Control]
    end
    
    subgraph "Application Security"
        InputValidator[Input Validation]
        SQLInjectionProtection[SQL Injection Protection]
        XSSProtection[XSS Protection]
        CSRFProtection[CSRF Protection]
    end
    
    subgraph "Data Security"
        Encryption[Data Encryption at Rest]
        TransitEncryption[Data Encryption in Transit]
        MaskingSensitive[Sensitive Data Masking]
    end
    
    subgraph "Network Security"
        VPC[Virtual Private Cloud]
        SecurityGroups[Security Groups]
        NetworkACLs[Network ACLs]
    end
    
    subgraph "Monitoring & Auditing"
        SecurityLogs[Security Event Logging]
        IntrusionDetection[Intrusion Detection]
        SecurityDashboard[Security Dashboard]
    end
    
    WAF --> LoadBalancer
    LoadBalancer --> APIGateway
    APIGateway --> AuthService
    
    AuthService --> JWTValidator
    JWTValidator --> RoleManager
    
    APIGateway --> InputValidator
    InputValidator --> SQLInjectionProtection
    InputValidator --> XSSProtection
    InputValidator --> CSRFProtection
    
    RoleManager --> Encryption
    Encryption --> TransitEncryption
    TransitEncryption --> MaskingSensitive
    
    APIGateway --> VPC
    VPC --> SecurityGroups
    SecurityGroups --> NetworkACLs
    
    InputValidator --> SecurityLogs
    SecurityLogs --> IntrusionDetection
    IntrusionDetection --> SecurityDashboard
```

These diagrams provide a comprehensive view of the Kiosk Menu Service architecture, from high-level system design to detailed component interactions, data flows, and deployment considerations.