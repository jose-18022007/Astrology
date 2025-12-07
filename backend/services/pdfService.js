/**
 * PDF Generation Service
 * Handles HTML template loading, data injection, and PDF generation using Puppeteer
 */

const fs = require('fs').promises;
const path = require('path');
const puppeteer = require('puppeteer');
const { generateSouthIndianChart } = require('./chartGenerator');

/**
 * Load HTML template from file
 * @param {string} templatePath - Path to the HTML template file
 * @returns {Promise<string>} - HTML template content
 */
async function loadTemplate(templatePath) {
  try {
    const template = await fs.readFile(templatePath, 'utf-8');
    return template;
  } catch (error) {
    console.error('Error loading template:', error);
    throw new Error(`Failed to load template: ${error.message}`);
  }
}

/**
 * Convert logo image to base64 for embedding
 * @param {string} logoPath - Path to the logo image file
 * @returns {Promise<string>} - Base64 encoded image with data URI prefix
 */
async function convertLogoToBase64(logoPath) {
  try {
    const imageBuffer = await fs.readFile(logoPath);
    const base64Image = imageBuffer.toString('base64');
    const ext = path.extname(logoPath).toLowerCase();
    
    // Determine MIME type based on extension
    let mimeType = 'image/png';
    if (ext === '.jpg' || ext === '.jpeg') {
      mimeType = 'image/jpeg';
    } else if (ext === '.gif') {
      mimeType = 'image/gif';
    } else if (ext === '.svg') {
      mimeType = 'image/svg+xml';
    }
    
    return `data:${mimeType};base64,${base64Image}`;
  } catch (error) {
    console.error('Error converting logo to base64:', error);
    // Return empty string as fallback
    return '';
  }
}

/**
 * Convert lagna image to base64 for embedding
 * @param {string} imagePath - Path to the lagna image file
 * @returns {Promise<string>} - Base64 encoded image with data URI prefix
 */
async function convertLagnaImageToBase64(imagePath) {
  try {
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const ext = path.extname(imagePath).toLowerCase();
    
    // Determine MIME type based on extension
    let mimeType = 'image/png';
    if (ext === '.jpg' || ext === '.jpeg') {
      mimeType = 'image/jpeg';
    } else if (ext === '.gif') {
      mimeType = 'image/gif';
    } else if (ext === '.svg') {
      mimeType = 'image/svg+xml';
    }
    
    return `data:${mimeType};base64,${base64Image}`;
  } catch (error) {
    console.error('Error converting lagna image to base64:', error);
    // Return empty string as fallback
    return '';
  }
}

/**
 * Convert Kalsarpa Dosha image to base64 for embedding
 * @param {string} imagePath - Path to the Kalsarpa image file
 * @returns {Promise<string>} - Base64 encoded image with data URI prefix
 */
async function convertKalsarpaImageToBase64(imagePath) {
  try {
    const imageBuffer = await fs.readFile(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const ext = path.extname(imagePath).toLowerCase();
    
    // Determine MIME type based on extension
    let mimeType = 'image/png';
    if (ext === '.jpg' || ext === '.jpeg') {
      mimeType = 'image/jpeg';
    } else if (ext === '.gif') {
      mimeType = 'image/gif';
    } else if (ext === '.svg') {
      mimeType = 'image/svg+xml';
    }
    
    return `data:${mimeType};base64,${base64Image}`;
  } catch (error) {
    console.error('Error converting Kalsarpa image to base64:', error);
    // Return empty string as fallback
    return '';
  }
}

/**
 * Format planet rows for HTML table
 * @param {Array} planetDetails - Array of planet detail objects
 * @returns {string} - HTML table rows
 */
function formatPlanetRows(planetDetails) {
  if (!planetDetails || !Array.isArray(planetDetails)) {
    return '<tr><td colspan="6">தரவு கிடைக்கவில்லை</td></tr>';
  }
  
  return planetDetails.map(planet => `
    <tr>
      <td>${planet.name || ''}</td>
      <td>${planet.sign || ''}</td>
      <td>${planet.degree || ''}</td>
      <td>${planet.nakshatra || ''}</td>
      <td>${planet.house || ''}</td>
      <td>${planet.isRetrograde ? 'ஆம்' : 'இல்லை'}</td>
    </tr>
  `).join('');
}

/**
 * Format chart cells for chart grid
 * @param {Object} chartData - Chart data object with houses and planets
 * @returns {string} - HTML chart cells
 */
function formatChartCells(chartData) {
  if (!chartData || !chartData.houses) {
    return '<div class="chart-cell">தரவு கிடைக்கவில்லை</div>'.repeat(12);
  }
  
  const cells = [];
  for (let i = 1; i <= 12; i++) {
    const house = chartData.houses[i] || {};
    const planets = house.planets || [];
    const planetsText = planets.join(', ') || '-';
    
    cells.push(`
      <div class="chart-cell">
        <div class="chart-cell-header">வீடு ${i}</div>
        <div class="chart-cell-content">${planetsText}</div>
      </div>
    `);
  }
  
  return cells.join('');
}

/**
 * Format friendship tables - Generates all three friendship tables in Tamil
 * @param {Object} friendshipData - Friendship table data with three tables
 * @returns {string} - HTML for all three friendship tables
 */
function formatFriendshipTables(friendshipData) {
  if (!friendshipData) {
    return '<p>தரவு கிடைக்கவில்லை</p>';
  }

  const { permanentTable, temporaryTable, fiveFoldTable } = friendshipData;
  
  // Helper function to format array as comma-separated string
  const formatList = (arr) => arr && arr.length > 0 ? arr.join(', ') : '--';
  
  let html = '';

  // 1. Five-Fold Friendship Table (கூட்டு நட்பு)
  if (fiveFoldTable && fiveFoldTable.length > 0) {
    html += `
    <div class="friendship-section">
      <h3>கூட்டு நட்பு</h3>
      <table class="friendship-table">
        <thead>
          <tr>
            <th>கிரகங்கள்</th>
            <th>சூரியன்</th>
            <th>சந்திரன்</th>
            <th>செவ்வாய்</th>
            <th>புதன்</th>
            <th>குரு</th>
            <th>சுக்கிரன்</th>
            <th>சனி</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    // Create rows for each planet showing their relationship with other planets
    const planetOrder = ['சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி'];
    
    planetOrder.forEach(rowPlanet => {
      const planetData = fiveFoldTable.find(p => p.planet === rowPlanet);
      if (planetData) {
        html += '<tr>';
        html += `<td>${rowPlanet}</td>`;
        
        planetOrder.forEach(colPlanet => {
          if (rowPlanet === colPlanet) {
            html += '<td>--</td>';
          } else {
            // Determine relationship
            let relationship = '';
            if (planetData.intimateFriend.includes(colPlanet)) {
              relationship = 'நெருங்கிய நண்பன்';
            } else if (planetData.friends.includes(colPlanet)) {
              relationship = 'நண்பன்';
            } else if (planetData.neutral.includes(colPlanet)) {
              relationship = 'நடுநிலை';
            } else if (planetData.bitterEnemy.includes(colPlanet)) {
              relationship = 'நெருங்கிய எதிரி';
            } else if (planetData.enemies.includes(colPlanet)) {
              relationship = 'எதிரி';
            } else {
              relationship = '--';
            }
            html += `<td>${relationship}</td>`;
          }
        });
        
        html += '</tr>';
      }
    });
    
    html += `
        </tbody>
      </table>
    </div>
    `;
  }

  // 2. Temporary Friendship Table (தற்காலிக நட்பு)
  if (temporaryTable && temporaryTable.length > 0) {
    html += `
    <div class="friendship-section">
      <h3>தற்காலிக நட்பு</h3>
      <table class="friendship-table">
        <thead>
          <tr>
            <th>கிரகங்கள்</th>
            <th>சூரியன்</th>
            <th>சந்திரன்</th>
            <th>செவ்வாய்</th>
            <th>புதன்</th>
            <th>குரு</th>
            <th>சுக்கிரன்</th>
            <th>சனி</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    const planetOrder = ['சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி'];
    
    planetOrder.forEach(rowPlanet => {
      const planetData = temporaryTable.find(p => p.planet === rowPlanet);
      if (planetData) {
        html += '<tr>';
        html += `<td>${rowPlanet}</td>`;
        
        planetOrder.forEach(colPlanet => {
          if (rowPlanet === colPlanet) {
            html += '<td>--</td>';
          } else {
            let relationship = '';
            if (planetData.friends.includes(colPlanet)) {
              relationship = 'நண்பன்';
            } else if (planetData.enemies.includes(colPlanet)) {
              relationship = 'எதிரி';
            } else {
              relationship = '--';
            }
            html += `<td>${relationship}</td>`;
          }
        });
        
        html += '</tr>';
      }
    });
    
    html += `
        </tbody>
      </table>
    </div>
    `;
  }

  // 3. Permanent Friendship Table (நிரந்தர நட்பு)
  if (permanentTable && permanentTable.length > 0) {
    html += `
    <div class="friendship-section">
      <h3>நிரந்தர நட்பு</h3>
      <table class="friendship-table">
        <thead>
          <tr>
            <th>கிரகங்கள்</th>
            <th>சூரியன்</th>
            <th>சந்திரன்</th>
            <th>செவ்வாய்</th>
            <th>புதன்</th>
            <th>குரு</th>
            <th>சுக்கிரன்</th>
            <th>சனி</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    const planetOrder = ['சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'புதன்', 'குரு', 'சுக்கிரன்', 'சனி'];
    
    planetOrder.forEach(rowPlanet => {
      const planetData = permanentTable.find(p => p.planet === rowPlanet);
      if (planetData) {
        html += '<tr>';
        html += `<td>${rowPlanet}</td>`;
        
        planetOrder.forEach(colPlanet => {
          if (rowPlanet === colPlanet) {
            html += '<td>--</td>';
          } else {
            let relationship = '';
            if (planetData.friends.includes(colPlanet)) {
              relationship = 'நண்பன்';
            } else if (planetData.neutral.includes(colPlanet)) {
              relationship = 'நடுநிலை';
            } else if (planetData.enemies.includes(colPlanet)) {
              relationship = 'எதிரி';
            } else {
              relationship = '--';
            }
            html += `<td>${relationship}</td>`;
          }
        });
        
        html += '</tr>';
      }
    });
    
    html += `
        </tbody>
      </table>
    </div>
    `;
  }

  return html;
}

/**
 * Format Dasha items
 * @param {Array} dashaData - Array of Dasha period objects
 * @returns {string} - HTML Dasha items
 */
function formatDashaItems(dashaData) {
  if (!dashaData || !Array.isArray(dashaData) || dashaData.length === 0) {
    return '<div class="dasha-item">தரவு கிடைக்கவில்லை</div>';
  }
  
  return dashaData.map(dasha => `
    <div class="dasha-item">
      <div class="dasha-level">${dasha.level || ''}</div>
      <div class="dasha-planet">${dasha.planet || ''}</div>
      <div class="dasha-period">
        ${dasha.startDate || ''} முதல் ${dasha.endDate || ''} வரை
      </div>
    </div>
  `).join('');
}

/**
 * Get zodiac sign information in Tamil
 * @param {string} sign - Tamil zodiac sign name
 * @returns {Object} - Zodiac information
 */
function getZodiacInfo(sign) {
  const zodiacData = {
    'மேஷம்': {
      name: 'மேஷம்',
      symbol: '♈',
      symbolName: 'ஆட்டுக்குட்டி',
      lord: 'செவ்வாய்',
      day: 'செவ்வாய்',
      element: 'நெருப்பு, சூடான, உலர்ந்த',
      quality: 'சுறுசுறுப்பு',
      quote: 'நீங்கள் தைரியமானவர், சுறுசுறுப்பானவர் மற்றும் தலைமைத்துவ குணம் கொண்டவர்.'
    },
    'ரிஷபம்': {
      name: 'ரிஷபம்',
      symbol: '♉',
      symbolName: 'காளை',
      lord: 'சுக்கிரன்',
      day: 'வெள்ளி',
      element: 'பூமி, குளிர்ந்த, உலர்ந்த',
      quality: 'நிலையான',
      quote: 'நீங்கள் நிலையானவர், பொறுமையானவர் மற்றும் நம்பகமானவர்.'
    },
    'மிதுனம்': {
      name: 'மிதுனம்',
      symbol: '♊',
      symbolName: 'இரட்டையர்',
      lord: 'புதன்',
      day: 'புதன்',
      element: 'காற்று, சூடான, ஈரமான',
      quality: 'இரட்டை',
      quote: 'நீங்கள் புத்திசாலி, தகவல் தொடர்பு திறன் மற்றும் பல்துறை திறன் கொண்டவர்.'
    },
    'கடகம்': {
      name: 'கடகம்',
      symbol: '♋',
      symbolName: 'நண்டு',
      lord: 'சந்திரன்',
      day: 'திங்கள்',
      element: 'நீர், குளிர்ந்த, ஈரமான',
      quality: 'சுறுசுறுப்பு',
      quote: 'நீங்கள் உணர்ச்சிவசப்படுபவர், பாதுகாப்பானவர் மற்றும் குடும்ப நேசர்.'
    },
    'சிம்மம்': {
      name: 'சிம்மம்',
      symbol: '♌',
      symbolName: 'சிங்கம்',
      lord: 'சூரியன்',
      day: 'ஞாயிறு',
      element: 'நெருப்பு, சூடான, உலர்ந்த',
      quality: 'நிலையான',
      quote: 'நீங்கள் தைரியமானவர், தாராளமானவர் மற்றும் தலைமைத்துவ குணம் கொண்டவர்.'
    },
    'கன்னி': {
      name: 'கன்னி',
      symbol: '♍',
      symbolName: 'கன்னிப்பெண்',
      lord: 'புதன்',
      day: 'புதன்',
      element: 'பூமி, குளிர்ந்த, உலர்ந்த',
      quality: 'இரட்டை',
      quote: 'நீங்கள் பகுப்பாய்வு திறன், நடைமுறை மற்றும் விவரங்களில் கவனம் செலுத்துபவர்.'
    },
    'துலாம்': {
      name: 'துலாம்',
      symbol: '♎',
      symbolName: 'தராசு',
      lord: 'சுக்கிரன்',
      day: 'வெள்ளி',
      element: 'காற்று, சூடான, ஈரமான',
      quality: 'சுறுசுறுப்பு',
      quote: 'நீங்கள் சமநிலை, நீதி மற்றும் இணக்கத்தை விரும்புபவர்.'
    },
    'விருச்சகம்': {
      name: 'விருச்சகம்',
      symbol: '♏',
      symbolName: 'தேள்',
      lord: 'செவ்வாய்',
      day: 'செவ்வாய்',
      element: 'நீர், குளிர்ந்த, ஈரமான',
      quality: 'நிலையான',
      quote: 'நீங்கள் தீவிரமானவர், உறுதியானவர் மற்றும் மாற்றத்தை விரும்புபவர்.'
    },
    'தனுசு': {
      name: 'தனுசு',
      symbol: '♐',
      symbolName: 'வில்',
      lord: 'குரு',
      day: 'வியாழன்',
      element: 'நெருப்பு, சூடான, உலர்ந்த',
      quality: 'இரட்டை',
      quote: 'நீங்கள் சாகசம், நம்பிக்கை மற்றும் தத்துவ சிந்தனை கொண்டவர்.'
    },
    'மகரம்': {
      name: 'மகரம்',
      symbol: '♑',
      symbolName: 'ஆடு',
      lord: 'சனி',
      day: 'சனி',
      element: 'பூமி, குளிர்ந்த, உலர்ந்த',
      quality: 'சுறுசுறுப்பு',
      quote: 'நீங்கள் ஒழுக்கமானவர், பொறுப்புள்ளவர் மற்றும் லட்சியம் கொண்டவர்.'
    },
    'கும்பம்': {
      name: 'கும்பம்',
      symbol: '♒',
      symbolName: 'நீர் தாங்கி',
      lord: 'சனி',
      day: 'சனி',
      element: 'காற்று, சூடான, ஈரமான',
      quality: 'நிலையான',
      quote: 'நீங்கள் புதுமையானவர், சுதந்திரமானவர் மற்றும் மனிதநேயம் கொண்டவர்.'
    },
    'மீனம்': {
      name: 'மீனம்',
      symbol: '♓',
      symbolName: 'மீன்',
      lord: 'குரு',
      day: 'வியாழன்',
      element: 'நீர், குளிர்ந்த, ஈரமான',
      quality: 'இரட்டை',
      quote: 'நீங்கள் கற்பனை வளம், இரக்கம் மற்றும் ஆன்மீக சிந்தனை கொண்டவர்.'
    }
  };
  
  return zodiacData[sign] || {
    name: sign,
    symbol: '⭐',
    symbolName: 'ராசி',
    lord: '',
    day: '',
    element: '',
    quality: '',
    quote: ''
  };
}

/**
 * Inject data into HTML template
 * @param {string} template - HTML template string
 * @param {Object} birthDetails - Birth details object
 * @param {Object} astroData - Translated astrological data
 * @param {string} logoBase64 - Base64 encoded logo image
 * @param {string} lagnaImageBase64 - Base64 encoded lagna image
 * @returns {string} - HTML with injected data
 */
function injectData(template, birthDetails, astroData, logoBase64, lagnaImageBase64) {
  let html = template;
  
  // Inject birth details
  html = html.replace('{{logoImage}}', logoBase64);
  html = html.replace('{{name}}', birthDetails.name || '');
  
  // Inject birth details from AstrologyAPI.com
  const birthDetailsData = astroData.birthDetailsData || {};
  html = html.replace('{{birthDate}}', birthDetailsData.date || birthDetails.dob || '');
  html = html.replace('{{birthTime}}', birthDetailsData.time || birthDetails.tob || '');
  html = html.replace('{{birthLatitude}}', birthDetailsData.latitude || birthDetails.lat || '');
  html = html.replace('{{birthLongitude}}', birthDetailsData.longitude || birthDetails.lon || '');
  html = html.replace('{{birthTimezone}}', birthDetailsData.timezone || birthDetails.tz || '');
  html = html.replace('{{ayanamsha}}', birthDetailsData.ayanamsha || '');
  html = html.replace('{{sunrise}}', birthDetailsData.sunrise || '');
  html = html.replace('{{sunset}}', birthDetailsData.sunset || '');
  
  // Inject panchang data from AstrologyAPI.com
  const panchangData = astroData.panchangData || {};
  html = html.replace('{{panchangDay}}', panchangData.day || '');
  html = html.replace('{{panchangTithi}}', panchangData.tithi || '');
  html = html.replace('{{panchangNakshatra}}', panchangData.nakshatra || '');
  html = html.replace('{{panchangYog}}', panchangData.yog || '');
  html = html.replace('{{panchangKaran}}', panchangData.karan || '');
  html = html.replace('{{panchangVedicSunrise}}', panchangData.vedicSunrise || '');
  html = html.replace('{{panchangVedicSunset}}', panchangData.vedicSunset || '');
  
  // Inject ghat chakra data from AstrologyAPI.com
  const ghatChakraData = astroData.ghatChakraData || {};
  html = html.replace('{{ghatMonth}}', ghatChakraData.month || '');
  html = html.replace('{{ghatTithi}}', ghatChakraData.tithi || '');
  html = html.replace('{{ghatDay}}', ghatChakraData.day || '');
  html = html.replace('{{ghatNakshatra}}', ghatChakraData.nakshatra || '');
  html = html.replace('{{ghatYog}}', ghatChakraData.yog || '');
  html = html.replace('{{ghatKaran}}', ghatChakraData.karan || '');
  html = html.replace('{{ghatPahar}}', ghatChakraData.pahar || '');
  html = html.replace('{{ghatMoon}}', ghatChakraData.moon || '');
  
  // Inject planetary positions
  const planetRows = formatPlanetRows(astroData.planetDetails);
  html = html.replace('{{planetRows}}', planetRows);
  
  // Inject planet cards diagram
  const planetCards = formatPlanetCards(astroData.planetDetails);
  html = html.replace('{{planetCards}}', planetCards);
  
  // Inject D1 chart
  const d1ChartCells = formatChartCells(astroData.d1Chart);
  html = html.replace('{{d1ChartCells}}', d1ChartCells);
  
  // Generate South Indian style charts
  const d1ChartSvg = generateSouthIndianChart(astroData.planetDetails, 'D1');
  const d9ChartSvg = generateSouthIndianChart(astroData.planetDetails, 'D9'); // Will need D9 data
  
  // Inject chart images with new South Indian format
  html = html.replace('{{d1ChartImage}}', d1ChartSvg || '<p style="color: #999;">தரவு கிடைக்கவில்லை</p>');
  html = html.replace('{{d9ChartImage}}', d9ChartSvg || '<p style="color: #999;">தரவு கிடைக்கவில்லை</p>');
  html = html.replace('{{chalitChartImage}}', astroData.chalitChartImage || '<p style="color: #999;">தரவு கிடைக்கவில்லை</p>');
  
  // Inject Moon sign details
  const moonSign = astroData.moonSign || {};
  html = html.replace('{{moonSign}}', moonSign.sign || '');
  html = html.replace('{{nakshatra}}', moonSign.nakshatra || '');
  html = html.replace('{{pada}}', moonSign.pada || '');
  
  // Inject D9 chart
  const d9ChartCells = formatChartCells(astroData.d9Chart);
  html = html.replace('{{d9ChartCells}}', d9ChartCells);
  
  // Friendship tables removed - API not available with current plan
  
  // Inject Dasha details
  const dashaItems = formatDashaItems(astroData.vdasha);
  html = html.replace('{{dashaItems}}', dashaItems);
  
  // Inject ascendant report with enhanced zodiac information
  const ascendantReport = astroData.ascendantReport || {};
  const zodiacInfo = getZodiacInfo(ascendantReport.ascendant || '');
  
  html = html.replace('{{ascendant}}', ascendantReport.ascendant || '');
  html = html.replace('{{ascendantName}}', zodiacInfo.name);
  html = html.replace('{{ascendantReport}}', ascendantReport.report || '');
  html = html.replace('{{zodiacSymbol}}', zodiacInfo.symbol);
  html = html.replace('{{lagnaLord}}', zodiacInfo.lord);
  html = html.replace('{{lagnaDay}}', zodiacInfo.day);
  html = html.replace('{{lagnaSymbolName}}', zodiacInfo.symbolName);
  html = html.replace('{{lagnaElement}}', zodiacInfo.element);
  html = html.replace('{{lagnaQuality}}', zodiacInfo.quality);
  html = html.replace('{{lagnaQuote}}', zodiacInfo.quote);
  
  // Inject lagna image
  html = html.replace('{{lagnaImage}}', lagnaImageBase64);
  
  // Inject footer
  html = html.replace('{{footerText}}', 'நன்றி');
  html = html.replace('{{generatedDate}}', new Date().toLocaleDateString('ta-IN'));
  
  return html;
}

/**
 * Generate PDF from HTML using Puppeteer
 * @param {Object} birthDetails - Birth details object
 * @param {Object} astroData - Translated astrological data
 * @returns {Promise<Buffer>} - PDF buffer
 */
async function generatePDF(birthDetails, astroData) {
  let browser = null;
  
  try {
    // Load template
    const templatePath = path.join(__dirname, '..', 'templates', 'smallTemplate.html');
    const template = await loadTemplate(templatePath);
    
    // Convert logo to base64
    const logoPath = process.env.LOGO_PATH || '';
    const logoBase64 = logoPath ? await convertLogoToBase64(logoPath) : '';
    
    // Convert lagna image to base64
    const lagnaImagePath = path.join(__dirname, '..', 'assets', 'lagna-image.jpg');
    const lagnaImageBase64 = await convertLagnaImageToBase64(lagnaImagePath);
    
    // Inject data into template
    const html = injectData(template, birthDetails, astroData, logoBase64, lagnaImageBase64);
    
    // Launch Puppeteer with unique user data directory to avoid conflicts
    const userDataDir = path.join(require('os').tmpdir(), `puppeteer_${Date.now()}_${Math.random().toString(36).substring(7)}`);
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      userDataDir: userDataDir
    });
    
    const page = await browser.newPage();
    
    // Set content with proper encoding
    await page.setContent(html, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    
    // Generate PDF with A4 format and proper margins
    const pdfData = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm'
      }
    });
    
    // Convert Uint8Array to Buffer for consistency
    const pdfBuffer = Buffer.from(pdfData);
    
    return pdfBuffer;
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error(`PDF generation failed: ${error.message}`);
  } finally {
    // Ensure browser is closed
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('Error closing browser:', closeError);
      }
    }
  }
}

/**
 * Format House Cusps rows for HTML table
 * @param {Array} houseCuspsData - Array of house cusps objects
 * @returns {string} - HTML table rows
 */
function formatHouseCuspsRows(houseCuspsData) {
  if (!houseCuspsData || !Array.isArray(houseCuspsData) || houseCuspsData.length === 0) {
    return '<tr><td colspan="5">தரவு கிடைக்கவில்லை</td></tr>';
  }
  
  return houseCuspsData.map(house => `
    <tr>
      <td>${house.houseNumber || ''}</td>
      <td>${house.degree || ''}</td>
      <td>${house.sign || ''}</td>
      <td>${house.nakshatra || ''}</td>
      <td>${house.sandhi || '-'}</td>
    </tr>
  `).join('');
}

/**
 * Format Bhav Madhya rows for HTML table
 * @param {Array} bhavMadhyaData - Array of bhav madhya objects
 * @returns {string} - HTML table rows
 */
function formatBhavMadhyaRows(bhavMadhyaData) {
  if (!bhavMadhyaData || !Array.isArray(bhavMadhyaData) || bhavMadhyaData.length === 0) {
    return '<tr><td colspan="5">தரவு கிடைக்கவில்லை</td></tr>';
  }
  
  return bhavMadhyaData.map(house => `
    <tr>
      <td>${house.houseNumber || ''}</td>
      <td>${house.degree || ''}</td>
      <td>${house.sign || ''}</td>
      <td>${house.nakshatra || ''}</td>
      <td>${house.pada || ''}</td>
    </tr>
  `).join('');
}

/**
 * Generate Medium PDF from HTML using Puppeteer
 * Medium PDF = Small PDF content + House Cusps + Bhav Madhya + KP Astrology
 * @param {Object} birthDetails - Birth details object
 * @param {Object} astroData - Translated astrological data for medium PDF
 * @returns {Promise<Buffer>} - PDF buffer
 */
async function generateMediumPDF(birthDetails, astroData) {
  let browser = null;
  
  try {
    console.log('Starting Medium PDF generation for:', birthDetails.name);
    
    // Load medium template (which is a copy of small template + additional sections)
    const templatePath = path.join(__dirname, '..', 'templates', 'mediumTemplate.html');
    const template = await loadTemplate(templatePath);
    
    // Convert logo to base64
    const logoPath = process.env.LOGO_PATH || '';
    const logoBase64 = logoPath ? await convertLogoToBase64(logoPath) : '';
    
    // Convert lagna image to base64
    const lagnaImagePath = path.join(__dirname, '..', 'assets', 'lagna-image.jpg');
    const lagnaImageBase64 = await convertLagnaImageToBase64(lagnaImagePath);
    
    // Convert Kalsarpa Dosha image to base64
    const kalsarpaImagePath = path.join(__dirname, '..', 'assets', 'kalsarp dosha.jpg');
    const kalsarpaImageBase64 = await convertKalsarpaImageToBase64(kalsarpaImagePath);
    
    // Use the SAME injection function as Small PDF, then add Medium PDF specific data
    const html = injectData(template, birthDetails, astroData, logoBase64, lagnaImageBase64);
    
    // Now inject KP Astrology data only (house cusps and bhav madhya removed - require higher API plan)
    // Each formatter has its own error handling and will return fallback HTML if data is missing
    let kpPlanetsRows, kpHouseCuspsRows, kpHouseSignificatorRows;
    
    try {
      kpPlanetsRows = formatKPPlanetsRows(astroData.kpPlanetsData);
    } catch (error) {
      console.error('Error formatting KP planets rows:', error.message);
      kpPlanetsRows = '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #e74c3c;">பிழை: தரவை வடிவமைக்க முடியவில்லை</td></tr>';
    }
    
    try {
      kpHouseCuspsRows = formatKPHouseCuspsRows(astroData.kpHouseCuspsData);
    } catch (error) {
      console.error('Error formatting KP house cusps rows:', error.message);
      kpHouseCuspsRows = '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #e74c3c;">பிழை: தரவை வடிவமைக்க முடியவில்லை</td></tr>';
    }
    
    try {
      kpHouseSignificatorRows = formatKPHouseSignificatorRows(astroData.kpHouseSignificatorData);
    } catch (error) {
      console.error('Error formatting KP house significator rows:', error.message);
      kpHouseSignificatorRows = '<tr><td colspan="4" style="text-align: center; padding: 20px; color: #e74c3c;">பிழை: தரவை வடிவமைக்க முடியவில்லை</td></tr>';
    }
    
    // Inject Kalsarpa Dosha data
    const kalsarpaData = astroData.kalsarpaData || {};
    const kalsarpaPresent = kalsarpaData.present ? '#e74c3c' : '#27ae60';
    const kalsarpaStatus = kalsarpaData.present ? 'தோஷம் உள்ளது' : 'தோஷம் இல்லை';
    
    // Inject Manglik Dosha data
    const manglikData = astroData.manglikData || {};
    
    // Log Manglik data for debugging
    if (!manglikData || Object.keys(manglikData).length === 0) {
      console.warn('⚠ WARNING: Manglik data is empty or null!');
    } else {
      console.log('✓ Manglik data received:', {
        present: manglikData.present,
        status: manglikData.status,
        percentagePresent: manglikData.percentagePresent,
        percentageAfterCancellation: manglikData.percentageAfterCancellation,
        hasReport: !!manglikData.report,
        reportLength: manglikData.report ? manglikData.report.length : 0
      });
    }
    
    const manglikPresent = manglikData.present ? '#e74c3c' : '#27ae60';
    const manglikStatus = manglikData.present ? 'தோஷம் உள்ளது' : 'தோஷம் இல்லை';
    const manglikCancelledColor = manglikData.isCancelled ? '#27ae60' : '#e74c3c';
    
    // Format Manglik rules
    const manglikHouseRules = manglikData.presentRules?.basedOnHouse?.map(rule => 
      `<li>${escapeHtml(rule)}</li>`
    ).join('') || '<li>தரவு கிடைக்கவில்லை</li>';
    
    const manglikAspectRules = manglikData.presentRules?.basedOnAspect?.map(rule => 
      `<li>${escapeHtml(rule)}</li>`
    ).join('') || '<li>தரவு கிடைக்கவில்லை</li>';
    
    // Inject Sadhesati Life Details data
    const sadhesatiData = astroData.sadhesatiData || [];
    const hasSadhesatiData = Array.isArray(sadhesatiData) && sadhesatiData.length > 0;
    
    console.log('Sadhesati data:', {
      hasSadhesatiData,
      periodsCount: sadhesatiData.length
    });
    
    // Translate Sadhesati type from English to Tamil
    const translateSadhesatiType = (type) => {
      const translations = {
        'PEAK_START': 'உச்ச தொடக்கம்',
        'PEAK_END': 'உச்ச முடிவு',
        'RISING_START': 'எழுச்சி தொடக்கம்',
        'RISING_END': 'எழுச்சி முடிவு',
        'SETTING_START': 'அஸ்தமன தொடக்கம்',
        'SETTING_END': 'அஸ்தமன முடிவு',
        'START': 'தொடக்கம்',
        'END': 'முடிவு'
      };
      return translations[type] || type;
    };

    // Format Sadhesati periods for template
    let sadhesatiPeriodsHtml = '';
    if (hasSadhesatiData) {
      sadhesatiData.forEach(period => {
        sadhesatiPeriodsHtml += `
          <div style="background: #FFF8DC; border: 2px solid #D2691E; border-radius: 10px; padding: 20px; margin-bottom: 20px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
              <div>
                <p style="font-size: 10pt; color: #8B4513; font-weight: 700;">சந்திர ராசி:</p>
                <p style="font-size: 11pt; color: #333;">${escapeHtml(period.moonSign || '')}</p>
              </div>
              <div>
                <p style="font-size: 10pt; color: #8B4513; font-weight: 700;">சனி ராசி:</p>
                <p style="font-size: 11pt; color: #333;">${escapeHtml(period.saturnSign || '')}</p>
              </div>
              <div>
                <p style="font-size: 10pt; color: #8B4513; font-weight: 700;">வகை:</p>
                <p style="font-size: 11pt; color: #333;">${escapeHtml(translateSadhesatiType(period.type) || '')}</p>
              </div>
              <div>
                <p style="font-size: 10pt; color: #8B4513; font-weight: 700;">தேதி:</p>
                <p style="font-size: 11pt; color: #333;">${escapeHtml(period.date || '')}</p>
              </div>
            </div>
            <div style="background: #FFFAF0; padding: 15px; border-radius: 5px; border-left: 4px solid #8B4513;">
              <p style="font-size: 11pt; line-height: 1.8; text-align: justify;">
                ${escapeHtml(period.summary || '')}
              </p>
            </div>
          </div>
        `;
      });
    }
    
    // FIRST handle conditional rendering BEFORE replacing placeholders
    console.log('Handling conditional rendering for Kalsarpa, Manglik, and Sadhesati sections');
    
    let finalHtml = html;
    
    // Handle conditional rendering for Kalsarpa section FIRST
    if (!kalsarpaData.present) {
      console.log('Kalsarpa not present - removing conditional blocks');
      finalHtml = finalHtml.replace(/\{\{#if kalsarpaPresent\}\}[\s\S]*?\{\{\/if\}\}/g, '');
    } else {
      console.log('Kalsarpa present - keeping conditional content');
      finalHtml = finalHtml.replace(/\{\{#if kalsarpaPresent\}\}/g, '').replace(/\{\{\/if\}\}/g, '');
    }
    
    // Handle conditional rendering for Manglik section SECOND
    if (!manglikData.present) {
      console.log('Manglik not present - removing conditional blocks');
      finalHtml = finalHtml.replace(/\{\{#if manglikPresent\}\}[\s\S]*?\{\{\/if\}\}/g, '');
    } else {
      console.log('Manglik present - keeping conditional content');
      finalHtml = finalHtml.replace(/\{\{#if manglikPresent\}\}/g, '').replace(/\{\{\/if\}\}/g, '');
    }
    
    // Handle conditional rendering for Sadhesati section THIRD
    if (!hasSadhesatiData) {
      console.log('Sadhesati data not available - removing conditional blocks');
      finalHtml = finalHtml.replace(/\{\{#if hasSadhesatiData\}\}[\s\S]*?\{\{\/if\}\}/g, '');
    } else {
      console.log('Sadhesati data available - keeping conditional content');
      finalHtml = finalHtml.replace(/\{\{#if hasSadhesatiData\}\}/g, '').replace(/\{\{\/if\}\}/g, '');
    }
    
    // NOW replace ALL placeholders with actual values AFTER conditional rendering
    console.log('Replacing placeholders with actual values');
    
    finalHtml = finalHtml
      .replace(/\{\{kpPlanetsRows\}\}/g, kpPlanetsRows)
      .replace(/\{\{kpHouseCuspsRows\}\}/g, kpHouseCuspsRows)
      .replace(/\{\{kpHouseSignificatorRows\}\}/g, kpHouseSignificatorRows)
      .replace(/\{\{kalsarpaPresent\}\}/g, kalsarpaPresent)
      .replace(/\{\{kalsarpaStatus\}\}/g, kalsarpaStatus)
      .replace(/\{\{kalsarpaType\}\}/g, escapeHtml(kalsarpaData.type || ''))
      .replace(/\{\{kalsarpaName\}\}/g, escapeHtml(kalsarpaData.name || ''))
      .replace(/\{\{kalsarpaOneLine\}\}/g, escapeHtml(kalsarpaData.oneLine || ''))
      .replace(/\{\{kalsarpaReport\}\}/g, kalsarpaData.report || '')
      .replace(/\{\{kalsarpaImage\}\}/g, kalsarpaImageBase64)
      .replace(/\{\{manglikPresent\}\}/g, manglikPresent)
      .replace(/\{\{manglikStatus\}\}/g, manglikStatus)
      .replace(/\{\{manglikPercentage\}\}/g, String(manglikData.percentagePresent || 0))
      .replace(/\{\{manglikPercentageAfter\}\}/g, String(manglikData.percentageAfterCancellation || 0))
      .replace(/\{\{manglikCancelledColor\}\}/g, manglikCancelledColor)
      .replace(/\{\{manglikStatusText\}\}/g, escapeHtml(manglikData.status || ''))
      .replace(/\{\{manglikReport\}\}/g, manglikData.report || '')
      .replace(/\{\{\{manglikReport\}\}\}/g, manglikData.report || '')  // Also handle triple braces
      .replace(/\{\{manglikHouseRules\}\}/g, manglikHouseRules)
      .replace(/\{\{manglikAspectRules\}\}/g, manglikAspectRules)
      .replace(/\{\{sadhesatiPeriods\}\}/g, sadhesatiPeriodsHtml);
    
    // Check if any placeholders still exist after replacement
    const remainingPlaceholders = finalHtml.match(/\{\{[^}]+\}\}/g);
    if (remainingPlaceholders) {
      console.warn('⚠ WARNING: Placeholders still present after replacement:', remainingPlaceholders.slice(0, 10));
    } else {
      console.log('✓ All placeholders replaced successfully');
    }
    
    console.log('Template data injection complete, launching Puppeteer');
    
    // Launch Puppeteer
    const userDataDir = path.join(require('os').tmpdir(), `puppeteer_${Date.now()}_${Math.random().toString(36).substring(7)}`);
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
      userDataDir: userDataDir
    });
    
    const page = await browser.newPage();
    
    // Set content
    await page.setContent(finalHtml, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });
    
    console.log('Generating PDF from HTML');
    
    // Generate PDF
    const pdfData = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm'
      }
    });
    
    const pdfBuffer = Buffer.from(pdfData);
    console.log('Medium PDF generation successful, size:', pdfBuffer.length, 'bytes');
    return pdfBuffer;
    
  } catch (error) {
    console.error('Critical error generating Medium PDF:', error.message);
    console.error('Stack trace:', error.stack);
    throw new Error(`Medium PDF generation failed: ${error.message}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
        console.log('Browser closed successfully');
      } catch (closeError) {
        console.error('Error closing browser:', closeError.message);
      }
    }
  }
}

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} - Escaped text
 */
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

/**
 * Format KP Planets rows for HTML table with comprehensive planet-wise details
 * Creates detailed tables for each planet showing all KP lordships
 * @param {Array} kpPlanetsData - Array of KP planet objects
 * @returns {string} - HTML table rows with detailed planet information
 */
function formatKPPlanetsRows(kpPlanetsData) {
  try {
    // Validate input
    if (!kpPlanetsData) {
      console.warn('KP Planets data is null or undefined in formatKPPlanetsRows');
      return '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    if (!Array.isArray(kpPlanetsData)) {
      console.warn('KP Planets data is not an array in formatKPPlanetsRows');
      return '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    if (kpPlanetsData.length === 0) {
      console.warn('KP Planets data array is empty in formatKPPlanetsRows');
      return '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    return kpPlanetsData.map((planet, index) => {
      try {
        const name = escapeHtml(planet.name || '');
        const signLord = escapeHtml(planet.signLord || '-');
        const nakshatraLord = escapeHtml(planet.nakshatraLord || '-');
        const subLord = escapeHtml(planet.subLord || '-');
        const subSubLord = escapeHtml(planet.subSubLord || '-');
        const house = escapeHtml(planet.house || '-');
        
        return `
    <tr>
      <td style="font-weight: 600; color: #2c3e50;">${name}</td>
      <td>${signLord}</td>
      <td>${nakshatraLord}</td>
      <td>${subLord}</td>
      <td>${subSubLord}</td>
      <td style="text-align: center;">${house}</td>
    </tr>
    `;
      } catch (planetError) {
        console.error(`Error formatting KP planet at index ${index}:`, planetError.message);
        // Return empty row to maintain table structure
        return '<tr><td colspan="6" style="text-align: center; color: #999;">-</td></tr>';
      }
    }).join('');
  } catch (error) {
    console.error('Critical error in formatKPPlanetsRows:', error.message);
    console.error('Stack trace:', error.stack);
    return '<tr><td colspan="6" style="text-align: center; padding: 20px; color: #e74c3c;">பிழை: தரவை வடிவமைக்க முடியவில்லை</td></tr>';
  }
}

/**
 * Format KP House Cusps rows for HTML table with all cusp details
 * Includes house number, degree, sign, nakshatra, and sub-lord for all 12 houses
 * @param {Array} kpHouseCuspsData - Array of KP house cusp objects
 * @returns {string} - HTML table rows with complete cusp information
 */
function formatKPHouseCuspsRows(kpHouseCuspsData) {
  try {
    // Validate input
    if (!kpHouseCuspsData) {
      console.warn('KP House Cusps data is null or undefined in formatKPHouseCuspsRows');
      return '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    if (!Array.isArray(kpHouseCuspsData)) {
      console.warn('KP House Cusps data is not an array in formatKPHouseCuspsRows');
      return '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    if (kpHouseCuspsData.length === 0) {
      console.warn('KP House Cusps data array is empty in formatKPHouseCuspsRows');
      return '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    return kpHouseCuspsData.map((cusp, index) => {
      try {
        const houseNumber = escapeHtml(cusp.house || (index + 1).toString());
        const degree = escapeHtml(cusp.degree || '-');
        const sign = escapeHtml(cusp.sign || '-');
        const nakshatra = escapeHtml(cusp.nakshatra || '-');
        const subLord = escapeHtml(cusp.subLord || '-');
        
        return `
    <tr>
      <td style="font-weight: 600; text-align: center; color: #2c3e50;">வீடு ${houseNumber}</td>
      <td style="text-align: right;">${degree}°</td>
      <td>${sign}</td>
      <td>${nakshatra}</td>
      <td style="font-weight: 500;">${subLord}</td>
    </tr>
    `;
      } catch (cuspError) {
        console.error(`Error formatting KP house cusp at index ${index}:`, cuspError.message);
        // Return empty row to maintain table structure
        return '<tr><td colspan="5" style="text-align: center; color: #999;">-</td></tr>';
      }
    }).join('');
  } catch (error) {
    console.error('Critical error in formatKPHouseCuspsRows:', error.message);
    console.error('Stack trace:', error.stack);
    return '<tr><td colspan="5" style="text-align: center; padding: 20px; color: #e74c3c;">பிழை: தரவை வடிவமைக்க முடியவில்லை</td></tr>';
  }
}

/**
 * Format KP House Significator rows for HTML table with strong/weak classification
 * Shows all significator planets organized by house with strength indicators
 * @param {Array} kpHouseSignificatorData - Array of KP house significator objects
 * @returns {string} - HTML table rows with significator classification
 */
function formatKPHouseSignificatorRows(kpHouseSignificatorData) {
  try {
    // Validate input
    if (!kpHouseSignificatorData) {
      console.warn('KP House Significator data is null or undefined in formatKPHouseSignificatorRows');
      return '<tr><td colspan="2" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    if (!Array.isArray(kpHouseSignificatorData)) {
      console.warn('KP House Significator data is not an array in formatKPHouseSignificatorRows');
      return '<tr><td colspan="2" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    if (kpHouseSignificatorData.length === 0) {
      console.warn('KP House Significator data array is empty in formatKPHouseSignificatorRows');
      return '<tr><td colspan="2" style="text-align: center; padding: 20px; color: #999;">தரவு கிடைக்கவில்லை</td></tr>';
    }
    
    return kpHouseSignificatorData.map((house, index) => {
      try {
        const houseNumber = escapeHtml(house.house || (index + 1).toString());
        
        // Get all significators with validation
        const allSignificators = Array.isArray(house.significators) && house.significators.length > 0
          ? house.significators.map(s => escapeHtml(s)).join(', ') 
          : '-';
        
        return `
    <tr>
      <td style="font-weight: 600; text-align: center; color: #2c3e50;">வீடு ${houseNumber}</td>
      <td>${allSignificators}</td>
    </tr>
    `;
      } catch (houseError) {
        console.error(`Error formatting KP house significator at index ${index}:`, houseError.message);
        // Return empty row to maintain table structure
        return '<tr><td colspan="2" style="text-align: center; color: #999;">-</td></tr>';
      }
    }).join('');
  } catch (error) {
    console.error('Critical error in formatKPHouseSignificatorRows:', error.message);
    console.error('Stack trace:', error.stack);
    return '<tr><td colspan="2" style="text-align: center; padding: 20px; color: #e74c3c;">பிழை: தரவை வடிவமைக்க முடியவில்லை</td></tr>';
  }
}

module.exports = {
  generatePDF,
  generateMediumPDF,
  loadTemplate,
  convertLogoToBase64,
  convertLagnaImageToBase64,
  convertKalsarpaImageToBase64,
  injectData,
  formatPlanetRows,
  formatPlanetCards,
  formatChartCells,
  formatFriendshipTables,
  formatDashaItems,
  formatHouseCuspsRows,
  formatBhavMadhyaRows,
  formatKPPlanetsRows,
  formatKPHouseCuspsRows,
  formatKPHouseSignificatorRows,
  escapeHtml
};


/**
 * Format planet cards for visual diagram - One per page
 * @param {Array} planetDetails - Array of planet detail objects
 * @returns {string} - HTML planet cards with individual pages
 */
function formatPlanetCards(planetDetails) {
  if (!planetDetails || !Array.isArray(planetDetails)) {
    return '<div class="page"><div class="planet-card-page"><div class="planet-card"><p>தரவு கிடைக்கவில்லை</p></div></div></div>';
  }
  
  // Planet symbols (Unicode)
  const planetSymbols = {
    'சூரியன்': '☉',
    'சந்திரன்': '☽',
    'சந்திரன் ': '☽',
    'செவ்வாய்': '♂',
    'செவ்வாய் ': '♂',
    'புதன்': '☿',
    'புதன், ': '☿',
    'வியாழன்': '♃',
    'வியாழன் ': '♃',
    'வெள்ளி': '♀',
    'வெள்ளி ': '♀',
    'சனி': '♄',
    'சனி ': '♄',
    'ராகு': '☊',
    'கேட்டு': '☋'
  };
  
  // Determine planet status (beneficial/malefic)
  const beneficPlanets = ['வியாழன்', 'வியாழன் ', 'வெள்ளி', 'வெள்ளி ', 'சந்திரன்', 'சந்திரன் ', 'புதன்', 'புதன், '];
  const maleficPlanets = ['சனி', 'சனி ', 'செவ்வாய்', 'செவ்வாய் ', 'ராகு', 'கேட்டு', 'சூரியன்'];
  
  // Filter out ascendant/lagna (களத்திரஸ்தானம்) - only show actual planets
  const actualPlanets = planetDetails.filter(p => 
    !p.name.includes('களத்திரஸ்தானம்') && !p.name.includes('லக்னம்')
  );
  
  // Create ONE page with all planet cards in 3x3 grid
  const cards = actualPlanets.map(planet => {
    const symbol = planetSymbols[planet.name] || '●';
    let statusClass = 'status-neutral';
    let statusText = 'நடுநிலை';
    
    if (planet.isRetrograde) {
      statusClass = 'status-retrograde';
      statusText = 'வக்கிரம்';
    } else if (beneficPlanets.includes(planet.name)) {
      statusClass = 'status-beneficial';
      statusText = 'அனுகூலம்';
    } else if (maleficPlanets.includes(planet.name)) {
      statusClass = 'status-malefic';
      statusText = 'பாதகம்';
    }
    
    return `
    <div class="planet-card-grid">
      <div class="planet-icon-small">${symbol}</div>
      <div class="planet-name-small">${planet.name}</div>
      <div class="planet-info-mini">
        <div>${planet.sign}</div>
        <div>${planet.nakshatra}</div>
        <div>வீடு ${planet.house}</div>
      </div>
      <div class="planet-status-small ${statusClass}">${statusText}</div>
    </div>
    `;
  }).join('');
  
  return `
  <div class="planet-cards-grid-container">
    ${cards}
  </div>
  `;
}
