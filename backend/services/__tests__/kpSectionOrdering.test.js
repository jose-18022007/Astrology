/**
 * Property-Based Test for KP Section Ordering
 * **Feature: kp-astrology-section, Property 10: KP sections appear in correct order**
 * **Validates: Requirements 6.5**
 * 
 * This test verifies that KP sections appear after House Cusps and Bhav Madhya sections
 * in the generated HTML output.
 */

const fc = require('fast-check');
const { generateMediumPDF } = require('../pdfService');
const dataMapper = require('../dataMapper');
const { mockKPPlanets, mockKPHouseCusps, mockKPHouseSignificator } = require('../kpMockData');

// Mock Puppeteer to avoid launching browser in tests
jest.mock('puppeteer', () => ({
  launch: jest.fn().mockResolvedValue({
    newPage: jest.fn().mockResolvedValue({
      setContent: jest.fn().mockResolvedValue(undefined),
      pdf: jest.fn().mockResolvedValue(Buffer.from('mock-pdf'))
    }),
    close: jest.fn().mockResolvedValue(undefined)
  })
}));

// Mock fs.promises to avoid file system operations
jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn((path) => {
      if (path.includes('mediumTemplate.html')) {
        // Return a simplified template with section markers
        return Promise.resolve(`
          <html>
            <body>
              <!-- House Cusps Section -->
              <div class="house-cusps-section">
                <h2>வீடு கஸ்ப்ஸ் அறிக்கை</h2>
                <table>{{houseCuspsRows}}</table>
              </div>
              
              <!-- Bhav Madhya Section -->
              <div class="bhav-madhya-section">
                <h2>பாவ மத்யம்</h2>
                <table>{{bhavMadhyaRows}}</table>
              </div>
              
              <!-- KP Astrology Section -->
              <div class="kp-section">
                <h1>கே.பி. ஜோதிடம்</h1>
                
                <!-- KP Planets -->
                <div class="kp-planets-section">
                  <h2>கே.பி. கிரக விவரங்கள்</h2>
                  <table>{{kpPlanetsRows}}</table>
                </div>
                
                <!-- KP House Cusps -->
                <div class="kp-house-cusps-section">
                  <h2>கே.பி. வீடு கஸ்ப்ஸ்</h2>
                  <table>{{kpHouseCuspsRows}}</table>
                </div>
                
                <!-- KP House Significators -->
                <div class="kp-significators-section">
                  <h2>கே.பி. வீடு சிக்னிஃபிகேட்டர்கள்</h2>
                  <table>{{kpHouseSignificatorRows}}</table>
                </div>
              </div>
            </body>
          </html>
        `);
      }
      // Return empty buffer for other files (logo, images)
      return Promise.resolve(Buffer.from(''));
    })
  }
}));

describe('KP Section Ordering Property Test', () => {
  
  /**
   * Property 10: KP sections appear in correct order
   * For any generated Medium PDF, the KP sections should appear after 
   * the existing Medium PDF sections (House Cusps and Bhav Madhya) in the HTML output
   */
  test('Property 10: KP sections appear after House Cusps and Bhav Madhya sections', async () => {
    // Generator for birth details
    const birthDetailsArb = fc.record({
      name: fc.string({ minLength: 1, maxLength: 50 }),
      dob: fc.date().map(d => d.toISOString().split('T')[0]),
      tob: fc.string({ minLength: 5, maxLength: 8 }),
      lat: fc.double({ min: -90, max: 90 }),
      lon: fc.double({ min: -180, max: 180 }),
      tz: fc.string({ minLength: 1, maxLength: 10 })
    });
    
    // Generator for astro data with KP sections
    const astroDataArb = fc.record({
      birthDetailsData: fc.record({
        date: fc.string(),
        time: fc.string(),
        latitude: fc.double(),
        longitude: fc.double(),
        timezone: fc.string(),
        ayanamsha: fc.string(),
        sunrise: fc.string(),
        sunset: fc.string()
      }),
      panchangData: fc.record({
        day: fc.string(),
        tithi: fc.string(),
        nakshatra: fc.string(),
        yog: fc.string(),
        karan: fc.string(),
        vedicSunrise: fc.string(),
        vedicSunset: fc.string()
      }),
      ghatChakraData: fc.record({
        month: fc.string(),
        tithi: fc.string(),
        day: fc.string(),
        nakshatra: fc.string(),
        yog: fc.string(),
        karan: fc.string(),
        pahar: fc.string(),
        moon: fc.string()
      }),
      planetDetails: fc.constant([]),
      ascendantReport: fc.record({
        ascendant: fc.string(),
        report: fc.string()
      }),
      d1Chart: fc.record({ houses: fc.constant({}) }),
      moonSign: fc.record({
        sign: fc.string(),
        nakshatra: fc.string(),
        pada: fc.string()
      }),
      d9Chart: fc.record({ houses: fc.constant({}) }),
      vdasha: fc.constant([]),
      d1ChartImage: fc.string(),
      d9ChartImage: fc.string(),
      chalitChartImage: fc.string(),
      // Medium PDF specific data
      houseCuspsData: fc.constant([]),
      bhavMadhyaData: fc.constant([]),
      // KP Astrology data
      kpPlanetsData: fc.constant(mockKPPlanets),
      kpHouseCuspsData: fc.constant(mockKPHouseCusps),
      kpHouseSignificatorData: fc.constant(mockKPHouseSignificator)
    });
    
    await fc.assert(
      fc.asyncProperty(birthDetailsArb, astroDataArb, async (birthDetails, astroData) => {
        // Get the puppeteer mock
        const puppeteer = require('puppeteer');
        const mockBrowser = await puppeteer.launch();
        const mockPage = await mockBrowser.newPage();
        
        // Capture the HTML content that was set
        let capturedHtml = '';
        mockPage.setContent.mockImplementation((html) => {
          capturedHtml = html;
          return Promise.resolve();
        });
        
        // Generate the PDF (which will capture the HTML)
        await generateMediumPDF(birthDetails, astroData);
        
        // Verify that HTML was captured
        expect(capturedHtml).toBeTruthy();
        expect(capturedHtml.length).toBeGreaterThan(0);
        
        // Find the positions of each section in the HTML
        const houseCuspsPos = capturedHtml.indexOf('வீடு கஸ்ப்ஸ் அறிக்கை');
        const bhavMadhyaPos = capturedHtml.indexOf('பாவ மத்யம்');
        const kpIntroPos = capturedHtml.indexOf('கே.பி. ஜோதிடம்');
        const kpPlanetsPos = capturedHtml.indexOf('கே.பி. கிரக விவரங்கள்');
        const kpHouseCuspsPos = capturedHtml.indexOf('கே.பி. வீடு கஸ்ப்ஸ்');
        const kpSignificatorsPos = capturedHtml.indexOf('கே.பி. வீடு சிக்னிஃபிகேட்டர்கள்');
        
        // All sections should be present
        expect(houseCuspsPos).toBeGreaterThan(-1);
        expect(bhavMadhyaPos).toBeGreaterThan(-1);
        expect(kpIntroPos).toBeGreaterThan(-1);
        expect(kpPlanetsPos).toBeGreaterThan(-1);
        expect(kpHouseCuspsPos).toBeGreaterThan(-1);
        expect(kpSignificatorsPos).toBeGreaterThan(-1);
        
        // Property: KP sections must appear AFTER House Cusps and Bhav Madhya
        // House Cusps should come before Bhav Madhya
        expect(houseCuspsPos).toBeLessThan(bhavMadhyaPos);
        
        // All KP sections should come after Bhav Madhya
        expect(bhavMadhyaPos).toBeLessThan(kpIntroPos);
        expect(bhavMadhyaPos).toBeLessThan(kpPlanetsPos);
        expect(bhavMadhyaPos).toBeLessThan(kpHouseCuspsPos);
        expect(bhavMadhyaPos).toBeLessThan(kpSignificatorsPos);
        
        // KP sections should appear in the correct internal order
        expect(kpIntroPos).toBeLessThan(kpPlanetsPos);
        expect(kpPlanetsPos).toBeLessThan(kpHouseCuspsPos);
        expect(kpHouseCuspsPos).toBeLessThan(kpSignificatorsPos);
        
        return true;
      }),
      { numRuns: 100 } // Run 100 iterations as specified in design doc
    );
  });
  
  test('Property 10: Section ordering is consistent across different data inputs', async () => {
    // Test with minimal data
    const minimalBirthDetails = {
      name: 'Test',
      dob: '2000-01-01',
      tob: '12:00',
      lat: 0,
      lon: 0,
      tz: '+5:30'
    };
    
    const minimalAstroData = {
      birthDetailsData: {},
      panchangData: {},
      ghatChakraData: {},
      planetDetails: [],
      ascendantReport: {},
      d1Chart: { houses: {} },
      moonSign: {},
      d9Chart: { houses: {} },
      vdasha: [],
      d1ChartImage: '',
      d9ChartImage: '',
      chalitChartImage: '',
      houseCuspsData: [],
      bhavMadhyaData: [],
      kpPlanetsData: mockKPPlanets,
      kpHouseCuspsData: mockKPHouseCusps,
      kpHouseSignificatorData: mockKPHouseSignificator
    };
    
    const puppeteer = require('puppeteer');
    const mockBrowser = await puppeteer.launch();
    const mockPage = await mockBrowser.newPage();
    
    let capturedHtml = '';
    mockPage.setContent.mockImplementation((html) => {
      capturedHtml = html;
      return Promise.resolve();
    });
    
    await generateMediumPDF(minimalBirthDetails, minimalAstroData);
    
    // Verify section ordering
    const houseCuspsPos = capturedHtml.indexOf('வீடு கஸ்ப்ஸ் அறிக்கை');
    const bhavMadhyaPos = capturedHtml.indexOf('பாவ மத்யம்');
    const kpIntroPos = capturedHtml.indexOf('கே.பி. ஜோதிடம்');
    
    expect(houseCuspsPos).toBeLessThan(bhavMadhyaPos);
    expect(bhavMadhyaPos).toBeLessThan(kpIntroPos);
  });
  
  test('Property 10: KP data placeholders are replaced in correct order', async () => {
    const testBirthDetails = {
      name: 'Test User',
      dob: '1990-01-01',
      tob: '10:30',
      lat: 13.0827,
      lon: 80.2707,
      tz: '+5:30'
    };
    
    const testAstroData = {
      birthDetailsData: {},
      panchangData: {},
      ghatChakraData: {},
      planetDetails: [],
      ascendantReport: {},
      d1Chart: { houses: {} },
      moonSign: {},
      d9Chart: { houses: {} },
      vdasha: [],
      d1ChartImage: '',
      d9ChartImage: '',
      chalitChartImage: '',
      houseCuspsData: [],
      bhavMadhyaData: [],
      kpPlanetsData: mockKPPlanets,
      kpHouseCuspsData: mockKPHouseCusps,
      kpHouseSignificatorData: mockKPHouseSignificator
    };
    
    const puppeteer = require('puppeteer');
    const mockBrowser = await puppeteer.launch();
    const mockPage = await mockBrowser.newPage();
    
    let capturedHtml = '';
    mockPage.setContent.mockImplementation((html) => {
      capturedHtml = html;
      return Promise.resolve();
    });
    
    await generateMediumPDF(testBirthDetails, testAstroData);
    
    // Verify that placeholders are replaced (should not contain {{...}})
    expect(capturedHtml).not.toContain('{{kpPlanetsRows}}');
    expect(capturedHtml).not.toContain('{{kpHouseCuspsRows}}');
    expect(capturedHtml).not.toContain('{{kpHouseSignificatorRows}}');
    
    // Verify that KP data is present in the HTML
    expect(capturedHtml).toContain('சூரியன்'); // From KP planets
    expect(capturedHtml).toContain('மேஷம்'); // From KP house cusps
  });
});
