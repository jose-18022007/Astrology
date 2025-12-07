# Requirements Document

## Introduction

This document specifies the requirements for adding a comprehensive KP (Krishnamurti Paddhati) Astrology section to the Medium PDF report. The KP system is an advanced astrological method that provides detailed planetary and house analysis through sub-lords and significators. This section will integrate three API endpoints to generate 10-12 pages of detailed KP analysis, including planet-wise KP details, house cusp analysis, and house significator reports.

## Glossary

- **KP System**: Krishnamurti Paddhati, an advanced astrological system that uses sub-lords and significators for predictions
- **Sign Lord**: The ruling planet of a zodiac sign
- **Nakshatra Lord**: The ruling planet of a lunar mansion (nakshatra)
- **Sub Lord**: The ruling planet of a sub-division within a nakshatra in KP system
- **Sub-Sub Lord**: The ruling planet of a further sub-division in KP system
- **Cusp**: The beginning degree of an astrological house
- **Significator**: A planet that influences or represents a particular house
- **Medium PDF**: The comprehensive astrological report that includes basic details plus advanced sections
- **Astrology API Service**: The backend service that communicates with the external astrology API
- **PDF Service**: The backend service that generates PDF documents from templates and data

## Requirements

### Requirement 1

**User Story:** As a user generating a Medium PDF, I want to see detailed KP planet analysis for all planets, so that I can understand the KP significations and lordships of each planet in my birth chart.

#### Acceptance Criteria

1. WHEN the Medium PDF is generated THEN the system SHALL fetch data from the kp_planets API endpoint
2. WHEN the kp_planets data is received THEN the system SHALL display a table for each planet showing Sign Lord, Nakshatra Lord, Sub Lord, and Sub-Sub Lord
3. WHEN displaying KP planet data THEN the system SHALL include planet strength and KP significations for each planet
4. WHEN the kp_planets API fails THEN the system SHALL use mock data to ensure PDF generation continues
5. WHEN formatting KP planet tables THEN the system SHALL organize data in a clear, readable table format with proper headers

### Requirement 2

**User Story:** As a user generating a Medium PDF, I want to see KP house cusp analysis for all 12 houses, so that I can understand the KP characteristics of each house in my birth chart.

#### Acceptance Criteria

1. WHEN the Medium PDF is generated THEN the system SHALL fetch data from the kp_house_cusps API endpoint
2. WHEN the kp_house_cusps data is received THEN the system SHALL display cusp degree, cusp sign, cusp nakshatra, and sub-lord for each of the 12 houses
3. WHEN displaying house cusp data THEN the system SHALL format the information in a structured table with clear column headers
4. WHEN the kp_house_cusps API fails THEN the system SHALL use mock data to ensure PDF generation continues
5. WHEN rendering house cusps THEN the system SHALL maintain consistent formatting across all 12 houses

### Requirement 3

**User Story:** As a user generating a Medium PDF, I want to see KP house significator analysis, so that I can understand which planets influence each house according to KP principles.

#### Acceptance Criteria

1. WHEN the Medium PDF is generated THEN the system SHALL fetch data from the kp_house_significator API endpoint
2. WHEN the kp_house_significator data is received THEN the system SHALL display which planets are significators for each house
3. WHEN displaying house significators THEN the system SHALL organize the data by house number with all significator planets listed
4. WHEN the kp_house_significator API fails THEN the system SHALL use mock data to ensure PDF generation continues
5. WHEN formatting significator data THEN the system SHALL present the information in a clear, scannable format

### Requirement 4

**User Story:** As a backend developer, I want the system to integrate three new KP API endpoints into the existing API service, so that KP data can be fetched reliably with proper error handling.

#### Acceptance Criteria

1. WHEN the Astrology API Service is called THEN the system SHALL provide methods for fetchKpPlanets, fetchKpHouseCusps, and fetchKpHouseSignificator
2. WHEN calling KP API endpoints THEN the system SHALL use the same authentication mechanism as existing API calls
3. WHEN an API call fails THEN the system SHALL log the error and return mock data as fallback
4. WHEN making API requests THEN the system SHALL pass birth details (day, month, year, hour, min, lat, lon, tzone) in the correct format
5. WHEN API responses are received THEN the system SHALL validate the response structure before returning data

### Requirement 5

**User Story:** As a backend developer, I want the system to map KP API responses to a consistent data structure, so that the PDF template can reliably access the data.

#### Acceptance Criteria

1. WHEN KP API data is received THEN the system SHALL map it using dedicated mapper functions (mapKpPlanetsData, mapKpHouseCuspsData, mapKpHouseSignificatorData)
2. WHEN mapping KP planets data THEN the system SHALL extract and structure Sign Lord, Nakshatra Lord, Sub Lord, Sub-Sub Lord, and significations for each planet
3. WHEN mapping house cusps data THEN the system SHALL extract cusp degree, sign, nakshatra, and sub-lord for all 12 houses
4. WHEN mapping house significator data THEN the system SHALL organize planets by the houses they signify
5. WHEN mapping fails due to missing data THEN the system SHALL provide default values to prevent template rendering errors

### Requirement 6

**User Story:** As a user, I want the KP section to span 10-12 pages in the Medium PDF, so that I receive comprehensive KP analysis with proper formatting and readability.

#### Acceptance Criteria

1. WHEN the KP section is rendered THEN the system SHALL generate between 10 and 12 pages of content
2. WHEN displaying KP content THEN the system SHALL use page breaks appropriately to avoid splitting tables across pages
3. WHEN formatting KP tables THEN the system SHALL use consistent styling that matches the existing PDF design
4. WHEN rendering multiple KP sections THEN the system SHALL include clear section headers and subsection titles
5. WHEN the PDF is generated THEN the system SHALL ensure the KP section appears after the existing Medium PDF sections

### Requirement 7

**User Story:** As a backend developer, I want the Medium PDF generation to include KP data fetching and integration, so that all KP sections are populated with accurate data.

#### Acceptance Criteria

1. WHEN generateMediumPDF is called THEN the system SHALL fetch all three KP API endpoints in parallel
2. WHEN all KP data is fetched THEN the system SHALL pass the mapped data to the PDF template
3. WHEN the PDF template is rendered THEN the system SHALL inject KP data into the appropriate template sections
4. WHEN any KP API call fails THEN the system SHALL continue PDF generation using mock data for that section
5. WHEN the PDF is complete THEN the system SHALL include all KP sections with properly formatted tables and data

### Requirement 8

**User Story:** As a user, I want the KP section to have a professional layout with clear visual hierarchy, so that I can easily navigate and understand the complex KP data.

#### Acceptance Criteria

1. WHEN the KP section is rendered THEN the system SHALL use a clear visual hierarchy with section titles, subsection titles, and table headers
2. WHEN displaying KP tables THEN the system SHALL use alternating row colors or borders for readability
3. WHEN formatting text THEN the system SHALL use appropriate font sizes and weights to distinguish headers from data
4. WHEN rendering multiple tables THEN the system SHALL maintain consistent spacing and alignment
5. WHEN the PDF is viewed THEN the system SHALL ensure all KP content is legible and professionally formatted
