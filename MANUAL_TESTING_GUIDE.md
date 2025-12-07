# KP Astrology Section - Manual Testing Guide

## Overview

This guide provides step-by-step instructions for manually testing and validating the KP Astrology section in the Medium PDF report.

## Prerequisites

1. Backend server must be running
2. Node.js and npm installed
3. PDF readers available (Chrome, Firefox, Adobe Reader recommended)

## Step 1: Generate Test PDF

Run the test script to generate a PDF with KP sections:

```bash
node backend/scripts/generateTestPDF.js
```

This will:
- Generate a Medium PDF with test birth details
- Save it to `backend/test-output/` directory
- Display a summary of the generated content
- Show a checklist for manual validation

## Step 2: Visual Inspection Checklist

### 2.1 Page Count Verification
- [ ] Open the generated PDF
- [ ] Count the total number of pages
- [ ] Verify the KP section spans approximately 10-12 pages
- [ ] Note: Total PDF may be longer due to other sections

**Expected Result**: KP sections should add 10-12 pages to the PDF

### 2.2 KP Planets Analysis Section
- [ ] Locate the "கேபி கிரக விவரங்கள்" (KP Planets Analysis) section
- [ ] Verify table contains all 9 planets (சூரியன், சந்திரன், செவ்வாய், புதன், குரு, சுக்கிரன், சனி, ராகு, கேது)
- [ ] Check each planet row has: Sign Lord, Nakshatra Lord, Sub Lord, Sub-Sub Lord
- [ ] Verify table headers are clear and in Tamil
- [ ] Check table borders and cell spacing
- [ ] Verify no text overflow or truncation

**Expected Result**: Complete, well-formatted table with all planetary KP details

### 2.3 KP House Cusps Section
- [ ] Locate the "கேபி வீடு கஸ்ப்ஸ்" (KP House Cusps) section
- [ ] Verify table contains all 12 houses
- [ ] Check each house has: Degree, Sign, Nakshatra, Sub Lord
- [ ] Verify consistent formatting across all 12 rows
- [ ] Check alignment of degree values
- [ ] Verify Tamil text is readable

**Expected Result**: Complete 12-house table with proper formatting

### 2.4 KP House Significator Section
- [ ] Locate the "கேபி வீடு சிக்னிஃபிகேட்டர்" (KP House Significator) section
- [ ] Verify data for all 12 houses
- [ ] Check significator planets are listed for each house
- [ ] Verify strong/weak significator distinction (if applicable)
- [ ] Check table structure and readability

**Expected Result**: Complete significator data for all 12 houses

### 2.5 Page Break Validation
- [ ] Scroll through the entire KP section
- [ ] Check that no tables are split across page breaks
- [ ] Verify section headers appear at the top of pages
- [ ] Check for orphaned rows or headers

**Expected Result**: Tables should remain intact on single pages or break cleanly between complete rows

### 2.6 Tamil Text Rendering
- [ ] Verify all Tamil characters render correctly
- [ ] Check for missing glyphs or boxes (□)
- [ ] Verify Tamil numerals if used
- [ ] Check diacritical marks are properly displayed
- [ ] Verify font consistency throughout Tamil text

**Expected Result**: All Tamil text should be clear and properly rendered

### 2.7 Layout and Styling
- [ ] Check section headers are prominent and clear
- [ ] Verify consistent font sizes throughout
- [ ] Check table cell padding and spacing
- [ ] Verify alignment (left/center/right) is appropriate
- [ ] Check for any overlapping content
- [ ] Verify margins are consistent
- [ ] Check background colors (if any) render correctly

**Expected Result**: Professional, consistent layout with clear visual hierarchy

## Step 3: Cross-Browser Testing

### 3.1 Chrome Browser
1. Open the PDF in Chrome (drag and drop into browser)
2. Verify all content renders correctly
3. Test zoom in/out functionality
4. Check print preview
5. Note any rendering issues

### 3.2 Firefox Browser
1. Open the PDF in Firefox
2. Verify all content renders correctly
3. Compare with Chrome rendering
4. Check for any differences in Tamil text
5. Note any rendering issues

### 3.3 Adobe Reader (Optional)
1. Open the PDF in Adobe Reader/Acrobat
2. Verify all content renders correctly
3. Check document properties
4. Verify fonts are embedded
5. Note any rendering issues

## Step 4: File Size Validation
- [ ] Check the PDF file size
- [ ] Verify it is under 5MB
- [ ] If over 5MB, investigate potential causes (images, fonts, etc.)

**Expected Result**: PDF should be under 5MB for reasonable download/email size

## Step 5: Content Accuracy

### 5.1 Data Completeness
- [ ] Verify all expected KP data is present
- [ ] Check for "தரவு கிடைக்கவில்லை" (Data not available) messages
- [ ] If mock data is used, verify it's clearly indicated (check console output)

### 5.2 Data Consistency
- [ ] Cross-check a few data points between sections
- [ ] Verify planet names are consistent across sections
- [ ] Check house numbers are sequential (1-12)

## Step 6: Document Issues

If you find any issues, document them with:
- Screenshot of the issue
- Page number where it occurs
- Description of the problem
- Browser/PDF reader used
- Expected vs actual behavior

## Common Issues and Solutions

### Issue: Tamil text shows as boxes
**Solution**: Font may not be embedded. Check PDF generation settings.

### Issue: Tables split across pages
**Solution**: Adjust CSS page-break properties in template.

### Issue: PDF file size too large
**Solution**: Optimize images, check font embedding, reduce redundant content.

### Issue: Layout overlaps or misaligns
**Solution**: Review CSS styling, check for conflicting styles.

## Test Results Template

```
Test Date: [DATE]
Tester: [NAME]
PDF File: [FILENAME]
File Size: [SIZE] MB

PASS/FAIL SUMMARY:
□ Page count (10-12 pages): PASS / FAIL
□ KP Planets table: PASS / FAIL
□ KP House Cusps table: PASS / FAIL
□ KP House Significator table: PASS / FAIL
□ Page breaks: PASS / FAIL
□ Chrome rendering: PASS / FAIL
□ Firefox rendering: PASS / FAIL
□ Adobe Reader rendering: PASS / FAIL (if tested)
□ Tamil text: PASS / FAIL
□ Layout quality: PASS / FAIL
□ File size: PASS / FAIL

ISSUES FOUND:
1. [Description]
2. [Description]
...

OVERALL RESULT: PASS / FAIL

NOTES:
[Additional observations]
```

## Validation Requirements

According to the specification (Requirements 6.1, 6.2, 6.3, 8.1, 8.2, 8.3, 8.4, 8.5):

- ✓ KP section should span 10-12 pages
- ✓ Page breaks should not split tables
- ✓ Styling should be consistent with existing PDF
- ✓ Visual hierarchy should be clear
- ✓ Tables should use appropriate formatting
- ✓ Font sizes and weights should distinguish headers from data
- ✓ Spacing and alignment should be consistent
- ✓ Content should be legible and professional

## Next Steps

After completing manual testing:
1. Document all findings
2. Create issues for any problems found
3. Update the task status in tasks.md
4. Share results with the team
5. If issues found, prioritize and fix them
6. Re-test after fixes are applied

## Contact

If you encounter issues or need clarification, refer to:
- Design document: `.kiro/specs/kp-astrology-section/design.md`
- Requirements document: `.kiro/specs/kp-astrology-section/requirements.md`
- Tasks document: `.kiro/specs/kp-astrology-section/tasks.md`
