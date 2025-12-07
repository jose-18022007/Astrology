/**
 * Tests for PDF Service KP Formatting Functions
 */

const {
  formatKPPlanetsRows,
  formatKPHouseCuspsRows,
  formatKPHouseSignificatorRows,
  escapeHtml
} = require('../pdfService');

const { mockKPPlanets, mockKPHouseCusps, mockKPHouseSignificator } = require('../kpMockData');

describe('PDF Service - KP Formatting Functions', () => {
  
  describe('escapeHtml', () => {
    test('should escape HTML special characters', () => {
      expect(escapeHtml('<script>alert("xss")</script>')).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
      expect(escapeHtml("It's a test & more")).toBe('It&#039;s a test &amp; more');
      expect(escapeHtml('')).toBe('');
      expect(escapeHtml(null)).toBe('');
      expect(escapeHtml(undefined)).toBe('');
    });
  });

  describe('formatKPPlanetsRows', () => {
    test('should format KP planets data with all required fields', () => {
      const result = formatKPPlanetsRows(mockKPPlanets);
      
      // Check that result contains HTML table rows
      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      
      // Check that all planets are included
      expect(result).toContain('சூரியன்');
      expect(result).toContain('சந்திரன்');
      expect(result).toContain('செவ்வாய்');
      expect(result).toContain('புதன்');
      expect(result).toContain('குரு');
      expect(result).toContain('சுக்கிரன்');
      expect(result).toContain('சனி');
      expect(result).toContain('ராகு');
      expect(result).toContain('கேது');
      
      // Check that lordship fields are present
      expect(result).toContain('கேது'); // nakshatraLord
      expect(result).toContain('சுக்கிரன்'); // subLord
    });

    test('should handle empty array', () => {
      const result = formatKPPlanetsRows([]);
      expect(result).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should handle null input', () => {
      const result = formatKPPlanetsRows(null);
      expect(result).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should handle undefined input', () => {
      const result = formatKPPlanetsRows(undefined);
      expect(result).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should escape HTML in planet data', () => {
      const maliciousData = [{
        name: '<script>alert("xss")</script>',
        signLord: 'சூரியன்',
        nakshatraLord: 'கேது',
        subLord: 'சுக்கிரன்',
        subSubLord: 'சனி',
        house: '1',
        significator: '1, 5, 9'
      }];
      
      const result = formatKPPlanetsRows(maliciousData);
      expect(result).not.toContain('<script>');
      expect(result).toContain('&lt;script&gt;');
    });
  });

  describe('formatKPHouseCuspsRows', () => {
    test('should format all 12 house cusps with complete details', () => {
      const result = formatKPHouseCuspsRows(mockKPHouseCusps);
      
      // Check that result contains HTML table rows
      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      
      // Check that all 12 houses are present
      for (let i = 1; i <= 12; i++) {
        expect(result).toContain(`வீடு ${i}`);
      }
      
      // Check that cusp details are present
      expect(result).toContain('மேஷம்'); // sign
      expect(result).toContain('அஸ்வினி'); // nakshatra
      expect(result).toContain('கேது'); // subLord
      expect(result).toContain('°'); // degree symbol
    });

    test('should handle empty array', () => {
      const result = formatKPHouseCuspsRows([]);
      expect(result).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should handle null input', () => {
      const result = formatKPHouseCuspsRows(null);
      expect(result).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should add house numbers if missing', () => {
      const dataWithoutHouseNumbers = mockKPHouseCusps.map(cusp => ({
        ...cusp,
        house: undefined
      }));
      
      const result = formatKPHouseCuspsRows(dataWithoutHouseNumbers);
      
      // Should still show house numbers 1-12
      for (let i = 1; i <= 12; i++) {
        expect(result).toContain(`வீடு ${i}`);
      }
    });
  });

  describe('formatKPHouseSignificatorRows', () => {
    test('should format house significators with strong/weak classification', () => {
      const result = formatKPHouseSignificatorRows(mockKPHouseSignificator);
      
      // Check that result contains HTML table rows
      expect(result).toContain('<tr>');
      expect(result).toContain('</tr>');
      
      // Check that all 12 houses are present
      for (let i = 1; i <= 12; i++) {
        expect(result).toContain(`வீடு ${i}`);
      }
      
      // Check that significator planets are present
      expect(result).toContain('சூரியன்');
      expect(result).toContain('செவ்வாய்');
      expect(result).toContain('கேது');
      
      // Check that strong/weak styling is applied
      expect(result).toContain('color: #27ae60'); // strong significators color
      expect(result).toContain('color: #e74c3c'); // weak significators color
    });

    test('should handle empty arrays in significators', () => {
      const dataWithEmptyArrays = [{
        house: '1',
        significators: [],
        strongSignificators: [],
        weakSignificators: []
      }];
      
      const result = formatKPHouseSignificatorRows(dataWithEmptyArrays);
      
      // Should show dashes for empty arrays
      expect(result).toContain('-');
    });

    test('should handle null input', () => {
      const result = formatKPHouseSignificatorRows(null);
      expect(result).toContain('தரவு கிடைக்கவில்லை');
    });

    test('should handle missing significator arrays', () => {
      const dataWithMissingArrays = [{
        house: '1'
        // No significators, strongSignificators, or weakSignificators
      }];
      
      const result = formatKPHouseSignificatorRows(dataWithMissingArrays);
      
      // Should show dashes for missing data
      expect(result).toContain('-');
    });
  });
});
