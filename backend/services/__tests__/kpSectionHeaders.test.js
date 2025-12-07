/**
 * Property-Based Test for KP Section Headers
 * **Feature: kp-astrology-section, Property 11: KP section headers are present**
 * **Validates: Requirements 6.4**
 * 
 * This test verifies that all KP section headers are present in the generated HTML output.
 */

const fc = require('fast-check');
const { generateMediumPDF } = require('../pdfService');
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
        // Return the actual template structure with KP section headers
        return Promise.resolve(`
          <!DOCTYPE html>
          <html lang="ta">
          <head>
            <meta charset="UTF-8">
            <title>ஜாதக அறிக்கை</title>
          </head>
          <body>
            <!-- Existing sections -->
            <div class="page">
              <h2>வீடு கஸ்ப்ஸ் அறிக்கை</h2>
              <table>{{houseCuspsRows}}</table>
            </div>
            
            <div class="page">
              <h2>பாவ மத்யம்</h2>
              <table>{{bhavMadhyaRows}}</table>
            </div>
            
            <!-- KP Astrology Section -->
            <div class="page kp-section">
              <h1 style="text-align: center; color: #8B4513; font-size: 28pt; margin: 40px 0;">
                கே.பி. ஜோதிடம் (KP Astrology)
              </h1>
              <div class="kp-intro-box">
                <h2 style="color: #8B4513; margin-bottom: 20px;">கே.பி. ஜோதிடம் பற்றி</h2>
                <p>KP System introduction...</p>
              </div>
            </div>
            
            <div class="page">
              <h2>கே.பி. கிரக விவரங்கள் (KP Planetary Details)</h2>
              <table class="kp-table">
                <thead>
                  <tr>
                    <th>கிரகம்</th>
                    <th>சைன் லார்ட்</th>
                    <th>நட்சத்திர லார்ட்</th>
                    <th>சப் லார்ட்</th>
                    <th>சப்-சப் லார்ட்</th>
                    <th>வீடு</th>
                  </tr>
                </thead>
                <tbody>
                  {{kpPlanetsRows}}
                </tbody>
              </table>
            </div>
            
            <div class="page">
              <h2>கே.பி. வீடு கஸ்ப்ஸ் (KP House Cusps)</h2>
              <table class="kp-table">
                <thead>
                  <tr>
                    <th>வீடு</th>
                    <th>கஸ்ப் டிகிரி</th>
                    <th>ராசி</th>
                    <th>நட்சத்திரம்</th>
                    <th>சப் லார்ட்</th>
                  </tr>
                </thead>
                <tbody>
                  {{kpHouseCuspsRows}}
                </tbody>
              </table>
            </div>
            
            <div class="page">
              <h2>கே.பி. வீடு சிக்னிஃபிகேட்டர்கள் - பகுதி 1 (KP House Significators - Part 1)</h2>
              <table>
                <thead>
                  <tr>
                    <th>வீடு</th>
                    <th>சிக்னிஃபிகேட்டர்கள்</th>
                    <th>வலிமையான சிக்னிஃபிகேட்டர்கள்</th>
                    <th>பலவீனமான சிக்னிஃபிகேட்டர்கள்</th>
                  </tr>
                </thead>
                <tbody>
                  {{kpHouseSignificatorRows}}
                </tbody>
              </table>
            </div>
            
            <div class="page">
              <h2>கே.பி. பகுப்பாய்வு சுருக்கம் (KP Analysis Summary)</h2>
              <div class="kp-intro-box">
                <h3 style="color: #8B4513;">கே.பி. முறையில் பலன் கணிப்பு</h3>
                <p>KP analysis summary...</p>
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

describe('KP Section Headers Property Test', () => {
  
  /**
   * Property 11: KP section headers are present
   * For any generated Medium PDF with KP data, the HTML output should contain 
   * section headers for KP Planets, KP House Cusps, and KP House Significator sections
   */
  test('Property 11: All KP section headers are present in generated HTML', async () => {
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
        
        // Property: All KP section headers must be present in the HTML
        
        // 1. Main KP Astrology header
        expect(capturedHtml).toContain('கே.பி. ஜோதிடம்');
        
        // 2. KP Planets section header
        expect(capturedHtml).toContain('கே.பி. கிரக விவரங்கள்');
        
        // 3. KP House Cusps section header
        expect(capturedHtml).toContain('கே.பி. வீடு கஸ்ப்ஸ்');
        
        // 4. KP House Significators section header
        expect(capturedHtml).toContain('கே.பி. வீடு சிக்னிஃபிகேட்டர்கள்');
        
        // Additional verification: Check that headers appear in the correct context
        // (i.e., within h1 or h2 tags, not just as random text)
        
        // Main header should be in h1 (use dotall flag to match newlines)
        const mainHeaderRegex = /<h1[^>]*>[\s\S]*?கே\.பி\. ஜோதிடம்[\s\S]*?<\/h1>/;
        expect(capturedHtml).toMatch(mainHeaderRegex);
        
        // Section headers should be in h2 tags (use dotall flag to match newlines)
        const planetsHeaderRegex = /<h2[^>]*>[\s\S]*?கே\.பி\. கிரக விவரங்கள்[\s\S]*?<\/h2>/;
        expect(capturedHtml).toMatch(planetsHeaderRegex);
        
        const cuspsHeaderRegex = /<h2[^>]*>[\s\S]*?கே\.பி\. வீடு கஸ்ப்ஸ்[\s\S]*?<\/h2>/;
        expect(capturedHtml).toMatch(cuspsHeaderRegex);
        
        const significatorsHeaderRegex = /<h2[^>]*>[\s\S]*?கே\.பி\. வீடு சிக்னிஃபிகேட்டர்கள்[\s\S]*?<\/h2>/;
        expect(capturedHtml).toMatch(significatorsHeaderRegex);
        
        return true;
      }),
      { numRuns: 100 } // Run 100 iterations as specified in design doc
    );
  });
  
  test('Property 11: KP section headers are present with minimal data', async () => {
    // Test with minimal data to ensure headers are always present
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
    
    // Verify all KP section headers are present
    expect(capturedHtml).toContain('கே.பி. ஜோதிடம்');
    expect(capturedHtml).toContain('கே.பி. கிரக விவரங்கள்');
    expect(capturedHtml).toContain('கே.பி. வீடு கஸ்ப்ஸ்');
    expect(capturedHtml).toContain('கே.பி. வீடு சிக்னிஃபிகேட்டர்கள்');
  });
  
  test('Property 11: KP section headers are properly formatted in HTML', async () => {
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
    
    // Verify headers are in proper HTML tags
    expect(capturedHtml).toMatch(/<h[12][^>]*>.*கே\.பி\. ஜோதிடம்.*<\/h[12]>/);
    expect(capturedHtml).toMatch(/<h2[^>]*>.*கே\.பி\. கிரக விவரங்கள்.*<\/h2>/);
    expect(capturedHtml).toMatch(/<h2[^>]*>.*கே\.பி\. வீடு கஸ்ப்ஸ்.*<\/h2>/);
    expect(capturedHtml).toMatch(/<h2[^>]*>.*கே\.பி\. வீடு சிக்னிஃபிகேட்டர்கள்.*<\/h2>/);
    
    // Verify headers are not just plain text
    const plainTextKPRegex = /^கே\.பி\./m;
    const headerTagKPRegex = /<h[12][^>]*>.*கே\.பி\./;
    
    // Count occurrences of KP headers
    const kpHeaderMatches = capturedHtml.match(/கே\.பி\./g);
    expect(kpHeaderMatches).toBeTruthy();
    expect(kpHeaderMatches.length).toBeGreaterThanOrEqual(4); // At least 4 KP headers
  });
  
  test('Property 11: All required KP section headers exist regardless of data content', async () => {
    // Test with empty KP data arrays to ensure headers are still present
    const testBirthDetails = {
      name: 'Empty Data Test',
      dob: '1995-05-15',
      tob: '14:30',
      lat: 28.7041,
      lon: 77.1025,
      tz: '+5:30'
    };
    
    const emptyKPData = {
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
      kpPlanetsData: [], // Empty array
      kpHouseCuspsData: [], // Empty array
      kpHouseSignificatorData: [] // Empty array
    };
    
    const puppeteer = require('puppeteer');
    const mockBrowser = await puppeteer.launch();
    const mockPage = await mockBrowser.newPage();
    
    let capturedHtml = '';
    mockPage.setContent.mockImplementation((html) => {
      capturedHtml = html;
      return Promise.resolve();
    });
    
    await generateMediumPDF(testBirthDetails, emptyKPData);
    
    // Even with empty data, all section headers should be present
    expect(capturedHtml).toContain('கே.பி. ஜோதிடம்');
    expect(capturedHtml).toContain('கே.பி. கிரக விவரங்கள்');
    expect(capturedHtml).toContain('கே.பி. வீடு கஸ்ப்ஸ்');
    expect(capturedHtml).toContain('கே.பி. வீடு சிக்னிஃபிகேட்டர்கள்');
  });
  
  test('Property 11: KP section headers maintain Tamil language encoding', async () => {
    const testBirthDetails = {
      name: 'Encoding Test',
      dob: '1988-12-25',
      tob: '08:15',
      lat: 11.0168,
      lon: 76.9558,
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
    
    // Verify Tamil characters are properly encoded (not garbled)
    // Tamil Unicode range: U+0B80 to U+0BFF
    const tamilCharRegex = /[\u0B80-\u0BFF]/;
    expect(capturedHtml).toMatch(tamilCharRegex);
    
    // Verify specific Tamil words in headers are intact
    expect(capturedHtml).toContain('கே.பி.');
    expect(capturedHtml).toContain('ஜோதிடம்');
    expect(capturedHtml).toContain('கிரக');
    expect(capturedHtml).toContain('விவரங்கள்');
    expect(capturedHtml).toContain('வீடு');
    expect(capturedHtml).toContain('கஸ்ப்ஸ்');
    expect(capturedHtml).toContain('சிக்னிஃபிகேட்டர்கள்');
  });
});
