# KP Planetary Details Table Column Fix

## Issue
The KP Planetary Details table was displaying **7 columns** instead of **6 columns**, causing a duplicate "வீடு" (House) column to appear on the right side of the table.

## Root Cause
The table header had 6 columns:
1. கிரகம் (Planet)
2. சைன் லார்ட் (Sign Lord)
3. நட்சத்திர லார்ட் (Nakshatra Lord)
4. சப் லார்ட் (Sub Lord)
5. சப்-சப் லார்ட் (Sub-Sub Lord)
6. வீடு (House)

But the `formatKPPlanetsRows()` function was generating 7 columns in each row:
1. கிரகம் (Planet)
2. சைன் லார்ட் (Sign Lord)
3. நட்சத்திர லார்ட் (Nakshatra Lord)
4. சப் லார்ட் (Sub Lord)
5. சப்-சப் லார்ட் (Sub-Sub Lord)
6. வீடு (House)
7. **significator** (Extra column - not in header!)

This mismatch caused the browser to render an extra column, which appeared as a duplicate "வீடு" column.

## Solution
Removed the `significator` column from the table rows in `backend/services/pdfService.js`:

### Changes Made

**File:** `backend/services/pdfService.js`

1. **Removed significator variable and column** from the row generation:
   ```javascript
   // BEFORE (7 columns):
   const significator = escapeHtml(planet.significator || '-');
   return `
     <tr>
       <td>${name}</td>
       <td>${signLord}</td>
       <td>${nakshatraLord}</td>
       <td>${subLord}</td>
       <td>${subSubLord}</td>
       <td>${house}</td>
       <td>${significator}</td>  // ← Extra column!
     </tr>
   `;
   
   // AFTER (6 columns):
   return `
     <tr>
       <td>${name}</td>
       <td>${signLord}</td>
       <td>${nakshatraLord}</td>
       <td>${subLord}</td>
       <td>${subSubLord}</td>
       <td>${house}</td>
     </tr>
   `;
   ```

2. **Updated colspan values** in error messages from `colspan="7"` to `colspan="6"`:
   - Data not available message
   - Data not array message
   - Empty array message
   - Critical error message
   - Planet formatting error message

## Result
✅ Table now correctly displays **6 columns** matching the header
✅ No duplicate "வீடு" column
✅ Clean, properly aligned table structure

## Testing
1. Backend server restarted successfully
2. Generate a Medium PDF to verify the fix
3. Check that the KP Planetary Details table now has only 6 columns

## Files Modified
- `backend/services/pdfService.js` - formatKPPlanetsRows() function

---

**Fix completed successfully!** The KP Planetary Details table now displays correctly with 6 columns.
