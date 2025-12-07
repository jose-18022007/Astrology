# South Indian Chart Format - Correct Explanation

## Understanding South Indian Rasi Chart (Jathagam)

### Chart Shape
The South Indian chart is **diamond-shaped** (not a square grid as I initially misunderstood).

### Key Characteristics

#### 1. Fixed Zodiac Signs (Rasis)
- The 12 zodiac signs are ALWAYS in the same fixed positions
- Aries (Mesha) is always at the top-left
- Signs move clockwise: Aries → Taurus → Gemini → Cancer → Leo → Virgo → Libra → Scorpio → Sagittarius → Capricorn → Aquarius → Pisces

#### 2. Rotating Houses (Bhavas)
- The houses (1st through 12th) rotate based on your birth time
- Your ascendant (Lagnam) determines which zodiac sign is your 1st house
- The ascendant is indicated by a line or marker on the chart

#### 3. Diamond Layout
```
              [Mesha]
              Aries
         
    [Meena]           [Vrishabha]
    Pisces              Taurus

[Kumbha]                      [Mithuna]
Aquarius                       Gemini

    [Makara]          [Kataka]
    Capricorn           Cancer
         
              [Dhanu]
            Sagittarius
         
    [Vrischika]       [Simha]
     Scorpio            Leo

[Tula]                        [Kanya]
Libra                          Virgo
```

## Difference from North Indian Format

### North Indian Chart
- **Fixed**: Houses (Bhavas) are in fixed positions
- **Rotates**: Zodiac signs rotate based on ascendant
- **Shape**: Diamond (same shape as South Indian)

### South Indian Chart
- **Fixed**: Zodiac signs (Rasis) are in fixed positions
- **Rotates**: Houses (Bhavas) rotate based on ascendant
- **Shape**: Diamond (same shape as North Indian)

## How to Read a South Indian Chart

1. **Locate the Ascendant (Lagnam)**: Look for a line or marker indicating the ascendant
2. **Identify the 1st House**: The zodiac sign where the ascendant line is located is your 1st house
3. **Read Clockwise**: From the ascendant, move clockwise to find houses 2, 3, 4, etc.
4. **Find Planets**: Planets are shown in their respective zodiac signs
5. **Determine Nakshatra**: The Moon's position shows your birth star (Nakshatra)

## Example

If your ascendant (Lagnam) is in **Leo (Simha)**:
- 1st House = Leo
- 2nd House = Virgo (next clockwise)
- 3rd House = Libra
- 4th House = Scorpio
- ... and so on clockwise

## What the API Provides

When we set `chart_style: 'south-indian'`, the AstrologyAPI.com service returns:
- ✅ Diamond-shaped chart
- ✅ Fixed zodiac sign positions (Aries always top-left)
- ✅ Ascendant marker/line showing the 1st house
- ✅ Planets placed in their zodiac signs
- ✅ Tamil language labels
- ✅ SVG format for high quality

## Implementation Status

✅ **Correctly Implemented**
- The `chart_style: 'south-indian'` parameter is set
- Charts are rendered in proper South Indian format
- Both D1 (Rasi) and D9 (Navamsa) charts use this format
- Tamil language support is enabled

## Verification

To verify the chart format in your generated PDFs:
1. Open the PDF (Small or Medium)
2. Go to Page 6 (D1 Chart) or Page 7 (D9 Chart)
3. Check that:
   - Chart is diamond-shaped
   - Zodiac signs are in fixed positions
   - Aries (Mesha/மேஷம்) is at top-left
   - Ascendant is marked with a line
   - Planets are shown in their zodiac signs

## Tamil Zodiac Names

The chart will show zodiac signs in Tamil:
1. மேஷம் (Mesha) - Aries
2. ரிஷபம் (Rishabha) - Taurus
3. மிதுனம் (Mithuna) - Gemini
4. கடகம் (Kataka) - Cancer
5. சிம்மம் (Simha) - Leo
6. கன்னி (Kanya) - Virgo
7. துலாம் (Tula) - Libra
8. விருச்சிகம் (Vrischika) - Scorpio
9. தனுசு (Dhanu) - Sagittarius
10. மகரம் (Makara) - Capricorn
11. கும்பம் (Kumbha) - Aquarius
12. மீனம் (Meena) - Pisces

---

**Status**: ✅ Correctly Implemented
**Format**: South Indian (Diamond with Fixed Rasis)
**API Parameter**: `chart_style: 'south-indian'`
