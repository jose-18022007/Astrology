/**
 * Test script to generate a Medium PDF with KP sections for manual validation
 * 
 * Usage: 
 *   1. Start the backend server: npm start (in backend directory)
 *   2. Run this script: node backend/scripts/generateTestPDF.js
 * 
 * This script generates a test PDF that can be manually inspected for:
 * - KP section page count (should be 10-12 pages)
 * - Table formatting and readability
 * - Page breaks (tables should not split)
 * - Tamil text rendering
 * - Layout and spacing
 */

require('dotenv').config({ path: './backend/.env' });
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Test birth details - using a standard test case
const testBirthDetails = {
  name: 'Test User',
  dob: '15/01/1990',  // DD/MM/YYYY format
  tob: '10:30',       // HH:MM format
  place: 'Chennai, Tamil Nadu, India',
  lat: 13.0827,
  lon: 80.2707,
  tz: 5.5
};

async function generateTestPDF() {
  console.log('='.repeat(60));
  console.log('KP ASTROLOGY SECTION - MANUAL TESTING PDF GENERATOR');
  console.log('='.repeat(60));
  console.log('\nTest Birth Details:');
  console.log(JSON.stringify(testBirthDetails, null, 2));
  console.log('\n' + '-'.repeat(60));
  
  try {
    // Check if server is running
    const serverUrl = process.env.SERVER_URL || 'http://localhost:3001';
    console.log(`\n[1/3] Connecting to server at ${serverUrl}...`);
    
    console.log('\n[2/3] Generating PDF via API...');
    const response = await axios.post(
      `${serverUrl}/api/generate-medium-pdf`,
      testBirthDetails,
      {
        responseType: 'arraybuffer',
        timeout: 120000, // 2 minutes timeout
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    const pdfBuffer = Buffer.from(response.data);
    
    console.log('\n[3/3] Saving PDF...');
    const outputDir = path.join(__dirname, '..', 'test-output');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `medium-pdf-kp-test-${timestamp}.pdf`;
    const filepath = path.join(outputDir, filename);
    
    fs.writeFileSync(filepath, pdfBuffer);
    
    console.log('\n' + '='.repeat(60));
    console.log('✓ PDF GENERATED SUCCESSFULLY');
    console.log('='.repeat(60));
    console.log(`\nFile saved to: ${filepath}`);
    console.log(`File size: ${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB`);
    
    console.log('\n' + '-'.repeat(60));
    console.log('MANUAL TESTING CHECKLIST:');
    console.log('-'.repeat(60));
    console.log('□ Open PDF and count total pages');
    console.log('□ Verify KP section spans 10-12 pages');
    console.log('□ Check KP Planets Analysis table formatting');
    console.log('□ Check KP House Cusps table formatting');
    console.log('□ Check KP House Significator table formatting');
    console.log('□ Verify no tables are split across page breaks');
    console.log('□ Test PDF in Chrome browser');
    console.log('□ Test PDF in Firefox browser');
    console.log('□ Test PDF in Adobe Reader (if available)');
    console.log('□ Verify Tamil text renders correctly');
    console.log('□ Check for layout issues or overlapping content');
    console.log('□ Verify section headers are present and clear');
    console.log('□ Verify consistent styling throughout');
    console.log('□ Check PDF file size is under 5MB');
    console.log('-'.repeat(60));
    
    console.log('\n📋 Next Steps:');
    console.log('1. Open the PDF file in your preferred PDF reader');
    console.log('2. Follow the checklist above to validate the PDF');
    console.log('3. Refer to MANUAL_TESTING_GUIDE.md for detailed instructions');
    console.log('4. Document any issues found');
    
    console.log('\n' + '='.repeat(60));
    
  } catch (error) {
    console.error('\n' + '='.repeat(60));
    console.error('✗ ERROR GENERATING PDF');
    console.error('='.repeat(60));
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\nError: Cannot connect to backend server');
      console.error('\nPlease ensure the backend server is running:');
      console.error('  cd backend');
      console.error('  npm start');
    } else if (error.response) {
      console.error('\nServer responded with error:');
      console.error(`Status: ${error.response.status}`);
      console.error(`Message: ${error.response.statusText}`);
      if (error.response.data) {
        console.error('Details:', error.response.data.toString());
      }
    } else {
      console.error('\nError details:', error.message);
      if (error.stack) {
        console.error('\nStack trace:', error.stack);
      }
    }
    
    process.exit(1);
  }
}

// Run the test
generateTestPDF()
  .then(() => {
    console.log('\nTest script completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nTest script failed:', error);
    process.exit(1);
  });
