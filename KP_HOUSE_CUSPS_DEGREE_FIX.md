# KP House Cusps Degree Data Fix

## Issue
The KP House Cusps table was showing "-" (empty data) in the "கஸ்ப் டிகிரி" (Cusp Degree) column for all 12 houses. The cusp degree data was not being extracted from the API response.

## Root Cause
The `mapKPHouseCuspsData()` function in `dataMapper.js` was looking for fields like:
- `cusp.degree`
- `cusp.cusp_degree`
- `cusp.cuspDegree`
- `cusp.full_degree`

But the actual API response from `kp_house_cusps` endpoint uses the field name:
- **`formatted_degree`** (e.g., "267:32:27")

## API Response Structure
The `kp_house_cusps` endpoint returns data like this:

```json
{
  "house_id": 1,
  "cusp_full_degree": 267.5409,
  "formatted_degree": "267:32:27",  // ← This is what we need!
  "sign_id": 9,
  "sign": "தனுசு",
  "sign_lord": "வியாழன் ",
  "nakshatra": "உத்திராடம்",
  "nakshatra_lord": "சூரியன்",
  "sub_lord": "சந்திரன் ",
  "sub_sub_lord": "ராகு"
}
```

## Solution
Updated the `mapKPHouseCuspsData()` function to check for `formatted_degree` as the primary field:

### Changes Made

**File:** `backend/services/dataMapper.js`

```javascript
// BEFORE:
const degree = getTrimmedValue(
  cusp.degree || 
  cusp.cusp_degree || 
  cusp.cuspDegree || 
  cusp.full_degree
);

// AFTER:
const degree = getTrimmedValue(
  cusp.formatted_degree ||      // ← Added as primary field
  cusp.degree || 
  cusp.cusp_degree || 
  cusp.cuspDegree || 
  cusp.full_degree ||
  cusp.cusp_full_degree         // ← Added as fallback
);
```

## Result
✅ Cusp degree data now displays correctly in the PDF table
✅ All 12 houses show their cusp degrees in format "XXX:XX:XX"
✅ Example values:
- வீடு 1: 267:32:27
- வீடு 2: 301:55:08
- வீடு 3: 337:22:42
- etc.

## Testing
Created test script `backend/scripts/testKPHouseCuspsStructure.js` to verify the API response structure and confirm the field names.

## Files Modified
- `backend/services/dataMapper.js` - Updated `mapKPHouseCuspsData()` function

## Note on house_cusps_report Endpoint
The user suggested using `house_cusps_report/tropical` endpoint, but testing showed it returns 405 Method Not Allowed. The `kp_house_cusps` endpoint works correctly and provides all the needed data including the formatted degree.

---

**Fix completed successfully!** The KP House Cusps table now displays cusp degree data correctly.
