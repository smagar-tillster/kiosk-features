# System Modules and Components Documentation

This document provides a comprehensive overview of all modules, services, and components within the Kiosk Menu Service, detailing their responsibilities, interactions, and key functionalities.

## Table of Contents

1. [Core Service Modules](#core-service-modules)
2. [Web Service Layer](#web-service-layer)
3. [Pricing and POS Integration](#pricing-and-pos-integration)
4. [Cache Management](#cache-management)
5. [Menu Processing](#menu-processing)
6. [Configuration and Utilities](#configuration-and-utilities)
7. [Data Access Layer](#data-access-layer)
8. [External Integration](#external-integration)
9. [Module Dependencies](#module-dependencies)

## Core Service Modules

### 1. Menu Content Service
**Package**: `com.tillster.kiosk.menu.ws`  
**Primary Class**: `MdmMenuContentService`

**Responsibilities**:
- Central orchestrator for all menu operations
- Menu data retrieval and processing
- Cache management coordination
- Business logic enforcement

**Key Operations**:
- `getMenu(MenuRequest)` - Main menu retrieval with full processing
- `getMenuItems(storeName, language)` - Raw menu items without processing
- `populateMenuCache()` - Proactive cache population
- `flushMenuCache()` - Cache invalidation

**Dependencies**:
- PricingService (for price calculation)
- DayPartService (for time-based filtering)
- CacheManager (for cache operations)
- MenuM8Client (for external menu data)

---

### 2. Pricing Service
**Package**: `com.tillster.kiosk.menu.ws`  
**Primary Class**: `PricingService`

**Responsibilities**:
- Price calculation and aggregation
- POS system integration coordination
- Price caching and optimization
- Multi-POS price comparison

**Key Operations**:
- `calculateMenuPrices(menu, storeName)` - Apply pricing to menu items
- `getProductPrice(sku)` - Individual product pricing
- `getModifierPrice(productSku, modifierSku)` - Modifier pricing
- `getComboPrice(comboSku)` - Combo meal pricing

**Supported POS Systems**:
- NCR Aloha (REST and legacy)
- Micros Simphony v1/v2
- Toshiba Antara
- Win Rest
- TCPOS/TCE
- Simulated (for testing)

---

### 3. Day Part Service
**Package**: `com.tillster.kiosk.menu.ws`  
**Primary Class**: `DayPartService`

**Responsibilities**:
- Time-based menu filtering
- Day part determination (breakfast, lunch, dinner)
- Schedule management
- Holiday and special event handling

**Key Operations**:
- `getCurrentDayPart(storeName, time, dayOfWeek)` - Determine active day part
- `filterMenuByDayPart(menu, dayPart)` - Apply time-based filtering
- `getDayPartSchedule(storeName)` - Retrieve store-specific schedules

---

### 4. Calorie Service
**Package**: `com.tillster.kiosk.menu.ws`  
**Primary Class**: `CalorieService`

**Responsibilities**:
- Nutritional information processing
- Calorie calculation for menu items
- Integration with menu metadata service
- Allergen information management

**Key Operations**:
- `populateNutritionInfo(menu)` - Add nutrition data to menu items
- `getCalorieInformation(sku)` - Retrieve calorie data for specific items
- `getAllergenInfo(sku)` - Get allergen information

---

### 5. Product Availability Service
**Package**: `com.tillster.kiosk.service`  
**Primary Class**: `ProductAvailabilityService`

**Responsibilities**:
- Real-time inventory checking
- Product availability filtering
- Early opt-in product management
- Availability rule processing

**Key Operations**:
- `checkProductAvailability(sku, storeName)` - Real-time availability check
- `getUnavailableProducts(storeName)` - List of unavailable items
- `updateAvailability(sku, available)` - Update availability status
- `processAvailabilityRules(products)` - Apply availability business rules

## Web Service Layer

### 1. Menu Content Endpoints
**Package**: `com.tillster.kiosk.menu.ws`  
**Primary Class**: `MdmMenuContentEndpoints`  
**Base Path**: `/rest/menuservice`

**Responsibilities**:
- HTTP REST endpoint exposure
- Request/response mapping
- Input validation
- Error handling and response formatting

**Key Endpoints**:
- `/menu` - Core menu retrieval
- `/menu_parts` - Optimized partial menu retrieval
- `/products` - Product information
- `/current-day-part` - Time-based information
- Cache management endpoints (`/flush*`, `/populate*`)

---

### 2. Menu Synchronization Service
**Package**: `com.tillster.kiosk.menu.synch`  
**Primary Classes**: `IMenuSynchService`, `MenuSynchService`  
**Base Path**: `/rest/menusynchservice`

**Responsibilities**:
- Menu data synchronization with external systems
- POS offering synchronization
- Background sync task management
- Sync status tracking

**Key Operations**:
- `syncStoreNow()` - Immediate store synchronization
- `syncPosOffering()` - POS data synchronization
- `isMenuSyncInProgress()` - Sync status checking

## Pricing and POS Integration

### 1. POS Offering Factory
**Package**: `com.tillster.kiosk.pricing`  
**Primary Class**: `PosOfferingFactory`

**Responsibilities**:
- POS system type detection
- Appropriate POS offering instantiation
- Configuration-based POS selection
- Fallback POS handling

**Supported Offerings**:
```java
// Core POS Systems
NCRAlohaRestPosOffering      // NCR Aloha REST API
MicrosSimphonyPosOffering    // Oracle Micros Simphony
ToshibaAntaraPosOffering     // Toshiba Antara XML
WinRestPosOffering           // Win Rest API

// Legacy Systems  
EIAlohaPosOffering           // Legacy Aloha
StandardPosOffering          // Generic POS interface

// Specialized Systems
BrinkPosOffering            // Brink Cloud POS
KFCPosOffering              // KFC-specific integration
TCEPosOffering              // TCE/TCPOS systems

// Development/Testing
SimulatedPosOffering        // Mock POS for testing
```

---

### 2. SKU Mapping System
**Package**: `com.tillster.kiosk.skumap`

**Responsibilities**:
- Internal to POS SKU mapping
- Multi-level SKU hierarchy management
- Mapping rule configuration
- SKU validation and normalization

**Key Classes**:
- `IMobileSkuMapper` - Core mapping interface
- `PosSkuMapper` - Base SKU mapper implementation
- Various POS-specific mappers (NCRSkuMapper, MicrosSkuMapper, etc.)

**Mapping Hierarchy**:
```
Internal SKU → POS SKU → Price/Availability
     ↓
Product → Modifier → Weight
     ↓
Combo → Components → Individual Items
```

---

### 3. Price Providers
**Package**: `com.tillster.kiosk.pricing`

**Base Class**: `AbstractSkumapBasedPriceProvider`

**Responsibilities**:
- Price calculation algorithms
- POS-specific price retrieval
- Combo and modifier pricing logic
- Price caching and optimization

**Price Types**:
- Product prices (base item pricing)
- Modifier prices (add-ons and customizations)
- Combo prices (bundled items)
- Weight-based pricing (size variations)

## Cache Management

### 1. Cache Architecture
**Package**: `com.tillster.kiosk.cache`

**Core Classes**:
- `CacheLoader` - Cache population interface
- `CacheWriter` - Cache persistence interface  
- `FileMenuCacheLoader` - File-based cache loading
- `FileMenuCacheWriter` - File-based cache writing

**Cache Types**:

| Cache Type | Purpose | TTL | Invalidation Strategy |
|------------|---------|-----|---------------------|
| **Menu Cache** | Processed menu data | 30 min | Manual + scheduled sync |
| **Price Cache** | POS pricing data | 15 min | POS sync trigger |
| **SKU Map Cache** | SKU mappings | 60 min | Configuration change |
| **Availability Cache** | Product availability | 5 min | Real-time updates |
| **Asset Cache** | Media files, images | 24 hours | Version-based |

---

### 2. Cache Management Service
**Package**: `com.tillster.kiosk.config`  
**Primary Class**: `MenuServiceCacheManager`

**Responsibilities**:
- Cache lifecycle management
- Cache warming strategies
- Cache invalidation coordination
- Performance optimization

**Cache Operations**:
```java
// Cache Population
menuCacheManager.populateMenuCache(storeName, locale);
menuCacheManager.populatePriceCache(storeName);

// Cache Invalidation  
menuCacheManager.flushMenuCache();
menuCacheManager.flushPriceCache();
menuCacheManager.flushSkumapCache();

// Cache Monitoring
CacheStatistics stats = menuCacheManager.getCacheStatistics();
```

## Menu Processing

### 1. Menu Transformation Pipeline

**Processing Stages**:

```mermaid
graph LR
    Raw[Raw Menu Data] --> Transform[Menu Transformer]
    Transform --> Consolidate[Menu Consolidator]  
    Consolidate --> Price[Price Decorator]
    Price --> Availability[Availability Filter]
    Availability --> Sanitize[Menu Sanitizer]
    Sanitize --> Localize[Localization]
    Localize --> Final[Final Menu]
```

**Key Classes**:
- `MenuTransformer` - Core transformation logic
- `ConsolidatedMenuItemBase` - Standardized menu item structure
- `SanitizedMenu` - Final processed menu format
- `MenuWalker` - Menu tree traversal utility

---

### 2. Menu Item Types

**Consolidated Types**:
```java
// Core Menu Items
ConsolidatedProduct       // Individual products
ConsolidatedCombo         // Combo meals and bundles
ConsolidatedModifier      // Customizations and add-ons
ConsolidatedCategory      // Menu categories
ConsolidatedSubstitutionGroup  // Substitute options

// Supporting Data
ConsolidatedNutritionInfo // Nutritional information
ConsolidatedAllergen      // Allergen data
ConsolidatedWeight        // Size/weight variations
ConsolidatedStoryboard    // UI presentation data
```

---

### 3. Menu Filtering and Optimization

**Filtering Strategies**:

| Filter Type | Purpose | Implementation |
|-------------|---------|----------------|
| **Day Part Filter** | Time-based availability | `DayPartService.filterByDayPart()` |
| **Availability Filter** | Real-time inventory | `ProductAvailabilityService.filterAvailable()` |  
| **Localization Filter** | Language-specific content | `LocalizationService.filterByLocale()` |
| **Model View Pruning** | Performance optimization | `ModelViewPruningPoint.prune()` |

## Configuration and Utilities

### 1. Configuration Management
**Package**: `com.tillster.kiosk.config`

**Key Classes**:
- `MenuServiceConfig` - Main Spring configuration
- `ConfigurationPropertiesReader` - Property management
- `ConfigurationPropertiesLocator` - Environment-specific configs

**Configuration Categories**:
```properties
# External Services
appserver.base.url=http://appserver:8080
menu.metadata.service.base.url=http://metadata:8080
menum8.webservice.url=http://menu8:8080

# Cache Configuration  
redis.host=localhost
redis.port=6379
cache.menu.ttl=1800
cache.price.ttl=900

# POS Integration
pos.ncr.enabled=true
pos.micros.enabled=true
pos.simulated.enabled=false

# Performance Tuning
menu.processing.threads=10
cache.warming.enabled=true
```

---

### 2. Utility Services
**Package**: `com.tillster.kiosk.util`

**File Management**:
- `AssetDownloadHelper` - Media file downloading
- `AssetMediaFileLocator` - File location management
- `DirectorySync` - Directory synchronization
- `FolderEmptier` - Cleanup operations

**Data Processing**:
- `MenuItemFactory` - Menu item creation
- `MenuSearchUtility` - Menu search and filtering
- `DeepCopyUtility` - Object cloning
- `HashUtility` - Checksum generation

**Caching Utilities**:
- `CacheUtil` - Cache helper functions
- `AvroSchemaGenerator` - Avro serialization support
- `ChecksumGenerator` - Data integrity verification

## Data Access Layer

### 1. Database DAOs
**Package**: `com.tillster.kiosk.db.dao`

**Core DAOs**:
```java
// Store Management
StoreTblDao              // Store configuration
StoreConfigTblDao        // Store-specific settings

// Menu Data  
MenuItemDescTblDao       // Menu item descriptions
ProductAvailabilityTblDao // Real-time availability

// POS Integration
AlohaMenuItemDao         // NCR Aloha data
PosDiscountTblDao        // POS discount information

// Pricing
PriceCacheTblDao         // Cached pricing data
SkuMapTblDao             // SKU mapping data
```

---

### 2. Entity Models
**Package**: `com.tillster.kiosk.db`

**Database Entities**:
- Store entities (`StoreTbl`, `StoreConfigTbl`)
- Menu entities (`MenuItemDescTbl`)
- POS entities (various `*MenuItemTbl` classes)
- Cache entities (`PriceCacheTbl`)

## External Integration

### 1. Menu M8 Client
**Package**: `com.tillster.kiosk`  
**Primary Class**: `MobileM8WebServiceClient`

**Responsibilities**:
- External menu data retrieval
- Menu synchronization
- Language support queries
- POS offering persistence

**Key Operations**:
```java
// Menu Data
MenuData getMenuData(storeName);
SupportedLanguagesResult getLanguages();

// Synchronization
PersistedProductOffering persistProductOffering(storeName);
BooleanResult flushSkumapper();
```

---

### 2. Menu Metadata Service Client  
**Package**: Integration with external metadata service

**Responsibilities**:
- Nutritional information retrieval
- Allergen data management
- Menu item metadata enrichment
- Calorie calculation support

---

### 3. Application Server Client
**Package**: `com.tillster.kiosk`  
**Primary Class**: `AppServerClient`

**Responsibilities**:
- Translation file retrieval
- Asset management
- Configuration synchronization
- Language support

## Module Dependencies

### Dependency Hierarchy

```mermaid
graph TB
    Web[Web Layer] --> Service[Service Layer]
    Service --> Business[Business Logic Layer]  
    Business --> Integration[Integration Layer]
    Integration --> Data[Data Access Layer]
    
    subgraph "Web Layer"
        Endpoints[REST Endpoints]
        Filters[Web Filters]
    end
    
    subgraph "Service Layer" 
        MenuService[Menu Content Service]
        PriceService[Pricing Service]  
        CacheService[Cache Service]
    end
    
    subgraph "Business Logic Layer"
        MenuProcessor[Menu Processing]
        PriceCalculator[Price Calculation]
        Availability[Availability Logic]
    end
    
    subgraph "Integration Layer"
        POSClient[POS Clients]
        MenuClient[Menu M8 Client]
        CacheClient[Cache Clients]
    end
    
    subgraph "Data Access Layer"
        DAOs[Database DAOs]
        Entities[JPA Entities]
    end
```

### Inter-Module Communication

**Synchronous Communications**:
- REST endpoints → Services (direct method calls)
- Services → POS systems (HTTP/REST)
- Services → Database (JDBC/JPA)

**Asynchronous Communications**:
- Menu synchronization (scheduled tasks)
- Cache warming (background threads)
- Availability updates (event-driven)

**Configuration Dependencies**:
- All modules depend on `ConfigurationPropertiesReader`
- Cache modules require Redis configuration
- POS modules require system-specific configuration

### Module Interaction Patterns

**Service Orchestration**:
```java
@Service
public class MenuContentService {
    @Inject private PricingService pricingService;
    @Inject private DayPartService dayPartService;
    @Inject private AvailabilityService availabilityService;
    
    public MenuResult getMenu(MenuRequest request) {
        // 1. Retrieve base menu data
        Menu menu = getBaseMenu(request);
        
        // 2. Apply pricing
        menu = pricingService.applyPricing(menu);
        
        // 3. Filter by day part
        menu = dayPartService.filterByDayPart(menu, request);
        
        // 4. Check availability
        menu = availabilityService.filterAvailable(menu);
        
        return new MenuResult(menu);
    }
}
```

**Cache-Aside Pattern**:
```java
public MenuData getMenuFromCache(String key) {
    MenuData cached = cacheManager.get(key);
    if (cached == null) {
        cached = loadFromDatabase(key);
        cacheManager.put(key, cached);
    }
    return cached;
}
```

This modular architecture provides clear separation of concerns, enabling independent development, testing, and scaling of different system components while maintaining loose coupling through well-defined interfaces.