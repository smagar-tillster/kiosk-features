# Java Developer Primer for Kiosk Menu Service

This comprehensive guide will help Java developers understand the codebase, set up their development environment, and become productive contributors to the Kiosk Menu Service project.

## Table of Contents

1. [Prerequisites and Setup](#prerequisites-and-setup)
2. [Project Structure Deep Dive](#project-structure-deep-dive)
3. [Core Technologies and Frameworks](#core-technologies-and-frameworks)
4. [Development Environment Setup](#development-environment-setup)
5. [Code Architecture Patterns](#code-architecture-patterns)
6. [Testing Strategy](#testing-strategy)
7. [Development Workflow](#development-workflow)
8. [Common Development Tasks](#common-development-tasks)
9. [Best Practices and Guidelines](#best-practices-and-guidelines)
10. [Troubleshooting Guide](#troubleshooting-guide)

## Prerequisites and Setup

### Required Knowledge
- **Java 8+** - Lambda expressions, streams, Optional, DateTime API
- **Spring Framework 5.x** - IoC, DI, Spring Boot concepts
- **RESTful Web Services** - JAX-RS, HTTP methods, JSON/XML
- **Maven** - Dependency management, build lifecycle
- **SQL/JPA** - Database operations, entity relationships
- **Caching** - Redis, cache patterns, performance optimization
- **Web Services** - SOAP, REST, client-server architecture

### Development Tools
- **JDK 8 or higher** (OpenJDK or Oracle JDK)
- **IntelliJ IDEA** or **Eclipse** IDE
- **Maven 3.6+** 
- **Git** for version control
- **Docker** (optional, for containerized dependencies)
- **Postman** or similar for API testing
- **Redis** server for caching

### System Requirements
- **Memory**: Minimum 8GB RAM (16GB recommended)
- **Storage**: 10GB free space for development setup
- **OS**: Windows, macOS, or Linux

## Project Structure Deep Dive

```
src/
├── main/
│   ├── java/com/tillster/kiosk/
│   │   ├── config/                    # Spring configuration classes
│   │   │   ├── MenuServiceConfig.java # Main configuration
│   │   │   └── MenuServiceCacheManager.java
│   │   ├── menu/
│   │   │   ├── ws/                    # Web service layer
│   │   │   │   ├── MdmMenuContentEndpoints.java  # REST endpoints
│   │   │   │   ├── MdmMenuContentService.java    # Core business logic
│   │   │   │   ├── PricingService.java           # Pricing operations
│   │   │   │   └── DayPartService.java           # Time-based filtering
│   │   │   ├── synch/                 # Synchronization services
│   │   │   ├── model/                 # Data transfer objects
│   │   │   └── converter/             # Data transformation
│   │   ├── pricing/                   # POS integration layer
│   │   │   ├── AbstractSkumapBasedPriceProvider.java
│   │   │   ├── NCRAlohaRestPosOffering.java
│   │   │   ├── MicrosSimphonyPosOffering.java
│   │   │   └── [Other POS implementations]
│   │   ├── cache/                     # Caching infrastructure
│   │   ├── service/                   # Business services
│   │   ├── util/                      # Utility classes
│   │   ├── exception/                 # Custom exceptions
│   │   └── [Core domain classes]
│   └── resources/
│       ├── spring/                    # Spring XML configurations
│       ├── logback.xml               # Logging configuration
│       └── build.properties          # Build-time properties
└── test/
    └── java/                         # Unit and integration tests
```

### Key Package Responsibilities

| Package | Purpose | Key Classes |
|---------|---------|-------------|
| `config` | Spring configuration and beans | `MenuServiceConfig` |
| `menu.ws` | REST API and web services | `MdmMenuContentEndpoints`, `MdmMenuContentService` |
| `pricing` | POS system integration | `PricingService`, POS-specific offerings |
| `cache` | Caching logic and management | `CacheLoader`, `CacheWriter` |
| `service` | Business services | `ProductAvailabilityService`, `LocalTimeService` |
| `util` | Utility and helper classes | `CommonUtils`, `MenuItemFactory` |
| `exception` | Custom exception hierarchy | `MenuTransformException`, `CacheNotFoundException` |

## Core Technologies and Frameworks

### Spring Framework Stack

#### Dependency Injection
```java
@Service
public class MdmMenuContentService {
    @Inject
    private PricingService pricingService;
    
    @Inject
    private DayPartService dayPartService;
    
    @Autowired
    private CacheManager cacheManager;
}
```

#### Configuration Management
```java
@Configuration
@EnableScheduling
@EnableCaching
@ComponentScan(basePackages = {"com.tillster.kiosk"})
public class MenuServiceConfig {
    
    @Bean
    public MobileM8WebServiceClient mobilem8WebServiceClient() {
        return restClientFactory.create(
            MobileM8WebServiceClient.class, 
            configurationPropertiesReader.getPropertyValue(APPSERVER_BASE_URL)
        );
    }
}
```

### JAX-RS REST Services

#### Endpoint Definition
```java
@Endpoints
@Path("/rest/menuservice")
@Produces(APPLICATION_JSON)
@Component
public class MdmMenuContentEndpoints {
    
    @GET
    @Path("/menu/{localePath}/{dayOfTheWeekPath}/{timeOfDayPath}")
    public MenuResult getDefaultMenu(
            @PathParam("localePath") String localePath,
            @PathParam("dayOfTheWeekPath") String dayOfTheWeekPath,
            @PathParam("timeOfDayPath") String timeOfDayPath) {
        // Implementation
    }
}
```

### Caching with Redis

#### Cache Configuration
```java
@EnableCaching
@Configuration
public class CacheConfig {
    
    @Bean
    public RedisConnectionFactory jedisConnectionFactory() {
        JedisConnectionFactory jedisConFactory = new JedisConnectionFactory();
        jedisConFactory.setHostName(redisHost);
        jedisConFactory.setPort(redisPort);
        return jedisConFactory;
    }
    
    @Bean
    public CacheManager cacheManager() {
        RedisCacheManager.Builder builder = RedisCacheManager
            .RedisCacheManagerBuilder
            .fromConnectionFactory(jedisConnectionFactory());
        return builder.build();
    }
}
```

#### Using Cache Annotations
```java
@Service
public class MenuCacheService {
    
    @Cacheable(value = "menuCache", key = "#storeName + '_' + #locale")
    public MenuData getMenuFromCache(String storeName, String locale) {
        return loadMenuFromDatabase(storeName, locale);
    }
    
    @CacheEvict(value = "menuCache", allEntries = true)
    public void clearMenuCache() {
        // Cache will be cleared automatically
    }
}
```

### Database Access with JPA

#### Entity Definition
```java
@Entity
@Table(name = "MENU_ITEM_DESC_TBL")
public class MenuItemDescTbl {
    
    @Id
    @Column(name = "SKU")
    private String sku;
    
    @Id
    @Column(name = "STORE_NAME") 
    private String storeName;
    
    @Column(name = "NAME")
    private String name;
    
    @Column(name = "DESCRIPTION")
    private String description;
    
    // Getters and setters
}
```

#### DAO Implementation
```java
@Repository
public interface MenuItemDescTblDao extends JpaRepository<MenuItemDescTbl, String> {
    
    @Query("SELECT m FROM MenuItemDescTbl m WHERE m.storeName = :storeName AND m.locale = :locale")
    List<MenuItemDescTbl> findByStoreNameAndLocale(
        @Param("storeName") String storeName,
        @Param("locale") String locale
    );
}
```

## Development Environment Setup

### 1. Clone and Build

```bash
# Clone the repository
git clone https://github.com/tillster/kiosk-menu-service.git
cd kiosk-menu-service

# Build the project
mvn clean compile

# Run tests
mvn test

# Package the application
mvn clean package
```

### 2. IDE Setup (IntelliJ IDEA)

#### Project Import
1. Open IntelliJ IDEA
2. File → Open → Select `pom.xml`
3. Choose "Open as Project"
4. Wait for Maven import to complete

#### Code Style Configuration
```xml
<!-- .idea/codeStyles/Project.xml -->
<component name="ProjectCodeStyleConfiguration">
  <code_scheme name="Project" version="173">
    <JavaCodeStyleSettings>
      <option name="IMPORT_LAYOUT_TABLE">
        <value>
          <package name="java" withSubpackages="true" static="false"/>
          <emptyLine/>
          <package name="javax" withSubpackages="true" static="false"/>
          <emptyLine/>
          <package name="com.tillster" withSubpackages="true" static="false"/>
          <emptyLine/>
          <package name="" withSubpackages="true" static="false"/>
        </value>
      </option>
    </JavaCodeStyleSettings>
  </code_scheme>
</component>
```

#### Run Configuration
```xml
<!-- Application Run Configuration -->
<configuration name="KioskMenuService" type="Application">
  <option name="MAIN_CLASS_NAME" value="com.tillster.kiosk.Application"/>
  <option name="VM_PARAMETERS" value="-Xmx2g -Dspring.profiles.active=local"/>
  <option name="PROGRAM_PARAMETERS" value="--server.port=8080"/>
  <option name="WORKING_DIRECTORY" value="$MODULE_WORKING_DIR$"/>
</configuration>
```

### 3. Local Development Environment

#### Database Setup (MySQL)
```sql
-- Create development database
CREATE DATABASE kiosk_dev;
CREATE USER 'kiosk_dev'@'localhost' IDENTIFIED BY 'dev_password';
GRANT ALL PRIVILEGES ON kiosk_dev.* TO 'kiosk_dev'@'localhost';

-- Basic store setup
INSERT INTO STORE_TBL (store_name, store_display_name, timezone, locale, active)
VALUES ('dev_store', 'Development Store', 'America/New_York', 'en-US', 1);
```

#### Redis Setup
```bash
# Install Redis (macOS)
brew install redis

# Start Redis
redis-server

# Verify Redis is running
redis-cli ping
```

#### Application Properties
```properties
# application-local.properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/kiosk_dev
spring.datasource.username=kiosk_dev
spring.datasource.password=dev_password

# Redis Configuration
spring.redis.host=localhost
spring.redis.port=6379

# External Service URLs
appserver.base.url=http://localhost:8081
menu.metadata.service.base.url=http://localhost:8082

# Logging
logging.level.com.tillster.kiosk=DEBUG
logging.level.org.springframework.cache=DEBUG
```

## Code Architecture Patterns

### 1. Service Layer Pattern

```java
@Service
public class MenuContentService {
    
    // Dependencies injected via constructor or field injection
    private final PricingService pricingService;
    private final CacheManager cacheManager;
    
    @Inject
    public MenuContentService(PricingService pricingService, CacheManager cacheManager) {
        this.pricingService = pricingService;
        this.cacheManager = cacheManager;
    }
    
    // Business logic methods
    public MenuResult getMenu(MenuRequest request) {
        // 1. Validate input
        validateMenuRequest(request);
        
        // 2. Check cache first
        MenuResult cached = getCachedMenu(request);
        if (cached != null) {
            return cached;
        }
        
        // 3. Load and process data
        MenuData rawData = loadRawMenuData(request);
        MenuResult processed = processMenuData(rawData, request);
        
        // 4. Cache result
        cacheMenu(request, processed);
        
        return processed;
    }
}
```

### 2. Factory Pattern for POS Integration

```java
@Component
public class PosOfferingFactory {
    
    private final Map<String, IPosOffering> posOfferings;
    
    @Inject
    public PosOfferingFactory(
            NCRAlohaRestPosOffering ncrOffering,
            MicrosSimphonyPosOffering microsOffering,
            SimulatedPosOffering simulatedOffering) {
        
        this.posOfferings = Map.of(
            "NCR_ALOHA", ncrOffering,
            "MICROS_SIMPHONY", microsOffering,
            "SIMULATED", simulatedOffering
        );
    }
    
    public IPosOffering createPosOffering(String posType) {
        IPosOffering offering = posOfferings.get(posType);
        if (offering == null) {
            throw new IllegalArgumentException("Unsupported POS type: " + posType);
        }
        return offering;
    }
}
```

### 3. Template Method Pattern

```java
public abstract class AbstractSkumapBasedPriceProvider implements IPriceProvider {
    
    // Template method defining the algorithm structure
    public final BigDecimal getProductPrice(String productSku) {
        // 1. Validate SKU
        if (!isValidSku(productSku)) {
            return null;
        }
        
        // 2. Map to POS SKU (implementation-specific)
        String posSku = mapToPosSku(productSku);
        
        // 3. Retrieve price (implementation-specific)
        BigDecimal price = retrievePriceFromPos(posSku);
        
        // 4. Apply any adjustments (implementation-specific)
        return applyPriceAdjustments(price, productSku);
    }
    
    // Abstract methods to be implemented by subclasses
    protected abstract String mapToPosSku(String productSku);
    protected abstract BigDecimal retrievePriceFromPos(String posSku);
    protected abstract BigDecimal applyPriceAdjustments(BigDecimal price, String productSku);
    
    // Common validation logic
    private boolean isValidSku(String sku) {
        return sku != null && !sku.trim().isEmpty();
    }
}
```

### 4. Decorator Pattern for Price Enhancement

```java
@Component
public class MenuPriceDecorator {
    
    private final PricingService pricingService;
    
    public MenuResult decorateWithPricing(MenuResult menuResult) {
        if (menuResult == null || menuResult.getMenu() == null) {
            return menuResult;
        }
        
        // Decorate products with pricing
        menuResult.getMenu().getProducts().forEach(this::decorateProduct);
        
        // Decorate combos with pricing  
        menuResult.getMenu().getCombos().forEach(this::decorateCombo);
        
        return menuResult;
    }
    
    private void decorateProduct(ConsolidatedProduct product) {
        BigDecimal price = pricingService.getProductPrice(product.getSku());
        product.setPrice(price);
        
        // Decorate modifiers
        product.getModifiers().forEach(modifier -> {
            BigDecimal modPrice = pricingService.getModifierPrice(
                product.getSku(), modifier.getSku(), null
            );
            modifier.setPrice(modPrice);
        });
    }
}
```

## Testing Strategy

### 1. Unit Testing

#### Service Layer Tests
```java
@ExtendWith(MockitoExtension.class)
class MdmMenuContentServiceTest {
    
    @Mock
    private PricingService pricingService;
    
    @Mock
    private CacheManager cacheManager;
    
    @InjectMocks
    private MdmMenuContentService menuContentService;
    
    @Test
    void shouldReturnCachedMenuWhenAvailable() {
        // Given
        MenuRequest request = createMenuRequest("store001", "en-US");
        MenuResult expectedResult = createMenuResult();
        when(cacheManager.getMenu(any())).thenReturn(expectedResult);
        
        // When
        MenuResult actualResult = menuContentService.getMenu(request);
        
        // Then
        assertEquals(expectedResult, actualResult);
        verify(pricingService, never()).applyPricing(any());
    }
    
    @Test
    void shouldProcessMenuWhenNotCached() {
        // Given
        MenuRequest request = createMenuRequest("store001", "en-US");
        when(cacheManager.getMenu(any())).thenReturn(null);
        when(pricingService.applyPricing(any())).thenReturn(createMenuWithPricing());
        
        // When
        MenuResult result = menuContentService.getMenu(request);
        
        // Then
        assertNotNull(result);
        verify(pricingService).applyPricing(any());
        verify(cacheManager).putMenu(any(), any());
    }
}
```

#### POS Integration Tests
```java
@ExtendWith(MockitoExtension.class)
class NCRAlohaRestPosOfferingTest {
    
    @Mock
    private IMobileSkuMapper skuMapper;
    
    @Mock
    private AlohaMenuItemDao alohaMenuItemDao;
    
    @InjectMocks
    private NCRAlohaRestPosOffering posOffering;
    
    @Test
    void shouldReturnPriceForValidSku() {
        // Given
        String productSku = "BURGER_001";
        String posSku = "12345";
        BigDecimal expectedPrice = new BigDecimal("9.99");
        
        when(skuMapper.skuMap(any())).thenReturn(createSkuNodes(posSku));
        when(alohaMenuItemDao.findByPlu(posSku)).thenReturn(createMenuItem(expectedPrice));
        
        // When
        BigDecimal actualPrice = posOffering.getProductPrice(productSku);
        
        // Then
        assertEquals(expectedPrice, actualPrice);
    }
    
    @Test
    void shouldReturnNullForSkuMapException() {
        // Given
        String productSku = "INVALID_SKU";
        when(skuMapper.skuMap(any())).thenThrow(new SKUMapException("No mapping found"));
        
        // When
        BigDecimal price = posOffering.getProductPrice(productSku);
        
        // Then
        assertNull(price);
    }
}
```

### 2. Integration Testing

#### REST Endpoint Tests
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@TestPropertySource(locations = "classpath:application-test.properties")
class MdmMenuContentEndpointsIntegrationTest {
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @MockBean
    private MdmMenuContentService menuContentService;
    
    @Test
    void shouldReturnMenuForValidRequest() {
        // Given
        MenuResult expectedResult = createMenuResult();
        when(menuContentService.getMenu(any())).thenReturn(expectedResult);
        
        // When
        ResponseEntity<MenuResult> response = restTemplate.getForEntity(
            "/rest/menuservice/menu/en-US/monday/12:00", MenuResult.class
        );
        
        // Then
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(expectedResult.getStatusCode(), response.getBody().getStatusCode());
    }
}
```

### 3. Test Data Management

#### Test Data Builders
```java
public class TestDataBuilder {
    
    public static MenuRequest createMenuRequest(String storeName, String locale) {
        MenuRequest request = new MenuRequest();
        request.setStoreName(storeName);
        request.setLanguage(locale);
        request.setDatetime("12:00");
        request.setDayoftheWeek("monday");
        return request;
    }
    
    public static ConsolidatedProduct createProduct(String sku, String name) {
        ConsolidatedProduct product = new ConsolidatedProduct();
        product.setSku(sku);
        product.setName(name);
        product.setPrice(new BigDecimal("9.99"));
        return product;
    }
    
    public static MenuResult createMenuResult() {
        MenuResult result = new MenuResult();
        result.statusCodeEnum(ReturnStatus.SUCCESS);
        result.setMenu(createSampleMenu());
        return result;
    }
}
```

## Development Workflow

### 1. Feature Development Process

#### Branch Strategy
```bash
# Create feature branch
git checkout -b feature/add-allergen-support

# Make changes and commit regularly
git add .
git commit -m "feat: add allergen information to menu items"

# Push to remote
git push origin feature/add-allergen-support

# Create pull request when ready
```

#### Code Review Checklist
- [ ] Code follows established patterns and conventions
- [ ] Unit tests cover new functionality (minimum 80% coverage)
- [ ] Integration tests verify end-to-end behavior
- [ ] Error handling is comprehensive and consistent
- [ ] Logging is appropriate (level and content)
- [ ] Documentation is updated (JavaDoc, README, etc.)
- [ ] Performance impact is considered and optimized

### 2. Local Development Workflow

#### Daily Development
```bash
# Pull latest changes
git pull origin main

# Run tests to ensure everything works
mvn test

# Start local development
mvn spring-boot:run -Dspring.profiles.active=local

# Make changes and test iteratively
mvn test -Dtest=MyNewFeatureTest

# Package and test full application
mvn clean package
java -jar target/mobilem8-menu-service-*.war
```

#### Debugging Setup
```java
// Enable debug logging for specific packages
@Configuration
public class DebugConfig {
    
    @PostConstruct
    public void configureLogging() {
        if (isLocalProfile()) {
            LoggerContext context = (LoggerContext) LoggerFactory.getILoggerFactory();
            
            // Enable debug logging for our packages
            Logger kioskLogger = context.getLogger("com.tillster.kiosk");
            kioskLogger.setLevel(Level.DEBUG);
            
            // Enable SQL logging
            Logger hibernateLogger = context.getLogger("org.hibernate.SQL");
            hibernateLogger.setLevel(Level.DEBUG);
        }
    }
}
```

## Common Development Tasks

### 1. Adding a New REST Endpoint

#### Step 1: Define the Endpoint
```java
@GET
@Path("/products/{sku}/nutrition")
public NutritionResult getNutritionInfo(@PathParam("sku") String sku) {
    try {
        NutritionInfo nutrition = menuContentService.getNutritionInfo(sku);
        return NutritionResult.success(nutrition);
    } catch (Exception e) {
        log.error("Failed to get nutrition info for SKU: {}", sku, e);
        return NutritionResult.error("NUTRITION_001", "Unable to retrieve nutrition information");
    }
}
```

#### Step 2: Implement Service Logic
```java
@Service
public class NutritionService {
    
    @Inject
    private MenuMetadataServiceHelper metadataHelper;
    
    public NutritionInfo getNutritionInfo(String sku) {
        try {
            return metadataHelper.getNutritionMetadata(sku);
        } catch (NoSuchMenuItemException e) {
            throw new MenuItemNotFoundException("SKU not found: " + sku);
        }
    }
}
```

#### Step 3: Add Tests
```java
@Test
void shouldReturnNutritionInfoForValidSku() {
    // Given
    String sku = "BURGER_001";
    NutritionInfo expectedNutrition = createNutritionInfo();
    when(metadataHelper.getNutritionMetadata(sku)).thenReturn(expectedNutrition);
    
    // When
    NutritionInfo result = nutritionService.getNutritionInfo(sku);
    
    // Then
    assertEquals(expectedNutrition, result);
}
```

### 2. Adding New POS Integration

#### Step 1: Implement POS Offering
```java
@Component
public class NewPosPosOffering extends AbstractSkumapBasedPriceProvider {
    
    @Override
    public BigDecimal getProductPrice(String productSku) {
        try {
            // 1. Map to POS SKU
            List<ISkuNode> skuNodes = getSkuMapper().skuMap(new SkuNode(productSku));
            ISkuNode posSkuNode = getPosSkuNode(skuNodes);
            
            // 2. Call POS API
            PosPrice price = newPosClient.getPrice(posSkuNode.getSku());
            
            // 3. Return price
            return price.getAmount();
            
        } catch (SKUMapException e) {
            log.warn("SKU mapping failed for {}: {}", productSku, e.getMessage());
            return null;
        } catch (PosApiException e) {
            log.error("POS API call failed for {}: {}", productSku, e.getMessage());
            return null;
        }
    }
}
```

#### Step 2: Register with Factory
```java
@Configuration
public class PosOfferingConfig {
    
    @Bean
    @ConditionalOnProperty("pos.newpos.enabled")
    public NewPosPosOffering newPosPosOffering() {
        return new NewPosPosOffering();
    }
}
```

### 3. Cache Implementation

#### Adding New Cache Type
```java
@Component
public class NutritionCacheService {
    
    private static final String NUTRITION_CACHE = "nutritionCache";
    
    @Autowired
    private CacheManager cacheManager;
    
    @Cacheable(value = NUTRITION_CACHE, key = "#sku")
    public NutritionInfo getNutrition(String sku) {
        return loadNutritionFromDatabase(sku);
    }
    
    @CacheEvict(value = NUTRITION_CACHE, key = "#sku")
    public void evictNutrition(String sku) {
        // Cache entry will be automatically removed
    }
    
    @CacheEvict(value = NUTRITION_CACHE, allEntries = true)
    public void clearNutritionCache() {
        // All nutrition cache entries will be removed
    }
}
```

## Best Practices and Guidelines

### 1. Code Style and Formatting

#### Naming Conventions
```java
// Classes: PascalCase
public class MenuContentService { }

// Methods and variables: camelCase  
public MenuResult getMenuForStore(String storeName) { }

// Constants: UPPER_SNAKE_CASE
public static final String DEFAULT_LOCALE = "en-US";

// Packages: lowercase with dots
package com.tillster.kiosk.menu.ws;
```

#### Method Organization
```java
public class ExampleService {
    
    // 1. Static constants
    private static final Logger log = LoggerFactory.getLogger(ExampleService.class);
    private static final String CACHE_KEY_PREFIX = "menu_";
    
    // 2. Instance fields
    private final PricingService pricingService;
    private final CacheManager cacheManager;
    
    // 3. Constructor
    @Inject
    public ExampleService(PricingService pricingService, CacheManager cacheManager) {
        this.pricingService = pricingService;
        this.cacheManager = cacheManager;
    }
    
    // 4. Public methods
    public MenuResult getMenu(MenuRequest request) {
        // Implementation
    }
    
    // 5. Package-private methods
    MenuData loadRawData(MenuRequest request) {
        // Implementation
    }
    
    // 6. Private methods
    private void validateRequest(MenuRequest request) {
        // Implementation
    }
}
```

### 2. Error Handling Patterns

#### Consistent Exception Handling
```java
public MenuResult processMenuRequest(MenuRequest request) {
    try {
        validateMenuRequest(request);
        MenuData data = loadMenuData(request);
        return transformToMenuResult(data);
        
    } catch (ValidationException e) {
        log.warn("Invalid menu request: {}", e.getMessage());
        return MenuResult.error(FAILURE_INVALID, "Invalid request parameters");
        
    } catch (CacheNotFoundException e) {
        log.info("Cache miss for request: {}, loading from source", request);
        return loadMenuFromSource(request);
        
    } catch (Exception e) {
        log.error("Unexpected error processing menu request", e);
        return MenuResult.error(FAILURE_EXCEPTION, "Internal server error");
    }
}
```

#### Graceful Degradation
```java
public MenuResult getMenuWithPricing(MenuRequest request) {
    MenuResult result = getBaseMenu(request);
    
    try {
        // Try to add pricing information
        result = pricingService.applyPricing(result);
    } catch (PosConnectionException e) {
        log.warn("POS system unavailable, returning menu without pricing: {}", e.getMessage());
        // Continue without pricing - graceful degradation
    }
    
    return result;
}
```

### 3. Performance Best Practices

#### Efficient Cache Usage
```java
@Service
public class OptimizedMenuService {
    
    // Use appropriate cache TTL based on data volatility
    @Cacheable(value = "menuCache", key = "#storeName + '_' + #locale", 
               condition = "#result != null && #result.statusCode == 0")
    public MenuResult getMenu(String storeName, String locale) {
        // Only cache successful results
    }
    
    // Batch operations when possible
    public Map<String, BigDecimal> getPricesForSkus(List<String> skus) {
        // Get all prices in one call rather than individual calls
        return posOffering.getBatchPrices(skus);
    }
    
    // Use async processing for non-critical operations
    @Async
    public CompletableFuture<Void> warmCache(String storeName) {
        // Warm cache in background
        return CompletableFuture.completedFuture(null);
    }
}
```

#### Database Query Optimization
```java
@Repository
public interface OptimizedMenuItemDao extends JpaRepository<MenuItemDescTbl, String> {
    
    // Use specific queries instead of loading all data
    @Query("SELECT m.sku, m.name, m.price FROM MenuItemDescTbl m " +
           "WHERE m.storeName = :storeName AND m.available = true")
    List<MenuItemSummary> findAvailableItemsSummary(@Param("storeName") String storeName);
    
    // Use pagination for large result sets
    Page<MenuItemDescTbl> findByStoreNameAndCategory(
        String storeName, String category, Pageable pageable);
}
```

### 4. Logging Best Practices

#### Structured Logging
```java
@Service
public class LoggingExampleService {
    
    private static final Logger log = LoggerFactory.getLogger(LoggingExampleService.class);
    
    public MenuResult getMenu(MenuRequest request) {
        // Use MDC for contextual information
        try (MDCCloseable mdc = MDC.putCloseable("storeName", request.getStoreName())) {
            MDC.put("operation", "getMenu");
            MDC.put("locale", request.getLanguage());
            
            log.info("Processing menu request");
            
            // ... processing logic
            
            log.info("Menu request completed successfully");
            return result;
            
        } catch (Exception e) {
            log.error("Menu request failed: {}", e.getMessage(), e);
            throw e;
        }
    }
}
```

#### Log Levels Usage
```java
// ERROR: System errors that require immediate attention
log.error("Failed to connect to POS system: {}", e.getMessage(), e);

// WARN: Potential issues that don't break functionality  
log.warn("Cache miss for frequently accessed menu: {}", cacheKey);

// INFO: Normal business operations
log.info("Menu synchronized successfully for store: {}", storeName);

// DEBUG: Detailed debugging information (not in production)
log.debug("SKU mapping result: {} -> {}", internalSku, posSku);

// TRACE: Very detailed debugging (development only)
log.trace("Processing menu item: {}", menuItem);
```

## Troubleshooting Guide

### 1. Common Issues and Solutions

#### Cache Connection Issues
```java
// Problem: Redis connection failures
// Symptoms: CacheWriteException, timeout errors

// Solution: Implement circuit breaker pattern
@Component
public class ResilientCacheService {
    
    private final CircuitBreaker circuitBreaker;
    
    public MenuResult getFromCache(String key) {
        return circuitBreaker.executeSupplier(() -> {
            return cacheManager.get(key);
        }).recover(throwable -> {
            log.warn("Cache unavailable, using fallback: {}", throwable.getMessage());
            return null; // Fallback to database
        });
    }
}
```

#### POS Integration Failures
```java
// Problem: POS system timeouts or errors
// Symptoms: Null prices, SKUMapException

// Solution: Implement retry with exponential backoff
@Retryable(value = {PosConnectionException.class}, 
           maxAttempts = 3, 
           backoff = @Backoff(delay = 1000, multiplier = 2))
public BigDecimal getProductPriceWithRetry(String sku) {
    return posOffering.getProductPrice(sku);
}
```

#### Memory Issues
```java
// Problem: OutOfMemoryError during large menu processing
// Solution: Use streaming and pagination

public Stream<ConsolidatedProduct> processLargeMenu(MenuData menuData) {
    return menuData.getProducts()
        .stream()
        .filter(this::isAvailable)
        .map(this::transformProduct)
        .collect(Collectors.toList())
        .stream(); // Process in chunks
}
```

### 2. Performance Debugging

#### Enable Performance Monitoring
```properties
# application.properties
management.endpoints.web.exposure.include=metrics,health,info
management.endpoint.metrics.enabled=true
management.metrics.export.prometheus.enabled=true

# Cache statistics
spring.cache.redis.enable-statistics=true
```

#### Custom Metrics
```java
@Component
public class MenuMetrics {
    
    private final MeterRegistry meterRegistry;
    private final Counter menuRequestCounter;
    private final Timer menuProcessingTimer;
    
    public MenuMetrics(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
        this.menuRequestCounter = Counter.builder("menu.requests.total")
            .register(meterRegistry);
        this.menuProcessingTimer = Timer.builder("menu.processing.duration")
            .register(meterRegistry);
    }
    
    @EventListener
    public void handleMenuRequest(MenuRequestEvent event) {
        menuRequestCounter.increment(
            Tags.of("store", event.getStoreName(), "locale", event.getLocale())
        );
    }
}
```

### 3. Testing and Debugging Tools

#### Local Testing Setup
```java
// Use test profiles for different scenarios
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "pos.simulated.enabled=true",
    "cache.enabled=false",
    "logging.level.com.tillster.kiosk=DEBUG"
})
public class LocalDevelopmentTest {
    // Test implementation
}
```

#### Mock External Dependencies
```java
@TestConfiguration
public class MockConfig {
    
    @Bean
    @Primary
    public MobileM8WebServiceClient mockMenuM8Client() {
        MobileM8WebServiceClient mock = Mockito.mock(MobileM8WebServiceClient.class);
        when(mock.getMenuData(any())).thenReturn(createTestMenuData());
        return mock;
    }
}
```

This comprehensive primer provides the foundation for Java developers to effectively contribute to the Kiosk Menu Service project. Focus on understanding the core patterns, following established conventions, and writing comprehensive tests for new functionality.