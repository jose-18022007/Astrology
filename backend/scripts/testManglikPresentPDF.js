/**
 * Generate test PDF with Manglik Dosha PRESENT
 * Using birth details that have Manglik Dosha
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Birth details that have Manglik Dosha (from testManglikAPI.js)
const birthDetails = {
  name: 'Test User with Manglik',
  dob: '06/01/2000',  // DD/MM/YYYY format
  tob: '07:45',
  place: 'Mumbai, Maharashtra, India',
  lat: 19.132,
  lon: 72.342,
  tz: 5.5
};

async function generatePDF() {
  try {
    console.log('============================================================');
    console.log('MANGLIK DOSHA PRESENT - PDF GENERATOR');
    console.log('============================================================\n');
    
    console.log('Birth Details (with Manglik Dosha):');
    console.log(JSON.stringify(birthDetails, null, 2));
    console.log('\n------------------------------------------------------------\n');
    
    console.log('[1/3] Connecting to server at http://localhost:3001...\n');
    
    console.log('[2/3] Generating PDF via API...\n');
    const response = await axios.post('http://localhost:3001/api/generate-medium-pdf', birthDetails, {
      responseType: 'arraybuffer',
      timeout: 120000
    });
    
    console.log('[3/3] Saving PDF...\n');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const outputDir = path.join(__dirname, '..', 'test-output');
    const outputPath = path.join(outputDir, `manglik-present-test-${timestamp}.pdf`);
    
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    fs.writeFileSync(outputPath, response.data);
    
    const stats = fs.statSync(outputPath);
    const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
    
    console.log('============================================================');
    console.log('✓ PDF GENERATED SUCCESSFULLY');
    console.log('============================================================\n');
    console.log(`File saved to: ${outputPath}`);
    console.log(`File size: ${fileSizeMB} MB\n`);
    console.log('------------------------------------------------------------');
    console.log('EXPECTED CONTENT IN PDF:');
    console.log('------------------------------------------------------------');
    console.log('✓ Manglik Dosha page should show:');
    console.log('  1. Status: தோஷம் உள்ளது (red background)');
    console.log('  2. தோஷம் சதவீதம்: 27%');
    console.log('  3. ரத்து பின் சதவீதம்: 27%');
    console.log('  4. நிலை: பயனளிகக்கூடிய');
    console.log('  5. விரிவான அறிக்கை: Full Tamil report');
    console.log('  6. வீடு அடிப்படையில்: House-based rules');
    console.log('  7. பார்வை அடிப்படையில்: Aspect-based rules');
    console.log('------------------------------------------------------------\n');
    console.log('📋 Please open the PDF and verify all sections are visible!');
    console.log('\n============================================================\n');
    
  } catch (error) {
    console.log('============================================================');
    console.log('✗ ERROR GENERATING PDF');
    console.log('============================================================\n');
    
    if (error.response) {
      console.log('Server responded with error:');
      console.log('Status:', error.response.status);
      console.log('Message:', error.response.statusText);
      if (error.response.data) {
        try {
          const errorData = JSON.parse(Buffer.from(error.response.data).toString());
          console.log('Details:', JSON.stringify(errorData, null, 2));
        } catch (e) {
          console.log('Details:', error.response.data.toString());
        }
      }
    } else if (error.request) {
      console.log('No response received from server');
      console.log('Is the server running on http://localhost:3001?');
    } else {
      console.log('Error:', error.message);
    }
    
    process.exit(1);
  }
}

generatePDF();
