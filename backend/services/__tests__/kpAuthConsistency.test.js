/**
 * Test: Authentication Consistency Across KP Endpoints
 * 
 * This test verifies that all three KP API functions use createAuthHeader()
 * consistently and handle authentication failures properly.
 * 
 * Requirements: 4.2
 */

const axios = require('axios');
const {
  createAuthHeader,
  fetchKPPlanets,
  fetchKPHouseCusps,
  fetchKPHouseSignificator
} = require('../astrologyApiService');

// Mock axios
jest.mock('axios');

describe('KP Authentication Consistency', () => {
  const validBirthDetails = {
    dob: '1990-01-15',
    tob: '10:30',
    lat: '13.0827',
    lon: '80.2707',
    tz: '5.5'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Set valid credentials
    process.env.ASTROLOGY_USER_ID = 'test_user';
    process.env.ASTROLOGY_API_KEY = 'test_key';
  });

  afterEach(() => {
    // Clean up environment variables
    delete process.env.ASTROLOGY_USER_ID;
    delete process.env.ASTROLOGY_API_KEY;
  });

  describe('createAuthHeader', () => {
    it('should create valid Basic Auth header with credentials', () => {
      const authHeader = createAuthHeader();
      
      // Verify it's a Basic auth header
      expect(authHeader).toMatch(/^Basic /);
      
      // Decode and verify credentials
      const base64Credentials = authHeader.replace('Basic ', '');
      const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
      expect(credentials).toBe('test_user:test_key');
    });

    it('should create consistent auth headers across multiple calls', () => {
      const authHeader1 = createAuthHeader();
      const authHeader2 = createAuthHeader();
      
      expect(authHeader1).toBe(authHeader2);
    });
  });

  describe('Authentication consistency across KP endpoints', () => {
    it('should use createAuthHeader() in fetchKPPlanets', async () => {
      const mockResponse = { data: [{ name: 'சூரியன்' }] };
      axios.post.mockResolvedValue(mockResponse);

      await fetchKPPlanets(validBirthDetails);

      // Verify axios was called with auth header
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/kp_planets'),
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            authorization: expect.stringMatching(/^Basic /)
          })
        })
      );

      // Verify the auth header matches createAuthHeader()
      const callArgs = axios.post.mock.calls[0];
      const authHeader = callArgs[2].headers.authorization;
      expect(authHeader).toBe(createAuthHeader());
    });

    it('should use createAuthHeader() in fetchKPHouseCusps', async () => {
      const mockResponse = { data: [{ degree: '15.45' }] };
      axios.post.mockResolvedValue(mockResponse);

      await fetchKPHouseCusps(validBirthDetails);

      // Verify axios was called with auth header
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/kp_house_cusps'),
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            authorization: expect.stringMatching(/^Basic /)
          })
        })
      );

      // Verify the auth header matches createAuthHeader()
      const callArgs = axios.post.mock.calls[0];
      const authHeader = callArgs[2].headers.authorization;
      expect(authHeader).toBe(createAuthHeader());
    });

    it('should use createAuthHeader() in fetchKPHouseSignificator', async () => {
      const mockResponse = { data: [{ significators: ['சூரியன்'] }] };
      axios.post.mockResolvedValue(mockResponse);

      await fetchKPHouseSignificator(validBirthDetails);

      // Verify axios was called with auth header
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/kp_house_significator'),
        expect.any(Object),
        expect.objectContaining({
          headers: expect.objectContaining({
            authorization: expect.stringMatching(/^Basic /)
          })
        })
      );

      // Verify the auth header matches createAuthHeader()
      const callArgs = axios.post.mock.calls[0];
      const authHeader = callArgs[2].headers.authorization;
      expect(authHeader).toBe(createAuthHeader());
    });

    it('should use identical auth headers across all three KP endpoints', async () => {
      const mockResponse = { data: [] };
      axios.post.mockResolvedValue(mockResponse);

      // Call all three endpoints
      await fetchKPPlanets(validBirthDetails);
      await fetchKPHouseCusps(validBirthDetails);
      await fetchKPHouseSignificator(validBirthDetails);

      // Extract auth headers from all calls
      const authHeaders = axios.post.mock.calls.map(call => call[2].headers.authorization);

      // Verify all auth headers are identical
      expect(authHeaders[0]).toBe(authHeaders[1]);
      expect(authHeaders[1]).toBe(authHeaders[2]);
      
      // Verify they all match createAuthHeader()
      const expectedAuthHeader = createAuthHeader();
      authHeaders.forEach(header => {
        expect(header).toBe(expectedAuthHeader);
      });
    });
  });

  describe('Authentication failure handling', () => {
    it('should handle 401 Unauthorized error in fetchKPPlanets', async () => {
      const authError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        },
        message: 'Request failed with status code 401'
      };
      axios.post.mockRejectedValue(authError);

      const result = await fetchKPPlanets(validBirthDetails);

      // Should return mock data on auth failure
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle 403 Forbidden error in fetchKPHouseCusps', async () => {
      const authError = {
        response: {
          status: 403,
          data: { message: 'Forbidden' }
        },
        message: 'Request failed with status code 403'
      };
      axios.post.mockRejectedValue(authError);

      const result = await fetchKPHouseCusps(validBirthDetails);

      // Should return mock data on auth failure
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle authentication errors in fetchKPHouseSignificator', async () => {
      const authError = {
        response: {
          status: 401,
          data: { message: 'Invalid credentials' }
        },
        message: 'Request failed with status code 401'
      };
      axios.post.mockRejectedValue(authError);

      const result = await fetchKPHouseSignificator(validBirthDetails);

      // Should return mock data on auth failure
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('should handle missing credentials gracefully', async () => {
      // Remove credentials
      delete process.env.ASTROLOGY_USER_ID;
      delete process.env.ASTROLOGY_API_KEY;

      // createAuthHeader should still work (will create "Basic undefined:undefined")
      const authHeader = createAuthHeader();
      expect(authHeader).toMatch(/^Basic /);
    });
  });

  describe('Authentication with invalid credentials', () => {
    it('should attempt API call with invalid credentials and fallback to mock data', async () => {
      // Set invalid credentials
      process.env.ASTROLOGY_USER_ID = 'invalid_user';
      process.env.ASTROLOGY_API_KEY = 'invalid_key';

      const authError = {
        response: {
          status: 401,
          data: { message: 'Invalid credentials' }
        },
        message: 'Request failed with status code 401'
      };
      axios.post.mockRejectedValue(authError);

      const result = await fetchKPPlanets(validBirthDetails);

      // Verify auth header was created with invalid credentials
      const callArgs = axios.post.mock.calls[0];
      const authHeader = callArgs[2].headers.authorization;
      
      // Decode and verify it used the invalid credentials
      const base64Credentials = authHeader.replace('Basic ', '');
      const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
      expect(credentials).toBe('invalid_user:invalid_key');

      // Should still return mock data
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('Request headers consistency', () => {
    it('should include consistent headers across all KP endpoints', async () => {
      const mockResponse = { data: [] };
      axios.post.mockResolvedValue(mockResponse);

      // Call all three endpoints
      await fetchKPPlanets(validBirthDetails);
      await fetchKPHouseCusps(validBirthDetails);
      await fetchKPHouseSignificator(validBirthDetails);

      // Verify all calls have consistent headers
      axios.post.mock.calls.forEach(call => {
        const headers = call[2].headers;
        
        expect(headers).toHaveProperty('authorization');
        expect(headers.authorization).toMatch(/^Basic /);
        expect(headers['Content-Type']).toBe('application/json');
        expect(headers['Accept-Language']).toBe('ta');
      });
    });
  });

  /**
   * Property-Based Test for Authentication Consistency
   * Feature: kp-astrology-section, Property 6: Authentication is consistent across KP endpoints
   * Validates: Requirements 4.2
   */
  describe('Property-Based Test - Authentication Consistency', () => {
    const fc = require('fast-check');

    /**
     * Arbitrary generator for credentials
     * Generates random user IDs and API keys
     */
    const credentialsArbitrary = fc.record({
      userId: fc.string({ minLength: 1, maxLength: 50 }),
      apiKey: fc.string({ minLength: 1, maxLength: 50 })
    });

    /**
     * Arbitrary generator for birth details
     * Generates random but valid birth details
     */
    const birthDetailsArbitrary = fc.record({
      dob: fc.date({ min: new Date('1900-01-01'), max: new Date('2100-12-31') })
        .map(d => d.toISOString().split('T')[0]),
      tob: fc.tuple(
        fc.integer({ min: 0, max: 23 }),
        fc.integer({ min: 0, max: 59 })
      ).map(([h, m]) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`),
      lat: fc.double({ min: -90, max: 90 }).map(n => n.toFixed(4)),
      lon: fc.double({ min: -180, max: 180 }).map(n => n.toFixed(4)),
      tz: fc.double({ min: -12, max: 14 }).map(n => n.toFixed(1))
    });

    test('Property 6: All KP endpoints use identical authentication headers for any credentials', async () => {
      await fc.assert(
        fc.asyncProperty(
          credentialsArbitrary,
          birthDetailsArbitrary,
          async (credentials, birthDetails) => {
            // Clear previous mock calls at the start of each iteration
            jest.clearAllMocks();
            
            // Set up credentials
            process.env.ASTROLOGY_USER_ID = credentials.userId;
            process.env.ASTROLOGY_API_KEY = credentials.apiKey;

            // Mock successful responses
            const mockResponse = { data: [] };
            axios.post.mockResolvedValue(mockResponse);

            // Call all three KP endpoints
            await fetchKPPlanets(birthDetails);
            await fetchKPHouseCusps(birthDetails);
            await fetchKPHouseSignificator(birthDetails);

            // Extract auth headers from all three calls
            const authHeaders = axios.post.mock.calls.map(call => call[2].headers.authorization);

            // Property 1: All three endpoints should have been called
            expect(axios.post.mock.calls.length).toBe(3);

            // Property 2: All auth headers should be identical
            expect(authHeaders[0]).toBe(authHeaders[1]);
            expect(authHeaders[1]).toBe(authHeaders[2]);

            // Property 3: All auth headers should match createAuthHeader()
            const expectedAuthHeader = createAuthHeader();
            authHeaders.forEach(header => {
              expect(header).toBe(expectedAuthHeader);
            });

            // Property 4: All auth headers should be valid Basic Auth format
            authHeaders.forEach(header => {
              expect(header).toMatch(/^Basic /);
              
              // Decode and verify credentials
              const base64Credentials = header.replace('Basic ', '');
              const decodedCredentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
              expect(decodedCredentials).toBe(`${credentials.userId}:${credentials.apiKey}`);
            });

            // Property 5: All endpoints should have consistent headers structure
            axios.post.mock.calls.forEach(call => {
              const headers = call[2].headers;
              expect(headers).toHaveProperty('authorization');
              expect(headers).toHaveProperty('Content-Type');
              expect(headers).toHaveProperty('Accept-Language');
              expect(headers['Content-Type']).toBe('application/json');
              expect(headers['Accept-Language']).toBe('ta');
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    test('Property 6: Authentication headers remain consistent across multiple sequential calls', async () => {
      await fc.assert(
        fc.asyncProperty(
          credentialsArbitrary,
          birthDetailsArbitrary,
          fc.integer({ min: 2, max: 5 }), // Number of times to call each endpoint
          async (credentials, birthDetails, numCalls) => {
            // Clear previous mock calls at the start of each iteration
            jest.clearAllMocks();
            
            // Set up credentials
            process.env.ASTROLOGY_USER_ID = credentials.userId;
            process.env.ASTROLOGY_API_KEY = credentials.apiKey;

            // Mock successful responses
            const mockResponse = { data: [] };
            axios.post.mockResolvedValue(mockResponse);

            // Call each endpoint multiple times
            for (let i = 0; i < numCalls; i++) {
              await fetchKPPlanets(birthDetails);
              await fetchKPHouseCusps(birthDetails);
              await fetchKPHouseSignificator(birthDetails);
            }

            // Extract all auth headers
            const authHeaders = axios.post.mock.calls.map(call => call[2].headers.authorization);

            // Property: All auth headers should be identical across all calls
            const firstAuthHeader = authHeaders[0];
            authHeaders.forEach(header => {
              expect(header).toBe(firstAuthHeader);
            });

            // Property: All should match createAuthHeader()
            const expectedAuthHeader = createAuthHeader();
            authHeaders.forEach(header => {
              expect(header).toBe(expectedAuthHeader);
            });
          }
        ),
        { numRuns: 50 }
      );
    });

    test('Property 6: Authentication consistency is maintained with different birth details', async () => {
      await fc.assert(
        fc.asyncProperty(
          credentialsArbitrary,
          fc.array(birthDetailsArbitrary, { minLength: 2, maxLength: 5 }),
          async (credentials, birthDetailsArray) => {
            // Clear previous mock calls at the start of each iteration
            jest.clearAllMocks();
            
            // Set up credentials
            process.env.ASTROLOGY_USER_ID = credentials.userId;
            process.env.ASTROLOGY_API_KEY = credentials.apiKey;

            // Mock successful responses
            const mockResponse = { data: [] };
            axios.post.mockResolvedValue(mockResponse);

            // Call endpoints with different birth details
            for (const birthDetails of birthDetailsArray) {
              await fetchKPPlanets(birthDetails);
              await fetchKPHouseCusps(birthDetails);
              await fetchKPHouseSignificator(birthDetails);
            }

            // Extract all auth headers
            const authHeaders = axios.post.mock.calls.map(call => call[2].headers.authorization);

            // Property: Auth headers should be identical regardless of birth details
            const firstAuthHeader = authHeaders[0];
            authHeaders.forEach(header => {
              expect(header).toBe(firstAuthHeader);
            });

            // Property: All should match createAuthHeader()
            const expectedAuthHeader = createAuthHeader();
            expect(firstAuthHeader).toBe(expectedAuthHeader);
          }
        ),
        { numRuns: 50 }
      );
    });

    test('Property 6: createAuthHeader produces consistent output for same credentials', () => {
      fc.assert(
        fc.property(
          credentialsArbitrary,
          fc.integer({ min: 2, max: 10 }), // Number of times to call createAuthHeader
          (credentials, numCalls) => {
            // Set up credentials
            process.env.ASTROLOGY_USER_ID = credentials.userId;
            process.env.ASTROLOGY_API_KEY = credentials.apiKey;

            // Call createAuthHeader multiple times
            const authHeaders = [];
            for (let i = 0; i < numCalls; i++) {
              authHeaders.push(createAuthHeader());
            }

            // Property: All calls should produce identical output
            const firstAuthHeader = authHeaders[0];
            authHeaders.forEach(header => {
              expect(header).toBe(firstAuthHeader);
            });

            // Property: Output should be valid Basic Auth format
            expect(firstAuthHeader).toMatch(/^Basic /);

            // Property: Decoded credentials should match input
            const base64Credentials = firstAuthHeader.replace('Basic ', '');
            const decodedCredentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
            expect(decodedCredentials).toBe(`${credentials.userId}:${credentials.apiKey}`);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
