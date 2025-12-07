/**
 * End-to-End Tests for Medium PDF Generation with KP Sections
 * Tests the complete flow from birth details → API fetch → data mapping → PDF generation
 * 
 * Requirements: 7.5, 8.5
 */

const { generateMediumPDF } = require('../pdfService');
const vedicService = require('../vedicService');
const dataMapper = require('../dataMapper');
const { mockKPPlanets, mockKPHouseCusps, mockKPHouseSignificator } = require('../kpMockData');

// Mock the vedic service to avoid actual API calls
jest.mock('../vedicService');

describe('Medium PDF End-to-End Tests', () => {
  
  const validBirthDetails = {
    name: 'Test User',
    dob: '1990-01-15',
    tob: '10:30:00',
    lat: 13.0827,
    lon: 80.2707,
    tz: 5.5,
    day: 15,
    month: 1,
    year: 1990,
    hour: 10,
    min: 30
  };

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  describe('Complete PDF Generation Flow', () => {
    test('should generate Medium PDF with valid birth details and KP sections', async () => {
      // Mock the vedic service to return complete data including KP sections
      const mockApiData = {
        birthDetailsData: {
          date: '15-01-1990',
          time: '10:30:00',
          latitude: '13.0827',
          longitude: '80.2707',
          timezone: '5.5',
          ayanamsha: 23.85,
          sunrise: '06:30:00',
          sunset: '18:15:00'
        },
        panchangData: {
          day: 'திங்கள்',
          tithi: 'பிரதமை',
          nakshatra: 'அஸ்வினி',
          yog: 'விஷ்கம்பா',
          karan: 'பவ',
          vedicSunrise: '06:30:00',
          vedicSunset: '18:15:00'
        },
        ghatChakraData: {
          month: 'தை',
          tithi: 'பிரதமை',
          day: 'திங்கள்',
          nakshatra: 'அஸ்வினி',
          yog: 'விஷ்கம்பா',
          karan: 'பவ',
          pahar: '1',
          moon: 'மேஷம்'
        },
        planetDetails: [
          {
            name: 'சூரியன்',
            sign: 'மகரம்',
            degree: '0.45',
            nakshatra: 'உத்திராடம்',
            house: '10',
            isRetrograde: false
          },
          {
            name: 'சந்திரன்',
            sign: 'மேஷம்',
            degree: '15.30',
            nakshatra: 'அஸ்வினி',
            house: '1',
            isRetrograde: false
          }
        ],
        ascendantReport: {
          ascendant: 'மேஷம்',
          report: 'நீங்கள் தைரியமானவர்'
        },
        d1Chart: {
          houses: {
            1: { planets: ['சந்திரன்'] },
            10: { planets: ['சூரியன்'] }
          }
        },
        moonSign: {
          sign: 'மேஷம்',
          nakshatra: 'அஸ்வினி',
          pada: '1'
        },
        d9Chart: {
          houses: {
            1: { planets: [] }
          }
        },
        vdasha: [],
        d1ChartImage: '',
        d9ChartImage: '',
        chalitChartImage: '',
        houseCuspsData: [
          { houseNumber: '1', degree: '0.00', sign: 'மேஷம்', nakshatra: 'அஸ்வினி', sandhi: 'இல்லை' }
        ],
        bhavMadhyaData: [
          { houseNumber: '1', degree: '15.00', sign: 'மேஷம்', nakshatra: 'அஸ்வினி', pada: '1' }
        ],
        kpPlanetsData: mockKPPlanets,
        kpHouseCuspsData: mockKPHouseCusps,
        kpHouseSignificatorData: mockKPHouseSignificator
      };

      vedicService.fetchMediumPdfData.mockResolvedValue(mockApiData);

      // Fetch data through vedic service
      const apiData = await vedicService.fetchMediumPdfData(validBirthDetails);

      // Map the data
      const mappedData = dataMapper.mapMediumPdfData(apiData);

      // Verify KP data is present in mapped data
      expect(mappedData).toHaveProperty('kpPlanetsData');
      expect(mappedData).toHaveProperty('kpHouseCuspsData');
      expect(mappedData).toHaveProperty('kpHouseSignificatorData');
      
      expect(mappedData.kpPlanetsData).toHaveLength(9);
      expect(mappedData.kpHouseCuspsData).toHaveLength(12);
      expect(mappedData.kpHouseSignificatorData).toHaveLength(12);

      // Generate PDF
      const pdfBuffer = await generateMediumPDF(validBirthDetails, mappedData);

      // Verify PDF was generated
      expect(pdfBuffer).toBeInstanceOf(Buffer);
      expect(pdfBuffer.length).toBeGreaterThan(0);
      
      // Verify PDF file size is reasonable (under 5MB = 5,242,880 bytes)
      expect(pdfBuffer.length).toBeLessThan(5 * 1024 * 1024);
      
      // Verify PDF header (PDF files start with %PDF-)
      const pdfHeader = pdfBuffer.toString('utf8', 0, 5);
      expect(pdfHeader).toBe('%PDF-');
    }, 30000); // 30 second timeout for PDF generation

    test('should generate PDF with API endpoints disabled (mock data scenario)', async () => {
      // Mock the vedic service to return data with null KP endpoints
      const mockApiDataWithNullKP = {
        birthDetailsData: {
          date: '15-01-1990',
          time: '10:30:00',
          latitude: '13.0827',
          longitude: '80.2707',
          timezone: '5.5',
          ayanamsha: 23.85,
          sunrise: '06:30:00',
          sunset: '18:15:00'
        },
        panchangData: {
          day: 'திங்கள்',
          tithi: 'பிரதமை',
          nakshatra: 'அஸ்வினி',
          yog: 'விஷ்கம்பா',
          karan: 'பவ',
          vedicSunrise: '06:30:00',
          vedicSunset: '18:15:00'
        },
        ghatChakraData: {},
        planetDetails: [],
        ascendantReport: { ascendant: 'மேஷம்', report: '' },
        d1Chart: { houses: {} },
        moonSign: {},
        d9Chart: { houses: {} },
        vdasha: [],
        d1ChartImage: '',
        d9ChartImage: '',
        chalitChartImage: '',
        houseCuspsData: [],
        bhavMadhyaData: [],
        // KP endpoints return null (API not available)
        kpPlanetsData: null,
        kpHouseCuspsData: null,
        kpHouseSignificatorData: null
      };

      vedicService.fetchMediumPdfData.mockResolvedValue(mockApiDataWithNullKP);

      // Fetch data
      const apiData = await vedicService.fetchMediumPdfData(validBirthDetails);

      // Map the data (should use mock data fallback)
      const mappedData = dataMapper.mapMediumPdfData(apiData);

      // Verify mock data is used when API returns null
      expect(mappedData.kpPlanetsData).toHaveLength(9);
      expect(mappedData.kpHouseCuspsData).toHaveLength(12);
      expect(mappedData.kpHouseSignificatorData).toHaveLength(12);

      // Generate PDF
      const pdfBuffer = await generateMediumPDF(validBirthDetails, mappedData);

      // Verify PDF was generated successfully even with null API data
      expect(pdfBuffer).toBeInstanceOf(Buffer);
      expect(pdfBuffer.length).toBeGreaterThan(0);
      expect(pdfBuffer.length).toBeLessThan(5 * 1024 * 1024);
    }, 30000);
  });

  describe('KP Sections Presence Verification', () => {
    test('should include KP section headers in generated HTML', async () => {
      const mockApiData = {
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

      vedicService.fetchMediumPdfData.mockResolvedValue(mockApiData);

      const apiData = await vedicService.fetchMediumPdfData(validBirthDetails);
      const mappedData = dataMapper.mapMediumPdfData(apiData);

      // We can't easily check the HTML content after Puppeteer converts it to PDF,
      // but we can verify the data is properly formatted before PDF generation
      const { formatKPPlanetsRows, formatKPHouseCuspsRows, formatKPHouseSignificatorRows } = require('../pdfService');
      
      const kpPlanetsHtml = formatKPPlanetsRows(mappedData.kpPlanetsData);
      const kpHouseCuspsHtml = formatKPHouseCuspsRows(mappedData.kpHouseCuspsData);
      const kpHouseSignificatorHtml = formatKPHouseSignificatorRows(mappedData.kpHouseSignificatorData);

      // Verify KP planets HTML contains planet names
      expect(kpPlanetsHtml).toContain('சூரியன்');
      expect(kpPlanetsHtml).toContain('சந்திரன்');
      expect(kpPlanetsHtml).toContain('செவ்வாய்');
      
      // Verify KP house cusps HTML contains house numbers
      expect(kpHouseCuspsHtml).toContain('வீடு 1');
      expect(kpHouseCuspsHtml).toContain('வீடு 12');
      
      // Verify KP house significator HTML contains significators
      expect(kpHouseSignificatorHtml).toContain('வீடு 1');
      expect(kpHouseSignificatorHtml).toContain('சூரியன்');
    });
  });

  describe('Tamil Language Content Verification', () => {
    test('should display Tamil language content correctly in KP sections', async () => {
      const { formatKPPlanetsRows, formatKPHouseCuspsRows, formatKPHouseSignificatorRows } = require('../pdfService');
      
      // Test with mock KP data
      const kpPlanetsHtml = formatKPPlanetsRows(mockKPPlanets);
      const kpHouseCuspsHtml = formatKPHouseCuspsRows(mockKPHouseCusps);
      const kpHouseSignificatorHtml = formatKPHouseSignificatorRows(mockKPHouseSignificator);

      // Verify Tamil planet names
      const tamilPlanets = ['சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'];
      tamilPlanets.forEach(planet => {
        expect(kpPlanetsHtml).toContain(planet);
      });

      // Verify Tamil zodiac signs
      const tamilSigns = ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 
                          'துலாம்', 'விருச்சகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'];
      const signsInHtml = tamilSigns.some(sign => kpHouseCuspsHtml.includes(sign));
      expect(signsInHtml).toBe(true);

      // Verify Tamil house labels
      expect(kpHouseCuspsHtml).toContain('வீடு');
      expect(kpHouseSignificatorHtml).toContain('வீடு');

      // Verify Tamil "data not available" message is NOT present (data should be present)
      expect(kpPlanetsHtml).not.toContain('தரவு கிடைக்கவில்லை');
      expect(kpHouseCuspsHtml).not.toContain('தரவு கிடைக்கவில்லை');
      expect(kpHouseSignificatorHtml).not.toContain('தரவு கிடைக்கவில்லை');
    });
  });

  describe('Data Formatting and Readability', () => {
    test('should format KP data correctly with proper HTML structure', async () => {
      const { formatKPPlanetsRows, formatKPHouseCuspsRows, formatKPHouseSignificatorRows } = require('../pdfService');
      
      const kpPlanetsHtml = formatKPPlanetsRows(mockKPPlanets);
      const kpHouseCuspsHtml = formatKPHouseCuspsRows(mockKPHouseCusps);
      const kpHouseSignificatorHtml = formatKPHouseSignificatorRows(mockKPHouseSignificator);

      // Verify HTML table structure
      expect(kpPlanetsHtml).toContain('<tr>');
      expect(kpPlanetsHtml).toContain('</tr>');
      expect(kpPlanetsHtml).toContain('<td');
      expect(kpPlanetsHtml).toContain('</td>');

      expect(kpHouseCuspsHtml).toContain('<tr>');
      expect(kpHouseCuspsHtml).toContain('</tr>');
      
      expect(kpHouseSignificatorHtml).toContain('<tr>');
      expect(kpHouseSignificatorHtml).toContain('</tr>');

      // Verify all 9 planets are formatted
      const planetRowCount = (kpPlanetsHtml.match(/<tr>/g) || []).length;
      expect(planetRowCount).toBe(9);

      // Verify all 12 houses are formatted in cusps
      const cuspRowCount = (kpHouseCuspsHtml.match(/வீடு \d+/g) || []).length;
      expect(cuspRowCount).toBe(12);

      // Verify all 12 houses are formatted in significators
      const sigRowCount = (kpHouseSignificatorHtml.match(/வீடு \d+/g) || []).length;
      expect(sigRowCount).toBe(12);
    });

    test('should include all required KP planet fields', async () => {
      const { formatKPPlanetsRows } = require('../pdfService');
      
      const kpPlanetsHtml = formatKPPlanetsRows(mockKPPlanets);

      // Verify lordship fields are present
      expect(kpPlanetsHtml).toContain('கேது'); // nakshatraLord
      expect(kpPlanetsHtml).toContain('சுக்கிரன்'); // subLord
      expect(kpPlanetsHtml).toContain('சனி'); // subSubLord

      // Verify house and significator fields
      expect(kpPlanetsHtml).toContain('1'); // house number
      expect(kpPlanetsHtml).toContain('1, 5, 9'); // significator
    });

    test('should apply strong/weak styling to significators', async () => {
      const { formatKPHouseSignificatorRows } = require('../pdfService');
      
      const kpHouseSignificatorHtml = formatKPHouseSignificatorRows(mockKPHouseSignificator);

      // Verify strong significator styling (green color)
      expect(kpHouseSignificatorHtml).toContain('color: #27ae60');
      
      // Verify weak significator styling (red color)
      expect(kpHouseSignificatorHtml).toContain('color: #e74c3c');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    test('should handle empty KP data arrays gracefully', async () => {
      const { formatKPPlanetsRows, formatKPHouseCuspsRows, formatKPHouseSignificatorRows } = require('../pdfService');
      
      const emptyPlanetsHtml = formatKPPlanetsRows([]);
      const emptyCuspsHtml = formatKPHouseCuspsRows([]);
      const emptySigHtml = formatKPHouseSignificatorRows([]);

      // Verify "data not available" message is shown
      expect(emptyPlanetsHtml).toContain('தரவு கிடைக்கவில்லை');
      expect(emptyCuspsHtml).toContain('தரவு கிடைக்கவில்லை');
      expect(emptySigHtml).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should handle null KP data gracefully', async () => {
      const { formatKPPlanetsRows, formatKPHouseCuspsRows, formatKPHouseSignificatorRows } = require('../pdfService');
      
      const nullPlanetsHtml = formatKPPlanetsRows(null);
      const nullCuspsHtml = formatKPHouseCuspsRows(null);
      const nullSigHtml = formatKPHouseSignificatorRows(null);

      // Verify "data not available" message is shown
      expect(nullPlanetsHtml).toContain('தரவு கிடைக்கவில்லை');
      expect(nullCuspsHtml).toContain('தரவு கிடைக்கவில்லை');
      expect(nullSigHtml).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should escape HTML special characters in KP data', async () => {
      const { formatKPPlanetsRows } = require('../pdfService');
      
      const maliciousData = [{
        name: '<script>alert("xss")</script>',
        signLord: 'சூரியன்',
        nakshatraLord: 'கேது',
        subLord: 'சுக்கிரன்',
        subSubLord: 'சனி',
        house: '1',
        significator: '1, 5, 9'
      }];
      
      const html = formatKPPlanetsRows(maliciousData);
      
      // Verify HTML is escaped
      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;');
    });
  });

  describe('PDF Generation Performance', () => {
    test('should generate PDF within reasonable time (under 30 seconds)', async () => {
      const mockApiData = {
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

      vedicService.fetchMediumPdfData.mockResolvedValue(mockApiData);

      const apiData = await vedicService.fetchMediumPdfData(validBirthDetails);
      const mappedData = dataMapper.mapMediumPdfData(apiData);

      const startTime = Date.now();
      const pdfBuffer = await generateMediumPDF(validBirthDetails, mappedData);
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Verify PDF generation completed within 30 seconds
      expect(duration).toBeLessThan(30000);
      expect(pdfBuffer).toBeInstanceOf(Buffer);
    }, 35000); // 35 second timeout to allow for 30 second test
  });
});
