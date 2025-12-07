require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { fetchMediumPdfData } = require('../services/vedicService');
const { mapMediumPdfData } = require('../services/dataMapper');

const testBirthDetails = {
  name: 'Test User',
  day: 15,
  month: 8,
  year: 1990,
  hour: 10,
  minute: 30,
  latitude: 13.0827,
  longitude: 80.2707,
  timezone: 5.5,
  place: 'Chennai'
};

async function testSadhesatiIntegration() {
  try {
    console.log('Testing Sadhesati integration in PDF...\n');
    
    // Fetch all data
    console.log('1. Fetching Medium PDF data...');
    const apiData = await fetchMediumPdfData(testBirthDetails);
    
    // Map the data
    console.log('2. Mapping data...');
    const mappedData = mapMediumPdfData(apiData);
    
    // Check Sadhesati data
    console.log('\n3. Checking Sadhesati data:');
    console.log('   Has Sadhesati data:', Array.isArray(mappedData.sadhesatiData) && mappedData.sadhesatiData.length > 0);
    console.log('   Number of periods:', mappedData.sadhesatiData?.length || 0);
    
    if (mappedData.sadhesatiData && mappedData.sadhesatiData.length > 0) {
      console.log('\n   Sample period:');
      console.log('   - Moon Sign:', mappedData.sadhesatiData[0].moonSign);
      console.log('   - Saturn Sign:', mappedData.sadhesatiData[0].saturnSign);
      console.log('   - Type:', mappedData.sadhesatiData[0].type);
      console.log('   - Date:', mappedData.sadhesatiData[0].date);
      console.log('   - Summary:', mappedData.sadhesatiData[0].summary?.substring(0, 100) + '...');
    }
    
    console.log('\n✓ Sadhesati integration test complete!');
    
  } catch (error) {
    console.error('✗ Test failed:', error.message);
    console.error(error.stack);
  }
}

testSadhesatiIntegration();
