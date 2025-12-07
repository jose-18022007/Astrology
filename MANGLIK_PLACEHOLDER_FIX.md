# Manglik Dosha Placeholder Fix

## Problem
Manglik Dosha section in Medium PDF was showing placeholder text like `{{manglikPercentage}}`, `{{manglikStatusText}}`, etc. instead of actual Tamil values.

## Root Cause
The placeholder replacement logic had two issues:

1. **Order of Operations**: Conditional rendering was happening BEFORE placeholder replacement, which meant placeholders inside conditional blocks were being removed before they could be replaced with actual values.

2. **Triple Braces**: The template uses `{{{manglikReport}}}` (triple braces) for the report field to prevent HTML escaping, but the replacement code only handled double braces `{{manglikReport}}`.

## Solution Applied

### 1. Fixed Order of Operations
Changed the sequence in `backend/services/pdfService.js` `generateMediumPDF()` function:

**Before (incorrect):**
```javascript
// Handle conditional rendering FIRST
if (!manglikData.present) {
  finalHtml = finalHtml.replace(/\{\{#if manglikPresent\}\}[\s\S]*?\{\{\/if\}\}/g, '');
}

// THEN replace placeholders
finalHtml = finalHtml.replace(/\{\{manglikPercentage\}\}/g, ...)
```

**After (correct):**
```javascript
// Replace placeholders FIRST
let finalHtml = html
  .replace(/\{\{manglikPercentage\}\}/g, String(manglikData.percentagePresent || 0))
  .replace(/\{\{manglikPercentageAfter\}\}/g, String(manglikData.percentageAfterCancellation || 0))
  .replace(/\{\{manglikStatusText\}\}/g, escapeHtml(manglikData.status || ''))
  .replace(/\{\{manglikReport\}\}/g, manglikData.report || '')
  .replace(/\{\{\{manglikReport\}\}\}/g, manglikData.report || '')  // Triple braces
  .replace(/\{\{manglikHouseRules\}\}/g, manglikHouseRules)
  .replace(/\{\{manglikAspectRules\}\}/g, manglikAspectRules);

// THEN handle conditional rendering
if (!manglikData.present) {
  finalHtml = finalHtml.replace(/\{\{#if manglikPresent\}\}[\s\S]*?\{\{\/if\}\}/g, '');
}
```

### 2. Added Triple Brace Handling
Added replacement for `{{{manglikReport}}}` in addition to `{{manglikReport}}`:

```javascript
.replace(/\{\{manglikReport\}\}/g, manglikData.report || '')
.replace(/\{\{\{manglikReport\}\}\}/g, manglikData.report || '')  // Triple braces
```

### 3. Added Debug Logging
Added comprehensive logging to track data flow and identify issues:

```javascript
// Log Manglik data received
console.log('✓ Manglik data received:', {
  present: manglikData.present,
  status: manglikData.status,
  percentagePresent: manglikData.percentagePresent,
  hasReport: !!manglikData.report
});

// Log replacement values
console.log('Replacing Manglik placeholders with values:', {
  manglikPercentage: String(manglikData.percentagePresent || 0),
  manglikStatusText: escapeHtml(manglikData.status || '')
});

// Check for remaining placeholders
const remainingManglikPlaceholders = finalHtml.match(/\{\{manglik[^}]+\}\}/g);
if (remainingManglikPlaceholders) {
  console.warn('⚠ WARNING: Manglik placeholders still present:', remainingManglikPlaceholders);
}
```

## Files Modified
- `backend/services/pdfService.js` - Fixed placeholder replacement order and added triple brace handling

## Testing
Created test script `backend/scripts/testManglikPlaceholders.js` to verify placeholder replacement logic in isolation. Test confirms all placeholders are replaced correctly with Tamil text.

## Expected Result
After this fix, the Manglik Dosha section should display:
- தோஷம் சதவீதம்: 27% (instead of `{{manglikPercentage}}%`)
- ரத்து பின் சதவீதம்: 27% (instead of `{{manglikPercentageAfter}}%`)
- நிலை: பயனளிகக்கூடிய (instead of `{{manglikStatusText}}`)
- Full Tamil report text (instead of `{{manglikReport}}`)

## Notes
- Same fix was applied to Kalsarpa Dosha section
- API rate limiting (429 errors) is a separate issue and doesn't affect placeholder replacement
- When API data is unavailable, placeholders are replaced with empty strings or default values
