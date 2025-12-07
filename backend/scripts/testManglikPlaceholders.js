/**
 * Test script to verify Manglik placeholder replacement
 */

// Test data
const manglikData = {
  present: true,
  status: 'பயனளிகக்கூடிய',
  percentagePresent: 27,
  percentageAfterCancellation: 27,
  isCancelled: false,
  report: 'உங்கள் ஜாதகத்தில் மங்கலிக தோஷம் கண்டறியப்பட்டுள்ளது. அதன் விளைவுகள் வலிமை கொண்டதாக இருக்கும்.',
  presentRules: {
    basedOnHouse: [
      'உங்கள் பிறப்பு அட்டவணையில், சூரியக் கோள் சூரியனுக்குறிய முதலாவது வீட்டில் உள்ளது.',
      'கேட்டு கிரகம் உங்கள் ஜாதகத்தில், கேடுவிற்குரிய இரண்டாவது வீட்டில் அமைந்துள்ளது.'
    ],
    basedOnAspect: [
      'கேட்டு is aspecting eighth house of your birth chart.',
      'Fourth house of your birth chart is aspected by ராகு'
    ]
  },
  cancelRules: []
};

// Helper function
function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

// Prepare values
const manglikPresent = manglikData.present ? '#e74c3c' : '#27ae60';
const manglikStatus = manglikData.present ? 'தோஷம் உள்ளது' : 'தோஷம் இல்லை';
const manglikCancelledColor = manglikData.isCancelled ? '#27ae60' : '#e74c3c';

const manglikHouseRules = manglikData.presentRules?.basedOnHouse?.map(rule => 
  `<li>${escapeHtml(rule)}</li>`
).join('') || '<li>தரவு கிடைக்கவில்லை</li>';

const manglikAspectRules = manglikData.presentRules?.basedOnAspect?.map(rule => 
  `<li>${escapeHtml(rule)}</li>`
).join('') || '<li>தரவு கிடைக்கவில்லை</li>';

// Test template
let testHtml = `
<div>
  <h1>மங்கலிக தோஷம் நிலை</h1>
  <div style="background: {{manglikPresent}};">
    {{manglikStatus}}
  </div>
  
  {{#if manglikPresent}}
  <div>
    <p>தோஷம் சதவீதம்: {{manglikPercentage}}%</p>
    <p>ரத்து பின் சதவீதம்: {{manglikPercentageAfter}}%</p>
    <p>நிலை: {{manglikStatusText}}</p>
  </div>
  
  <div>
    <p>{{{manglikReport}}}</p>
  </div>
  
  <div>
    <h4>வீடு அடிப்படையில்:</h4>
    <ul>{{manglikHouseRules}}</ul>
  </div>
  
  <div>
    <h4>பார்வை அடிப்படையில்:</h4>
    <ul>{{manglikAspectRules}}</ul>
  </div>
  {{/if}}
</div>
`;

console.log('============================================================');
console.log('MANGLIK PLACEHOLDER REPLACEMENT TEST');
console.log('============================================================\n');

console.log('Input Data:');
console.log('- present:', manglikData.present);
console.log('- status:', manglikData.status);
console.log('- percentagePresent:', manglikData.percentagePresent);
console.log('- percentageAfterCancellation:', manglikData.percentageAfterCancellation);
console.log('- report:', manglikData.report.substring(0, 50) + '...');
console.log('\n------------------------------------------------------------\n');

console.log('Prepared Values:');
console.log('- manglikPresent:', manglikPresent);
console.log('- manglikStatus:', manglikStatus);
console.log('- manglikPercentage:', String(manglikData.percentagePresent || 0));
console.log('- manglikPercentageAfter:', String(manglikData.percentageAfterCancellation || 0));
console.log('- manglikCancelledColor:', manglikCancelledColor);
console.log('- manglikStatusText:', escapeHtml(manglikData.status || ''));
console.log('- manglikReport:', manglikData.report || '');
console.log('- manglikHouseRules length:', manglikHouseRules.length);
console.log('- manglikAspectRules length:', manglikAspectRules.length);
console.log('\n------------------------------------------------------------\n');

console.log('BEFORE Replacement:');
console.log(testHtml);
console.log('\n------------------------------------------------------------\n');

// Perform replacements
let finalHtml = testHtml
  .replace(/\{\{manglikPresent\}\}/g, manglikPresent)
  .replace(/\{\{manglikStatus\}\}/g, manglikStatus)
  .replace(/\{\{manglikPercentage\}\}/g, String(manglikData.percentagePresent || 0))
  .replace(/\{\{manglikPercentageAfter\}\}/g, String(manglikData.percentageAfterCancellation || 0))
  .replace(/\{\{manglikCancelledColor\}\}/g, manglikCancelledColor)
  .replace(/\{\{manglikStatusText\}\}/g, escapeHtml(manglikData.status || ''))
  .replace(/\{\{manglikReport\}\}/g, manglikData.report || '')
  .replace(/\{\{\{manglikReport\}\}\}/g, manglikData.report || '')  // Also handle triple braces
  .replace(/\{\{manglikHouseRules\}\}/g, manglikHouseRules)
  .replace(/\{\{manglikAspectRules\}\}/g, manglikAspectRules);

// Handle conditional rendering
if (!manglikData.present) {
  finalHtml = finalHtml.replace(/\{\{#if manglikPresent\}\}[\s\S]*?\{\{\/if\}\}/g, '');
} else {
  finalHtml = finalHtml.replace(/\{\{#if manglikPresent\}\}/g, '').replace(/\{\{\/if\}\}/g, '');
}

console.log('AFTER Replacement:');
console.log(finalHtml);
console.log('\n------------------------------------------------------------\n');

// Check if any placeholders remain
const remainingPlaceholders = finalHtml.match(/\{\{[^}]+\}\}/g);
if (remainingPlaceholders) {
  console.log('⚠ WARNING: Remaining placeholders found:');
  remainingPlaceholders.forEach(p => console.log('  -', p));
} else {
  console.log('✓ All placeholders replaced successfully!');
}

console.log('\n============================================================');
console.log('TEST COMPLETE');
console.log('============================================================');
