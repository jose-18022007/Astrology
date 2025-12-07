/**
 * Test script to compare house_cusps_report vs kp_house_cusps endpoints
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { fetchHouseCuspsReport, fetchKPHouseCusps } = require('../services/astrologyApiService');

const testBirthDetails = {
  name: 'Test',
  dob: '2000-01-06',
  tob: '07:45',
  lat: 19.132,
  lon: 72.342,
  tz: 5.5
};

async function compareEndpoints() {
  console.log('='.repeat(60));
  console.log('Testing House Cusps Endpoints Comparison');
  console.log('='.repeat(60));
  
  try {
    console.log('\n1. Testing house_cusps_report/tropical endpoint...');
    const houseCuspsReport = await fetchHouseCuspsReport(testBirthDetails);
    console.log('\nHouse Cusps Report Structure:');
    console.log(JSON.stringify(houseCuspsReport, null, 2));
    
    console.log('\n' + '='.repeat(60));
    
    console.log('\n2. Testing kp_house_cusps endpoint...');
    const kpHouseCusps = await fetchKPHouseCusps(testBirthDetails);
    console.log('\nKP House Cusps Structure:');
    console.log(JSON.stringify(kpHouseCusps, null, 2));
    
    console.log('\n' + '='.repeat(60));
    console.log('\nComparison Complete!');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

compareEndpoints();
