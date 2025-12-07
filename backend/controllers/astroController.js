/**
 * Astrology Controller
 * Handles HTTP requests for PDF generation
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 8.1, 8.2, 9.1, 9.2, 9.3, 9.4
 */

const { validateBirthDetails } = require('../services/validation');
const vedicService = require('../services/vedicService');
const dataMapper = require('../services/dataMapper');
const pdfService = require('../services/pdfService');

/**
 * Generate Small PDF controller function
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
async function generateSmallPDF(req, res) {
  try {
    // Extract birth details from request body (Requirement 3.1)
    const birthDetails = {
      name: req.body.name,
      dob: req.body.dob,
      tob: req.body.tob,
      lat: parseFloat(req.body.lat),
      lon: parseFloat(req.body.lon),
      tz: parseFloat(req.body.tz),
      email: req.body.email
    };

    console.log('Received request to generate PDF for:', birthDetails.name);

    // Validate birth details (Requirement 3.2)
    const validation = validateBirthDetails(birthDetails);
    
    if (!validation.valid) {
      // Return 400 error for invalid input (Requirement 3.3)
      console.error('Validation failed:', validation.errors);
      return res.status(400).json({
        error: 'Invalid birth details',
        details: validation.errors
      });
    }

    // Convert date from DD/MM/YYYY to YYYY-MM-DD for API calls
    const [day, month, year] = birthDetails.dob.split('/');
    const apiDateFormat = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    
    // Create API-compatible birth details
    const apiBirthDetails = {
      ...birthDetails,
      dob: apiDateFormat
    };

    // Fetch all astrological data from VedicAstro API (Requirement 3.4)
    console.log('Fetching astrological data from VedicAstro API...');
    let astroData;
    try {
      astroData = await vedicService.fetchAllData(apiBirthDetails);
    } catch (apiError) {
      // Return 502 error for API failures (Requirement 9.2)
      console.error('VedicAstro API error:', apiError.message, apiError.stack);
      return res.status(502).json({
        error: 'External service unavailable',
        details: 'Failed to fetch astrological data from VedicAstro API'
      });
    }

    // Map API data to PDF format (data is already in Tamil from API)
    console.log('Mapping API data to PDF format...');
    const mappedData = dataMapper.mapAllData(astroData);

    // Generate PDF (Requirement 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7)
    console.log('Generating PDF...');
    let pdfBuffer;
    try {
      // Use original birth details (DD/MM/YYYY) for PDF display
      pdfBuffer = await pdfService.generatePDF(birthDetails, mappedData);
    } catch (pdfError) {
      // Return 500 error for PDF generation failures (Requirement 9.4)
      console.error('PDF generation error:', pdfError.message, pdfError.stack);
      return res.status(500).json({
        error: 'PDF generation failed',
        details: 'Failed to generate PDF document'
      });
    }

    // Set Content-Type header (Requirement 8.1)
    res.setHeader('Content-Type', 'application/pdf');

    // Set Content-Disposition header with Tamil filename (Requirement 8.2)
    const filename = `ஜாதகம்_${birthDetails.name.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);

    // Send PDF buffer as response
    console.log('Sending PDF response...');
    res.send(pdfBuffer);

  } catch (error) {
    // Comprehensive error handling (Requirement 3.5, 9.1)
    console.error('Unexpected error in generateSmallPDF:', error.message, error.stack);
    
    // Return 500 for unexpected errors
    return res.status(500).json({
      error: 'Internal server error',
      details: 'An unexpected error occurred while processing your request'
    });
  }
}

/**
 * Generate Medium PDF controller function
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
async function generateMediumPDF(req, res) {
  try {
    // Extract birth details from request body
    const birthDetails = {
      name: req.body.name,
      dob: req.body.dob,
      tob: req.body.tob,
      lat: parseFloat(req.body.lat),
      lon: parseFloat(req.body.lon),
      tz: parseFloat(req.body.tz),
      email: req.body.email
    };

    console.log('Received request to generate Medium PDF for:', birthDetails.name);

    // Validate birth details
    const validation = validateBirthDetails(birthDetails);
    
    if (!validation.valid) {
      console.error('Validation failed:', validation.errors);
      return res.status(400).json({
        error: 'Invalid birth details',
        details: validation.errors
      });
    }

    // Convert date from DD/MM/YYYY to YYYY-MM-DD for API calls
    const [day, month, year] = birthDetails.dob.split('/');
    const apiDateFormat = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    
    // Create API-compatible birth details
    const apiBirthDetails = {
      ...birthDetails,
      dob: apiDateFormat
    };

    // Fetch all astrological data for Medium PDF
    console.log('Fetching astrological data for Medium PDF...');
    let astroData;
    try {
      astroData = await vedicService.fetchMediumPdfData(apiBirthDetails);
    } catch (apiError) {
      console.error('API error:', apiError.message, apiError.stack);
      return res.status(502).json({
        error: 'External service unavailable',
        details: 'Failed to fetch astrological data'
      });
    }

    // Map API data to PDF format
    console.log('Mapping API data to PDF format...');
    const mappedData = dataMapper.mapMediumPdfData(astroData);

    // Generate Medium PDF
    console.log('Generating Medium PDF...');
    let pdfBuffer;
    try {
      pdfBuffer = await pdfService.generateMediumPDF(birthDetails, mappedData);
    } catch (pdfError) {
      console.error('PDF generation error:', pdfError.message, pdfError.stack);
      return res.status(500).json({
        error: 'PDF generation failed',
        details: 'Failed to generate PDF document'
      });
    }

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    const filename = `நடுத்தர_ஜாதகம்_${birthDetails.name.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);

    // Send PDF
    console.log('Sending Medium PDF response...');
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Unexpected error in generateMediumPDF:', error.message, error.stack);
    return res.status(500).json({
      error: 'Internal server error',
      details: 'An unexpected error occurred while processing your request'
    });
  }
}

module.exports = {
  generateSmallPDF,
  generateMediumPDF
};
