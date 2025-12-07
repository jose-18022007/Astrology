/**
 * Test script to generate a Small PDF for chart format validation
 * 
 * Usage: 
 *   1. Start the backend server: npm start (in backend directory)
 *   2. Run this script: node backend/scripts/generateSmallTestPDF.js
 */

require('dotenv').config({ path: './backend/.env' });
const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Test birth details
const testBirthDetails = {
  name: 'Test User',
  dob: '15/01/1990',
  tob: '10:30',
  place: 'Chennai, Tamil Nadu, India',
  lat: 13.0827,
  lon: 80.2707,
  tz: 5.5
};

async function generateSmallTestPDF() {
  console.log('='.repeat(60));
  console.log('SMALL PDF - SOUTH INDIAN CHART FORMAT TEST');
  console.log('='.repeat(60));
  console.log('\nTest Birth Details:');
  console.log(JSON.stringify(testBirthDetails, null, 2));
  console.log('\n' + '-'.repeat(60));
  
  try {
    const serverUrl = process.env.SERVER_URL || 'http://localhost:3001';
    console.log(`\n[1/3] Connecting to server at ${serverUrl}...`);
    
    console.log('\n[2/3] Generating Small PDF via API...');
    const response = await axios.post(
      `${serverUrl}/api/generate-small-pdf`,
      testBirthDetails,
      {
        responseType: 'arraybuffer',
        timeout: 120000,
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
    const filename = `small-pdf-south-indian-test-${timestamp}.pdf`;
    const filepath = path.join(outputDir, filename);
    
    fs.writeFileSync(filepath, pdfBuffer);
    
    console.log('\n' + '='.repeat(60));
    console.log('✓ SMALL PDF GENERATED SUCCESSFULLY');
    console.log('='.repeat(60));
    console.log(`\nFile saved to: ${filepath}`);
    console.log(`File size: ${(pdfBuffer.length / 1024 / 1024).toFixed(2)} MB`);
    
    console.log('\n' + '-'.repeat(60));
    console.log('CHART FORMAT VALIDATION CHECKLIST:');
    console.log('-'.repeat(60));
    console.log('□ Open PDF and navigate to D1 Chart (Rasi) page');
    console.log('□ Verify chart is in South Indian format (4x4 grid)');
    console.log('□ Check D9 Chart (Navamsa) page');
    console.log('□ Verify D9 chart is also in South Indian format');
    console.log('□ Verify planets are placed in correct houses');
    console.log('□ Check Tamil text renders correctly in charts');
    console.log('□ Verify chart layout matches the reference image');
    console.log('-'.repeat(60));
    
    console.log('\n📋 Expected Chart Layout:');
    console.log('South Indian format should show a 4x4 grid with:');
    console.log('- Fixed house positions (not rotating)');
    console.log('- Houses arranged in clockwise pattern');
    console.log('- Planets displayed in their respective houses');
    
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
    } else {
      console.error('\nError details:', error.message);
    }
    
    process.exit(1);
  }
}

// Run the test
generateSmallTestPDF()
  .then(() => {
    console.log('\nTest script completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nTest script failed:', error);
    process.exit(1);
  });
