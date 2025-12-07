/**
 * Data Mapper Tests
 * Tests for KP data mapper functions with various input scenarios
 */

const {
  mapAllData,
  mapMediumPdfData
} = require('../dataMapper');
const fc = require('fast-check');

// Import the internal functions by requiring the module
const dataMapperModule = require('../dataMapper');

// Access the KP mapper functions (they're not exported but we can test through mapMediumPdfData)
// For direct testing, we'll need to test them through the public interface

describe('KP Data Mapper Tests', () => {
  describe('mapMediumPdfData - KP Planets', () => {
    test('should return mock data when kpPlanetsData is null', () => {
      const apiData = {
        kpPlanetsData: null,
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData).toBeDefined();
      expect(Array.isArray(result.kpPlanetsData)).toBe(true);
      expect(result.kpPlanetsData.length).toBe(9); // 9 planets
      
      // Verify first planet has all required fields
      const firstPlanet = result.kpPlanetsData[0];
      expect(firstPlanet).toHaveProperty('name');
      expect(firstPlanet).toHaveProperty('signLord');
      expect(firstPlanet).toHaveProperty('nakshatraLord');
      expect(firstPlanet).toHaveProperty('subLord');
      expect(firstPlanet).toHaveProperty('subSubLord');
      expect(firstPlanet).toHaveProperty('house');
      expect(firstPlanet).toHaveProperty('significator');
    });

    test('should return mock data when kpPlanetsData is undefined', () => {
      const apiData = {
        kpPlanetsData: undefined,
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData).toBeDefined();
      expect(Array.isArray(result.kpPlanetsData)).toBe(true);
      expect(result.kpPlanetsData.length).toBe(9);
    });

    test('should return mock data when kpPlanetsData is empty array', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData).toBeDefined();
      expect(Array.isArray(result.kpPlanetsData)).toBe(true);
      expect(result.kpPlanetsData.length).toBe(9);
    });

    test('should handle alternative field names (star_lord, sub_lord, sub_sub_lord)', () => {
      const apiData = {
        kpPlanetsData: [
          {
            name: 'சூரியன்',
            signLord: 'சூரியன்',
            star_lord: 'கேது', // Alternative field name
            sub_lord: 'சுக்கிரன்', // Alternative field name
            sub_sub_lord: 'சனி', // Alternative field name
            house: '1',
            significator: '1, 5, 9'
          }
        ],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData[0].nakshatraLord).toBe('கேது');
      expect(result.kpPlanetsData[0].subLord).toBe('சுக்கிரன்');
      expect(result.kpPlanetsData[0].subSubLord).toBe('சனி');
    });

    test('should prefer standard field names over alternative names', () => {
      const apiData = {
        kpPlanetsData: [
          {
            name: 'சூரியன்',
            signLord: 'சூரியன்',
            nakshatraLord: 'குரு', // Standard field
            star_lord: 'கேது', // Alternative field
            subLord: 'புதன்', // Standard field
            sub_lord: 'சுக்கிரன்', // Alternative field
            subSubLord: 'ராகு', // Standard field
            sub_sub_lord: 'சனி', // Alternative field
            house: '1',
            significator: '1, 5, 9'
          }
        ],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      // Should prefer standard field names
      expect(result.kpPlanetsData[0].nakshatraLord).toBe('குரு');
      expect(result.kpPlanetsData[0].subLord).toBe('புதன்');
      expect(result.kpPlanetsData[0].subSubLord).toBe('ராகு');
    });

    test('should handle valid API response with all fields', () => {
      const apiData = {
        kpPlanetsData: [
          {
            name: 'சூரியன்',
            signLord: 'சூரியன்',
            nakshatraLord: 'கேது',
            subLord: 'சுக்கிரன்',
            subSubLord: 'சனி',
            house: '1',
            significator: '1, 5, 9'
          },
          {
            name: 'சந்திரன்',
            signLord: 'சுக்கிரன்',
            nakshatraLord: 'சனி',
            subLord: 'குரு',
            subSubLord: 'செவ்வாய்',
            house: '4',
            significator: '2, 4, 11'
          }
        ],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData.length).toBe(2);
      expect(result.kpPlanetsData[0].name).toBe('சூரியன்');
      expect(result.kpPlanetsData[1].name).toBe('சந்திரன்');
    });
  });

  describe('mapMediumPdfData - KP House Cusps', () => {
    test('should return mock data when kpHouseCuspsData is null', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: null,
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseCuspsData).toBeDefined();
      expect(Array.isArray(result.kpHouseCuspsData)).toBe(true);
      expect(result.kpHouseCuspsData.length).toBe(12); // 12 houses
      
      // Verify first house has all required fields
      const firstHouse = result.kpHouseCuspsData[0];
      expect(firstHouse).toHaveProperty('house');
      expect(firstHouse).toHaveProperty('degree');
      expect(firstHouse).toHaveProperty('sign');
      expect(firstHouse).toHaveProperty('nakshatra');
      expect(firstHouse).toHaveProperty('subLord');
      expect(firstHouse.house).toBe(1);
    });

    test('should return mock data when kpHouseCuspsData is undefined', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: undefined,
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseCuspsData).toBeDefined();
      expect(Array.isArray(result.kpHouseCuspsData)).toBe(true);
      expect(result.kpHouseCuspsData.length).toBe(12);
    });

    test('should return mock data when kpHouseCuspsData is empty array', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseCuspsData).toBeDefined();
      expect(Array.isArray(result.kpHouseCuspsData)).toBe(true);
      expect(result.kpHouseCuspsData.length).toBe(12);
    });

    test('should handle alternative field names (star, sub_lord)', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [
          {
            degree: '15.45',
            sign: 'மேஷம்',
            star: 'அஸ்வினி', // Alternative field name
            sub_lord: 'கேது' // Alternative field name
          }
        ],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseCuspsData[0].nakshatra).toBe('அஸ்வினி');
      expect(result.kpHouseCuspsData[0].subLord).toBe('கேது');
    });

    test('should handle valid API response with 12 houses', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: Array.from({ length: 12 }, (_, i) => ({
          degree: `${(i * 30).toFixed(2)}`,
          sign: 'மேஷம்',
          nakshatra: 'அஸ்வினி',
          subLord: 'கேது'
        })),
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseCuspsData.length).toBe(12);
      // Verify house numbers are correctly assigned
      result.kpHouseCuspsData.forEach((house, index) => {
        expect(house.house).toBe(index + 1);
      });
    });
  });

  describe('mapMediumPdfData - KP House Significator', () => {
    test('should return mock data when kpHouseSignificatorData is null', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: null
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseSignificatorData).toBeDefined();
      expect(Array.isArray(result.kpHouseSignificatorData)).toBe(true);
      expect(result.kpHouseSignificatorData.length).toBe(12); // 12 houses
      
      // Verify first house has all required fields
      const firstHouse = result.kpHouseSignificatorData[0];
      expect(firstHouse).toHaveProperty('house');
      expect(firstHouse).toHaveProperty('significators');
      expect(firstHouse).toHaveProperty('strongSignificators');
      expect(firstHouse).toHaveProperty('weakSignificators');
      expect(Array.isArray(firstHouse.significators)).toBe(true);
      expect(firstHouse.house).toBe(1);
    });

    test('should return mock data when kpHouseSignificatorData is undefined', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: undefined
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseSignificatorData).toBeDefined();
      expect(Array.isArray(result.kpHouseSignificatorData)).toBe(true);
      expect(result.kpHouseSignificatorData.length).toBe(12);
    });

    test('should return mock data when kpHouseSignificatorData is empty array', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseSignificatorData).toBeDefined();
      expect(Array.isArray(result.kpHouseSignificatorData)).toBe(true);
      expect(result.kpHouseSignificatorData.length).toBe(12);
    });

    test('should handle alternative field names (planets, strong_planets, weak_planets)', () => {
      // Create 12 houses with alternative field names
      const housesWithAltNames = Array.from({ length: 12 }, (_, i) => ({
        planets: i === 0 ? ['சூரியன்', 'செவ்வாய்'] : ['கேது'], // Alternative field name
        strong_planets: i === 0 ? ['சூரியன்'] : [], // Alternative field name
        weak_planets: i === 0 ? ['செவ்வாய்'] : [] // Alternative field name
      }));
      
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: housesWithAltNames
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseSignificatorData[0].significators).toEqual(['சூரியன்', 'செவ்வாய்']);
      expect(result.kpHouseSignificatorData[0].strongSignificators).toEqual(['சூரியன்']);
      expect(result.kpHouseSignificatorData[0].weakSignificators).toEqual(['செவ்வாய்']);
    });

    test('should handle valid API response with 12 houses', () => {
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: Array.from({ length: 12 }, (_, i) => ({
          significators: ['சூரியன்', 'செவ்வாய்'],
          strongSignificators: ['சூரியன்'],
          weakSignificators: ['செவ்வாய்']
        }))
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpHouseSignificatorData.length).toBe(12);
      // Verify house numbers are correctly assigned
      result.kpHouseSignificatorData.forEach((house, index) => {
        expect(house.house).toBe(index + 1);
      });
    });
  });

  describe('Integration Tests - All KP Data', () => {
    test('should handle all KP data being null', () => {
      const apiData = {
        kpPlanetsData: null,
        kpHouseCuspsData: null,
        kpHouseSignificatorData: null
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData.length).toBe(9);
      expect(result.kpHouseCuspsData.length).toBe(12);
      expect(result.kpHouseSignificatorData.length).toBe(12);
    });

    test('should handle mixed valid and null data', () => {
      const apiData = {
        kpPlanetsData: [
          {
            name: 'சூரியன்',
            signLord: 'சூரியன்',
            nakshatraLord: 'கேது',
            subLord: 'சுக்கிரன்',
            subSubLord: 'சனி',
            house: '1',
            significator: '1, 5, 9'
          }
        ],
        kpHouseCuspsData: null,
        kpHouseSignificatorData: []
      };
      
      const result = mapMediumPdfData(apiData);
      
      expect(result.kpPlanetsData.length).toBe(1); // Valid data
      expect(result.kpHouseCuspsData.length).toBe(12); // Mock data
      expect(result.kpHouseSignificatorData.length).toBe(12); // Mock data
    });
  });

  /**
   * Property-Based Tests
   * Feature: kp-astrology-section, Property 8: Data mappers extract all required fields
   * Validates: Requirements 5.2, 5.3, 5.4
   */
  describe('Property-Based Tests - Field Extraction', () => {
    /**
     * Arbitrary generator for KP Planets data with alternative field names
     */
    const kpPlanetArbitrary = fc.record({
      name: fc.string(),
      signLord: fc.string(),
      // Use oneof to randomly choose between standard and alternative field names
      nakshatraLord: fc.option(fc.string(), { nil: undefined }),
      star_lord: fc.option(fc.string(), { nil: undefined }),
      subLord: fc.option(fc.string(), { nil: undefined }),
      sub_lord: fc.option(fc.string(), { nil: undefined }),
      subSubLord: fc.option(fc.string(), { nil: undefined }),
      sub_sub_lord: fc.option(fc.string(), { nil: undefined }),
      house: fc.string(),
      significator: fc.string()
    });

    /**
     * Arbitrary generator for KP House Cusps data with alternative field names
     */
    const kpHouseCuspArbitrary = fc.record({
      degree: fc.string(),
      sign: fc.string(),
      nakshatra: fc.option(fc.string(), { nil: undefined }),
      star: fc.option(fc.string(), { nil: undefined }),
      subLord: fc.option(fc.string(), { nil: undefined }),
      sub_lord: fc.option(fc.string(), { nil: undefined })
    });

    /**
     * Arbitrary generator for KP House Significator data with alternative field names
     */
    const kpHouseSignificatorArbitrary = fc.record({
      significators: fc.option(fc.array(fc.string()), { nil: undefined }),
      planets: fc.option(fc.array(fc.string()), { nil: undefined }),
      strongSignificators: fc.option(fc.array(fc.string()), { nil: undefined }),
      strong_planets: fc.option(fc.array(fc.string()), { nil: undefined }),
      weakSignificators: fc.option(fc.array(fc.string()), { nil: undefined }),
      weak_planets: fc.option(fc.array(fc.string()), { nil: undefined })
    });

    test('Property 8: KP Planets mapper extracts all required fields from any valid input', () => {
      fc.assert(
        fc.property(
          fc.array(kpPlanetArbitrary, { minLength: 1, maxLength: 9 }),
          (kpPlanetsData) => {
            const apiData = {
              kpPlanetsData,
              kpHouseCuspsData: [],
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);

            // Verify that all planets have the required fields
            result.kpPlanetsData.forEach(planet => {
              // All required fields should exist (even if empty string)
              expect(planet).toHaveProperty('name');
              expect(planet).toHaveProperty('signLord');
              expect(planet).toHaveProperty('nakshatraLord');
              expect(planet).toHaveProperty('subLord');
              expect(planet).toHaveProperty('subSubLord');
              expect(planet).toHaveProperty('house');
              expect(planet).toHaveProperty('significator');

              // Fields should be strings
              expect(typeof planet.name).toBe('string');
              expect(typeof planet.signLord).toBe('string');
              expect(typeof planet.nakshatraLord).toBe('string');
              expect(typeof planet.subLord).toBe('string');
              expect(typeof planet.subSubLord).toBe('string');
              expect(typeof planet.house).toBe('string');
              expect(typeof planet.significator).toBe('string');
            });

            // Verify alternative field names are handled
            // Note: Mapper trims whitespace, so we need to trim expected values too
            const trimValue = (val) => val === undefined || val === null ? '' : String(val).trim();
            
            kpPlanetsData.forEach((inputPlanet, index) => {
              const outputPlanet = result.kpPlanetsData[index];
              
              // nakshatraLord should prefer standard name over star_lord
              if (inputPlanet.nakshatraLord !== undefined) {
                expect(outputPlanet.nakshatraLord).toBe(trimValue(inputPlanet.nakshatraLord));
              } else if (inputPlanet.star_lord !== undefined) {
                expect(outputPlanet.nakshatraLord).toBe(trimValue(inputPlanet.star_lord));
              }

              // subLord should prefer standard name over sub_lord
              if (inputPlanet.subLord !== undefined) {
                expect(outputPlanet.subLord).toBe(trimValue(inputPlanet.subLord));
              } else if (inputPlanet.sub_lord !== undefined) {
                expect(outputPlanet.subLord).toBe(trimValue(inputPlanet.sub_lord));
              }

              // subSubLord should prefer standard name over sub_sub_lord
              if (inputPlanet.subSubLord !== undefined) {
                expect(outputPlanet.subSubLord).toBe(trimValue(inputPlanet.subSubLord));
              } else if (inputPlanet.sub_sub_lord !== undefined) {
                expect(outputPlanet.subSubLord).toBe(trimValue(inputPlanet.sub_sub_lord));
              }
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 8: KP House Cusps mapper extracts all required fields from any valid input', () => {
      fc.assert(
        fc.property(
          fc.array(kpHouseCuspArbitrary, { minLength: 12, maxLength: 12 }),
          (kpHouseCuspsData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData,
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);

            // Verify that all houses have the required fields
            result.kpHouseCuspsData.forEach(house => {
              // All required fields should exist
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('degree');
              expect(house).toHaveProperty('sign');
              expect(house).toHaveProperty('nakshatra');
              expect(house).toHaveProperty('subLord');

              // Fields should be correct types
              expect(typeof house.house).toBe('number');
              expect(typeof house.degree).toBe('string');
              expect(typeof house.sign).toBe('string');
              expect(typeof house.nakshatra).toBe('string');
              expect(typeof house.subLord).toBe('string');
            });

            // Verify alternative field names are handled
            // Note: Mapper trims whitespace, so we need to trim expected values too
            const trimValue = (val) => val === undefined || val === null ? '' : String(val).trim();
            
            kpHouseCuspsData.forEach((inputHouse, index) => {
              const outputHouse = result.kpHouseCuspsData[index];
              
              // nakshatra should prefer standard name over star
              if (inputHouse.nakshatra !== undefined) {
                expect(outputHouse.nakshatra).toBe(trimValue(inputHouse.nakshatra));
              } else if (inputHouse.star !== undefined) {
                expect(outputHouse.nakshatra).toBe(trimValue(inputHouse.star));
              }

              // subLord should prefer standard name over sub_lord
              if (inputHouse.subLord !== undefined) {
                expect(outputHouse.subLord).toBe(trimValue(inputHouse.subLord));
              } else if (inputHouse.sub_lord !== undefined) {
                expect(outputHouse.subLord).toBe(trimValue(inputHouse.sub_lord));
              }
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 8: KP House Significator mapper extracts all required fields from any valid input', () => {
      fc.assert(
        fc.property(
          fc.array(kpHouseSignificatorArbitrary, { minLength: 12, maxLength: 12 }), // Must be exactly 12 houses
          (kpHouseSignificatorData) => {
            // Ensure at least one house has valid data (not all undefined)
            const hasValidData = kpHouseSignificatorData.some(house => 
              house.significators !== undefined || house.planets !== undefined ||
              house.strongSignificators !== undefined || house.strong_planets !== undefined ||
              house.weakSignificators !== undefined || house.weak_planets !== undefined
            );
            
            // Skip this test case if no valid data (mapper will use mock data)
            if (!hasValidData) {
              return true;
            }

            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: [],
              kpHouseSignificatorData
            };

            const result = mapMediumPdfData(apiData);

            // Verify that all houses have the required fields
            result.kpHouseSignificatorData.forEach(house => {
              // All required fields should exist
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('significators');
              expect(house).toHaveProperty('strongSignificators');
              expect(house).toHaveProperty('weakSignificators');

              // Fields should be correct types
              expect(typeof house.house).toBe('number');
              expect(Array.isArray(house.significators)).toBe(true);
              expect(Array.isArray(house.strongSignificators)).toBe(true);
              expect(Array.isArray(house.weakSignificators)).toBe(true);
            });

            // Verify alternative field names are handled
            kpHouseSignificatorData.forEach((inputHouse, index) => {
              const outputHouse = result.kpHouseSignificatorData[index];
              
              // significators should prefer standard name over planets, default to empty array
              if (inputHouse.significators !== undefined) {
                expect(outputHouse.significators).toEqual(inputHouse.significators);
              } else if (inputHouse.planets !== undefined) {
                expect(outputHouse.significators).toEqual(inputHouse.planets);
              } else {
                expect(outputHouse.significators).toEqual([]);
              }

              // strongSignificators should prefer standard name over strong_planets, default to empty array
              if (inputHouse.strongSignificators !== undefined) {
                expect(outputHouse.strongSignificators).toEqual(inputHouse.strongSignificators);
              } else if (inputHouse.strong_planets !== undefined) {
                expect(outputHouse.strongSignificators).toEqual(inputHouse.strong_planets);
              } else {
                expect(outputHouse.strongSignificators).toEqual([]);
              }

              // weakSignificators should prefer standard name over weak_planets, default to empty array
              if (inputHouse.weakSignificators !== undefined) {
                expect(outputHouse.weakSignificators).toEqual(inputHouse.weakSignificators);
              } else if (inputHouse.weak_planets !== undefined) {
                expect(outputHouse.weakSignificators).toEqual(inputHouse.weak_planets);
              } else {
                expect(outputHouse.weakSignificators).toEqual([]);
              }
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property-Based Tests - Default Values
   * Feature: kp-astrology-section, Property 9: Mappers provide default values for missing data
   * Validates: Requirements 5.5
   */
  describe('Property-Based Tests - Default Values', () => {
    /**
     * Arbitrary generator for incomplete/null/undefined KP data
     * This generates various forms of "missing" data
     */
    const incompleteDataArbitrary = fc.oneof(
      fc.constant(null),
      fc.constant(undefined),
      fc.constant([]),
      fc.constant({}),
      fc.constant(''),
      fc.array(fc.constant(null), { maxLength: 3 }),
      fc.array(fc.constant(undefined), { maxLength: 3 }),
      fc.array(fc.record({}), { maxLength: 3 }) // Empty objects
    );

    test('Property 9: KP Planets mapper returns valid array with default values for any incomplete input', () => {
      fc.assert(
        fc.property(
          incompleteDataArbitrary,
          (kpPlanetsData) => {
            const apiData = {
              kpPlanetsData,
              kpHouseCuspsData: [],
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);

            // Should always return a valid array (never null/undefined)
            expect(result.kpPlanetsData).toBeDefined();
            expect(Array.isArray(result.kpPlanetsData)).toBe(true);
            
            // Should return mock data (9 planets) when input is invalid
            expect(result.kpPlanetsData.length).toBe(9);
            
            // All planets should have all required fields with valid types
            result.kpPlanetsData.forEach(planet => {
              expect(planet).toHaveProperty('name');
              expect(planet).toHaveProperty('signLord');
              expect(planet).toHaveProperty('nakshatraLord');
              expect(planet).toHaveProperty('subLord');
              expect(planet).toHaveProperty('subSubLord');
              expect(planet).toHaveProperty('house');
              expect(planet).toHaveProperty('significator');

              // All fields should be strings (not null/undefined)
              expect(typeof planet.name).toBe('string');
              expect(typeof planet.signLord).toBe('string');
              expect(typeof planet.nakshatraLord).toBe('string');
              expect(typeof planet.subLord).toBe('string');
              expect(typeof planet.subSubLord).toBe('string');
              expect(typeof planet.house).toBe('string');
              expect(typeof planet.significator).toBe('string');
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 9: KP House Cusps mapper returns valid array with default values for any incomplete input', () => {
      fc.assert(
        fc.property(
          incompleteDataArbitrary,
          (kpHouseCuspsData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData,
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);

            // Should always return a valid array (never null/undefined)
            expect(result.kpHouseCuspsData).toBeDefined();
            expect(Array.isArray(result.kpHouseCuspsData)).toBe(true);
            
            // Should return mock data (12 houses) when input is invalid
            expect(result.kpHouseCuspsData.length).toBe(12);
            
            // All houses should have all required fields with valid types
            result.kpHouseCuspsData.forEach((house, index) => {
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('degree');
              expect(house).toHaveProperty('sign');
              expect(house).toHaveProperty('nakshatra');
              expect(house).toHaveProperty('subLord');

              // Verify correct types
              expect(typeof house.house).toBe('number');
              expect(house.house).toBe(index + 1); // House numbers should be 1-12
              expect(typeof house.degree).toBe('string');
              expect(typeof house.sign).toBe('string');
              expect(typeof house.nakshatra).toBe('string');
              expect(typeof house.subLord).toBe('string');
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 9: KP House Significator mapper returns valid array with default values for any incomplete input', () => {
      fc.assert(
        fc.property(
          incompleteDataArbitrary,
          (kpHouseSignificatorData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: [],
              kpHouseSignificatorData
            };

            const result = mapMediumPdfData(apiData);

            // Should always return a valid array (never null/undefined)
            expect(result.kpHouseSignificatorData).toBeDefined();
            expect(Array.isArray(result.kpHouseSignificatorData)).toBe(true);
            
            // Should return mock data (12 houses) when input is invalid
            expect(result.kpHouseSignificatorData.length).toBe(12);
            
            // All houses should have all required fields with valid types
            result.kpHouseSignificatorData.forEach((house, index) => {
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('significators');
              expect(house).toHaveProperty('strongSignificators');
              expect(house).toHaveProperty('weakSignificators');

              // Verify correct types
              expect(typeof house.house).toBe('number');
              expect(house.house).toBe(index + 1); // House numbers should be 1-12
              expect(Array.isArray(house.significators)).toBe(true);
              expect(Array.isArray(house.strongSignificators)).toBe(true);
              expect(Array.isArray(house.weakSignificators)).toBe(true);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 9: All KP mappers handle mixed incomplete data without errors', () => {
      fc.assert(
        fc.property(
          incompleteDataArbitrary,
          incompleteDataArbitrary,
          incompleteDataArbitrary,
          (kpPlanetsData, kpHouseCuspsData, kpHouseSignificatorData) => {
            const apiData = {
              kpPlanetsData,
              kpHouseCuspsData,
              kpHouseSignificatorData
            };

            // Should not throw any errors
            const result = mapMediumPdfData(apiData);

            // All three should return valid arrays
            expect(Array.isArray(result.kpPlanetsData)).toBe(true);
            expect(Array.isArray(result.kpHouseCuspsData)).toBe(true);
            expect(Array.isArray(result.kpHouseSignificatorData)).toBe(true);

            // All should have expected lengths (mock data)
            expect(result.kpPlanetsData.length).toBe(9);
            expect(result.kpHouseCuspsData.length).toBe(12);
            expect(result.kpHouseSignificatorData.length).toBe(12);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property-Based Test - KP Planets Field Completeness
   * Feature: kp-astrology-section, Property 3: KP planets data contains all required fields
   * Validates: Requirements 1.2, 1.3
   */
  describe('Property-Based Test - KP Planets Field Completeness', () => {
    const { formatKPPlanetsRows } = require('../pdfService');

    /**
     * Arbitrary generator for valid KP Planets data
     * Generates planets with all required fields
     */
    const validKpPlanetArbitrary = fc.record({
      name: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
      signLord: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி'),
      nakshatraLord: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
      subLord: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
      subSubLord: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
      house: fc.integer({ min: 1, max: 12 }).map(n => n.toString()),
      significator: fc.constantFrom('1, 5, 9', '2, 4, 11', '3, 6, 10', '7, 8, 12', '1, 2, 3')
    });

    test('Property 3: KP planets data contains all required fields in formatted output', () => {
      fc.assert(
        fc.property(
          fc.array(validKpPlanetArbitrary, { minLength: 1, maxLength: 9 }),
          (kpPlanetsData) => {
            // Map the data through the mapper
            const apiData = {
              kpPlanetsData,
              kpHouseCuspsData: [],
              kpHouseSignificatorData: []
            };

            const mappedResult = mapMediumPdfData(apiData);
            
            // Verify all planets have all required fields after mapping
            mappedResult.kpPlanetsData.forEach(planet => {
              // All required fields should exist
              expect(planet).toHaveProperty('name');
              expect(planet).toHaveProperty('signLord');
              expect(planet).toHaveProperty('nakshatraLord');
              expect(planet).toHaveProperty('subLord');
              expect(planet).toHaveProperty('subSubLord');
              expect(planet).toHaveProperty('house');
              expect(planet).toHaveProperty('significator');

              // All fields should be strings (not null/undefined)
              expect(typeof planet.name).toBe('string');
              expect(typeof planet.signLord).toBe('string');
              expect(typeof planet.nakshatraLord).toBe('string');
              expect(typeof planet.subLord).toBe('string');
              expect(typeof planet.subSubLord).toBe('string');
              expect(typeof planet.house).toBe('string');
              expect(typeof planet.significator).toBe('string');
            });

            // Now verify the formatted HTML output contains all required fields
            const formattedHtml = formatKPPlanetsRows(mappedResult.kpPlanetsData);
            
            // Should not be the "no data" message
            expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
            
            // Verify each planet's data appears in the formatted output
            mappedResult.kpPlanetsData.forEach(planet => {
              // Each planet name should appear in the output
              expect(formattedHtml).toContain(planet.name);
              
              // Each lord should appear (unless it's empty)
              if (planet.signLord && planet.signLord !== '-') {
                expect(formattedHtml).toContain(planet.signLord);
              }
              if (planet.nakshatraLord && planet.nakshatraLord !== '-') {
                expect(formattedHtml).toContain(planet.nakshatraLord);
              }
              if (planet.subLord && planet.subLord !== '-') {
                expect(formattedHtml).toContain(planet.subLord);
              }
              if (planet.subSubLord && planet.subSubLord !== '-') {
                expect(formattedHtml).toContain(planet.subSubLord);
              }
              if (planet.house && planet.house !== '-') {
                expect(formattedHtml).toContain(planet.house);
              }
            });

            // Verify the HTML structure contains table rows
            expect(formattedHtml).toContain('<tr>');
            expect(formattedHtml).toContain('</tr>');
            expect(formattedHtml).toContain('<td');
            expect(formattedHtml).toContain('</td>');
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 3: Mock KP planets data contains all required fields', () => {
      // Test with null input to trigger mock data
      const apiData = {
        kpPlanetsData: null,
        kpHouseCuspsData: [],
        kpHouseSignificatorData: []
      };

      const result = mapMediumPdfData(apiData);
      
      // Should return 9 planets (mock data)
      expect(result.kpPlanetsData.length).toBe(9);
      
      // Verify all mock planets have all required fields
      result.kpPlanetsData.forEach(planet => {
        expect(planet).toHaveProperty('name');
        expect(planet).toHaveProperty('signLord');
        expect(planet).toHaveProperty('nakshatraLord');
        expect(planet).toHaveProperty('subLord');
        expect(planet).toHaveProperty('subSubLord');
        expect(planet).toHaveProperty('house');
        expect(planet).toHaveProperty('significator');

        // All fields should be strings
        expect(typeof planet.name).toBe('string');
        expect(typeof planet.signLord).toBe('string');
        expect(typeof planet.nakshatraLord).toBe('string');
        expect(typeof planet.subLord).toBe('string');
        expect(typeof planet.subSubLord).toBe('string');
        expect(typeof planet.house).toBe('string');
        expect(typeof planet.significator).toBe('string');

        // Name should not be empty
        expect(planet.name.length).toBeGreaterThan(0);
      });

      // Verify formatted output
      const formattedHtml = formatKPPlanetsRows(result.kpPlanetsData);
      expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
      expect(formattedHtml).toContain('<tr>');
      expect(formattedHtml).toContain('</tr>');
    });

    test('Property 3: Empty/invalid KP planets data returns mock data with all fields', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant(null),
            fc.constant(undefined),
            fc.constant([]),
            fc.array(fc.constant(null), { maxLength: 3 }),
            fc.array(fc.record({}), { maxLength: 3 }) // Empty objects
          ),
          (invalidData) => {
            const apiData = {
              kpPlanetsData: invalidData,
              kpHouseCuspsData: [],
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);
            
            // Should return mock data (9 planets)
            expect(result.kpPlanetsData.length).toBe(9);
            
            // All planets should have all required fields
            result.kpPlanetsData.forEach(planet => {
              expect(planet).toHaveProperty('name');
              expect(planet).toHaveProperty('signLord');
              expect(planet).toHaveProperty('nakshatraLord');
              expect(planet).toHaveProperty('subLord');
              expect(planet).toHaveProperty('subSubLord');
              expect(planet).toHaveProperty('house');
              expect(planet).toHaveProperty('significator');

              expect(typeof planet.name).toBe('string');
              expect(typeof planet.signLord).toBe('string');
              expect(typeof planet.nakshatraLord).toBe('string');
              expect(typeof planet.subLord).toBe('string');
              expect(typeof planet.subSubLord).toBe('string');
              expect(typeof planet.house).toBe('string');
              expect(typeof planet.significator).toBe('string');
            });

            // Formatted output should be valid
            const formattedHtml = formatKPPlanetsRows(result.kpPlanetsData);
            expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property-Based Test - KP House Cusps Completeness
   * Feature: kp-astrology-section, Property 4: KP house cusps data contains all 12 houses
   * Validates: Requirements 2.2, 2.5
   */
  describe('Property-Based Test - KP House Cusps Completeness', () => {
    const { formatKPHouseCuspsRows } = require('../pdfService');

    /**
     * Arbitrary generator for valid KP House Cusps data
     * Generates house cusps with all required fields
     */
    const validKpHouseCuspArbitrary = fc.record({
      degree: fc.float({ min: 0, max: 360, noNaN: true }).map(n => n.toFixed(2)),
      sign: fc.constantFrom('மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 
                           'துலாம்', 'விருச்சகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'),
      nakshatra: fc.constantFrom('அஸ்வினி', 'பரணி', 'கார்த்திகை', 'ரோகிணி', 'மிருகசீரிஷம்', 
                                 'திருவாதிரை', 'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்',
                                 'பூரம்', 'உத்திரம்', 'ஹஸ்தம்', 'சித்திரை', 'சுவாதி',
                                 'விசாகம்', 'அனுஷம்', 'கேட்டை', 'மூலம்', 'பூராடம்',
                                 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்', 'பூரட்டாதி',
                                 'உத்திரட்டாதி', 'ரேவதி'),
      subLord: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது')
    });

    test('Property 4: KP house cusps data contains all 12 houses with all required fields', () => {
      fc.assert(
        fc.property(
          fc.array(validKpHouseCuspArbitrary, { minLength: 12, maxLength: 12 }),
          (kpHouseCuspsData) => {
            // Map the data through the mapper
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData,
              kpHouseSignificatorData: []
            };

            const mappedResult = mapMediumPdfData(apiData);
            
            // Verify exactly 12 houses
            expect(mappedResult.kpHouseCuspsData.length).toBe(12);
            
            // Verify all houses have all required fields after mapping
            mappedResult.kpHouseCuspsData.forEach((house, index) => {
              // All required fields should exist
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('degree');
              expect(house).toHaveProperty('sign');
              expect(house).toHaveProperty('nakshatra');
              expect(house).toHaveProperty('subLord');

              // Verify correct types
              expect(typeof house.house).toBe('number');
              expect(typeof house.degree).toBe('string');
              expect(typeof house.sign).toBe('string');
              expect(typeof house.nakshatra).toBe('string');
              expect(typeof house.subLord).toBe('string');

              // House numbers should be 1-12 in order
              expect(house.house).toBe(index + 1);
            });

            // Now verify the formatted HTML output contains all required fields
            const formattedHtml = formatKPHouseCuspsRows(mappedResult.kpHouseCuspsData);
            
            // Should not be the "no data" message
            expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
            
            // Verify each house's data appears in the formatted output
            mappedResult.kpHouseCuspsData.forEach((house) => {
              // Each house number should appear in the output
              expect(formattedHtml).toContain(`வீடு ${house.house}`);
              
              // Each field should appear (unless it's a dash)
              if (house.degree && house.degree !== '-') {
                expect(formattedHtml).toContain(house.degree);
              }
              if (house.sign && house.sign !== '-') {
                expect(formattedHtml).toContain(house.sign);
              }
              if (house.nakshatra && house.nakshatra !== '-') {
                expect(formattedHtml).toContain(house.nakshatra);
              }
              if (house.subLord && house.subLord !== '-') {
                expect(formattedHtml).toContain(house.subLord);
              }
            });

            // Verify the HTML structure contains exactly 12 table rows
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);
            
            // Verify table structure
            expect(formattedHtml).toContain('</tr>');
            expect(formattedHtml).toContain('<td');
            expect(formattedHtml).toContain('</td>');
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 4: Mock KP house cusps data contains all 12 houses with all required fields', () => {
      // Test with null input to trigger mock data
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: null,
        kpHouseSignificatorData: []
      };

      const result = mapMediumPdfData(apiData);
      
      // Should return exactly 12 houses (mock data)
      expect(result.kpHouseCuspsData.length).toBe(12);
      
      // Verify all mock houses have all required fields
      result.kpHouseCuspsData.forEach((house, index) => {
        expect(house).toHaveProperty('house');
        expect(house).toHaveProperty('degree');
        expect(house).toHaveProperty('sign');
        expect(house).toHaveProperty('nakshatra');
        expect(house).toHaveProperty('subLord');

        // Verify correct types
        expect(typeof house.house).toBe('number');
        expect(typeof house.degree).toBe('string');
        expect(typeof house.sign).toBe('string');
        expect(typeof house.nakshatra).toBe('string');
        expect(typeof house.subLord).toBe('string');

        // House numbers should be 1-12 in order
        expect(house.house).toBe(index + 1);

        // Fields should not be empty
        expect(house.degree.length).toBeGreaterThan(0);
        expect(house.sign.length).toBeGreaterThan(0);
        expect(house.nakshatra.length).toBeGreaterThan(0);
        expect(house.subLord.length).toBeGreaterThan(0);
      });

      // Verify formatted output
      const formattedHtml = formatKPHouseCuspsRows(result.kpHouseCuspsData);
      expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
      
      // Should have exactly 12 rows
      const rowMatches = formattedHtml.match(/<tr>/g);
      expect(rowMatches).not.toBeNull();
      expect(rowMatches.length).toBe(12);
    });

    test('Property 4: Empty/invalid KP house cusps data returns mock data with all 12 houses', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant(null),
            fc.constant(undefined),
            fc.constant([]),
            fc.array(fc.constant(null), { maxLength: 5 }),
            fc.array(fc.record({}), { maxLength: 5 }), // Empty objects
            fc.array(validKpHouseCuspArbitrary, { minLength: 1, maxLength: 11 }) // Less than 12 houses
          ),
          (invalidData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: invalidData,
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);
            
            // Should return mock data (exactly 12 houses)
            expect(result.kpHouseCuspsData.length).toBe(12);
            
            // All houses should have all required fields
            result.kpHouseCuspsData.forEach((house, index) => {
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('degree');
              expect(house).toHaveProperty('sign');
              expect(house).toHaveProperty('nakshatra');
              expect(house).toHaveProperty('subLord');

              expect(typeof house.house).toBe('number');
              expect(typeof house.degree).toBe('string');
              expect(typeof house.sign).toBe('string');
              expect(typeof house.nakshatra).toBe('string');
              expect(typeof house.subLord).toBe('string');

              // House numbers should be 1-12 in order
              expect(house.house).toBe(index + 1);
            });

            // Formatted output should be valid with exactly 12 rows
            const formattedHtml = formatKPHouseCuspsRows(result.kpHouseCuspsData);
            expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
            
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 4: KP house cusps with alternative field names still produces 12 houses', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              degree: fc.float({ min: 0, max: 360, noNaN: true }).map(n => n.toFixed(2)),
              sign: fc.constantFrom('மேஷம்', 'ரிஷபம்', 'மிதுனம்'),
              star: fc.constantFrom('அஸ்வினி', 'பரணி', 'கார்த்திகை'), // Alternative field name
              sub_lord: fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்') // Alternative field name
            }),
            { minLength: 12, maxLength: 12 }
          ),
          (kpHouseCuspsData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData,
              kpHouseSignificatorData: []
            };

            const result = mapMediumPdfData(apiData);
            
            // Should return exactly 12 houses
            expect(result.kpHouseCuspsData.length).toBe(12);
            
            // All houses should have all required fields (mapped from alternative names)
            result.kpHouseCuspsData.forEach((house, index) => {
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('degree');
              expect(house).toHaveProperty('sign');
              expect(house).toHaveProperty('nakshatra'); // Mapped from 'star'
              expect(house).toHaveProperty('subLord'); // Mapped from 'sub_lord'

              expect(house.house).toBe(index + 1);
            });

            // Formatted output should contain all 12 houses
            const formattedHtml = formatKPHouseCuspsRows(result.kpHouseCuspsData);
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Property-Based Test - KP House Significator Organization
   * Feature: kp-astrology-section, Property 5: KP house significator data is organized by house
   * Validates: Requirements 3.2, 3.3
   */
  describe('Property-Based Test - KP House Significator Organization', () => {
    const { formatKPHouseSignificatorRows } = require('../pdfService');

    /**
     * Arbitrary generator for valid KP House Significator data
     * Generates house significator data with all required fields
     */
    const validKpHouseSignificatorArbitrary = fc.record({
      significators: fc.array(
        fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
        { minLength: 0, maxLength: 5 }
      ),
      strongSignificators: fc.array(
        fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
        { minLength: 0, maxLength: 3 }
      ),
      weakSignificators: fc.array(
        fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி', 'ராகு', 'கேது'),
        { minLength: 0, maxLength: 3 }
      )
    });

    test('Property 5: KP house significator data is organized by house with all 12 houses in order', () => {
      fc.assert(
        fc.property(
          fc.array(validKpHouseSignificatorArbitrary, { minLength: 12, maxLength: 12 }),
          (kpHouseSignificatorData) => {
            // Map the data through the mapper
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: [],
              kpHouseSignificatorData
            };

            const mappedResult = mapMediumPdfData(apiData);
            
            // Verify exactly 12 houses
            expect(mappedResult.kpHouseSignificatorData.length).toBe(12);
            
            // Verify all houses have all required fields and are organized in order
            mappedResult.kpHouseSignificatorData.forEach((house, index) => {
              // All required fields should exist
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('significators');
              expect(house).toHaveProperty('strongSignificators');
              expect(house).toHaveProperty('weakSignificators');

              // Verify correct types
              expect(typeof house.house).toBe('number');
              expect(Array.isArray(house.significators)).toBe(true);
              expect(Array.isArray(house.strongSignificators)).toBe(true);
              expect(Array.isArray(house.weakSignificators)).toBe(true);

              // House numbers should be 1-12 in order (organized by house)
              expect(house.house).toBe(index + 1);

              // All array elements should be strings
              house.significators.forEach(sig => {
                expect(typeof sig).toBe('string');
              });
              house.strongSignificators.forEach(sig => {
                expect(typeof sig).toBe('string');
              });
              house.weakSignificators.forEach(sig => {
                expect(typeof sig).toBe('string');
              });
            });

            // Now verify the formatted HTML output is organized by house
            const formattedHtml = formatKPHouseSignificatorRows(mappedResult.kpHouseSignificatorData);
            
            // Should not be the "no data" message
            expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
            
            // Verify each house appears in the formatted output in order
            mappedResult.kpHouseSignificatorData.forEach((house) => {
              // Each house number should appear in the output
              expect(formattedHtml).toContain(`வீடு ${house.house}`);
            });

            // Verify the HTML structure contains exactly 12 table rows (one per house)
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);
            
            // Verify table structure
            expect(formattedHtml).toContain('</tr>');
            expect(formattedHtml).toContain('<td');
            expect(formattedHtml).toContain('</td>');

            // Verify houses appear in order in the HTML
            // Extract house numbers from the HTML in order
            const houseMatches = formattedHtml.match(/வீடு (\d+)/g);
            expect(houseMatches).not.toBeNull();
            expect(houseMatches.length).toBe(12);
            
            // Verify they are in sequential order 1-12
            houseMatches.forEach((match, index) => {
              expect(match).toBe(`வீடு ${index + 1}`);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 5: Mock KP house significator data is organized by house with all 12 houses', () => {
      // Test with null input to trigger mock data
      const apiData = {
        kpPlanetsData: [],
        kpHouseCuspsData: [],
        kpHouseSignificatorData: null
      };

      const result = mapMediumPdfData(apiData);
      
      // Should return exactly 12 houses (mock data)
      expect(result.kpHouseSignificatorData.length).toBe(12);
      
      // Verify all mock houses are organized in order
      result.kpHouseSignificatorData.forEach((house, index) => {
        expect(house).toHaveProperty('house');
        expect(house).toHaveProperty('significators');
        expect(house).toHaveProperty('strongSignificators');
        expect(house).toHaveProperty('weakSignificators');

        // Verify correct types
        expect(typeof house.house).toBe('number');
        expect(Array.isArray(house.significators)).toBe(true);
        expect(Array.isArray(house.strongSignificators)).toBe(true);
        expect(Array.isArray(house.weakSignificators)).toBe(true);

        // House numbers should be 1-12 in order
        expect(house.house).toBe(index + 1);
      });

      // Verify formatted output is organized by house
      const formattedHtml = formatKPHouseSignificatorRows(result.kpHouseSignificatorData);
      expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
      
      // Should have exactly 12 rows in order
      const rowMatches = formattedHtml.match(/<tr>/g);
      expect(rowMatches).not.toBeNull();
      expect(rowMatches.length).toBe(12);

      // Verify houses appear in sequential order
      const houseMatches = formattedHtml.match(/வீடு (\d+)/g);
      expect(houseMatches).not.toBeNull();
      expect(houseMatches.length).toBe(12);
      houseMatches.forEach((match, index) => {
        expect(match).toBe(`வீடு ${index + 1}`);
      });
    });

    test('Property 5: Empty/invalid KP house significator data returns mock data organized by house', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            fc.constant(null),
            fc.constant(undefined),
            fc.constant([]),
            fc.array(fc.constant(null), { maxLength: 5 }),
            fc.array(fc.record({}), { maxLength: 5 }), // Empty objects
            fc.array(validKpHouseSignificatorArbitrary, { minLength: 1, maxLength: 11 }) // Less than 12 houses
          ),
          (invalidData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: [],
              kpHouseSignificatorData: invalidData
            };

            const result = mapMediumPdfData(apiData);
            
            // Should return mock data (exactly 12 houses)
            expect(result.kpHouseSignificatorData.length).toBe(12);
            
            // All houses should be organized in order
            result.kpHouseSignificatorData.forEach((house, index) => {
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('significators');
              expect(house).toHaveProperty('strongSignificators');
              expect(house).toHaveProperty('weakSignificators');

              expect(typeof house.house).toBe('number');
              expect(Array.isArray(house.significators)).toBe(true);
              expect(Array.isArray(house.strongSignificators)).toBe(true);
              expect(Array.isArray(house.weakSignificators)).toBe(true);

              // House numbers should be 1-12 in order
              expect(house.house).toBe(index + 1);
            });

            // Formatted output should be valid with exactly 12 rows in order
            const formattedHtml = formatKPHouseSignificatorRows(result.kpHouseSignificatorData);
            expect(formattedHtml).not.toContain('தரவு கிடைக்கவில்லை');
            
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);

            // Verify houses appear in sequential order
            const houseMatches = formattedHtml.match(/வீடு (\d+)/g);
            expect(houseMatches).not.toBeNull();
            expect(houseMatches.length).toBe(12);
            houseMatches.forEach((match, index) => {
              expect(match).toBe(`வீடு ${index + 1}`);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 5: KP house significator with alternative field names is still organized by house', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              planets: fc.array(
                fc.constantFrom('சூரியன்', 'சந்திரன்', 'செவ்வாய்'),
                { minLength: 0, maxLength: 3 }
              ), // Alternative field name
              strong_planets: fc.array(
                fc.constantFrom('சூரியன்', 'சந்திரன்'),
                { minLength: 0, maxLength: 2 }
              ), // Alternative field name
              weak_planets: fc.array(
                fc.constantFrom('செவ்வாய்', 'சனி'),
                { minLength: 0, maxLength: 2 }
              ) // Alternative field name
            }),
            { minLength: 12, maxLength: 12 }
          ),
          (kpHouseSignificatorData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: [],
              kpHouseSignificatorData
            };

            const result = mapMediumPdfData(apiData);
            
            // Should return exactly 12 houses
            expect(result.kpHouseSignificatorData.length).toBe(12);
            
            // All houses should be organized in order (mapped from alternative names)
            result.kpHouseSignificatorData.forEach((house, index) => {
              expect(house).toHaveProperty('house');
              expect(house).toHaveProperty('significators'); // Mapped from 'planets'
              expect(house).toHaveProperty('strongSignificators'); // Mapped from 'strong_planets'
              expect(house).toHaveProperty('weakSignificators'); // Mapped from 'weak_planets'

              // House numbers should be 1-12 in order
              expect(house.house).toBe(index + 1);
            });

            // Formatted output should contain all 12 houses in order
            const formattedHtml = formatKPHouseSignificatorRows(result.kpHouseSignificatorData);
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);

            // Verify houses appear in sequential order
            const houseMatches = formattedHtml.match(/வீடு (\d+)/g);
            expect(houseMatches).not.toBeNull();
            expect(houseMatches.length).toBe(12);
            houseMatches.forEach((match, index) => {
              expect(match).toBe(`வீடு ${index + 1}`);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 5: KP house significator data maintains organization with empty arrays', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              significators: fc.constant([]),
              strongSignificators: fc.constant([]),
              weakSignificators: fc.constant([])
            }),
            { minLength: 12, maxLength: 12 }
          ),
          (kpHouseSignificatorData) => {
            const apiData = {
              kpPlanetsData: [],
              kpHouseCuspsData: [],
              kpHouseSignificatorData
            };

            const result = mapMediumPdfData(apiData);
            
            // Should return exactly 12 houses
            expect(result.kpHouseSignificatorData.length).toBe(12);
            
            // All houses should be organized in order even with empty arrays
            result.kpHouseSignificatorData.forEach((house, index) => {
              expect(house.house).toBe(index + 1);
              expect(Array.isArray(house.significators)).toBe(true);
              expect(Array.isArray(house.strongSignificators)).toBe(true);
              expect(Array.isArray(house.weakSignificators)).toBe(true);
            });

            // Formatted output should show dashes for empty arrays but maintain order
            const formattedHtml = formatKPHouseSignificatorRows(result.kpHouseSignificatorData);
            
            // Should have exactly 12 rows in order
            const rowMatches = formattedHtml.match(/<tr>/g);
            expect(rowMatches).not.toBeNull();
            expect(rowMatches.length).toBe(12);

            // Verify houses appear in sequential order
            const houseMatches = formattedHtml.match(/வீடு (\d+)/g);
            expect(houseMatches).not.toBeNull();
            expect(houseMatches.length).toBe(12);
            houseMatches.forEach((match, index) => {
              expect(match).toBe(`வீடு ${index + 1}`);
            });

            // Should contain dashes for empty significators
            expect(formattedHtml).toContain('-');
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
