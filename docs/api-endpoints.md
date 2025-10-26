# API Endpoints Documentation

## Base URL
```
/rest/menuservice
```

## Menu Content Endpoints

### 1. Get Default Menu
**Endpoint**: `GET /defaultmenu`  
**Description**: Retrieves the default menu for the current store with default locale and time settings.

**Response**: `MenuResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/defaultmenu"
```

---

### 2. Get Menu with Parameters
**Endpoint**: `GET /menu/{localePath}/{dayOfTheWeekPath}/{timeOfDayPath}`  
**Description**: Retrieves menu data for specific locale, day, and time parameters.

**Path Parameters**:
- `localePath` (string) - Locale code (e.g., "en-US", "es-ES")
- `dayOfTheWeekPath` (string) - Day of the week (e.g., "monday", "tuesday")
- `timeOfDayPath` (string) - Time in HH:mm format (e.g., "14:30")

**Response**: `MenuResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/menu/en-US/monday/14:30"
```

---

### 3. Menu Request with Query Parameters
**Endpoint**: `GET /menu`  
**Description**: Retrieves menu based on comprehensive menu request parameters.

**Query Parameters**:
- `MenuRequest` (object) - Complete menu request object

**Response**: `MenuResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/menu?storeName=store001&language=en-US&datetime=14:30&dayoftheWeek=monday"
```

---

### 4. Get Menu Parts (Model View Pruning)
**Endpoint**: `GET /menu_parts`  
**Description**: Retrieves specific parts of the menu based on pruning points for optimized performance.

**Query Parameters**:
- `pruningPoints` (string) - Comma-separated list of pruning point IDs
- `storeName` (string) - Store identifier
- `language` (string) - Language code
- `datetime` (string) - Time in HH:mm format
- `dayoftheWeek` (string) - Day of the week
- `date` (string) - Specific date (YYYY-MM-DD)
- `override` (boolean) - Override availability checks
- `disposition` (string) - Order disposition (dine-in, takeout, delivery)

**Response**: `GetModelViewPruningPointsResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/menu_parts?pruningPoints=1,2,3&storeName=store001&language=en-US&datetime=14:30&dayoftheWeek=monday&disposition=dine-in"
```

---

### 5. Get Menu Items
**Endpoint**: `GET /menuItems`  
**Description**: Retrieves raw menu items data in JSON format.

**Query Parameters**:
- `storeName` (string) - Store identifier
- `language` (string) - Language code

**Response**: `String` (JSON)  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/menuItems?storeName=store001&language=en-US"
```

---

## Day Part & Time Endpoints

### 6. Get Current Day Part
**Endpoint**: `GET /current-day-part`  
**Description**: Determines the current day part (breakfast, lunch, dinner) based on time and day.

**Query Parameters**:
- `storeName` (string) - Store identifier
- `datetime` (string) - Time in HH:mm format
- `dayoftheWeek` (string) - Day of the week

**Response**: `String`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/current-day-part?storeName=store001&datetime=14:30&dayoftheWeek=monday"
```

---

## Product & SKU Endpoints

### 7. Get Menu Items Descriptions
**Endpoint**: `GET /products`  
**Description**: Retrieves detailed product descriptions and information.

**Query Parameters**:
- `sku` (string) - Product SKU identifier
- `locale` (string) - Locale code

**Response**: `MenuItemsDescriptionsResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/products?sku=BURGER001&locale=en-US"
```

---

### 8. Get SKU Detail
**Endpoint**: `GET /getSkuDetail`  
**Description**: Retrieves detailed information for a specific SKU.

**Query Parameters**:
- `sku` (string) - Product SKU identifier

**Response**: `SkuDetail`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/getSkuDetail?sku=BURGER001"
```

---

## Availability Endpoints

### 9. Get Unavailable Menu Items
**Endpoint**: `GET /getUnavailableMenuItems`  
**Description**: Retrieves list of currently unavailable menu items.

**Query Parameters**:
- `MenuRequest` (object) - Menu request parameters

**Response**: `String` (JSON)  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/getUnavailableMenuItems?storeName=store001&language=en-US"
```

---

### 10. Get Products for Early Opt-In
**Endpoint**: `GET /getProductsForEarlyOptIn`  
**Description**: Retrieves products available for early opt-in programs.

**Query Parameters**:
- `MenuRequest` (object) - Menu request parameters

**Response**: `String` (JSON)  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/getProductsForEarlyOptIn?storeName=store001&language=en-US"
```

---

### 11. Delete Non-Available Items
**Endpoint**: `GET /deleteNonAvailableItems`  
**Description**: Removes non-available items from cache and database.

**Query Parameters**:
- `storeName` (string) - Store identifier (optional, defaults to current store)
- `includeSoldOutItems` (boolean) - Include sold-out items in deletion
- `maxHour` (integer) - Maximum hour for deletion criteria

**Response**: `Boolean`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/deleteNonAvailableItems?storeName=store001&includeSoldOutItems=true&maxHour=23"
```

---

## Cache Management Endpoints

### 12. Flush Menu Cache
**Endpoint**: `GET /flushmenucache`  
**Description**: Clears all cached menu data.

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/flushmenucache"
```

---

### 13. Flush SKU Map Cache
**Endpoint**: `GET /flushskumapcache`  
**Description**: Clears the SKU mapping cache.

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/flushskumapcache"
```

---

### 14. Flush SKU Mapper
**Endpoint**: `GET /flushskumapper`  
**Description**: Flushes the SKU mapper for a specific store.

**Query Parameters**:
- `storeName` (string) - Store identifier

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/flushskumapper?storeName=store001"
```

---

### 15. Flush Pricing Cache
**Endpoint**: `GET /flushpricingcache`  
**Description**: Clears all cached pricing data.

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/flushpricingcache"
```

---

### 16. Populate Menu Cache
**Endpoint**: `GET /populateMenuCache`  
**Description**: Pre-populates the menu cache for better performance.

**Query Parameters**:
- `storeName` (string) - Store identifier
- `language` (string) - Language code

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/populateMenuCache?storeName=store001&language=en-US"
```

---

### 17. Populate POS Offering Cache
**Endpoint**: `GET /populatePosOfferingCache`  
**Description**: Pre-populates the POS offering cache.

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/populatePosOfferingCache"
```

---

### 18. Populate Item Availability Cache
**Endpoint**: `GET /populateItemAvailabilityCache`  
**Description**: Pre-populates the item availability cache.

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/populateItemAvailabilityCache"
```

---

### 19. Refresh Menu Items Availability
**Endpoint**: `GET /refreshMenuItemsAvailability`  
**Description**: Refreshes the availability status of all menu items.

**Response**: `Boolean`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/refreshMenuItemsAvailability"
```

---

## Legacy/Deprecated Endpoints

### 20. Get Asset (Deprecated)
**Endpoint**: `GET /asset/{storeName}/{assetID}/{assetVersionID}`  
**Description**: ⚠️ **Deprecated** - Retrieves asset information by store, asset ID, and version.

**Path Parameters**:
- `storeName` (string) - Store identifier
- `assetID` (string) - Asset identifier
- `assetVersionID` (string) - Asset version identifier

**Response**: `StringResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menuservice/asset/store001/logo/v1"
```

---

# Menu Synchronization Service

## Base URL
```
/rest/menusynchservice
```

### 21. Sync Store Now
**Endpoint**: `GET /syncstorenow`  
**Description**: Triggers immediate synchronization of store data.

**Query Parameters**:
- `store` (string) - Store name
- `user` (string) - Username for authentication
- `pw` (string) - Password for authentication
- `performPOSSync` (boolean) - Whether to perform POS synchronization

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menusynchservice/syncstorenow?store=store001&user=admin&pw=password&performPOSSync=true"
```

---

### 22. Sync POS Offering
**Endpoint**: `GET /syncPosOffering`  
**Description**: Synchronizes POS offering data.

**Query Parameters**:
- `async` (boolean) - Perform asynchronous synchronization

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menusynchservice/syncPosOffering?async=true"
```

---

### 23. Check Menu Sync Progress
**Endpoint**: `GET /menusyncinprogress`  
**Description**: Checks if menu synchronization is currently in progress.

**Response**: `BooleanResult`  
**Example**:
```bash
curl -X GET "http://localhost:8080/rest/menusynchservice/menusyncinprogress"
```

---

## Response Objects

### MenuResult
```json
{
  "status": "SUCCESS",
  "errorMessage": null,
  "menu": {
    "categories": [...],
    "products": [...],
    "modifiers": [...]
  },
  "locale": "en-US",
  "storeName": "store001"
}
```

### BooleanResult
```json
{
  "status": "SUCCESS",
  "errorMessage": null,
  "result": true
}
```

### MenuItemsDescriptionsResult
```json
{
  "status": "SUCCESS",
  "errorMessage": null,
  "descriptions": [
    {
      "sku": "BURGER001",
      "name": "Classic Burger",
      "description": "Juicy beef patty with lettuce and tomato",
      "locale": "en-US"
    }
  ]
}
```

### SkuDetail
```json
{
  "sku": "BURGER001",
  "name": "Classic Burger",
  "price": 9.99,
  "available": true,
  "category": "Burgers",
  "allergens": ["gluten", "dairy"],
  "nutritionalInfo": {
    "calories": 520,
    "fat": 28,
    "carbs": 35,
    "protein": 25
  }
}
```

---

## Error Handling

All endpoints return structured error responses in case of failures:

```json
{
  "status": "ERROR",
  "errorMessage": "Detailed error description",
  "errorCode": "MENU_001",
  "timestamp": "2025-10-25T10:30:00Z"
}
```

## Authentication & Security

- All endpoints require proper authentication headers
- Rate limiting is applied to prevent abuse
- Input validation is performed on all parameters
- SQL injection protection is implemented

## Performance Considerations

- Use caching endpoints to pre-populate frequently accessed data
- Leverage menu_parts endpoint for optimal performance in high-traffic scenarios  
- Consider using async operations for bulk synchronization tasks
- Monitor cache hit ratios for optimal performance tuning