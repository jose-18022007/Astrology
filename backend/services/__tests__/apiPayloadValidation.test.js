const { convertBirthDetails } = require('../astrologyApiService');
const fc = require('fast-check');

describe('API Request Payload Validation', () => {
  describe('convertBirthDetails - Payload Format', () => {
    test('should create correct payload format with all required fields', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      // Verify all required fields are present
      expect(payload).toHaveProperty('day');
      expect(payload).toHaveProperty('month');
      expect(payload).toHaveProperty('year');
      expect(payload).toHaveProperty('hour');
      expect(payload).toHaveProperty('min');
      expect(payload).toHaveProperty('lat');
      expect(payload).toHaveProperty('lon');
      expect(payload).toHaveProperty('tzone');
    });

    test('should convert all fields to correct data types (numbers)', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      // Verify all fields are numbers
      expect(typeof payload.day).toBe('number');
      expect(typeof payload.month).toBe('number');
      expect(typeof payload.year).toBe('number');
      expect(typeof payload.hour).toBe('number');
      expect(typeof payload.min).toBe('number');
      expect(typeof payload.lat).toBe('number');
      expect(typeof payload.lon).toBe('number');
      expect(typeof payload.tzone).toBe('number');
    });

    test('should correctly parse date from YYYY-MM-DD format', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.day).toBe(15);
      expect(payload.month).toBe(5);
      expect(payload.year).toBe(1990);
    });

    test('should correctly parse time from HH:MM format', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.hour).toBe(14);
      expect(payload.min).toBe(30);
    });

    test('should correctly parse latitude as float', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.lat).toBe(13.0827);
      expect(payload.lat).not.toBe('13.0827');
    });

    test('should correctly parse longitude as float', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.lon).toBe(80.2707);
      expect(payload.lon).not.toBe('80.2707');
    });

    test('should correctly parse timezone as float', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.tzone).toBe(5.5);
      expect(payload.tzone).not.toBe('5.5');
    });
  });

  describe('convertBirthDetails - Various Input Scenarios', () => {
    test('should handle single-digit day and month', () => {
      const birthDetails = {
        dob: '1990-01-05',
        tob: '09:05',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.day).toBe(5);
      expect(payload.month).toBe(1);
      expect(payload.hour).toBe(9);
      expect(payload.min).toBe(5);
    });

    test('should handle midnight time (00:00)', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '00:00',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.hour).toBe(0);
      expect(payload.min).toBe(0);
    });

    test('should handle end of day time (23:59)', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '23:59',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.hour).toBe(23);
      expect(payload.min).toBe(59);
    });

    test('should handle negative latitude (southern hemisphere)', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '-33.8688',
        lon: '151.2093',
        tz: '10'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.lat).toBe(-33.8688);
      expect(typeof payload.lat).toBe('number');
    });

    test('should handle negative longitude (western hemisphere)', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '40.7128',
        lon: '-74.0060',
        tz: '-5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.lon).toBe(-74.0060);
      expect(typeof payload.lon).toBe('number');
    });

    test('should handle negative timezone', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '40.7128',
        lon: '-74.0060',
        tz: '-5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.tzone).toBe(-5);
      expect(typeof payload.tzone).toBe('number');
    });

    test('should handle fractional timezone (e.g., India +5.5)', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.tzone).toBe(5.5);
      expect(typeof payload.tzone).toBe('number');
    });

    test('should handle leap year date', () => {
      const birthDetails = {
        dob: '2000-02-29',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.day).toBe(29);
      expect(payload.month).toBe(2);
      expect(payload.year).toBe(2000);
    });

    test('should handle end of month date (31st)', () => {
      const birthDetails = {
        dob: '1990-12-31',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.day).toBe(31);
      expect(payload.month).toBe(12);
      expect(payload.year).toBe(1990);
    });

    test('should handle very old birth dates (early 1900s)', () => {
      const birthDetails = {
        dob: '1920-01-01',
        tob: '06:00',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.year).toBe(1920);
      expect(payload.day).toBe(1);
      expect(payload.month).toBe(1);
    });

    test('should handle recent birth dates (2020s)', () => {
      const birthDetails = {
        dob: '2023-06-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.year).toBe(2023);
      expect(payload.day).toBe(15);
      expect(payload.month).toBe(6);
    });

    test('should handle coordinates with high precision', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.08268',
        lon: '80.27072',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.lat).toBe(13.08268);
      expect(payload.lon).toBe(80.27072);
    });

    test('should handle integer coordinates', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13',
        lon: '80',
        tz: '5'
      };

      const payload = convertBirthDetails(birthDetails);

      expect(payload.lat).toBe(13);
      expect(payload.lon).toBe(80);
      expect(payload.tzone).toBe(5);
    });
  });

  describe('convertBirthDetails - Payload Structure Validation', () => {
    test('should not include any extra fields beyond the required 8', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5',
        extraField: 'should not appear'
      };

      const payload = convertBirthDetails(birthDetails);

      const keys = Object.keys(payload);
      expect(keys).toHaveLength(8);
      expect(keys).toEqual(['day', 'month', 'year', 'hour', 'min', 'lat', 'lon', 'tzone']);
    });

    test('should maintain consistent field order', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      const keys = Object.keys(payload);
      expect(keys[0]).toBe('day');
      expect(keys[1]).toBe('month');
      expect(keys[2]).toBe('year');
      expect(keys[3]).toBe('hour');
      expect(keys[4]).toBe('min');
      expect(keys[5]).toBe('lat');
      expect(keys[6]).toBe('lon');
      expect(keys[7]).toBe('tzone');
    });

    test('should produce valid JSON-serializable payload', () => {
      const birthDetails = {
        dob: '1990-05-15',
        tob: '14:30',
        lat: '13.0827',
        lon: '80.2707',
        tz: '5.5'
      };

      const payload = convertBirthDetails(birthDetails);

      // Should be able to stringify and parse without errors
      expect(() => {
        const json = JSON.stringify(payload);
        const parsed = JSON.parse(json);
        expect(parsed).toEqual(payload);
      }).not.toThrow();
    });
  });

  /**
   * Property-Based Test for Request Payload Completeness
   * Feature: kp-astrology-section, Property 7: API requests contain all required birth details
   * Validates: Requirements 4.4
   */
  describe('Property-Based Test - Request Payload Completeness', () => {
    /**
     * Arbitrary generator for valid birth details
     * Generates random but valid birth details within acceptable ranges
     */
    const birthDetailsArbitrary = fc.record({
      dob: fc.date({ min: new Date('1900-01-01'), max: new Date('2100-12-31') })
        .map(d => d.toISOString().split('T')[0]),
      tob: fc.tuple(
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 })
      ).map(([h, m]) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`),
      lat: fc.double({ min: -90, max: 90, noNaN: true }).map(n => n.toFixed(4)),
      lon: fc.double({ min: -180, max: 180, noNaN: true }).map(n => n.toFixed(4)),
      tz: fc.double({ min: -12, max: 14, noNaN: true }).map(n => n.toFixed(1))
    });

    test('Property 7: For any birth details, payload contains all 8 required fields', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Property 1: All 8 required fields must be present
            expect(payload).toHaveProperty('day');
            expect(payload).toHaveProperty('month');
            expect(payload).toHaveProperty('year');
            expect(payload).toHaveProperty('hour');
            expect(payload).toHaveProperty('min');
            expect(payload).toHaveProperty('lat');
            expect(payload).toHaveProperty('lon');
            expect(payload).toHaveProperty('tzone');

            // Property 2: Payload should have exactly 8 fields (no extra fields)
            const keys = Object.keys(payload);
            expect(keys).toHaveLength(8);

            // Property 3: All fields must be numbers (not strings)
            expect(typeof payload.day).toBe('number');
            expect(typeof payload.month).toBe('number');
            expect(typeof payload.year).toBe('number');
            expect(typeof payload.hour).toBe('number');
            expect(typeof payload.min).toBe('number');
            expect(typeof payload.lat).toBe('number');
            expect(typeof payload.lon).toBe('number');
            expect(typeof payload.tzone).toBe('number');

            // Property 4: All numeric fields must be finite (not NaN or Infinity)
            expect(Number.isFinite(payload.day)).toBe(true);
            expect(Number.isFinite(payload.month)).toBe(true);
            expect(Number.isFinite(payload.year)).toBe(true);
            expect(Number.isFinite(payload.hour)).toBe(true);
            expect(Number.isFinite(payload.min)).toBe(true);
            expect(Number.isFinite(payload.lat)).toBe(true);
            expect(Number.isFinite(payload.lon)).toBe(true);
            expect(Number.isFinite(payload.tzone)).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, date fields are within valid ranges', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Property: Day must be between 1 and 31
            expect(payload.day).toBeGreaterThanOrEqual(1);
            expect(payload.day).toBeLessThanOrEqual(31);

            // Property: Month must be between 1 and 12
            expect(payload.month).toBeGreaterThanOrEqual(1);
            expect(payload.month).toBeLessThanOrEqual(12);

            // Property: Year must be a reasonable value (1900-2100)
            expect(payload.year).toBeGreaterThanOrEqual(1900);
            expect(payload.year).toBeLessThanOrEqual(2100);

            // Property: Hour must be between 0 and 23
            expect(payload.hour).toBeGreaterThanOrEqual(0);
            expect(payload.hour).toBeLessThanOrEqual(23);

            // Property: Minute must be between 0 and 59
            expect(payload.min).toBeGreaterThanOrEqual(0);
            expect(payload.min).toBeLessThanOrEqual(59);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, geographic coordinates are within valid ranges', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Property: Latitude must be between -90 and 90
            expect(payload.lat).toBeGreaterThanOrEqual(-90);
            expect(payload.lat).toBeLessThanOrEqual(90);

            // Property: Longitude must be between -180 and 180
            expect(payload.lon).toBeGreaterThanOrEqual(-180);
            expect(payload.lon).toBeLessThanOrEqual(180);

            // Property: Timezone must be between -12 and 14
            expect(payload.tzone).toBeGreaterThanOrEqual(-12);
            expect(payload.tzone).toBeLessThanOrEqual(14);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, payload is JSON-serializable', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Property: Payload should be JSON-serializable
            let serialized;
            let deserialized;
            
            expect(() => {
              serialized = JSON.stringify(payload);
            }).not.toThrow();

            expect(() => {
              deserialized = JSON.parse(serialized);
            }).not.toThrow();

            // Property: Deserialized payload should have same structure and values
            // Note: We use toBeCloseTo for numeric comparisons to handle -0 vs 0 edge case
            expect(deserialized.day).toBeCloseTo(payload.day, 10);
            expect(deserialized.month).toBeCloseTo(payload.month, 10);
            expect(deserialized.year).toBeCloseTo(payload.year, 10);
            expect(deserialized.hour).toBeCloseTo(payload.hour, 10);
            expect(deserialized.min).toBeCloseTo(payload.min, 10);
            expect(deserialized.lat).toBeCloseTo(payload.lat, 10);
            expect(deserialized.lon).toBeCloseTo(payload.lon, 10);
            expect(deserialized.tzone).toBeCloseTo(payload.tzone, 10);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, field order is consistent', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);
            const keys = Object.keys(payload);

            // Property: Fields should always be in the same order
            expect(keys[0]).toBe('day');
            expect(keys[1]).toBe('month');
            expect(keys[2]).toBe('year');
            expect(keys[3]).toBe('hour');
            expect(keys[4]).toBe('min');
            expect(keys[5]).toBe('lat');
            expect(keys[6]).toBe('lon');
            expect(keys[7]).toBe('tzone');
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, date parsing is correct', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Parse the input date
            const [year, month, day] = birthDetails.dob.split('-').map(Number);

            // Property: Parsed date components should match input
            expect(payload.day).toBe(day);
            expect(payload.month).toBe(month);
            expect(payload.year).toBe(year);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, time parsing is correct', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Parse the input time
            const [hour, min] = birthDetails.tob.split(':').map(Number);

            // Property: Parsed time components should match input
            expect(payload.hour).toBe(hour);
            expect(payload.min).toBe(min);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, coordinate parsing preserves precision', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Property: Parsed coordinates should match input (within floating point precision)
            const expectedLat = parseFloat(birthDetails.lat);
            const expectedLon = parseFloat(birthDetails.lon);
            const expectedTz = parseFloat(birthDetails.tz);

            expect(payload.lat).toBeCloseTo(expectedLat, 10);
            expect(payload.lon).toBeCloseTo(expectedLon, 10);
            expect(payload.tzone).toBeCloseTo(expectedTz, 10);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: For any birth details, payload structure is valid for API consumption', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          (birthDetails) => {
            const payload = convertBirthDetails(birthDetails);

            // Property: Payload should be a plain object
            expect(typeof payload).toBe('object');
            expect(payload).not.toBeNull();
            expect(Array.isArray(payload)).toBe(false);

            // Property: All values should be primitive numbers (not objects or arrays)
            Object.values(payload).forEach(value => {
              expect(typeof value).toBe('number');
              expect(Number.isFinite(value)).toBe(true);
            });

            // Property: Payload should not have any undefined or null values
            Object.values(payload).forEach(value => {
              expect(value).not.toBeUndefined();
              expect(value).not.toBeNull();
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 7: Multiple calls with same birth details produce identical payloads', () => {
      fc.assert(
        fc.property(
          birthDetailsArbitrary,
          fc.integer({ min: 2, max: 5 }),
          (birthDetails, numCalls) => {
            // Call convertBirthDetails multiple times with same input
            const payloads = [];
            for (let i = 0; i < numCalls; i++) {
              payloads.push(convertBirthDetails(birthDetails));
            }

            // Property: All payloads should be identical
            const firstPayload = payloads[0];
            payloads.forEach(payload => {
              expect(payload).toEqual(firstPayload);
            });
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
