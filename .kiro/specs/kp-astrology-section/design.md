# Design Document: KP Astrology Section

## Overview

This design document outlines the implementation of a comprehensive KP (Krishnamurti Paddhati) Astrology section for the Medium PDF report. The KP system provides advanced astrological analysis through sub-lords, significators, and house cusps. This section will integrate three API endpoints from AstrologyAPI.com to generate 10-12 pages of detailed KP analysis.

The implementation follows the existing architecture pattern established for the Medium PDF, which includes:
- API service layer for fetching data from external astrology API
- Data mapper layer for transforming API responses to internal format
- PDF service layer for generating HTML and converting to PDF
- Template-based HTML generation with data injection

## Architecture

### System Components

```
┌─────────────────┐
│  Angular App    │
│  (Frontend)     │
└────────┬────────┘
         │ HTTP POST /api/astro/generate-medium-pdf
         ▼
┌─────────────────┐
│  Controller     │
│  astroController│
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────────┐
│  Vedic Service  │─────▶│ Astrology API    │
│  vedicService   │      │ Service          │
└────────┬────────┘      └──────────────────┘
         │                        │
         │                        ▼
         │               ┌──────────────────┐
         │               │ AstrologyAPI.com │
         │               │ - kp_planets     │
         │               │ - kp_house_cusps │
         │               │ - kp_house_sig   │
         │               └──────────────────┘
         ▼
┌─────────────────┐
│  Data Mapper    │
│  dataMapper     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────────┐
│  PDF Service    │─────▶│ Medium Template  │
│  pdfService     │      │ mediumTemplate   │
└────────┬────────┘      └──────────────────┘
         │
         ▼
┌─────────────────┐
│  PDF Buffer     │
│  (Response)     │
└─────────────────┘
```

### Data Flow

1. **Request Phase**: Angular app sends birth details to `/api/astro/generate-medium-pdf`
2. **API Fetching Phase**: Vedic service calls three KP endpoints in parallel
3. **Data Mapping Phase**: Data mapper transforms API responses to template format
4. **Template Injection Phase**: PDF service injects mapped data into HTML template
5. **PDF Generation Phase**: Puppeteer converts HTML to PDF
6. **Response Phase**: PDF buffer sent back to Angular app

## Components and Interfaces

### 1. Astrology API Service (`astrologyApiService.js`)

**Existing Functions** (already implemented):
- `fetchKPPlanets(birthDetails)` - Fetches KP planet data
- `fetchKPHouseCusps(birthDetails)` - Fetches KP house cusps data
- `fetchKPHouseSignificator(birthDetails)` - Fetches KP house significator data

**Note**: These functions are already implemented and return `null` if the API endpoint is not available. They use the same authentication and error handling pattern as other API calls.

### 2. Data Mapper Service (`dataMapper.js`)

**Existing Functions** (already implemented):
- `mapKPPlanetsData(kpPlanetsData)` - Maps KP planets API response
- `mapKPHouseCuspsData(kpHouseCuspsData)` - Maps KP house cusps API response
- `mapKPHouseSignificatorData(kpHouseSignificatorData)` - Maps KP house significator API response
- `mapMediumPdfData(apiData)` - Aggregates all mapped data for Medium PDF

**Data Structures**:

```javascript
// KP Planets Data Structure
{
  name: string,           // Planet name in Tamil
  signLord: string,       // Sign lord planet
  nakshatraLord: string,  // Nakshatra lord planet
  subLord: string,        // Sub lord planet
  subSubLord: string,     // Sub-sub lord planet
  house: string,          // House number
  significator: string    // KP significator
}

// KP House Cusps Data Structure
{
  house: number,          // House number (1-12)
  degree: string,         // Cusp degree
  sign: string,           // Cusp sign
  nakshatra: string,      // Cusp nakshatra
  subLord: string         // Sub lord of cusp
}

// KP House Significator Data Structure
{
  house: number,                    // House number (1-12)
  significators: Array<string>,     // All significator planets
  strongSignificators: Array<string>, // Strong significator planets
  weakSignificators: Array<string>    // Weak significator planets
}
```

### 3. PDF Service (`pdfService.js`)

**Existing Functions** (already implemented):
- `formatKPPlanetsRows(kpPlanetsData)` - Formats KP planets data as HTML table rows
- `formatKPHouseCuspsRows(kpHouseCuspsData)` - Formats KP house cusps data as HTML table rows
- `formatKPHouseSignificatorRows(kpHouseSignificatorData)` - Formats KP house significator data as HTML table rows
- `generateMediumPDF(birthDetails, astroData)` - Generates Medium PDF with KP data injection

**Note**: The PDF service already injects KP data into the template using placeholders:
- `{{kpPlanetsRows}}`
- `{{kpHouseCuspsRows}}`
- `{{kpHouseSignificatorRows}}`

### 4. Vedic Service (`vedicService.js`)

**Function to Update**:
- `fetchMediumPdfData(birthDetails)` - Needs to call the three KP API endpoints

**Current Implementation**: Already fetches `houseCuspsData` and `bhavMadhyaData`. Needs to add KP endpoints.

### 5. Medium Template (`mediumTemplate.html`)

**Sections to Add**:
1. KP Planets Analysis Section (3-4 pages)
2. KP House Cusps Section (2-3 pages)
3. KP House Significator Section (3-4 pages)
4. KP Summary and Interpretation Section (2-3 pages)

## Data Models

### API Request Format

All three KP endpoints use the same request format:

```javascript
{
  day: number,      // Day of birth (1-31)
  month: number,    // Month of birth (1-12)
  year: number,     // Year of birth
  hour: number,     // Hour of birth (0-23)
  min: number,      // Minute of birth (0-59)
  lat: number,      // Latitude
  lon: number,      // Longitude
  tzone: number     // Timezone offset
}
```

### API Response Formats

**kp_planets Response**:
```javascript
[
  {
    name: "சூரியன்",
    signLord: "சூரியன்",
    nakshatraLord: "கேது",
    star_lord: "கேது",        // Alternative field name
    subLord: "சுக்கிரன்",
    sub_lord: "சுக்கிரன்",    // Alternative field name
    subSubLord: "சனி",
    sub_sub_lord: "சனி",      // Alternative field name
    house: "1",
    significator: "1, 5, 9"
  },
  // ... more planets
]
```

**kp_house_cusps Response**:
```javascript
[
  {
    degree: "15.45",
    sign: "மேஷம்",
    nakshatra: "அஸ்வினி",
    star: "அஸ்வினி",          // Alternative field name
    subLord: "கேது",
    sub_lord: "கேது"          // Alternative field name
  },
  // ... 12 houses
]
```

**kp_house_significator Response**:
```javascript
[
  {
    significators: ["சூரியன்", "செவ்வாய்"],
    planets: ["சூரியன்", "செவ்வாய்"],  // Alternative field name
    strongSignificators: ["சூரியன்"],
    strong_planets: ["சூரியன்"],        // Alternative field name
    weakSignificators: ["செவ்வாய்"],
    weak_planets: ["செவ்வாய்"]          // Alternative field name
  },
  // ... 12 houses
]
```

### Mock Data Structures

When API endpoints are not available, the system will use mock data with the same structure:

```javascript
// Mock KP Planets Data
const mockKPPlanets = [
  {
    name: 'சூரியன்',
    signLord: 'சூரியன்',
    nakshatraLord: 'கேது',
    subLord: 'சுக்கிரன்',
    subSubLord: 'சனி',
    house: '1',
    significator: '1, 5, 9'
  },
  // ... 9 planets total
];

// Mock KP House Cusps Data
const mockKPHouseCusps = Array.from({ length: 12 }, (_, i) => ({
  degree: `${(i * 30).toFixed(2)}°`,
  sign: ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 
         'துலாம்', 'விருச்சகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'][i],
  nakshatra: 'அஸ்வினி',
  subLord: 'கேது'
}));

// Mock KP House Significator Data
const mockKPHouseSignificator = Array.from({ length: 12 }, (_, i) => ({
  significators: ['சூரியன்', 'செவ்வாய்', 'குரு'],
  strongSignificators: ['சூரியன்'],
  weakSignificators: ['செவ்வாய்']
}));
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I've identified the following testable properties. Some properties can be consolidated to avoid redundancy:

**Redundancy Analysis**:
- Properties 1.1, 2.1, and 3.1 (API endpoint calls) can be combined into a single property about parallel API fetching
- Properties 1.4, 2.4, 3.4, and 4.3 (error handling with mock data fallback) can be combined into a single comprehensive error handling property
- Properties 5.2, 5.3, and 5.4 (field extraction in mappers) can be combined into a single property about complete data mapping
- Properties 7.1, 7.2, and 7.3 (data flow from API to template) can be combined into a single end-to-end data flow property

After consolidation, we have the following unique properties:

### Correctness Properties

Property 1: KP API endpoints are called in parallel
*For any* Medium PDF generation request, the system should call all three KP API endpoints (kp_planets, kp_house_cusps, kp_house_significator) in parallel
**Validates: Requirements 1.1, 2.1, 3.1, 7.1**

Property 2: API failures trigger mock data fallback
*For any* KP API endpoint that fails or returns an error, the system should use mock data for that endpoint and continue PDF generation without throwing an error
**Validates: Requirements 1.4, 2.4, 3.4, 4.3, 7.4**

Property 3: KP planets data contains all required fields
*For any* KP planets data (real or mock), each planet should have Sign Lord, Nakshatra Lord, Sub Lord, Sub-Sub Lord, house, and significator fields in the formatted output
**Validates: Requirements 1.2, 1.3**

Property 4: KP house cusps data contains all 12 houses
*For any* KP house cusps data (real or mock), the formatted output should contain exactly 12 houses, each with degree, sign, nakshatra, and sub-lord fields
**Validates: Requirements 2.2, 2.5**

Property 5: KP house significator data is organized by house
*For any* KP house significator data (real or mock), the formatted output should contain 12 houses in order, each with significators, strong significators, and weak significators
**Validates: Requirements 3.2, 3.3**

Property 6: Authentication is consistent across KP endpoints
*For any* KP API call, the authentication header should be created using the same createAuthHeader function used by other API endpoints
**Validates: Requirements 4.2**

Property 7: API requests contain all required birth details
*For any* KP API request, the payload should contain day, month, year, hour, min, lat, lon, and tzone fields in the correct format
**Validates: Requirements 4.4**

Property 8: Data mappers extract all required fields
*For any* KP API response, the corresponding mapper function should extract all required fields and handle alternative field names (e.g., star_lord vs nakshatraLord)
**Validates: Requirements 5.2, 5.3, 5.4**

Property 9: Mappers provide default values for missing data
*For any* incomplete or null KP API response, the mapper should return an array with default values to prevent template rendering errors
**Validates: Requirements 5.5**

Property 10: KP sections appear in correct order
*For any* generated Medium PDF, the KP sections should appear after the existing Medium PDF sections (House Cusps and Bhav Madhya) in the HTML output
**Validates: Requirements 6.5**

Property 11: KP section headers are present
*For any* generated Medium PDF with KP data, the HTML output should contain section headers for KP Planets, KP House Cusps, and KP House Significator sections
**Validates: Requirements 6.4**

Property 12: End-to-end data flow from API to template
*For any* Medium PDF generation, KP data should flow from API fetch → data mapping → template injection, with all three KP datasets present in the final HTML
**Validates: Requirements 7.2, 7.3, 7.5**

## Error Handling

### API Error Handling

**Strategy**: Graceful degradation with mock data fallback

1. **Network Errors**: If API endpoint is unreachable, log error and use mock data
2. **Authentication Errors**: If auth fails, log error and use mock data
3. **Invalid Response**: If response structure is invalid, log error and use mock data
4. **Timeout**: If API call exceeds timeout, log error and use mock data
5. **Partial Failures**: If some KP endpoints fail, use mock data for failed endpoints only

**Implementation**:
```javascript
async function fetchKPPlanets(birthDetails) {
  try {
    const response = await axios.post(`${BASE_URL}/kp_planets`, data, config);
    return response.data;
  } catch (error) {
    if (error.response && (error.response.status === 405 || error.response.status === 403)) {
      console.warn('KP Planets endpoint not available in current API plan');
      return null;
    }
    console.error('Error fetching KP planets:', error.message);
    return null;
  }
}
```

### Data Mapping Error Handling

**Strategy**: Defensive programming with default values

1. **Null/Undefined Data**: Return empty array with default structure
2. **Missing Fields**: Use alternative field names or empty strings
3. **Invalid Array Length**: Pad or truncate to expected length
4. **Type Mismatches**: Convert to expected type or use default

**Implementation**:
```javascript
function mapKPPlanetsData(kpPlanetsData) {
  if (!kpPlanetsData || !Array.isArray(kpPlanetsData)) {
    return [];
  }
  
  return kpPlanetsData.map(planet => ({
    name: planet.name || '',
    signLord: planet.signLord || '',
    nakshatraLord: planet.nakshatraLord || planet.star_lord || '',
    subLord: planet.subLord || planet.sub_lord || '',
    subSubLord: planet.subSubLord || planet.sub_sub_lord || '',
    house: planet.house || '',
    significator: planet.significator || ''
  }));
}
```

### Template Rendering Error Handling

**Strategy**: Safe HTML generation with fallback messages

1. **Empty Data Arrays**: Display "தரவு கிடைக்கவில்லை" (Data not available)
2. **Missing Placeholders**: Log warning but continue rendering
3. **Invalid HTML**: Escape special characters
4. **Null Values**: Replace with empty strings or dashes

**Implementation**:
```javascript
function formatKPPlanetsRows(kpPlanetsData) {
  if (!kpPlanetsData || !Array.isArray(kpPlanetsData) || kpPlanetsData.length === 0) {
    return '<tr><td colspan="6">தரவு கிடைக்கவில்லை</td></tr>';
  }
  
  return kpPlanetsData.map(planet => `
    <tr>
      <td>${planet.name || ''}</td>
      <td>${planet.signLord || ''}</td>
      <td>${planet.nakshatraLord || ''}</td>
      <td>${planet.subLord || ''}</td>
      <td>${planet.subSubLord || ''}</td>
      <td>${planet.house || ''}</td>
    </tr>
  `).join('');
}
```

### PDF Generation Error Handling

**Strategy**: Comprehensive error logging with user-friendly messages

1. **Template Loading Errors**: Log error and throw with clear message
2. **Puppeteer Launch Errors**: Log error and throw with clear message
3. **HTML Rendering Errors**: Log error and throw with clear message
4. **PDF Conversion Errors**: Log error and throw with clear message
5. **Browser Cleanup Errors**: Log error but don't throw

**Implementation**:
```javascript
async function generateMediumPDF(birthDetails, astroData) {
  let browser = null;
  
  try {
    // ... PDF generation logic
  } catch (error) {
    console.error('Error generating Medium PDF:', error);
    throw new Error(`Medium PDF generation failed: ${error.message}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('Error closing browser:', closeError);
      }
    }
  }
}
```

## Testing Strategy

### Unit Testing

**Framework**: Jest (already used in the project)

**Test Coverage**:

1. **API Service Tests**:
   - Test `fetchKPPlanets` with valid response
   - Test `fetchKPPlanets` with 403/405 error (endpoint not available)
   - Test `fetchKPPlanets` with network error
   - Test `fetchKPHouseCusps` with valid response
   - Test `fetchKPHouseCusps` with error
   - Test `fetchKPHouseSignificator` with valid response
   - Test `fetchKPHouseSignificator` with error
   - Test authentication header creation

2. **Data Mapper Tests**:
   - Test `mapKPPlanetsData` with valid API response
   - Test `mapKPPlanetsData` with null/undefined input
   - Test `mapKPPlanetsData` with alternative field names
   - Test `mapKPHouseCuspsData` with valid API response
   - Test `mapKPHouseCuspsData` with incomplete data
   - Test `mapKPHouseSignificatorData` with valid API response
   - Test `mapKPHouseSignificatorData` with missing fields

3. **PDF Service Tests**:
   - Test `formatKPPlanetsRows` with valid data
   - Test `formatKPPlanetsRows` with empty array
   - Test `formatKPHouseCuspsRows` with 12 houses
   - Test `formatKPHouseCuspsRows` with missing data
   - Test `formatKPHouseSignificatorRows` with valid data
   - Test `formatKPHouseSignificatorRows` with empty arrays

4. **Integration Tests**:
   - Test end-to-end Medium PDF generation with KP data
   - Test Medium PDF generation with API failures
   - Test Medium PDF generation with partial API failures
   - Test data flow from API → mapper → template → PDF

### Property-Based Testing

**Framework**: fast-check (JavaScript property-based testing library)

**Configuration**: Each property test should run a minimum of 100 iterations

**Property Tests**:

1. **Property 1: Parallel API Fetching**
   - Generate random birth details
   - Verify all three KP API methods are called
   - **Feature: kp-astrology-section, Property 1: KP API endpoints are called in parallel**

2. **Property 2: Error Handling with Mock Data**
   - Generate random API error scenarios
   - Verify mock data is used and PDF generation continues
   - **Feature: kp-astrology-section, Property 2: API failures trigger mock data fallback**

3. **Property 3: KP Planets Field Completeness**
   - Generate random KP planets data
   - Verify all required fields are present in formatted output
   - **Feature: kp-astrology-section, Property 3: KP planets data contains all required fields**

4. **Property 4: House Cusps Completeness**
   - Generate random house cusps data
   - Verify exactly 12 houses with all required fields
   - **Feature: kp-astrology-section, Property 4: KP house cusps data contains all 12 houses**

5. **Property 5: House Significator Organization**
   - Generate random house significator data
   - Verify 12 houses in order with all significator types
   - **Feature: kp-astrology-section, Property 5: KP house significator data is organized by house**

6. **Property 6: Authentication Consistency**
   - Generate random credentials
   - Verify same auth header creation across all KP endpoints
   - **Feature: kp-astrology-section, Property 6: Authentication is consistent across KP endpoints**

7. **Property 7: Request Payload Completeness**
   - Generate random birth details
   - Verify all required fields in API request payload
   - **Feature: kp-astrology-section, Property 7: API requests contain all required birth details**

8. **Property 8: Mapper Field Extraction**
   - Generate random API responses with alternative field names
   - Verify all fields are extracted correctly
   - **Feature: kp-astrology-section, Property 8: Data mappers extract all required fields**

9. **Property 9: Mapper Default Values**
   - Generate random incomplete API responses
   - Verify mappers return valid arrays with default values
   - **Feature: kp-astrology-section, Property 9: Mappers provide default values for missing data**

10. **Property 10: Section Ordering**
    - Generate random PDF data
    - Verify KP sections appear after existing sections
    - **Feature: kp-astrology-section, Property 10: KP sections appear in correct order**

11. **Property 11: Section Headers Present**
    - Generate random PDF data
    - Verify all KP section headers are present in HTML
    - **Feature: kp-astrology-section, Property 11: KP section headers are present**

12. **Property 12: End-to-End Data Flow**
    - Generate random birth details
    - Verify data flows from API → mapper → template
    - **Feature: kp-astrology-section, Property 12: End-to-end data flow from API to template**

### Manual Testing

**Test Scenarios**:

1. Generate Medium PDF with valid birth details and verify KP sections
2. Generate Medium PDF with API endpoints disabled and verify mock data
3. Verify KP section spans 10-12 pages
4. Verify KP tables are properly formatted and readable
5. Verify page breaks don't split tables
6. Verify Tamil language content is displayed correctly
7. Verify PDF can be opened in various PDF readers

## Implementation Notes

### Existing Code Reuse

The following components are already implemented and can be reused:

1. **API Service**: `fetchKPPlanets`, `fetchKPHouseCusps`, `fetchKPHouseSignificator` already exist
2. **Data Mappers**: `mapKPPlanetsData`, `mapKPHouseCuspsData`, `mapKPHouseSignificatorData` already exist
3. **PDF Formatters**: `formatKPPlanetsRows`, `formatKPHouseCuspsRows`, `formatKPHouseSignificatorRows` already exist
4. **PDF Generation**: `generateMediumPDF` already injects KP data

### New Implementation Required

1. **Vedic Service Update**: Add KP API calls to `fetchMediumPdfData` function
2. **Template Update**: Add KP sections to `mediumTemplate.html`
3. **Mock Data**: Create comprehensive mock data for all three KP endpoints
4. **Tests**: Write unit tests and property-based tests

### Tamil Language Support

All KP data should be displayed in Tamil:
- Planet names: சூரியன், சந்திரன், செவ்வாய், புதன், குரு, சுக்கிரன், சனி, ராகு, கேது
- Zodiac signs: மேஷம், ரிஷபம், மிதுனம், கடகம், சிம்மம், கன்னி, துலாம், விருச்சகம், தனுசு, மகரம், கும்பம், மீனம்
- Nakshatras: அஸ்வினி, பரணி, கார்த்திகை, etc.
- Section headers: கேபி கிரக விவரங்கள், கேபி வீடு கஸ்ப்ஸ், கேபி வீடு சிக்னிஃபிகேட்டர்

### Performance Considerations

1. **Parallel API Calls**: Fetch all three KP endpoints in parallel using `Promise.all()`
2. **Caching**: Consider caching API responses for the same birth details
3. **Timeout**: Set reasonable timeout for API calls (30 seconds)
4. **Memory**: Ensure browser cleanup in Puppeteer to prevent memory leaks
5. **PDF Size**: Monitor PDF file size with KP sections (should be under 5MB)

### Security Considerations

1. **API Credentials**: Store in environment variables, never in code
2. **Input Validation**: Validate birth details before making API calls
3. **XSS Prevention**: Escape all user input before injecting into HTML
4. **Error Messages**: Don't expose sensitive information in error messages
5. **Rate Limiting**: Respect API rate limits to avoid account suspension
