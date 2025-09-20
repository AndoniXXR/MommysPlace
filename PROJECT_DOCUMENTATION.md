<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [rule34-app-backend v1.0.0](#rule34-app-backend-v100)
  - [Modules](#modules)
- [App](#app)
  - [app](#app)
    - [Variables](#variables)
  - [Variables](#variables-1)
    - [Variable: default](#variable-default)
- [Config](#config)
  - [Environment](#environment)
    - [config/environment](#configenvironment)
    - [Functions](#functions)
    - [Variables](#variables-2)
- [Controllers](#controllers)
  - [Auth Controller](#auth-controller)
    - [controllers/AuthController](#controllersauthcontroller)
    - [Classes](#classes)
  - [Collections Controller](#collections-controller)
    - [controllers/CollectionsController](#controllerscollectionscontroller)
    - [Classes](#classes-1)
  - [Discovery Controller](#discovery-controller)
    - [controllers/DiscoveryController](#controllersdiscoverycontroller)
    - [Classes](#classes-2)
  - [Gallery Controller](#gallery-controller)
    - [controllers/GalleryController](#controllersgallerycontroller)
    - [Classes](#classes-3)
  - [Health Controller](#health-controller)
    - [controllers/HealthController](#controllershealthcontroller)
    - [Classes](#classes-4)
  - [Media Controller](#media-controller)
    - [controllers/MediaController](#controllersmediacontroller)
    - [Classes](#classes-5)
  - [Simple Bookmarks Controller](#simple-bookmarks-controller)
    - [controllers/SimpleBookmarksController](#controllerssimplebookmarkscontroller)
    - [Classes](#classes-6)
  - [Simple Bookmarks Controller Fixed](#simple-bookmarks-controller-fixed)
    - [controllers/SimpleBookmarksController\_fixed](#controllerssimplebookmarkscontroller%5C_fixed)
    - [Classes](#classes-7)
  - [Simple Bookmarks Controller Sqlite](#simple-bookmarks-controller-sqlite)
    - [controllers/SimpleBookmarksController\_sqlite](#controllerssimplebookmarkscontroller%5C_sqlite)
    - [Classes](#classes-8)
- [Database](#database)
  - [Database](#database-1)
    - [database/Database](#databasedatabase)
    - [Classes](#classes-9)
    - [Functions](#functions-1)
    - [Interfaces](#interfaces)
  - [Database SQ Lite Backup](#database-sq-lite-backup)
    - [database/Database\_SQLite\_backup](#databasedatabase%5C_sqlite%5C_backup)
    - [Classes](#classes-10)
    - [Functions](#functions-2)
    - [Interfaces](#interfaces-1)
- [Middleware](#middleware)
  - [Auth](#auth)
    - [middleware/auth](#middlewareauth)
    - [Functions](#functions-3)
  - [Cache](#cache)
    - [middleware/cache](#middlewarecache)
    - [Functions](#functions-4)
  - [Error Handler](#error-handler)
    - [middleware/errorHandler](#middlewareerrorhandler)
    - [Classes](#classes-11)
    - [Functions](#functions-5)
  - [Not Found](#not-found)
    - [middleware/notFound](#middlewarenotfound)
    - [Functions](#functions-6)
  - [Validate Request](#validate-request)
    - [middleware/validateRequest](#middlewarevalidaterequest)
    - [Functions](#functions-7)
- [Routes](#routes)
  - [Auth](#auth-1)
    - [routes/auth](#routesauth)
    - [Variables](#variables-3)
  - [Collections](#collections)
    - [routes/collections](#routescollections)
    - [Variables](#variables-4)
  - [Discovery](#discovery)
    - [routes/discovery](#routesdiscovery)
    - [Variables](#variables-5)
  - [Gallery](#gallery)
    - [routes/gallery](#routesgallery)
    - [Variables](#variables-6)
  - [Health](#health)
    - [routes/health](#routeshealth)
    - [Variables](#variables-7)
  - [Media](#media)
    - [routes/media](#routesmedia)
    - [Variables](#variables-8)
  - [Monitoring](#monitoring)
    - [routes/monitoring](#routesmonitoring)
    - [Variables](#variables-9)
  - [Simple Bookmarks](#simple-bookmarks)
    - [routes/simpleBookmarks](#routessimplebookmarks)
    - [Variables](#variables-10)
- [Services](#services)
  - [Cache Service](#cache-service)
    - [services/CacheService](#servicescacheservice)
    - [Classes](#classes-12)
    - [Functions](#functions-8)
    - [Interfaces](#interfaces-2)
  - [Circuit Breaker Service](#circuit-breaker-service)
    - [services/CircuitBreakerService](#servicescircuitbreakerservice)
    - [Classes](#classes-13)
    - [Interfaces](#interfaces-3)
    - [Variables](#variables-11)
  - [Discovery Service](#discovery-service)
    - [services/DiscoveryService](#servicesdiscoveryservice)
    - [Classes](#classes-14)
  - [Email Service](#email-service)
    - [services/EmailService](#servicesemailservice)
    - [Classes](#classes-15)
    - [Interfaces](#interfaces-4)
  - [Gallery Service](#gallery-service)
    - [services/GalleryService](#servicesgalleryservice)
    - [Classes](#classes-16)
  - [Media Service](#media-service)
    - [services/MediaService](#servicesmediaservice)
    - [Classes](#classes-17)
  - [Password Reset Service](#password-reset-service)
    - [services/PasswordResetService](#servicespasswordresetservice)
    - [Classes](#classes-18)
    - [Interfaces](#interfaces-5)
  - [Premium Service](#premium-service)
    - [services/PremiumService](#servicespremiumservice)
    - [Classes](#classes-19)
    - [Interfaces](#interfaces-6)
  - [Real Api Service](#real-api-service)
    - [services/RealApiService](#servicesrealapiservice)
    - [Classes](#classes-20)
    - [Variables](#variables-12)
  - [User Service](#user-service)
    - [services/UserService](#servicesuserservice)
    - [Classes](#classes-21)
    - [Interfaces](#interfaces-7)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->


<a name="readmemd"></a>

**rule34-app-backend v1.0.0**

***

# rule34-app-backend v1.0.0

## Modules

- [app](#appreadmemd)
- [config/environment](#configenvironmentreadmemd)
- [controllers/AuthController](#controllersauthcontrollerreadmemd)
- [controllers/CollectionsController](#controllerscollectionscontrollerreadmemd)
- [controllers/DiscoveryController](#controllersdiscoverycontrollerreadmemd)
- [controllers/GalleryController](#controllersgallerycontrollerreadmemd)
- [controllers/HealthController](#controllershealthcontrollerreadmemd)
- [controllers/MediaController](#controllersmediacontrollerreadmemd)
- [controllers/SimpleBookmarksController](#controllerssimplebookmarkscontrollerreadmemd)
- [controllers/SimpleBookmarksController\_fixed](#controllerssimplebookmarkscontroller_fixedreadmemd)
- [controllers/SimpleBookmarksController\_sqlite](#controllerssimplebookmarkscontroller_sqlitereadmemd)
- [database/Database](#databasedatabasereadmemd)
- [database/Database\_SQLite\_backup](#databasedatabase_sqlite_backupreadmemd)
- [middleware/auth](#middlewareauthreadmemd)
- [middleware/cache](#middlewarecachereadmemd)
- [middleware/errorHandler](#middlewareerrorhandlerreadmemd)
- [middleware/notFound](#middlewarenotfoundreadmemd)
- [middleware/validateRequest](#middlewarevalidaterequestreadmemd)
- [routes/auth](#routesauthreadmemd)
- [routes/collections](#routescollectionsreadmemd)
- [routes/discovery](#routesdiscoveryreadmemd)
- [routes/gallery](#routesgalleryreadmemd)
- [routes/health](#routeshealthreadmemd)
- [routes/media](#routesmediareadmemd)
- [routes/monitoring](#routesmonitoringreadmemd)
- [routes/simpleBookmarks](#routessimplebookmarksreadmemd)
- [services/CacheService](#servicescacheservicereadmemd)
- [services/CircuitBreakerService](#servicescircuitbreakerservicereadmemd)
- [services/DiscoveryService](#servicesdiscoveryservicereadmemd)
- [services/EmailService](#servicesemailservicereadmemd)
- [services/GalleryService](#servicesgalleryservicereadmemd)
- [services/MediaService](#servicesmediaservicereadmemd)
- [services/PasswordResetService](#servicespasswordresetservicereadmemd)
- [services/PremiumService](#servicespremiumservicereadmemd)
- [services/RealApiService](#servicesrealapiservicereadmemd)
- [services/UserService](#servicesuserservicereadmemd)

# App


<a name="appreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / app

## app

### Variables

- [default](#appvariablesdefaultmd)

## Variables


<a name="appvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [app](#appreadmemd) / default

### Variable: default

> `const` **default**: `Express`

Defined in: [app.ts:26](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/app.ts#L26)

# Config

## Environment


<a name="configenvironmentreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / config/environment

### config/environment

#### Variables

- [config](#configenvironmentvariablesconfigmd)
- [isDev](#configenvironmentvariablesisdevmd)
- [isProd](#configenvironmentvariablesisprodmd)
- [isTestEnv](#configenvironmentvariablesistestenvmd)

#### Functions

- [validateConfig](#configenvironmentfunctionsvalidateconfigmd)
- [getApiUrl](#configenvironmentfunctionsgetapiurlmd)

### Functions


<a name="configenvironmentfunctionsgetapiurlmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [config/environment](#configenvironmentreadmemd) / getApiUrl

#### Function: getApiUrl()

> **getApiUrl**(`path`): `string`

Defined in: [config/environment.ts:232](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/config/environment.ts#L232)

##### Parameters

###### path

`string` = `''`

##### Returns

`string`


<a name="configenvironmentfunctionsvalidateconfigmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [config/environment](#configenvironmentreadmemd) / validateConfig

#### Function: validateConfig()

> **validateConfig**(): `boolean`

Defined in: [config/environment.ts:202](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/config/environment.ts#L202)

##### Returns

`boolean`

### Variables


<a name="configenvironmentvariablesconfigmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [config/environment](#configenvironmentreadmemd) / config

#### Variable: config

> `const` **config**: `Config`

Defined in: [config/environment.ts:104](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/config/environment.ts#L104)


<a name="configenvironmentvariablesisdevmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [config/environment](#configenvironmentreadmemd) / isDev

#### Variable: isDev

> `const` **isDev**: `boolean` = `isDevelopment`

Defined in: [config/environment.ts:237](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/config/environment.ts#L237)


<a name="configenvironmentvariablesisprodmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [config/environment](#configenvironmentreadmemd) / isProd

#### Variable: isProd

> `const` **isProd**: `boolean` = `isProduction`

Defined in: [config/environment.ts:238](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/config/environment.ts#L238)


<a name="configenvironmentvariablesistestenvmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [config/environment](#configenvironmentreadmemd) / isTestEnv

#### Variable: isTestEnv

> `const` **isTestEnv**: `boolean` = `isTest`

Defined in: [config/environment.ts:239](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/config/environment.ts#L239)

# Controllers

## Auth Controller


<a name="controllersauthcontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/AuthController

### controllers/AuthController

#### Classes

- [AuthController](#controllersauthcontrollerclassesauthcontrollermd)

### Classes


<a name="controllersauthcontrollerclassesauthcontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/AuthController](#controllersauthcontrollerreadmemd) / AuthController

#### Class: AuthController

Defined in: [controllers/AuthController.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L8)

##### Constructors

###### Constructor

> **new AuthController**(): `AuthController`

####### Returns

`AuthController`

##### Methods

###### register()

> **register**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L13)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### login()

> **login**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:104](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L104)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### refreshTokens()

> **refreshTokens**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:179](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L179)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### logout()

> **logout**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:209](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L209)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getProfile()

> **getProfile**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:239](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L239)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### updateProfile()

> **updateProfile**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:265](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L265)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### changePassword()

> **changePassword**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:294](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L294)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### deleteAccount()

> **deleteAccount**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:341](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L341)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### forgotPassword()

> **forgotPassword**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:385](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L385)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### verifyResetToken()

> **verifyResetToken**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:426](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L426)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### resetPassword()

> **resetPassword**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/AuthController.ts:456](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/AuthController.ts#L456)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Collections Controller


<a name="controllerscollectionscontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/CollectionsController

### controllers/CollectionsController

#### Classes

- [CollectionsController](#controllerscollectionscontrollerclassescollectionscontrollermd)

### Classes


<a name="controllerscollectionscontrollerclassescollectionscontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/CollectionsController](#controllerscollectionscontrollerreadmemd) / CollectionsController

#### Class: CollectionsController

Defined in: [controllers/CollectionsController.ts:47](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L47)

##### Constructors

###### Constructor

> **new CollectionsController**(): `CollectionsController`

####### Returns

`CollectionsController`

##### Methods

###### getUserCollections()

> **getUserCollections**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:53](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L53)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### createCollection()

> **createCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:292](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L292)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getCollection()

> **getCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:350](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L350)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### updateCollection()

> **updateCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:451](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L451)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### deleteCollection()

> **deleteCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:529](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L529)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### addToCollection()

> **addToCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:570](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L570)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### removeFromCollection()

> **removeFromCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/CollectionsController.ts:772](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/CollectionsController.ts#L772)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Discovery Controller


<a name="controllersdiscoverycontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/DiscoveryController

### controllers/DiscoveryController

#### Classes

- [DiscoveryController](#controllersdiscoverycontrollerclassesdiscoverycontrollermd)

### Classes


<a name="controllersdiscoverycontrollerclassesdiscoverycontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/DiscoveryController](#controllersdiscoverycontrollerreadmemd) / DiscoveryController

#### Class: DiscoveryController

Defined in: [controllers/DiscoveryController.ts:12](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/DiscoveryController.ts#L12)

##### Constructors

###### Constructor

> **new DiscoveryController**(): `DiscoveryController`

Defined in: [controllers/DiscoveryController.ts:15](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/DiscoveryController.ts#L15)

####### Returns

`DiscoveryController`

##### Methods

###### searchTags()

> **searchTags**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/DiscoveryController.ts:23](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/DiscoveryController.ts#L23)

Search tags with intelligent suggestions
Creative approach to tag discovery

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getSuggestions()

> **getSuggestions**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/DiscoveryController.ts:65](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/DiscoveryController.ts#L65)

Get smart suggestions based on context
Personalized discovery experience

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### exploreCategories()

> **exploreCategories**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/DiscoveryController.ts:106](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/DiscoveryController.ts#L106)

Explore content categories and themes
Deep content categorization

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getAutocomplete()

> **getAutocomplete**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/DiscoveryController.ts:148](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/DiscoveryController.ts#L148)

Advanced autocomplete with context awareness
Smart completion predictions

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Gallery Controller


<a name="controllersgallerycontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/GalleryController

### controllers/GalleryController

#### Classes

- [GalleryController](#controllersgallerycontrollerclassesgallerycontrollermd)

### Classes


<a name="controllersgallerycontrollerclassesgallerycontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/GalleryController](#controllersgallerycontrollerreadmemd) / GalleryController

#### Class: GalleryController

Defined in: [controllers/GalleryController.ts:12](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L12)

##### Constructors

###### Constructor

> **new GalleryController**(): `GalleryController`

Defined in: [controllers/GalleryController.ts:15](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L15)

####### Returns

`GalleryController`

##### Methods

###### getFeed()

> **getFeed**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:23](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L23)

Get content feed from gallery source
Creative naming: "feed" instead of "posts"

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### discoverContent()

> **discoverContent**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:190](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L190)

Discover trending or featured content
Creative approach to content discovery

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getSpotlight()

> **getSpotlight**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:230](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L230)

Get spotlight on specific content item
Creative naming: "spotlight" instead of "getById"

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getRandomPicks()

> **getRandomPicks**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:274](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L274)

Get random content picks
Fun approach to random content

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getAvailableSources()

> **getAvailableSources**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:313](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L313)

Get available gallery sources

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getSourceStats()

> **getSourceStats**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:338](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L338)

Get source statistics and metadata

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### downloadFile()

> **downloadFile**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/GalleryController.ts:365](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/GalleryController.ts#L365)

Download file proxy to bypass CORS restrictions

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Health Controller


<a name="controllershealthcontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/HealthController

### controllers/HealthController

#### Classes

- [HealthController](#controllershealthcontrollerclasseshealthcontrollermd)

### Classes


<a name="controllershealthcontrollerclasseshealthcontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/HealthController](#controllershealthcontrollerreadmemd) / HealthController

#### Class: HealthController

Defined in: [controllers/HealthController.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/HealthController.ts#L5)

##### Constructors

###### Constructor

> **new HealthController**(): `HealthController`

####### Returns

`HealthController`

##### Methods

###### getHealth()

> **getHealth**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/HealthController.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/HealthController.ts#L6)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getStatus()

> **getStatus**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/HealthController.ts:34](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/HealthController.ts#L34)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getMetrics()

> **getMetrics**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/HealthController.ts:53](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/HealthController.ts#L53)

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Media Controller


<a name="controllersmediacontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/MediaController

### controllers/MediaController

#### Classes

- [MediaController](#controllersmediacontrollerclassesmediacontrollermd)

### Classes


<a name="controllersmediacontrollerclassesmediacontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/MediaController](#controllersmediacontrollerreadmemd) / MediaController

#### Class: MediaController

Defined in: [controllers/MediaController.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L11)

##### Constructors

###### Constructor

> **new MediaController**(): `MediaController`

Defined in: [controllers/MediaController.ts:14](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L14)

####### Returns

`MediaController`

##### Methods

###### getShowcase()

> **getShowcase**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/MediaController.ts:22](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L22)

Get media showcase - detailed view of content item
Creative naming: "showcase" instead of "getById"

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### getVariants()

> **getVariants**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/MediaController.ts:66](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L66)

Get media variants - different resolutions/formats
Creative approach to media format management

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### downloadMedia()

> **downloadMedia**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/MediaController.ts:106](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L106)

Download media with tracking
Responsible download management

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### reportContent()

> **reportContent**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/MediaController.ts:153](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L153)

Report content issues
Community moderation system

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### addToCollection()

> **addToCollection**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/MediaController.ts:188](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/MediaController.ts#L188)

Add media to favorites/collections
Personal curation system

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Simple Bookmarks Controller


<a name="controllerssimplebookmarkscontrollerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/SimpleBookmarksController

### controllers/SimpleBookmarksController

#### Classes

- [SimpleBookmarksController](#controllerssimplebookmarkscontrollerclassessimplebookmarkscontrollermd)

### Classes


<a name="controllerssimplebookmarkscontrollerclassessimplebookmarkscontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/SimpleBookmarksController](#controllerssimplebookmarkscontrollerreadmemd) / SimpleBookmarksController

#### Class: SimpleBookmarksController

Defined in: [controllers/SimpleBookmarksController.ts:25](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController.ts#L25)

##### Constructors

###### Constructor

> **new SimpleBookmarksController**(): `SimpleBookmarksController`

####### Returns

`SimpleBookmarksController`

##### Methods

###### getUserBookmarks()

> **getUserBookmarks**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController.ts:34](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController.ts#L34)

GET /api/bookmarks/:userId
Obtener todos los bookmarks de un usuario usando collections + collection_items

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### addBookmark()

> **addBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController.ts:155](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController.ts#L155)

POST /api/bookmarks
Agregar un nuevo bookmark usando collections + collection_items

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### removeBookmark()

> **removeBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController.ts:421](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController.ts#L421)

DELETE /api/bookmarks/:userId/:postId/:sourceApi
Eliminar un bookmark específico

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### checkBookmark()

> **checkBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController.ts:504](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController.ts#L504)

GET /api/bookmarks/:userId/check/:postId/:sourceApi
Verificar si un post específico está en bookmarks

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Simple Bookmarks Controller Fixed


<a name="controllerssimplebookmarkscontroller_fixedreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/SimpleBookmarksController\_fixed

### controllers/SimpleBookmarksController\_fixed

#### Classes

- [SimpleBookmarksController](#controllerssimplebookmarkscontroller_fixedclassessimplebookmarkscontrollermd)

### Classes


<a name="controllerssimplebookmarkscontroller_fixedclassessimplebookmarkscontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/SimpleBookmarksController\_fixed](#controllerssimplebookmarkscontroller_fixedreadmemd) / SimpleBookmarksController

#### Class: SimpleBookmarksController

Defined in: [controllers/SimpleBookmarksController\_fixed.ts:14](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_fixed.ts#L14)

##### Constructors

###### Constructor

> **new SimpleBookmarksController**(): `SimpleBookmarksController`

####### Returns

`SimpleBookmarksController`

##### Methods

###### getUserBookmarks()

> **getUserBookmarks**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_fixed.ts:23](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_fixed.ts#L23)

GET /api/bookmarks/:userId
Obtener todos los bookmarks de un usuario - SIN CACHE

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### addBookmark()

> **addBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_fixed.ts:79](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_fixed.ts#L79)

POST /api/bookmarks
Agregar un nuevo bookmark - DIRECTO A BASE DE DATOS

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### removeBookmark()

> **removeBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_fixed.ts:152](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_fixed.ts#L152)

DELETE /api/bookmarks/:userId/:postId/:sourceApi
Eliminar un bookmark específico - DIRECTO A BASE DE DATOS

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### checkBookmark()

> **checkBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_fixed.ts:206](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_fixed.ts#L206)

GET /api/bookmarks/:userId/check/:postId/:sourceApi
Verificar si un post específico está en bookmarks

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

## Simple Bookmarks Controller Sqlite


<a name="controllerssimplebookmarkscontroller_sqlitereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / controllers/SimpleBookmarksController\_sqlite

### controllers/SimpleBookmarksController\_sqlite

#### Classes

- [SimpleBookmarksController](#controllerssimplebookmarkscontroller_sqliteclassessimplebookmarkscontrollermd)

### Classes


<a name="controllerssimplebookmarkscontroller_sqliteclassessimplebookmarkscontrollermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [controllers/SimpleBookmarksController\_sqlite](#controllerssimplebookmarkscontroller_sqlitereadmemd) / SimpleBookmarksController

#### Class: SimpleBookmarksController

Defined in: [controllers/SimpleBookmarksController\_sqlite.ts:14](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_sqlite.ts#L14)

##### Constructors

###### Constructor

> **new SimpleBookmarksController**(): `SimpleBookmarksController`

####### Returns

`SimpleBookmarksController`

##### Methods

###### getUserBookmarks()

> **getUserBookmarks**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_sqlite.ts:23](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_sqlite.ts#L23)

GET /api/bookmarks/:userId
Obtener todos los bookmarks de un usuario - SIN CACHE

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### addBookmark()

> **addBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_sqlite.ts:79](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_sqlite.ts#L79)

POST /api/bookmarks
Agregar un nuevo bookmark - DIRECTO A BASE DE DATOS

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### removeBookmark()

> **removeBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_sqlite.ts:152](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_sqlite.ts#L152)

DELETE /api/bookmarks/:userId/:postId/:sourceApi
Eliminar un bookmark específico - DIRECTO A BASE DE DATOS

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

***

###### checkBookmark()

> **checkBookmark**(`req`, `res`): `Promise`\<`void`\>

Defined in: [controllers/SimpleBookmarksController\_sqlite.ts:206](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/controllers/SimpleBookmarksController_sqlite.ts#L206)

GET /api/bookmarks/:userId/check/:postId/:sourceApi
Verificar si un post específico está en bookmarks

####### Parameters

######## req

`Request`

######## res

`Response`

####### Returns

`Promise`\<`void`\>

# Database

## Database


<a name="databasedatabasereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / database/Database

### database/Database

#### Classes

- [Database](#databasedatabaseclassesdatabasemd)

#### Interfaces

- [DatabaseConfig](#databasedatabaseinterfacesdatabaseconfigmd)

#### Functions

- [getDatabase](#databasedatabasefunctionsgetdatabasemd)
- [initializeDatabase](#databasedatabasefunctionsinitializedatabasemd)

### Classes


<a name="databasedatabaseclassesdatabasemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database](#databasedatabasereadmemd) / Database

#### Class: Database

Defined in: [database/Database.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L13)

##### Constructors

###### Constructor

> **new Database**(`config`): `Database`

Defined in: [database/Database.ts:17](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L17)

####### Parameters

######## config

[`DatabaseConfig`](#databasedatabaseinterfacesdatabaseconfigmd)

####### Returns

`Database`

##### Methods

###### connect()

> **connect**(): `Promise`\<`void`\>

Defined in: [database/Database.ts:21](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L21)

####### Returns

`Promise`\<`void`\>

***

###### initialize()

> **initialize**(): `Promise`\<`void`\>

Defined in: [database/Database.ts:47](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L47)

####### Returns

`Promise`\<`void`\>

***

###### run()

> **run**(`query`, `params`): `Promise`\<`ResultSetHeader`\>

Defined in: [database/Database.ts:79](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L79)

####### Parameters

######## query

`string`

######## params

`any`[] = `[]`

####### Returns

`Promise`\<`ResultSetHeader`\>

***

###### get()

> **get**\<`T`\>(`query`, `params`): `Promise`\<`T`\>

Defined in: [database/Database.ts:86](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L86)

####### Type Parameters

######## T

`T`

####### Parameters

######## query

`string`

######## params

`any`[] = `[]`

####### Returns

`Promise`\<`T`\>

***

###### all()

> **all**\<`T`\>(`query`, `params`): `Promise`\<`T`[]\>

Defined in: [database/Database.ts:93](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L93)

####### Type Parameters

######## T

`T`

####### Parameters

######## query

`string`

######## params

`any`[] = `[]`

####### Returns

`Promise`\<`T`[]\>

***

###### close()

> **close**(): `Promise`\<`void`\>

Defined in: [database/Database.ts:100](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L100)

####### Returns

`Promise`\<`void`\>

***

###### transaction()

> **transaction**\<`T`\>(`callback`): `Promise`\<`T`\>

Defined in: [database/Database.ts:108](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L108)

####### Type Parameters

######## T

`T`

####### Parameters

######## callback

(`connection`) => `Promise`\<`T`\>

####### Returns

`Promise`\<`T`\>

***

###### cleanExpired()

> **cleanExpired**(): `Promise`\<`void`\>

Defined in: [database/Database.ts:126](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L126)

####### Returns

`Promise`\<`void`\>

***

###### getStats()

> **getStats**(): `Promise`\<`any`\>

Defined in: [database/Database.ts:134](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L134)

####### Returns

`Promise`\<`any`\>

### Functions


<a name="databasedatabasefunctionsgetdatabasemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database](#databasedatabasereadmemd) / getDatabase

#### Function: getDatabase()

> **getDatabase**(): [`Database`](#databasedatabaseclassesdatabasemd)

Defined in: [database/Database.ts:149](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L149)

##### Returns

[`Database`](#databasedatabaseclassesdatabasemd)


<a name="databasedatabasefunctionsinitializedatabasemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database](#databasedatabasereadmemd) / initializeDatabase

#### Function: initializeDatabase()

> **initializeDatabase**(): `Promise`\<`void`\>

Defined in: [database/Database.ts:163](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L163)

##### Returns

`Promise`\<`void`\>

### Interfaces


<a name="databasedatabaseinterfacesdatabaseconfigmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database](#databasedatabasereadmemd) / DatabaseConfig

#### Interface: DatabaseConfig

Defined in: [database/Database.ts:4](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L4)

##### Properties

###### host

> **host**: `string`

Defined in: [database/Database.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L5)

***

###### port

> **port**: `number`

Defined in: [database/Database.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L6)

***

###### database

> **database**: `string`

Defined in: [database/Database.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L7)

***

###### user

> **user**: `string`

Defined in: [database/Database.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L8)

***

###### password

> **password**: `string`

Defined in: [database/Database.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L9)

***

###### verbose?

> `optional` **verbose**: `boolean`

Defined in: [database/Database.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database.ts#L10)

## Database SQ Lite Backup


<a name="databasedatabase_sqlite_backupreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / database/Database\_SQLite\_backup

### database/Database\_SQLite\_backup

#### Classes

- [Database](#databasedatabase_sqlite_backupclassesdatabasemd)

#### Interfaces

- [DatabaseConfig](#databasedatabase_sqlite_backupinterfacesdatabaseconfigmd)

#### Functions

- [getDatabase](#databasedatabase_sqlite_backupfunctionsgetdatabasemd)
- [initializeDatabase](#databasedatabase_sqlite_backupfunctionsinitializedatabasemd)

### Classes


<a name="databasedatabase_sqlite_backupclassesdatabasemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database\_SQLite\_backup](#databasedatabase_sqlite_backupreadmemd) / Database

#### Class: Database

Defined in: [database/Database\_SQLite\_backup.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L11)

##### Constructors

###### Constructor

> **new Database**(`config`): `Database`

Defined in: [database/Database\_SQLite\_backup.ts:15](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L15)

####### Parameters

######## config

[`DatabaseConfig`](#databasedatabase_sqlite_backupinterfacesdatabaseconfigmd)

####### Returns

`Database`

##### Methods

###### connect()

> **connect**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:22](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L22)

####### Returns

`Promise`\<`void`\>

***

###### initialize()

> **initialize**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:41](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L41)

####### Returns

`Promise`\<`void`\>

***

###### run()

> **run**(`sql`, `params`): `Promise`\<`RunResult`\>

Defined in: [database/Database\_SQLite\_backup.ts:173](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L173)

####### Parameters

######## sql

`string`

######## params

`any`[] = `[]`

####### Returns

`Promise`\<`RunResult`\>

***

###### get()

> **get**\<`T`\>(`sql`, `params`): `Promise`\<`T`\>

Defined in: [database/Database\_SQLite\_backup.ts:184](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L184)

####### Type Parameters

######## T

`T` = `any`

####### Parameters

######## sql

`string`

######## params

`any`[] = `[]`

####### Returns

`Promise`\<`T`\>

***

###### all()

> **all**\<`T`\>(`sql`, `params`): `Promise`\<`T`[]\>

Defined in: [database/Database\_SQLite\_backup.ts:195](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L195)

####### Type Parameters

######## T

`T` = `any`

####### Parameters

######## sql

`string`

######## params

`any`[] = `[]`

####### Returns

`Promise`\<`T`[]\>

***

###### transaction()

> **transaction**\<`T`\>(`callback`): `Promise`\<`T`\>

Defined in: [database/Database\_SQLite\_backup.ts:206](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L206)

####### Type Parameters

######## T

`T`

####### Parameters

######## callback

() => `Promise`\<`T`\>

####### Returns

`Promise`\<`T`\>

***

###### runMigrations()

> **runMigrations**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:221](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L221)

####### Returns

`Promise`\<`void`\>

***

###### close()

> **close**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:303](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L303)

####### Returns

`Promise`\<`void`\>

***

###### cacheMedia()

> **cacheMedia**(`source`, `originalId`, `data`, `ttl`): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:319](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L319)

####### Parameters

######## source

`string`

######## originalId

`string`

######## data

`any`

######## ttl

`number` = `3600`

####### Returns

`Promise`\<`void`\>

***

###### getCachedMedia()

> **getCachedMedia**(`source`, `originalId`): `Promise`\<`any`\>

Defined in: [database/Database\_SQLite\_backup.ts:328](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L328)

####### Parameters

######## source

`string`

######## originalId

`string`

####### Returns

`Promise`\<`any`\>

***

###### cacheTag()

> **cacheTag**(`source`, `name`, `data`, `ttl`): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:337](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L337)

####### Parameters

######## source

`string`

######## name

`string`

######## data

`any`

######## ttl

`number` = `3600`

####### Returns

`Promise`\<`void`\>

***

###### getCachedTag()

> **getCachedTag**(`source`, `name`): `Promise`\<`any`\>

Defined in: [database/Database\_SQLite\_backup.ts:346](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L346)

####### Parameters

######## source

`string`

######## name

`string`

####### Returns

`Promise`\<`any`\>

***

###### cleanupDuplicateBookmarksCollections()

> **cleanupDuplicateBookmarksCollections**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:356](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L356)

####### Returns

`Promise`\<`void`\>

***

###### cleanExpired()

> **cleanExpired**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:430](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L430)

####### Returns

`Promise`\<`void`\>

### Functions


<a name="databasedatabase_sqlite_backupfunctionsgetdatabasemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database\_SQLite\_backup](#databasedatabase_sqlite_backupreadmemd) / getDatabase

#### Function: getDatabase()

> **getDatabase**(): [`Database`](#databasedatabase_sqlite_backupclassesdatabasemd)

Defined in: [database/Database\_SQLite\_backup.ts:440](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L440)

##### Returns

[`Database`](#databasedatabase_sqlite_backupclassesdatabasemd)


<a name="databasedatabase_sqlite_backupfunctionsinitializedatabasemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database\_SQLite\_backup](#databasedatabase_sqlite_backupreadmemd) / initializeDatabase

#### Function: initializeDatabase()

> **initializeDatabase**(): `Promise`\<`void`\>

Defined in: [database/Database\_SQLite\_backup.ts:450](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L450)

##### Returns

`Promise`\<`void`\>

### Interfaces


<a name="databasedatabase_sqlite_backupinterfacesdatabaseconfigmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [database/Database\_SQLite\_backup](#databasedatabase_sqlite_backupreadmemd) / DatabaseConfig

#### Interface: DatabaseConfig

Defined in: [database/Database\_SQLite\_backup.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L6)

##### Properties

###### path

> **path**: `string`

Defined in: [database/Database\_SQLite\_backup.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L7)

***

###### verbose?

> `optional` **verbose**: `boolean`

Defined in: [database/Database\_SQLite\_backup.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/database/Database_SQLite_backup.ts#L8)

# Middleware

## Auth


<a name="middlewareauthreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / middleware/auth

### middleware/auth

#### Functions

- [authenticateToken](#middlewareauthfunctionsauthenticatetokenmd)
- [optionalAuth](#middlewareauthfunctionsoptionalauthmd)
- [requireOwnership](#middlewareauthfunctionsrequireownershipmd)

### Functions


<a name="middlewareauthfunctionsauthenticatetokenmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/auth](#middlewareauthreadmemd) / authenticateToken

#### Function: authenticateToken()

> **authenticateToken**(`req`, `res`, `next`): `Promise`\<`void`\>

Defined in: [middleware/auth.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/auth.ts#L13)

##### Parameters

###### req

`AuthRequest`

###### res

`Response`

###### next

`NextFunction`

##### Returns

`Promise`\<`void`\>


<a name="middlewareauthfunctionsoptionalauthmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/auth](#middlewareauthreadmemd) / optionalAuth

#### Function: optionalAuth()

> **optionalAuth**(`req`, `res`, `next`): `Promise`\<`void`\>

Defined in: [middleware/auth.ts:51](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/auth.ts#L51)

##### Parameters

###### req

`AuthRequest`

###### res

`Response`

###### next

`NextFunction`

##### Returns

`Promise`\<`void`\>


<a name="middlewareauthfunctionsrequireownershipmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/auth](#middlewareauthreadmemd) / requireOwnership

#### Function: requireOwnership()

> **requireOwnership**(`resourceUserIdField`): (`req`, `res`, `next`) => `Promise`\<`void`\>

Defined in: [middleware/auth.ts:73](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/auth.ts#L73)

##### Parameters

###### resourceUserIdField

`string` = `'userId'`

##### Returns

> (`req`, `res`, `next`): `Promise`\<`void`\>

###### Parameters

####### req

`AuthRequest`

####### res

`Response`

####### next

`NextFunction`

###### Returns

`Promise`\<`void`\>

## Cache


<a name="middlewarecachereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / middleware/cache

### middleware/cache

#### Functions

- [cacheMiddleware](#middlewarecachefunctionscachemiddlewaremd)
- [invalidateCache](#middlewarecachefunctionsinvalidatecachemd)
- [getCacheStats](#middlewarecachefunctionsgetcachestatsmd)
- [warmCache](#middlewarecachefunctionswarmcachemd)

### Functions


<a name="middlewarecachefunctionscachemiddlewaremd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/cache](#middlewarecachereadmemd) / cacheMiddleware

#### Function: cacheMiddleware()

> **cacheMiddleware**(`ttl`, `options`): (`req`, `res`, `next`) => `void`

Defined in: [middleware/cache.ts:21](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/cache.ts#L21)

##### Parameters

###### ttl

`number` = `300`

###### options

`CacheOptions` = `{}`

##### Returns

> (`req`, `res`, `next`): `void`

###### Parameters

####### req

`Request`

####### res

`Response`

####### next

`NextFunction`

###### Returns

`void`


<a name="middlewarecachefunctionsgetcachestatsmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/cache](#middlewarecachereadmemd) / getCacheStats

#### Function: getCacheStats()

> **getCacheStats**(): `object`

Defined in: [middleware/cache.ts:140](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/cache.ts#L140)

##### Returns

`object`

###### keys

> **keys**: `number` = `stats.keys`

###### hits

> **hits**: `number` = `stats.hits`

###### misses

> **misses**: `number` = `stats.misses`

###### hitRate

> **hitRate**: `number`

###### memory

> **memory**: `MemoryUsage`

###### uptime

> **uptime**: `number`


<a name="middlewarecachefunctionsinvalidatecachemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/cache](#middlewarecachereadmemd) / invalidateCache

#### Function: invalidateCache()

> **invalidateCache**(`pattern?`): `number`

Defined in: [middleware/cache.ts:127](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/cache.ts#L127)

##### Parameters

###### pattern?

`string`

##### Returns

`number`


<a name="middlewarecachefunctionswarmcachemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/cache](#middlewarecachereadmemd) / warmCache

#### Function: warmCache()

> **warmCache**(`routes`): `Promise`\<`void`\>

Defined in: [middleware/cache.ts:152](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/cache.ts#L152)

##### Parameters

###### routes

`object`[]

##### Returns

`Promise`\<`void`\>

## Error Handler


<a name="middlewareerrorhandlerreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / middleware/errorHandler

### middleware/errorHandler

#### Classes

- [AppError](#middlewareerrorhandlerclassesapperrormd)

#### Functions

- [errorHandler](#middlewareerrorhandlerfunctionserrorhandlermd)
- [notFoundHandler](#middlewareerrorhandlerfunctionsnotfoundhandlermd)
- [asyncHandler](#middlewareerrorhandlerfunctionsasynchandlermd)
- [createError](#middlewareerrorhandlerfunctionscreateerrormd)

### Classes


<a name="middlewareerrorhandlerclassesapperrormd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/errorHandler](#middlewareerrorhandlerreadmemd) / AppError

#### Class: AppError

Defined in: [middleware/errorHandler.ts:120](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L120)

##### Extends

- `Error`

##### Constructors

###### Constructor

> **new AppError**(`message`, `statusCode`, `code?`): `AppError`

Defined in: [middleware/errorHandler.ts:125](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L125)

####### Parameters

######## message

`string`

######## statusCode

`number` = `500`

######## code?

`string`

####### Returns

`AppError`

####### Overrides

`Error.constructor`

##### Properties

###### statusCode

> `readonly` **statusCode**: `number`

Defined in: [middleware/errorHandler.ts:121](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L121)

***

###### isOperational

> `readonly` **isOperational**: `boolean`

Defined in: [middleware/errorHandler.ts:122](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L122)

***

###### code?

> `readonly` `optional` **code**: `string`

Defined in: [middleware/errorHandler.ts:123](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L123)

### Functions


<a name="middlewareerrorhandlerfunctionsasynchandlermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/errorHandler](#middlewareerrorhandlerreadmemd) / asyncHandler

#### Function: asyncHandler()

> **asyncHandler**(`fn`): (`req`, `res`, `next`) => `void`

Defined in: [middleware/errorHandler.ts:114](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L114)

##### Parameters

###### fn

`Function`

##### Returns

> (`req`, `res`, `next`): `void`

###### Parameters

####### req

`Request`

####### res

`Response`

####### next

`NextFunction`

###### Returns

`void`


<a name="middlewareerrorhandlerfunctionscreateerrormd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/errorHandler](#middlewareerrorhandlerreadmemd) / createError

#### Function: createError()

> **createError**(`message`, `statusCode`, `code?`): [`AppError`](#middlewareerrorhandlerclassesapperrormd)

Defined in: [middleware/errorHandler.ts:135](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L135)

##### Parameters

###### message

`string`

###### statusCode

`number` = `500`

###### code?

`string`

##### Returns

[`AppError`](#middlewareerrorhandlerclassesapperrormd)


<a name="middlewareerrorhandlerfunctionserrorhandlermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/errorHandler](#middlewareerrorhandlerreadmemd) / errorHandler

#### Function: errorHandler()

> **errorHandler**(`error`, `req`, `res`, `next`): `void`

Defined in: [middleware/errorHandler.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L10)

##### Parameters

###### error

`CustomError`

###### req

`Request`

###### res

`Response`

###### next

`NextFunction`

##### Returns

`void`


<a name="middlewareerrorhandlerfunctionsnotfoundhandlermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/errorHandler](#middlewareerrorhandlerreadmemd) / notFoundHandler

#### Function: notFoundHandler()

> **notFoundHandler**(`req`, `res`): `void`

Defined in: [middleware/errorHandler.ts:92](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/errorHandler.ts#L92)

##### Parameters

###### req

`Request`

###### res

`Response`

##### Returns

`void`

## Not Found


<a name="middlewarenotfoundreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / middleware/notFound

### middleware/notFound

#### Functions

- [notFoundHandler](#middlewarenotfoundfunctionsnotfoundhandlermd)

### Functions


<a name="middlewarenotfoundfunctionsnotfoundhandlermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/notFound](#middlewarenotfoundreadmemd) / notFoundHandler

#### Function: notFoundHandler()

> **notFoundHandler**(`req`, `res`): `void`

Defined in: [middleware/notFound.ts:4](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/notFound.ts#L4)

##### Parameters

###### req

`Request`

###### res

`Response`

##### Returns

`void`

## Validate Request


<a name="middlewarevalidaterequestreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / middleware/validateRequest

### middleware/validateRequest

#### Functions

- [validateRequest](#middlewarevalidaterequestfunctionsvalidaterequestmd)

### Functions


<a name="middlewarevalidaterequestfunctionsvalidaterequestmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [middleware/validateRequest](#middlewarevalidaterequestreadmemd) / validateRequest

#### Function: validateRequest()

> **validateRequest**(`req`, `res`, `next`): `void`

Defined in: [middleware/validateRequest.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/middleware/validateRequest.ts#L5)

##### Parameters

###### req

`Request`

###### res

`Response`

###### next

`NextFunction`

##### Returns

`void`

# Routes

## Auth


<a name="routesauthreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/auth

### routes/auth

#### Variables

- [default](#routesauthvariablesdefaultmd)

### Variables


<a name="routesauthvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/auth](#routesauthreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/auth.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/auth.ts#L6)

## Collections


<a name="routescollectionsreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/collections

### routes/collections

#### Variables

- [default](#routescollectionsvariablesdefaultmd)

### Variables


<a name="routescollectionsvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/collections](#routescollectionsreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/collections.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/collections.ts#L9)

## Discovery


<a name="routesdiscoveryreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/discovery

### routes/discovery

#### Variables

- [default](#routesdiscoveryvariablesdefaultmd)

### Variables


<a name="routesdiscoveryvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/discovery](#routesdiscoveryreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/discovery.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/discovery.ts#L10)

## Gallery


<a name="routesgalleryreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/gallery

### routes/gallery

#### Variables

- [default](#routesgalleryvariablesdefaultmd)

### Variables


<a name="routesgalleryvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/gallery](#routesgalleryreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/gallery.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/gallery.ts#L10)

## Health


<a name="routeshealthreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/health

### routes/health

#### Variables

- [default](#routeshealthvariablesdefaultmd)

### Variables


<a name="routeshealthvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/health](#routeshealthreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/health.ts:4](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/health.ts#L4)

## Media


<a name="routesmediareadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/media

### routes/media

#### Variables

- [default](#routesmediavariablesdefaultmd)

### Variables


<a name="routesmediavariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/media](#routesmediareadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/media.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/media.ts#L7)

## Monitoring


<a name="routesmonitoringreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/monitoring

### routes/monitoring

#### Variables

- [default](#routesmonitoringvariablesdefaultmd)

### Variables


<a name="routesmonitoringvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/monitoring](#routesmonitoringreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/monitoring.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/monitoring.ts#L5)

## Simple Bookmarks


<a name="routessimplebookmarksreadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / routes/simpleBookmarks

### routes/simpleBookmarks

#### Variables

- [default](#routessimplebookmarksvariablesdefaultmd)

### Variables


<a name="routessimplebookmarksvariablesdefaultmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [routes/simpleBookmarks](#routessimplebookmarksreadmemd) / default

#### Variable: default

> `const` **default**: `Router`

Defined in: [routes/simpleBookmarks.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/routes/simpleBookmarks.ts#L6)

# Services

## Cache Service


<a name="servicescacheservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/CacheService

### services/CacheService

#### Classes

- [CacheService](#servicescacheserviceclassescacheservicemd)

#### Interfaces

- [CacheStats](#servicescacheserviceinterfacescachestatsmd)
- [CacheOptions](#servicescacheserviceinterfacescacheoptionsmd)

#### Functions

- [getCacheService](#servicescacheservicefunctionsgetcacheservicemd)

### Classes


<a name="servicescacheserviceclassescacheservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CacheService](#servicescacheservicereadmemd) / CacheService

#### Class: CacheService

Defined in: [services/CacheService.ts:28](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L28)

##### Constructors

###### Constructor

> **new CacheService**(): `CacheService`

Defined in: [services/CacheService.ts:40](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L40)

####### Returns

`CacheService`

##### Methods

###### get()

> **get**\<`T`\>(`key`, `options`): `Promise`\<`T`\>

Defined in: [services/CacheService.ts:53](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L53)

####### Type Parameters

######## T

`T`

####### Parameters

######## key

`string`

######## options

[`CacheOptions`](#servicescacheserviceinterfacescacheoptionsmd) = `{}`

####### Returns

`Promise`\<`T`\>

***

###### set()

> **set**\<`T`\>(`key`, `value`, `options`): `Promise`\<`void`\>

Defined in: [services/CacheService.ts:91](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L91)

####### Type Parameters

######## T

`T`

####### Parameters

######## key

`string`

######## value

`T`

######## options

[`CacheOptions`](#servicescacheserviceinterfacescacheoptionsmd) = `{}`

####### Returns

`Promise`\<`void`\>

***

###### delete()

> **delete**(`key`): `Promise`\<`void`\>

Defined in: [services/CacheService.ts:106](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L106)

####### Parameters

######## key

`string`

####### Returns

`Promise`\<`void`\>

***

###### deleteByPattern()

> **deleteByPattern**(`pattern`): `Promise`\<`number`\>

Defined in: [services/CacheService.ts:120](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L120)

####### Parameters

######## pattern

`string`

####### Returns

`Promise`\<`number`\>

***

###### deleteByTags()

> **deleteByTags**(`tags`): `Promise`\<`number`\>

Defined in: [services/CacheService.ts:146](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L146)

####### Parameters

######## tags

`string`[]

####### Returns

`Promise`\<`number`\>

***

###### clear()

> **clear**(): `Promise`\<`void`\>

Defined in: [services/CacheService.ts:167](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L167)

####### Returns

`Promise`\<`void`\>

***

###### getStats()

> **getStats**(): [`CacheStats`](#servicescacheserviceinterfacescachestatsmd)

Defined in: [services/CacheService.ts:179](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L179)

####### Returns

[`CacheStats`](#servicescacheserviceinterfacescachestatsmd)

***

###### warmCache()

> **warmCache**(`keys`): `Promise`\<`void`\>

Defined in: [services/CacheService.ts:204](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L204)

####### Parameters

######## keys

`object`[]

####### Returns

`Promise`\<`void`\>

***

###### getOrSet()

> **getOrSet**\<`T`\>(`key`, `generator`, `options`): `Promise`\<`T`\>

Defined in: [services/CacheService.ts:299](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L299)

####### Type Parameters

######## T

`T`

####### Parameters

######## key

`string`

######## generator

() => `Promise`\<`T`\>

######## options

[`CacheOptions`](#servicescacheserviceinterfacescacheoptionsmd) = `{}`

####### Returns

`Promise`\<`T`\>

***

###### mget()

> **mget**\<`T`\>(`keys`): `Promise`\<`Map`\<`string`, `T`\>\>

Defined in: [services/CacheService.ts:320](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L320)

####### Type Parameters

######## T

`T`

####### Parameters

######## keys

`string`[]

####### Returns

`Promise`\<`Map`\<`string`, `T`\>\>

***

###### mset()

> **mset**\<`T`\>(`entries`): `Promise`\<`void`\>

Defined in: [services/CacheService.ts:334](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L334)

####### Type Parameters

######## T

`T`

####### Parameters

######## entries

`object`[]

####### Returns

`Promise`\<`void`\>

### Functions


<a name="servicescacheservicefunctionsgetcacheservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CacheService](#servicescacheservicereadmemd) / getCacheService

#### Function: getCacheService()

> **getCacheService**(): [`CacheService`](#servicescacheserviceclassescacheservicemd)

Defined in: [services/CacheService.ts:345](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L345)

##### Returns

[`CacheService`](#servicescacheserviceclassescacheservicemd)

### Interfaces


<a name="servicescacheserviceinterfacescacheoptionsmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CacheService](#servicescacheservicereadmemd) / CacheOptions

#### Interface: CacheOptions

Defined in: [services/CacheService.ts:20](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L20)

##### Properties

###### ttl?

> `optional` **ttl**: `number`

Defined in: [services/CacheService.ts:21](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L21)

***

###### skipCache?

> `optional` **skipCache**: `boolean`

Defined in: [services/CacheService.ts:22](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L22)

***

###### refreshCache?

> `optional` **refreshCache**: `boolean`

Defined in: [services/CacheService.ts:23](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L23)

***

###### tags?

> `optional` **tags**: `string`[]

Defined in: [services/CacheService.ts:24](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L24)

***

###### priority?

> `optional` **priority**: `"low"` \| `"medium"` \| `"high"`

Defined in: [services/CacheService.ts:25](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L25)


<a name="servicescacheserviceinterfacescachestatsmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CacheService](#servicescacheservicereadmemd) / CacheStats

#### Interface: CacheStats

Defined in: [services/CacheService.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L5)

##### Properties

###### memoryHits

> **memoryHits**: `number`

Defined in: [services/CacheService.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L6)

***

###### memoryMisses

> **memoryMisses**: `number`

Defined in: [services/CacheService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L7)

***

###### databaseHits

> **databaseHits**: `number`

Defined in: [services/CacheService.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L8)

***

###### databaseMisses

> **databaseMisses**: `number`

Defined in: [services/CacheService.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L9)

***

###### hitRate

> **hitRate**: `number`

Defined in: [services/CacheService.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L10)

***

###### totalRequests

> **totalRequests**: `number`

Defined in: [services/CacheService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L11)

***

###### averageResponseTime

> **averageResponseTime**: `number`

Defined in: [services/CacheService.ts:12](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L12)

***

###### memoryUsage

> **memoryUsage**: `object`

Defined in: [services/CacheService.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CacheService.ts#L13)

####### used

> **used**: `number`

####### max

> **max**: `number`

####### percentage

> **percentage**: `number`

## Circuit Breaker Service


<a name="servicescircuitbreakerservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/CircuitBreakerService

### services/CircuitBreakerService

#### Classes

- [CircuitBreakerService](#servicescircuitbreakerserviceclassescircuitbreakerservicemd)

#### Interfaces

- [CircuitBreakerState](#servicescircuitbreakerserviceinterfacescircuitbreakerstatemd)
- [CircuitBreakerOptions](#servicescircuitbreakerserviceinterfacescircuitbreakeroptionsmd)

#### Variables

- [circuitBreaker](#servicescircuitbreakerservicevariablescircuitbreakermd)

### Classes


<a name="servicescircuitbreakerserviceclassescircuitbreakerservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CircuitBreakerService](#servicescircuitbreakerservicereadmemd) / CircuitBreakerService

#### Class: CircuitBreakerService

Defined in: [services/CircuitBreakerService.ts:16](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L16)

##### Constructors

###### Constructor

> **new CircuitBreakerService**(`options`): `CircuitBreakerService`

Defined in: [services/CircuitBreakerService.ts:20](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L20)

####### Parameters

######## options

`Partial`\<[`CircuitBreakerOptions`](#servicescircuitbreakerserviceinterfacescircuitbreakeroptionsmd)\> = `{}`

####### Returns

`CircuitBreakerService`

##### Methods

###### execute()

> **execute**\<`T`\>(`circuitName`, `operation`, `fallback?`): `Promise`\<`T`\>

Defined in: [services/CircuitBreakerService.ts:30](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L30)

####### Type Parameters

######## T

`T`

####### Parameters

######## circuitName

`string`

######## operation

() => `Promise`\<`T`\>

######## fallback?

() => `Promise`\<`T`\>

####### Returns

`Promise`\<`T`\>

***

###### getCircuitState()

> **getCircuitState**(`circuitName`): [`CircuitBreakerState`](#servicescircuitbreakerserviceinterfacescircuitbreakerstatemd)

Defined in: [services/CircuitBreakerService.ts:136](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L136)

####### Parameters

######## circuitName

`string`

####### Returns

[`CircuitBreakerState`](#servicescircuitbreakerserviceinterfacescircuitbreakerstatemd)

***

###### getAllCircuits()

> **getAllCircuits**(): `Record`\<`string`, [`CircuitBreakerState`](#servicescircuitbreakerserviceinterfacescircuitbreakerstatemd)\>

Defined in: [services/CircuitBreakerService.ts:141](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L141)

####### Returns

`Record`\<`string`, [`CircuitBreakerState`](#servicescircuitbreakerserviceinterfacescircuitbreakerstatemd)\>

***

###### resetCircuit()

> **resetCircuit**(`circuitName`): `boolean`

Defined in: [services/CircuitBreakerService.ts:150](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L150)

####### Parameters

######## circuitName

`string`

####### Returns

`boolean`

***

###### getStats()

> **getStats**(): `object`

Defined in: [services/CircuitBreakerService.ts:164](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L164)

####### Returns

`object`

######## totalCircuits

> **totalCircuits**: `number`

######## openCircuits

> **openCircuits**: `number`

######## halfOpenCircuits

> **halfOpenCircuits**: `number`

######## closedCircuits

> **closedCircuits**: `number`

### Interfaces


<a name="servicescircuitbreakerserviceinterfacescircuitbreakeroptionsmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CircuitBreakerService](#servicescircuitbreakerservicereadmemd) / CircuitBreakerOptions

#### Interface: CircuitBreakerOptions

Defined in: [services/CircuitBreakerService.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L9)

##### Properties

###### failureThreshold

> **failureThreshold**: `number`

Defined in: [services/CircuitBreakerService.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L10)

***

###### timeout

> **timeout**: `number`

Defined in: [services/CircuitBreakerService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L11)

***

###### resetTimeout

> **resetTimeout**: `number`

Defined in: [services/CircuitBreakerService.ts:12](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L12)

***

###### successThreshold

> **successThreshold**: `number`

Defined in: [services/CircuitBreakerService.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L13)


<a name="servicescircuitbreakerserviceinterfacescircuitbreakerstatemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CircuitBreakerService](#servicescircuitbreakerservicereadmemd) / CircuitBreakerState

#### Interface: CircuitBreakerState

Defined in: [services/CircuitBreakerService.ts:1](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L1)

##### Properties

###### state

> **state**: `"CLOSED"` \| `"OPEN"` \| `"HALF_OPEN"`

Defined in: [services/CircuitBreakerService.ts:2](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L2)

***

###### failures

> **failures**: `number`

Defined in: [services/CircuitBreakerService.ts:3](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L3)

***

###### lastFailureTime?

> `optional` **lastFailureTime**: `number`

Defined in: [services/CircuitBreakerService.ts:4](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L4)

***

###### successCount

> **successCount**: `number`

Defined in: [services/CircuitBreakerService.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L5)

***

###### totalRequests

> **totalRequests**: `number`

Defined in: [services/CircuitBreakerService.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L6)

### Variables


<a name="servicescircuitbreakerservicevariablescircuitbreakermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/CircuitBreakerService](#servicescircuitbreakerservicereadmemd) / circuitBreaker

#### Variable: circuitBreaker

> `const` **circuitBreaker**: [`CircuitBreakerService`](#servicescircuitbreakerserviceclassescircuitbreakerservicemd)

Defined in: [services/CircuitBreakerService.ts:181](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/CircuitBreakerService.ts#L181)

## Discovery Service


<a name="servicesdiscoveryservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/DiscoveryService

### services/DiscoveryService

#### Classes

- [DiscoveryService](#servicesdiscoveryserviceclassesdiscoveryservicemd)

### Classes


<a name="servicesdiscoveryserviceclassesdiscoveryservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/DiscoveryService](#servicesdiscoveryservicereadmemd) / DiscoveryService

#### Class: DiscoveryService

Defined in: [services/DiscoveryService.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L5)

##### Constructors

###### Constructor

> **new DiscoveryService**(): `DiscoveryService`

Defined in: [services/DiscoveryService.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L9)

####### Returns

`DiscoveryService`

##### Methods

###### searchTags()

> **searchTags**(`query`): `Promise`\<`TagSuggestion`[]\>

Defined in: [services/DiscoveryService.ts:46](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L46)

####### Parameters

######## query

`TagSearchQuery`

####### Returns

`Promise`\<`TagSuggestion`[]\>

***

###### getSuggestions()

> **getSuggestions**(`params`): `Promise`\<`TagSuggestion`[]\>

Defined in: [services/DiscoveryService.ts:329](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L329)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`TagSuggestion`[]\>

***

###### exploreCategories()

> **exploreCategories**(`params`): `Promise`\<`any`[]\>

Defined in: [services/DiscoveryService.ts:361](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L361)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`any`[]\>

***

###### findSimilarTags()

> **findSimilarTags**(`params`): `Promise`\<`TagSuggestion`[]\>

Defined in: [services/DiscoveryService.ts:404](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L404)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`TagSuggestion`[]\>

***

###### getTrendingAnalytics()

> **getTrendingAnalytics**(`params`): `Promise`\<`any`[]\>

Defined in: [services/DiscoveryService.ts:462](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L462)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`any`[]\>

***

###### submitFeedback()

> **submitFeedback**(`feedbackData`): `Promise`\<\{ `id`: `string`; \}\>

Defined in: [services/DiscoveryService.ts:493](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L493)

####### Parameters

######## feedbackData

`any`

####### Returns

`Promise`\<\{ `id`: `string`; \}\>

***

###### getAutocomplete()

> **getAutocomplete**(`params`): `Promise`\<`TagSuggestion`[]\>

Defined in: [services/DiscoveryService.ts:505](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/DiscoveryService.ts#L505)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`TagSuggestion`[]\>

## Email Service


<a name="servicesemailservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/EmailService

### services/EmailService

#### Classes

- [EmailService](#servicesemailserviceclassesemailservicemd)

#### Interfaces

- [EmailOptions](#servicesemailserviceinterfacesemailoptionsmd)

### Classes


<a name="servicesemailserviceclassesemailservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/EmailService](#servicesemailservicereadmemd) / EmailService

#### Class: EmailService

Defined in: [services/EmailService.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L10)

##### Constructors

###### Constructor

> **new EmailService**(): `EmailService`

Defined in: [services/EmailService.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L13)

####### Returns

`EmailService`

##### Methods

###### sendEmail()

> **sendEmail**(`options`): `Promise`\<`boolean`\>

Defined in: [services/EmailService.ts:18](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L18)

####### Parameters

######## options

[`EmailOptions`](#servicesemailserviceinterfacesemailoptionsmd)

####### Returns

`Promise`\<`boolean`\>

***

###### sendPasswordResetEmail()

> **sendPasswordResetEmail**(`email`, `username`, `resetToken`): `Promise`\<`boolean`\>

Defined in: [services/EmailService.ts:41](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L41)

####### Parameters

######## email

`string`

######## username

`string`

######## resetToken

`string`

####### Returns

`Promise`\<`boolean`\>

***

###### sendTestEmail()

> **sendTestEmail**(`to`): `Promise`\<`boolean`\>

Defined in: [services/EmailService.ts:128](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L128)

####### Parameters

######## to

`string`

####### Returns

`Promise`\<`boolean`\>

### Interfaces


<a name="servicesemailserviceinterfacesemailoptionsmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/EmailService](#servicesemailservicereadmemd) / EmailOptions

#### Interface: EmailOptions

Defined in: [services/EmailService.ts:3](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L3)

##### Properties

###### to

> **to**: `string`

Defined in: [services/EmailService.ts:4](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L4)

***

###### subject

> **subject**: `string`

Defined in: [services/EmailService.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L5)

***

###### html

> **html**: `string`

Defined in: [services/EmailService.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L6)

***

###### text?

> `optional` **text**: `string`

Defined in: [services/EmailService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/EmailService.ts#L7)

## Gallery Service


<a name="servicesgalleryservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/GalleryService

### services/GalleryService

#### Classes

- [GalleryService](#servicesgalleryserviceclassesgalleryservicemd)

### Classes


<a name="servicesgalleryserviceclassesgalleryservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/GalleryService](#servicesgalleryservicereadmemd) / GalleryService

#### Class: GalleryService

Defined in: [services/GalleryService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L7)

##### Constructors

###### Constructor

> **new GalleryService**(): `GalleryService`

Defined in: [services/GalleryService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L11)

####### Returns

`GalleryService`

##### Methods

###### isValidSource()

> **isValidSource**(`source`): `boolean`

Defined in: [services/GalleryService.ts:249](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L249)

####### Parameters

######## source

`string`

####### Returns

`boolean`

***

###### fetchFeed()

> **fetchFeed**(`query`): `Promise`\<`ContentItem`[]\>

Defined in: [services/GalleryService.ts:253](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L253)

####### Parameters

######## query

`ContentSearchQuery`

####### Returns

`Promise`\<`ContentItem`[]\>

***

###### discoverContent()

> **discoverContent**(`params`): `Promise`\<`ContentItem`[]\>

Defined in: [services/GalleryService.ts:462](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L462)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`ContentItem`[]\>

***

###### getSpotlight()

> **getSpotlight**(`source`, `contentId`): `Promise`\<`ContentItem`\>

Defined in: [services/GalleryService.ts:478](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L478)

####### Parameters

######## source

`string`

######## contentId

`number`

####### Returns

`Promise`\<`ContentItem`\>

***

###### getRandomPicks()

> **getRandomPicks**(`params`): `Promise`\<`ContentItem`[]\>

Defined in: [services/GalleryService.ts:509](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L509)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`ContentItem`[]\>

***

###### getAvailableSources()

> **getAvailableSources**(): `Promise`\<`GallerySource`[]\>

Defined in: [services/GalleryService.ts:520](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L520)

####### Returns

`Promise`\<`GallerySource`[]\>

***

###### getSourceStats()

> **getSourceStats**(`source`): `Promise`\<`any`\>

Defined in: [services/GalleryService.ts:524](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/GalleryService.ts#L524)

####### Parameters

######## source

`string`

####### Returns

`Promise`\<`any`\>

## Media Service


<a name="servicesmediaservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/MediaService

### services/MediaService

#### Classes

- [MediaService](#servicesmediaserviceclassesmediaservicemd)

### Classes


<a name="servicesmediaserviceclassesmediaservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/MediaService](#servicesmediaservicereadmemd) / MediaService

#### Class: MediaService

Defined in: [services/MediaService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L7)

##### Constructors

###### Constructor

> **new MediaService**(): `MediaService`

Defined in: [services/MediaService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L11)

####### Returns

`MediaService`

##### Methods

###### getShowcase()

> **getShowcase**(`mediaId`): `Promise`\<`ContentItem`\>

Defined in: [services/MediaService.ts:16](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L16)

####### Parameters

######## mediaId

`number`

####### Returns

`Promise`\<`ContentItem`\>

***

###### getVariants()

> **getVariants**(`params`): `Promise`\<`MediaMetadata`[]\>

Defined in: [services/MediaService.ts:97](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L97)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`MediaMetadata`[]\>

***

###### prepareDownload()

> **prepareDownload**(`params`): `Promise`\<`any`\>

Defined in: [services/MediaService.ts:283](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L283)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`any`\>

***

###### getAnalytics()

> **getAnalytics**(`params`): `Promise`\<`any`\>

Defined in: [services/MediaService.ts:330](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L330)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`any`\>

***

###### reportContent()

> **reportContent**(`reportData`): `Promise`\<\{ `id`: `string`; \}\>

Defined in: [services/MediaService.ts:367](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L367)

####### Parameters

######## reportData

`any`

####### Returns

`Promise`\<\{ `id`: `string`; \}\>

***

###### addToCollection()

> **addToCollection**(`params`): `Promise`\<`any`\>

Defined in: [services/MediaService.ts:399](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L399)

####### Parameters

######## params

`any`

####### Returns

`Promise`\<`any`\>

***

###### processImage()

> **processImage**(`imageUrl`): `Promise`\<`MediaMetadata`[]\>

Defined in: [services/MediaService.ts:425](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/MediaService.ts#L425)

####### Parameters

######## imageUrl

`string`

####### Returns

`Promise`\<`MediaMetadata`[]\>

## Password Reset Service


<a name="servicespasswordresetservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/PasswordResetService

### services/PasswordResetService

#### Classes

- [PasswordResetService](#servicespasswordresetserviceclassespasswordresetservicemd)

#### Interfaces

- [PasswordResetToken](#servicespasswordresetserviceinterfacespasswordresettokenmd)

### Classes


<a name="servicespasswordresetserviceclassespasswordresetservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/PasswordResetService](#servicespasswordresetservicereadmemd) / PasswordResetService

#### Class: PasswordResetService

Defined in: [services/PasswordResetService.ts:16](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L16)

##### Constructors

###### Constructor

> **new PasswordResetService**(): `PasswordResetService`

####### Returns

`PasswordResetService`

##### Methods

###### initiatePasswordReset()

> **initiatePasswordReset**(`email`): `Promise`\<\{ `success`: `boolean`; `message`: `string`; \}\>

Defined in: [services/PasswordResetService.ts:21](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L21)

####### Parameters

######## email

`string`

####### Returns

`Promise`\<\{ `success`: `boolean`; `message`: `string`; \}\>

***

###### verifyResetToken()

> **verifyResetToken**(`token`): `Promise`\<\{ `valid`: `boolean`; `userId?`: `string`; `message`: `string`; \}\>

Defined in: [services/PasswordResetService.ts:85](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L85)

####### Parameters

######## token

`string`

####### Returns

`Promise`\<\{ `valid`: `boolean`; `userId?`: `string`; `message`: `string`; \}\>

***

###### resetPassword()

> **resetPassword**(`token`, `newPassword`): `Promise`\<\{ `success`: `boolean`; `message`: `string`; \}\>

Defined in: [services/PasswordResetService.ts:133](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L133)

####### Parameters

######## token

`string`

######## newPassword

`string`

####### Returns

`Promise`\<\{ `success`: `boolean`; `message`: `string`; \}\>

***

###### cleanupExpiredTokens()

> **cleanupExpiredTokens**(): `Promise`\<`number`\>

Defined in: [services/PasswordResetService.ts:206](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L206)

####### Returns

`Promise`\<`number`\>

***

###### getTokenInfo()

> **getTokenInfo**(`token`): `Promise`\<[`PasswordResetToken`](#servicespasswordresetserviceinterfacespasswordresettokenmd)\>

Defined in: [services/PasswordResetService.ts:225](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L225)

####### Parameters

######## token

`string`

####### Returns

`Promise`\<[`PasswordResetToken`](#servicespasswordresetserviceinterfacespasswordresettokenmd)\>

### Interfaces


<a name="servicespasswordresetserviceinterfacespasswordresettokenmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/PasswordResetService](#servicespasswordresetservicereadmemd) / PasswordResetToken

#### Interface: PasswordResetToken

Defined in: [services/PasswordResetService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L7)

##### Properties

###### id

> **id**: `string`

Defined in: [services/PasswordResetService.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L8)

***

###### userId

> **userId**: `string`

Defined in: [services/PasswordResetService.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L9)

***

###### token

> **token**: `string`

Defined in: [services/PasswordResetService.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L10)

***

###### expiresAt

> **expiresAt**: `string`

Defined in: [services/PasswordResetService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L11)

***

###### used

> **used**: `boolean`

Defined in: [services/PasswordResetService.ts:12](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L12)

***

###### createdAt

> **createdAt**: `string`

Defined in: [services/PasswordResetService.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PasswordResetService.ts#L13)

## Premium Service


<a name="servicespremiumservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/PremiumService

### services/PremiumService

#### Classes

- [PremiumService](#servicespremiumserviceclassespremiumservicemd)

#### Interfaces

- [PremiumFeatures](#servicespremiumserviceinterfacespremiumfeaturesmd)

### Classes


<a name="servicespremiumserviceclassespremiumservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/PremiumService](#servicespremiumservicereadmemd) / PremiumService

#### Class: PremiumService

Defined in: [services/PremiumService.ts:14](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L14)

##### Constructors

###### Constructor

> **new PremiumService**(): `PremiumService`

####### Returns

`PremiumService`

##### Methods

###### getPremiumFeatures()

> **getPremiumFeatures**(`userId`): `Promise`\<[`PremiumFeatures`](#servicespremiumserviceinterfacespremiumfeaturesmd)\>

Defined in: [services/PremiumService.ts:18](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L18)

####### Parameters

######## userId

`string`

####### Returns

`Promise`\<[`PremiumFeatures`](#servicespremiumserviceinterfacespremiumfeaturesmd)\>

***

###### getUserCollectionLimits()

> **getUserCollectionLimits**(`userId`): `Promise`\<\{ `maxCollections`: `number`; `maxItemsPerCollection`: `number`; \}\>

Defined in: [services/PremiumService.ts:32](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L32)

####### Parameters

######## userId

`string`

####### Returns

`Promise`\<\{ `maxCollections`: `number`; `maxItemsPerCollection`: `number`; \}\>

***

###### canUserPerformBulkOperations()

> **canUserPerformBulkOperations**(`userId`): `Promise`\<`boolean`\>

Defined in: [services/PremiumService.ts:40](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L40)

####### Parameters

######## userId

`string`

####### Returns

`Promise`\<`boolean`\>

***

###### getUserExportQuota()

> **getUserExportQuota**(`userId`): `Promise`\<\{ `dailyExports`: `number`; `maxExportSize`: `number`; \}\>

Defined in: [services/PremiumService.ts:45](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L45)

####### Parameters

######## userId

`string`

####### Returns

`Promise`\<\{ `dailyExports`: `number`; `maxExportSize`: `number`; \}\>

***

###### logPremiumFeatureUsage()

> **logPremiumFeatureUsage**(`userId`, `feature`): `Promise`\<`void`\>

Defined in: [services/PremiumService.ts:53](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L53)

####### Parameters

######## userId

`string`

######## feature

`string`

####### Returns

`Promise`\<`void`\>

### Interfaces


<a name="servicespremiumserviceinterfacespremiumfeaturesmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/PremiumService](#servicespremiumservicereadmemd) / PremiumFeatures

#### Interface: PremiumFeatures

Defined in: [services/PremiumService.ts:3](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L3)

##### Properties

###### enhancedDiscovery

> **enhancedDiscovery**: `boolean`

Defined in: [services/PremiumService.ts:4](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L4)

***

###### customCollections

> **customCollections**: `boolean`

Defined in: [services/PremiumService.ts:5](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L5)

***

###### highQualityDownloads

> **highQualityDownloads**: `boolean`

Defined in: [services/PremiumService.ts:6](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L6)

***

###### prioritySupport

> **prioritySupport**: `boolean`

Defined in: [services/PremiumService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L7)

***

###### unlimitedCollections

> **unlimitedCollections**: `boolean`

Defined in: [services/PremiumService.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L8)

***

###### customTags

> **customTags**: `boolean`

Defined in: [services/PremiumService.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L9)

***

###### bulkOperations

> **bulkOperations**: `boolean`

Defined in: [services/PremiumService.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L10)

***

###### exportTools

> **exportTools**: `boolean`

Defined in: [services/PremiumService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/PremiumService.ts#L11)

## Real Api Service


<a name="servicesrealapiservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/RealApiService

### services/RealApiService

#### Classes

- [RealApiService](#servicesrealapiserviceclassesrealapiservicemd)

#### Variables

- [realApiService](#servicesrealapiservicevariablesrealapiservicemd)

### Classes


<a name="servicesrealapiserviceclassesrealapiservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/RealApiService](#servicesrealapiservicereadmemd) / RealApiService

#### Class: RealApiService

Defined in: [services/RealApiService.ts:36](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/RealApiService.ts#L36)

##### Constructors

###### Constructor

> **new RealApiService**(): `RealApiService`

Defined in: [services/RealApiService.ts:103](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/RealApiService.ts#L103)

####### Returns

`RealApiService`

##### Methods

###### fetchPosts()

> **fetchPosts**(`source`, `options`): `Promise`\<`BooruPost`[]\>

Defined in: [services/RealApiService.ts:125](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/RealApiService.ts#L125)

####### Parameters

######## source

`string`

######## options

######### tags?

`string`

######### limit?

`number`

######### page?

`number`

######### category?

`string`

######### sort?

`string`

######### rating?

`string`

######### quality?

`string`

####### Returns

`Promise`\<`BooruPost`[]\>

***

###### getPopularTags()

> **getPopularTags**(`source`): `Promise`\<`object`[]\>

Defined in: [services/RealApiService.ts:730](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/RealApiService.ts#L730)

####### Parameters

######## source

`string`

####### Returns

`Promise`\<`object`[]\>

### Variables


<a name="servicesrealapiservicevariablesrealapiservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/RealApiService](#servicesrealapiservicereadmemd) / realApiService

#### Variable: realApiService

> `const` **realApiService**: [`RealApiService`](#servicesrealapiserviceclassesrealapiservicemd)

Defined in: [services/RealApiService.ts:750](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/RealApiService.ts#L750)

## User Service


<a name="servicesuserservicereadmemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / services/UserService

### services/UserService

#### Classes

- [UserService](#servicesuserserviceclassesuserservicemd)

#### Interfaces

- [User](#servicesuserserviceinterfacesusermd)
- [UserPreferences](#servicesuserserviceinterfacesuserpreferencesmd)
- [AuthTokens](#servicesuserserviceinterfacesauthtokensmd)

### Classes


<a name="servicesuserserviceclassesuserservicemd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/UserService](#servicesuserservicereadmemd) / UserService

#### Class: UserService

Defined in: [services/UserService.ts:39](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L39)

##### Constructors

###### Constructor

> **new UserService**(): `UserService`

####### Returns

`UserService`

##### Methods

###### createUser()

> **createUser**(`username`, `email`, `password`): `Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

Defined in: [services/UserService.ts:42](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L42)

####### Parameters

######## username

`string`

######## email

`string`

######## password

`string`

####### Returns

`Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

***

###### authenticateUser()

> **authenticateUser**(`usernameOrEmail`, `password`, `rememberMe`): `Promise`\<\{ `user`: [`User`](#servicesuserserviceinterfacesusermd); `tokens`: [`AuthTokens`](#servicesuserserviceinterfacesauthtokensmd); \}\>

Defined in: [services/UserService.ts:80](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L80)

####### Parameters

######## usernameOrEmail

`string`

######## password

`string`

######## rememberMe

`boolean` = `false`

####### Returns

`Promise`\<\{ `user`: [`User`](#servicesuserserviceinterfacesusermd); `tokens`: [`AuthTokens`](#servicesuserserviceinterfacesauthtokensmd); \}\>

***

###### getUserById()

> **getUserById**(`id`): `Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

Defined in: [services/UserService.ts:102](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L102)

####### Parameters

######## id

`string`

####### Returns

`Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

***

###### updateUser()

> **updateUser**(`id`, `updates`): `Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

Defined in: [services/UserService.ts:110](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L110)

####### Parameters

######## id

`string`

######## updates

`Partial`\<[`User`](#servicesuserserviceinterfacesusermd)\>

####### Returns

`Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

***

###### changePassword()

> **changePassword**(`id`, `currentPassword`, `newPassword`): `Promise`\<`void`\>

Defined in: [services/UserService.ts:145](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L145)

####### Parameters

######## id

`string`

######## currentPassword

`string`

######## newPassword

`string`

####### Returns

`Promise`\<`void`\>

***

###### deleteUser()

> **deleteUser**(`id`): `Promise`\<`void`\>

Defined in: [services/UserService.ts:164](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L164)

####### Parameters

######## id

`string`

####### Returns

`Promise`\<`void`\>

***

###### generateTokens()

> **generateTokens**(`userId`, `rememberMe`): `Promise`\<[`AuthTokens`](#servicesuserserviceinterfacesauthtokensmd)\>

Defined in: [services/UserService.ts:171](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L171)

####### Parameters

######## userId

`string`

######## rememberMe

`boolean` = `false`

####### Returns

`Promise`\<[`AuthTokens`](#servicesuserserviceinterfacesauthtokensmd)\>

***

###### refreshTokens()

> **refreshTokens**(`refreshToken`): `Promise`\<[`AuthTokens`](#servicesuserserviceinterfacesauthtokensmd)\>

Defined in: [services/UserService.ts:208](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L208)

####### Parameters

######## refreshToken

`string`

####### Returns

`Promise`\<[`AuthTokens`](#servicesuserserviceinterfacesauthtokensmd)\>

***

###### revokeTokens()

> **revokeTokens**(`userId`): `Promise`\<`void`\>

Defined in: [services/UserService.ts:223](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L223)

####### Parameters

######## userId

`string`

####### Returns

`Promise`\<`void`\>

***

###### getUserStats()

> **getUserStats**(`userId`): `Promise`\<`any`\>

Defined in: [services/UserService.ts:227](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L227)

####### Parameters

######## userId

`string`

####### Returns

`Promise`\<`any`\>

***

###### searchUsers()

> **searchUsers**(`query`, `limit`): `Promise`\<[`User`](#servicesuserserviceinterfacesusermd)[]\>

Defined in: [services/UserService.ts:293](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L293)

####### Parameters

######## query

`string`

######## limit

`number` = `20`

####### Returns

`Promise`\<[`User`](#servicesuserserviceinterfacesusermd)[]\>

***

###### validateToken()

> **validateToken**(`token`): `Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

Defined in: [services/UserService.ts:302](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L302)

####### Parameters

######## token

`string`

####### Returns

`Promise`\<[`User`](#servicesuserserviceinterfacesusermd)\>

### Interfaces


<a name="servicesuserserviceinterfacesauthtokensmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/UserService](#servicesuserservicereadmemd) / AuthTokens

#### Interface: AuthTokens

Defined in: [services/UserService.ts:33](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L33)

##### Properties

###### accessToken

> **accessToken**: `string`

Defined in: [services/UserService.ts:34](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L34)

***

###### refreshToken

> **refreshToken**: `string`

Defined in: [services/UserService.ts:35](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L35)

***

###### expiresIn

> **expiresIn**: `number`

Defined in: [services/UserService.ts:36](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L36)


<a name="servicesuserserviceinterfacesusermd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/UserService](#servicesuserservicereadmemd) / User

#### Interface: User

Defined in: [services/UserService.ts:7](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L7)

##### Properties

###### id

> **id**: `string`

Defined in: [services/UserService.ts:8](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L8)

***

###### username

> **username**: `string`

Defined in: [services/UserService.ts:9](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L9)

***

###### email

> **email**: `string`

Defined in: [services/UserService.ts:10](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L10)

***

###### avatarUrl?

> `optional` **avatarUrl**: `string`

Defined in: [services/UserService.ts:11](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L11)

***

###### preferences

> **preferences**: [`UserPreferences`](#servicesuserserviceinterfacesuserpreferencesmd)

Defined in: [services/UserService.ts:12](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L12)

***

###### createdAt

> **createdAt**: `string`

Defined in: [services/UserService.ts:13](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L13)

***

###### updatedAt

> **updatedAt**: `string`

Defined in: [services/UserService.ts:14](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L14)


<a name="servicesuserserviceinterfacesuserpreferencesmd"></a>

[**rule34-app-backend v1.0.0**](#readmemd)

***

[rule34-app-backend](#readmemd) / [services/UserService](#servicesuserservicereadmemd) / UserPreferences

#### Interface: UserPreferences

Defined in: [services/UserService.ts:17](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L17)

##### Properties

###### theme

> **theme**: `"dark"` \| `"light"` \| `"auto"`

Defined in: [services/UserService.ts:18](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L18)

***

###### defaultRating

> **defaultRating**: `"safe"` \| `"mature"` \| `"explicit"`

Defined in: [services/UserService.ts:19](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L19)

***

###### defaultSource

> **defaultSource**: `string`

Defined in: [services/UserService.ts:20](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L20)

***

###### resultsPerPage

> **resultsPerPage**: `number`

Defined in: [services/UserService.ts:21](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L21)

***

###### autoplayGifs

> **autoplayGifs**: `boolean`

Defined in: [services/UserService.ts:22](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L22)

***

###### showThumbnails

> **showThumbnails**: `boolean`

Defined in: [services/UserService.ts:23](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L23)

***

###### enableNotifications

> **enableNotifications**: `boolean`

Defined in: [services/UserService.ts:24](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L24)

***

###### language

> **language**: `string`

Defined in: [services/UserService.ts:25](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L25)

***

###### privacySettings

> **privacySettings**: `object`

Defined in: [services/UserService.ts:26](https://github.com/AndoniXXR/MommysPlace/blob/main/backend/src/services/UserService.ts#L26)

####### profilePublic

> **profilePublic**: `boolean`

####### collectionsPublic

> **collectionsPublic**: `boolean`

####### analyticsOptOut

> **analyticsOptOut**: `boolean`
