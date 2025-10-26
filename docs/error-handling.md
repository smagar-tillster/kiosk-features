# Error Codes and Exception Handling

This document provides comprehensive information about error handling, exception types, status codes, and error messages used throughout the Kiosk Menu Service.

## Table of Contents
1. [Return Status Codes](#return-status-codes)
2. [Custom Exceptions](#custom-exceptions)
3. [Error Response Structure](#error-response-structure)
4. [HTTP Status Code Mapping](#http-status-code-mapping)
5. [Common Error Scenarios](#common-error-scenarios)
6. [Error Handling Best Practices](#error-handling-best-practices)
7. [Logging and Monitoring](#logging-and-monitoring)

## Return Status Codes

The system uses a standardized set of return status codes defined in the `ReturnStatus` enum:

| Code | Status | Description | HTTP Equivalent |
|------|---------|------------|----------------|
| -1 | `UNKNOWN_STATUS` | Unknown or uninitialized status | 500 Internal Server Error |
| 0 | `SUCCESS` | Operation completed successfully | 200 OK |
| 1 | `FAILURE_UNKNOWN` | General failure with unknown cause | 500 Internal Server Error |
| 2 | `FAILURE_EXCEPTION` | Operation failed due to exception | 500 Internal Server Error |
| 3 | `FAILURE_INVALID` | Invalid input or data validation error | 400 Bad Request |
| 4 | `FAILURE_MAL_ATTEMPT` | Malicious attempt detected | 403 Forbidden |
| 5 | `FAILURE_INCORRECT_ARGUMENTS` | Incorrect or missing arguments | 400 Bad Request |
| 6 | `DUPLICATE_ORDER_ATTEMPT` | Duplicate order submission detected | 409 Conflict |
| 7 | `TOO_MANY_ATTEMPTS` | Rate limit exceeded | 429 Too Many Requests |
| 8 | `UNAUTHORIZED` | Authentication or authorization failed | 401 Unauthorized |
| 9 | `FAILURE_CONNECTION` | External service connection failure | 502 Bad Gateway |
| 404 | `NOT_FOUND` | Requested resource not found | 404 Not Found |
| 428 | `PRECONDITION_REQUIRED` | Required preconditions not met | 428 Precondition Required |
| 10 | `DUPLICATE_PHONENUMBER` | Duplicate phone number in system | 409 Conflict |

## Custom Exceptions

### Core Service Exceptions

#### 1. MenuTransformException
```java
package com.tillster.kiosk;

public class MenuTransformException extends Exception
```

**Purpose**: Thrown when menu data transformation or processing fails.

**Common Scenarios**:
- Invalid menu data format
- Missing required menu fields
- Data conversion errors

**Example Usage**:
```java
try {
    transformedMenu = menuTransformer.transform(rawMenuData);
} catch (MenuTransformException e) {
    log.error("Failed to transform menu data: {}", e.getMessage());
    return createErrorResponse("MENU_TRANSFORM_001", "Unable to process menu data");
}
```

#### 2. CacheNotFoundException
```java
package com.tillster.kiosk.exception;

public class CacheNotFoundException extends Exception
```

**Purpose**: Thrown when requested cache data is not found.

**Common Scenarios**:
- Cache miss for menu data
- Expired cache entries
- Cache invalidation during operation

**Error Codes**:
- `CACHE_001`: Menu cache not found
- `CACHE_002`: Price cache not found
- `CACHE_003`: SKU map cache not found
- `CACHE_004`: Availability cache not found

#### 3. CacheWriteException
```java
package com.tillster.kiosk.exception;

public class CacheWriteException extends IOException
```

**Purpose**: Thrown when cache write operations fail.

**Common Scenarios**:
- Redis connectivity issues
- Insufficient memory for cache storage
- Serialization errors during cache write

**Error Codes**:
- `CACHE_WRITE_001`: Redis connection failure
- `CACHE_WRITE_002`: Serialization error
- `CACHE_WRITE_003`: Cache size limit exceeded

### POS Integration Exceptions

#### 4. SKUMapException
```java
package com.tillster.kiosk.skumapper;

public class SKUMapException extends RuntimeException
```

**Purpose**: Thrown when SKU mapping operations fail.

**Common Scenarios**:
- No mapping rules found for SKU
- Invalid SKU format
- POS system-specific mapping errors

**Error Codes**:
- `SKU_MAP_001`: No mapping rules defined
- `SKU_MAP_002`: Invalid SKU format
- `SKU_MAP_003`: Multiple conflicting mappings found
- `SKU_MAP_004`: POS system mapping unavailable

#### 5. EntityNotFoundException
**Purpose**: Thrown when required entities are not found in the database or external systems.

**Common Scenarios**:
- Menu item not found in POS system
- Store configuration missing
- Product unavailable in inventory

### External Service Exceptions

#### 6. Menu Metadata Service Exceptions
- `NoSuchMenuItemException`: Menu item not found in metadata service
- `InvalidSkuException`: Invalid SKU provided to metadata service
- `NotFoundException`: General resource not found in external services

## Error Response Structure

### Standard Error Response Format

All API endpoints return errors in a consistent format:

```json
{
  "status": "ERROR",
  "statusCode": 404,
  "resultDescription": "Menu item not found for the specified SKU",
  "errorCode": "MENU_001",
  "timestamp": "2025-10-25T10:30:00Z",
  "requestId": "req-123456789",
  "details": {
    "sku": "INVALID_SKU_123",
    "storeName": "store001"
  }
}
```

### BooleanResult Error Format

For operations returning `BooleanResult`:

```json
{
  "result": false,
  "statusCode": 2,
  "resultDescription": "Failed to flush menu cache due to Redis connection error",
  "errorCode": "CACHE_WRITE_001"
}
```

### MenuResult Error Format

For menu operations:

```json
{
  "menu": null,
  "statusCode": 9,
  "resultDescription": "Unable to connect to POS system for pricing data",
  "errorCode": "POS_CONNECTION_001",
  "locale": "en-US",
  "storeName": "store001"
}
```

## HTTP Status Code Mapping

| Internal Code | HTTP Status | Description | Response Action |
|---------------|-------------|-------------|-----------------|
| 0 (SUCCESS) | 200 | OK | Return successful response |
| 3 (FAILURE_INVALID) | 400 | Bad Request | Client should fix input |
| 8 (UNAUTHORIZED) | 401 | Unauthorized | Client needs authentication |
| 4 (FAILURE_MAL_ATTEMPT) | 403 | Forbidden | Request denied |
| 404 (NOT_FOUND) | 404 | Not Found | Resource doesn't exist |
| 6 (DUPLICATE_ORDER_ATTEMPT) | 409 | Conflict | Resource already exists |
| 428 (PRECONDITION_REQUIRED) | 428 | Precondition Required | Missing required headers |
| 7 (TOO_MANY_ATTEMPTS) | 429 | Too Many Requests | Client should retry later |
| 2, 1 (FAILURE_EXCEPTION) | 500 | Internal Server Error | Server-side issue |
| 9 (FAILURE_CONNECTION) | 502 | Bad Gateway | Upstream service issue |

## Common Error Scenarios

### 1. Menu Retrieval Errors

#### SKU Not Found
```json
{
  "statusCode": 404,
  "errorCode": "MENU_SKU_001",
  "resultDescription": "SKU 'BURGER_123' not found in menu system"
}
```

#### Store Not Found
```json
{
  "statusCode": 404,
  "errorCode": "STORE_001", 
  "resultDescription": "Store 'invalid_store' not found in system"
}
```

#### Invalid Time/Day Parameters
```json
{
  "statusCode": 3,
  "errorCode": "VALIDATION_001",
  "resultDescription": "Invalid time format. Expected HH:mm, received '25:70'"
}
```

### 2. Cache-Related Errors

#### Cache Miss
```json
{
  "statusCode": 404,
  "errorCode": "CACHE_MISS_001",
  "resultDescription": "Menu cache not found for store 'store001' and locale 'en-US'"
}
```

#### Cache Write Failure
```json
{
  "statusCode": 2,
  "errorCode": "CACHE_WRITE_001", 
  "resultDescription": "Failed to write to Redis cache: Connection timeout"
}
```

### 3. POS Integration Errors

#### POS System Unavailable
```json
{
  "statusCode": 9,
  "errorCode": "POS_UNAVAILABLE_001",
  "resultDescription": "NCR Aloha POS system is currently unavailable"
}
```

#### Price Not Found
```json
{
  "statusCode": 404,
  "errorCode": "PRICE_001",
  "resultDescription": "Price not found for product SKU 'BURGER_001' in POS system"
}
```

#### SKU Mapping Error
```json
{
  "statusCode": 2,
  "errorCode": "SKU_MAP_001",
  "resultDescription": "No mapping rules defined for SKU 'COMBO_MEAL_01'"
}
```

### 4. Synchronization Errors

#### Menu Sync In Progress
```json
{
  "statusCode": 428,
  "errorCode": "SYNC_001",
  "resultDescription": "Menu synchronization already in progress. Please retry later."
}
```

#### Sync Authentication Failed
```json
{
  "statusCode": 8,
  "errorCode": "SYNC_AUTH_001",
  "resultDescription": "Invalid credentials for menu synchronization"
}
```

## Error Handling Best Practices

### 1. Exception Handling Patterns

#### Try-Catch with Specific Actions
```java
try {
    MenuResult result = menuService.getMenu(request);
    return ResponseEntity.ok(result);
} catch (MenuTransformException e) {
    log.error("Menu transformation failed for store: {}", request.getStoreName(), e);
    return createErrorResponse(FAILURE_EXCEPTION, "MENU_TRANSFORM_001", 
        "Unable to process menu data", HttpStatus.INTERNAL_SERVER_ERROR);
} catch (CacheNotFoundException e) {
    log.warn("Cache miss for menu request: {}", request, e);
    // Attempt to rebuild cache and retry
    return retryWithCacheRebuild(request);
} catch (Exception e) {
    log.error("Unexpected error processing menu request", e);
    return createErrorResponse(FAILURE_UNKNOWN, "SYSTEM_001",
        "An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR);
}
```

#### Graceful Degradation
```java
public BigDecimal getProductPrice(String sku) {
    try {
        return posOffering.getProductPrice(sku);
    } catch (SKUMapException e) {
        log.warn("SKU mapping failed for {}, using default price", sku, e);
        return getDefaultPrice(sku);
    } catch (Exception e) {
        log.error("POS price lookup failed for {}", sku, e);
        return null; // Let caller handle null price
    }
}
```

### 2. Logging Standards

#### Error Logging Format
```java
log.error("Operation failed: operation={}, store={}, sku={}, error={}", 
    "getProductPrice", storeName, sku, e.getMessage(), e);
```

#### Structured Logging with MDC
```java
try (MDCCloseable mdcCloseable = MDC.putCloseable("storeName", storeName)) {
    MDC.put("operation", "menuSync");
    MDC.put("requestId", requestId);
    // ... operation code
} catch (Exception e) {
    log.error("Menu sync failed", e);
}
```

### 3. Error Response Creation

#### Utility Method for Consistent Error Responses
```java
private ResponseEntity<ErrorResponse> createErrorResponse(
    ReturnStatus status, String errorCode, String message, HttpStatus httpStatus) {
    
    ErrorResponse error = new ErrorResponse();
    error.setStatus("ERROR");
    error.setStatusCode(status.getStatus());
    error.setErrorCode(errorCode);
    error.setResultDescription(message);
    error.setTimestamp(Instant.now().toString());
    error.setRequestId(getRequestId());
    
    return ResponseEntity.status(httpStatus).body(error);
}
```

## Logging and Monitoring

### 1. Log Levels

| Level | Usage | Examples |
|-------|-------|----------|
| ERROR | System errors, exceptions | POS connection failures, cache write errors |
| WARN | Recoverable issues | Cache misses, fallback operations |
| INFO | Normal operations | Successful requests, cache operations |
| DEBUG | Detailed debugging | SKU mapping details, price calculations |

### 2. Error Metrics

Key metrics to monitor:
- Error rate by endpoint
- POS system availability
- Cache hit/miss ratios
- Menu sync success rates
- External service response times

### 3. Alerting Thresholds

| Metric | Warning Threshold | Critical Threshold |
|--------|------------------|-------------------|
| Error Rate | > 5% | > 10% |
| POS Availability | < 95% | < 90% |
| Cache Miss Rate | > 20% | > 50% |
| Response Time | > 2s | > 5s |

### 4. Error Correlation

Use correlation IDs to track errors across services:

```java
@RestController
public class MenuController {
    
    @GetMapping("/menu")
    public ResponseEntity<?> getMenu(@RequestHeader(required = false) String correlationId) {
        if (correlationId == null) {
            correlationId = generateCorrelationId();
        }
        
        try (MDCCloseable mdc = MDC.putCloseable("correlationId", correlationId)) {
            // Process request
        }
    }
}
```

## Error Code Reference

### Menu Service Errors (MENU_XXX)
- `MENU_001`: Menu item not found
- `MENU_002`: Invalid menu request parameters
- `MENU_003`: Menu transformation failed
- `MENU_004`: Menu sync timeout
- `MENU_005`: Unsupported locale

### Cache Errors (CACHE_XXX)  
- `CACHE_001`: Cache not found
- `CACHE_002`: Cache write failed
- `CACHE_003`: Cache read failed
- `CACHE_004`: Cache invalidation failed
- `CACHE_005`: Cache size limit exceeded

### POS Integration Errors (POS_XXX)
- `POS_001`: POS system unavailable
- `POS_002`: Price lookup failed
- `POS_003`: SKU mapping failed
- `POS_004`: Authentication failed
- `POS_005`: Invalid POS response

### Validation Errors (VAL_XXX)
- `VAL_001`: Invalid time format
- `VAL_002`: Invalid date format
- `VAL_003`: Missing required parameter
- `VAL_004`: Invalid locale code
- `VAL_005`: Invalid store name

### System Errors (SYS_XXX)
- `SYS_001`: Unexpected system error
- `SYS_002`: Database connection failed
- `SYS_003`: External service timeout
- `SYS_004`: Configuration error
- `SYS_005`: Resource exhaustion

This comprehensive error handling documentation ensures consistent error management across the Kiosk Menu Service and provides clear guidance for troubleshooting and monitoring system health.