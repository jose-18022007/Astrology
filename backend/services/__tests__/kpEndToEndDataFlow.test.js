/**
 * Property-Based Test for End-to-End KP Data Flow
 * 
 * Feature: kp-astrology-section, Property 12: End-to-end data flow from API to template
 * Validates: Requirements 7.2, 7.3, 7.5
 * 
 * Property: For any Medium PDF generation, KP data should flow from API fetch → data mapping → 
 * template injection, with all three KP datasets present in the final HTML
 */

const fc = require('fast-check');
const { generateMediumPDF } = require('../pdfService');
const { mapMediumPdfData } = require('../dataMapper');
const fs = require('fs').promises;
const path = require('path');

// Mock puppeteer to avoid actual PDF generation
jest.mock('puppeteer', () => ({
  launch: jest.fn().mockResolvedValue({
    newPage: jest.fn().mockResolvedValue({
      setContent: jest.fn(async function(html) {
        // Store the HTML content for verification
        this._htmlContent = html;
        return Promise.resolve();
      }),
      pdf: jest.fn(async function() {
        // Return the HTML content as a buffer for testing
        return Buffer.from(this._htmlContent || 'mock-pdf-data');
      }),
      _htmlContent: null
    }),
    close: jest.fn().mockResolvedValue()
  })
}));

describe('Property-Based Test: End-to-End KP Data Flow', () => {
  
  // Arbitrary generator for planet names in Tamil
  const tamilPlanetArb = fc.constantFrom(
    'சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 
    'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'
  );

  // Arbitrary generator for zodiac signs in Tamil
  const tamilSignArb = fc.constantFrom(
    'மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி',
    'துலாம்', 'விருச்சகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'
  );

  // Arbitrary generator for nakshatra names in Tamil
  const tamilNakshatraArb = fc.constantFrom(
    'அஸ்வினி', 'பரணி', 'கார்த்திகை', 'ரோகிணி', 'மிருகசீரிஷம்',
    'திருவாதிரை', 'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்',
    'பூரம்', 'உத்திரம்', 'அஸ்தம்', 'சித்திரை', 'சுவாதி',
    'விசாகம்', 'அனுஷம்', 'கேட்டை', 'மூலம்', 'பூராடம்',
    'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்', 'பூரட்டாதி',
    'உத்திரட்டாதி', 'ரேவதி'
  );

  // Arbitrary generator for KP planet data
  const kpPlanetArb = fc.record({
    name: tamilPlanetArb,
    signLord: tamilPlanetArb,
    nakshatraLord: tamilPlanetArb,
    subLord: tamilPlanetArb,
    subSubLord: tamilPlanetArb,
    house: fc.integer({ min: 1, max: 12 }).map(String),
    significator: fc.array(fc.integer({ min: 1, max: 12 }), { minLength: 1, maxLength: 5 })
      .map(arr => arr.join(', '))
  });

  // Arbitrary generator for KP house cusp data
  const kpHouseCuspArb = fc.record({
    degree: fc.double({ min: 0, max: 30, noNaN: true }).map(d => d.toFixed(2) + '°'),
    sign: tamilSignArb,
    nakshatra: tamilNakshatraArb,
    subLord: tamilPlanetArb
  });

  // Arbitrary generator for KP house significator data
  const kpHouseSignificatorArb = fc.record({
    significators: fc.array(tamilPlanetArb, { minLength: 0, maxLength: 5 }),
    strongSignificators: fc.array(tamilPlanetArb, { minLength: 0, maxLength: 3 }),
    weakSignificators: fc.array(tamilPlanetArb, { minLength: 0, maxLength: 3 })
  });

  // Arbitrary generator for birth details
  const birthDetailsArb = fc.record({
    name: fc.string({ minLength: 1, maxLength: 50 }),
    dob: fc.date({ min: new Date('1900-01-01'), max: new Date('2024-12-31') })
      .map(d => d.toISOString().split('T')[0]),
    tob: fc.record({
      hour: fc.integer({ min: 0, max: 23 }),
      min: fc.integer({ min: 0, max: 59 })
    }).map(t => `${String(t.hour).padStart(2, '0')}:${String(t.min).padStart(2, '0')}:00`),
    lat: fc.double({ min: -90, max: 90, noNaN: true }),
    lon: fc.double({ min: -180, max: 180, noNaN: true }),
    tz: fc.double({ min: -12, max: 14, noNaN: true })
  });

  // Arbitrary generator for complete API data
  const apiDataArb = fc.record({
    birthDetailsData: fc.record({
      date: fc.string(),
      time: fc.string()
    }),
    panchangData: fc.record({
      day: fc.string()
    }),
    ghatChakraData: fc.record({}),
    planetDetails: fc.array(fc.record({ name: tamilPlanetArb })),
    ascendantReport: fc.record({}),
    d1Chart: fc.record({ houses: fc.record({}) }),
    moonSign: fc.record({}),
    d9Chart: fc.record({ houses: fc.record({}) }),
    friendship: fc.constant(null),
    vdasha: fc.array(fc.record({})),
    d1ChartImage: fc.constant(''),
    d9ChartImage: fc.constant(''),
    chalitChartImage: fc.constant(''),
    houseCuspsData: fc.array(fc.record({})),
    bhavMadhyaData: fc.array(fc.record({})),
    kpPlanetsData: fc.array(kpPlanetArb, { minLength: 9, maxLength: 9 }),
    kpHouseCuspsData: fc.array(kpHouseCuspArb, { minLength: 12, maxLength: 12 }),
    kpHouseSignificatorData: fc.array(kpHouseSignificatorArb, { minLength: 12, maxLength: 12 })
  });

  test('Property 12: End-to-end data flow from API to template', async () => {
    await fc.assert(
      fc.asyncProperty(
        birthDetailsArb,
        apiDataArb,
        async (birthDetails, apiData) => {
          // Step 1: Map the API data
          const mappedData = mapMediumPdfData(apiData);

          // Verify that all three KP datasets are present after mapping
          expect(mappedData).toHaveProperty('kpPlanetsData');
          expect(mappedData).toHaveProperty('kpHouseCuspsData');
          expect(mappedData).toHaveProperty('kpHouseSignificatorData');

          // Verify KP data arrays have correct lengths
          expect(Array.isArray(mappedData.kpPlanetsData)).toBe(true);
          expect(mappedData.kpPlanetsData.length).toBe(9);
          
          expect(Array.isArray(mappedData.kpHouseCuspsData)).toBe(true);
          expect(mappedData.kpHouseCuspsData.length).toBe(12);
          
          expect(Array.isArray(mappedData.kpHouseSignificatorData)).toBe(true);
          expect(mappedData.kpHouseSignificatorData.length).toBe(12);

          // Step 2: Generate PDF (which injects data into template)
          const pdfBuffer = await generateMediumPDF(birthDetails, mappedData);

          // Verify PDF was generated
          expect(pdfBuffer).toBeInstanceOf(Buffer);
          expect(pdfBuffer.length).toBeGreaterThan(0);

          // Step 3: Verify data is present in the generated HTML
          // The mocked puppeteer returns the HTML content as the buffer
          const htmlContent = pdfBuffer.toString('utf-8');

          // Verify KP planets data is injected
          // Check for at least one planet name from the generated data
          const hasPlanetData = mappedData.kpPlanetsData.some(planet => 
            htmlContent.includes(planet.name)
          );
          expect(hasPlanetData).toBe(true);

          // Verify KP house cusps data is injected
          // Check for house labels (வீடு 1, வீடு 2, etc.)
          const hasHouseCuspData = htmlContent.includes('வீடு') || 
                                   mappedData.kpHouseCuspsData.some(cusp => 
                                     htmlContent.includes(cusp.sign)
                                   );
          expect(hasHouseCuspData).toBe(true);

          // Verify KP house significator data is injected
          // Check for significator planets
          const hasSignificatorData = mappedData.kpHouseSignificatorData.some(house =>
            house.significators.some(planet => htmlContent.includes(planet))
          );
          expect(hasSignificatorData).toBe(true);

          // Verify all three KP sections are present in the HTML
          // by checking that the data from all three datasets appears
          const kpSectionsPresent = hasPlanetData && hasHouseCuspData && hasSignificatorData;
          expect(kpSectionsPresent).toBe(true);

          return true;
        }
      ),
      { 
        numRuns: 100, // Run 100 iterations as specified in design doc
        timeout: 60000 // 60 second timeout for async operations
      }
    );
  }, 120000); // 2 minute test timeout

  test('Property 12: End-to-end data flow with null API responses', async () => {
    await fc.assert(
      fc.asyncProperty(
        birthDetailsArb,
        async (birthDetails) => {
          // Create API data with null KP responses (simulating API failure)
          const apiDataWithNullKP = {
            birthDetailsData: {},
            panchangData: {},
            ghatChakraData: {},
            planetDetails: [],
            ascendantReport: {},
            d1Chart: { houses: {} },
            moonSign: {},
            d9Chart: { houses: {} },
            friendship: null,
            vdasha: [],
            d1ChartImage: '',
            d9ChartImage: '',
            chalitChartImage: '',
            houseCuspsData: [],
            bhavMadhyaData: [],
            kpPlanetsData: null,
            kpHouseCuspsData: null,
            kpHouseSignificatorData: null
          };

          // Step 1: Map the API data (should use mock data fallback)
          const mappedData = mapMediumPdfData(apiDataWithNullKP);

          // Verify that mappers provide default/mock data when API returns null
          expect(mappedData.kpPlanetsData).toBeDefined();
          expect(Array.isArray(mappedData.kpPlanetsData)).toBe(true);
          expect(mappedData.kpPlanetsData.length).toBe(9);

          expect(mappedData.kpHouseCuspsData).toBeDefined();
          expect(Array.isArray(mappedData.kpHouseCuspsData)).toBe(true);
          expect(mappedData.kpHouseCuspsData.length).toBe(12);

          expect(mappedData.kpHouseSignificatorData).toBeDefined();
          expect(Array.isArray(mappedData.kpHouseSignificatorData)).toBe(true);
          expect(mappedData.kpHouseSignificatorData.length).toBe(12);

          // Step 2: Generate PDF
          const pdfBuffer = await generateMediumPDF(birthDetails, mappedData);

          // Verify PDF was generated successfully even with null API data
          expect(pdfBuffer).toBeInstanceOf(Buffer);
          expect(pdfBuffer.length).toBeGreaterThan(0);

          // Step 3: Verify mock data is present in the HTML
          const htmlContent = pdfBuffer.toString('utf-8');

          // Verify at least some KP data is present (from mock data)
          const hasSomeKPData = htmlContent.includes('சூரியன்') || 
                                htmlContent.includes('வீடு') ||
                                htmlContent.includes('மேஷம்');
          expect(hasSomeKPData).toBe(true);

          return true;
        }
      ),
      { 
        numRuns: 100,
        timeout: 60000
      }
    );
  }, 120000);

  test('Property 12: Verify template placeholders are replaced', async () => {
    await fc.assert(
      fc.asyncProperty(
        birthDetailsArb,
        apiDataArb,
        async (birthDetails, apiData) => {
          // Map the data
          const mappedData = mapMediumPdfData(apiData);

          // Generate PDF
          const pdfBuffer = await generateMediumPDF(birthDetails, mappedData);
          const htmlContent = pdfBuffer.toString('utf-8');

          // Verify that template placeholders are NOT present in final HTML
          // (they should be replaced with actual data)
          expect(htmlContent).not.toContain('{{kpPlanetsRows}}');
          expect(htmlContent).not.toContain('{{kpHouseCuspsRows}}');
          expect(htmlContent).not.toContain('{{kpHouseSignificatorRows}}');

          // Verify that at least some actual data is present instead
          const hasActualData = htmlContent.includes('<tr>') && htmlContent.includes('</tr>');
          expect(hasActualData).toBe(true);

          return true;
        }
      ),
      { 
        numRuns: 100,
        timeout: 60000
      }
    );
  }, 120000);

  test('Property 12: Data integrity through the pipeline', async () => {
    await fc.assert(
      fc.asyncProperty(
        birthDetailsArb,
        apiDataArb,
        async (birthDetails, apiData) => {
          // Step 1: Map the data
          const mappedData = mapMediumPdfData(apiData);

          // Verify data integrity after mapping
          // Check that planet names are preserved
          for (let i = 0; i < apiData.kpPlanetsData.length; i++) {
            expect(mappedData.kpPlanetsData[i].name).toBe(apiData.kpPlanetsData[i].name);
            expect(mappedData.kpPlanetsData[i].signLord).toBe(apiData.kpPlanetsData[i].signLord);
            expect(mappedData.kpPlanetsData[i].nakshatraLord).toBe(apiData.kpPlanetsData[i].nakshatraLord);
          }

          // Check that house cusp data is preserved
          for (let i = 0; i < apiData.kpHouseCuspsData.length; i++) {
            expect(mappedData.kpHouseCuspsData[i].degree).toBe(apiData.kpHouseCuspsData[i].degree);
            expect(mappedData.kpHouseCuspsData[i].sign).toBe(apiData.kpHouseCuspsData[i].sign);
            expect(mappedData.kpHouseCuspsData[i].nakshatra).toBe(apiData.kpHouseCuspsData[i].nakshatra);
          }

          // Check that significator data is preserved
          for (let i = 0; i < apiData.kpHouseSignificatorData.length; i++) {
            expect(mappedData.kpHouseSignificatorData[i].significators)
              .toEqual(apiData.kpHouseSignificatorData[i].significators);
          }

          // Step 2: Generate PDF
          const pdfBuffer = await generateMediumPDF(birthDetails, mappedData);
          const htmlContent = pdfBuffer.toString('utf-8');

          // Step 3: Verify that the data appears in the HTML
          // At least some of the original data should be findable in the HTML
          const someDataPreserved = apiData.kpPlanetsData.some(planet =>
            htmlContent.includes(planet.name)
          ) || apiData.kpHouseCuspsData.some(cusp =>
            htmlContent.includes(cusp.sign)
          );

          expect(someDataPreserved).toBe(true);

          return true;
        }
      ),
      { 
        numRuns: 100,
        timeout: 60000
      }
    );
  }, 120000);
});
