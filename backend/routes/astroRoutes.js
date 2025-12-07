/**
 * Astrology Routes
 * Defines HTTP endpoints for PDF generation
 * Requirements: 3.1, 12.2
 */

const express = require('express');
const router = express.Router();
const astroController = require('../controllers/astroController');

/**
 * POST /generate-small-pdf
 * Generate a small Tamil astrological PDF report
 * 
 * Request Body:
 * - name: string
 * - dob: string (DD/MM/YYYY)
 * - tob: string (HH:MM)
 * - lat: number
 * - lon: number
 * - tz: number
 * - email: string (optional)
 * 
 * Response: PDF binary (application/pdf)
 */
router.post('/generate-small-pdf', astroController.generateSmallPDF);

/**
 * POST /generate-medium-pdf
 * Generate a medium Tamil astrological PDF report (30+ pages)
 * Includes all Small PDF content plus:
 * - House Cusps Report
 * - Bhav Madhya (House Midpoints)
 * - Additional astrological analysis
 * 
 * Request Body:
 * - name: string
 * - dob: string (DD/MM/YYYY)
 * - tob: string (HH:MM)
 * - lat: number
 * - lon: number
 * - tz: number
 * - email: string (optional)
 * 
 * Response: PDF binary (application/pdf)
 */
router.post('/generate-medium-pdf', astroController.generateMediumPDF);

module.exports = router;
