/**
 * South Indian Chart Generator
 * Generates 4x4 grid format charts for D1 and D9
 */

/**
 * Generates a South Indian style chart in 4x4 grid format
 * @param {Object} chartData - Chart data with house placements
 * @param {string} chartType - 'D1' or 'D9'
 * @returns {string} SVG string
 */
function generateSouthIndianChart(chartData, chartType = 'D1') {
  const width = 450;
  const height = 450;
  const cellWidth = 110;
  const cellHeight = 110;
  const padding = 10;
  
  // House positions in South Indian format (4x4 grid)
  const housePositions = {
    1: { row: 2, col: 0, label: 'ASC / 1st' },
    2: { row: 1, col: 0, label: '2nd' },
    3: { row: 0, col: 0, label: '3rd' },
    4: { row: 0, col: 1, label: '4th' },
    5: { row: 0, col: 2, label: '5th' },
    6: { row: 0, col: 3, label: '6th' },
    7: { row: 1, col: 3, label: '7th' },
    8: { row: 2, col: 3, label: '8th' },
    9: { row: 3, col: 3, label: '9th' },
    10: { row: 3, col: 2, label: '10th' },
    11: { row: 3, col: 1, label: '11th' },
    12: { row: 3, col: 0, label: '12th' }
  };
  
  // Extract planets for each house
  const housePlanets = {};
  for (let i = 1; i <= 12; i++) {
    housePlanets[i] = [];
  }
  
  // Parse chart data to get planet placements
  if (chartData && Array.isArray(chartData)) {
    chartData.forEach(planet => {
      const house = parseInt(planet.house || planet.sign);
      if (house >= 1 && house <= 12) {
        const planetName = planet.name || planet.planet || '';
        if (planetName) {
          housePlanets[house].push(planetName);
        }
      }
    });
  }
  
  // Start building SVG with cream/beige background matching PDF theme
  let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" style="font-family: 'Noto Sans Tamil', Arial, sans-serif;">`;
  
  // Background rectangle with cream color
  svg += `<rect x="0" y="0" width="${width}" height="${height}" fill="#FFFEF0"/>`;
  
  // Outer border with brown color matching PDF theme
  svg += `<rect x="${padding}" y="${padding}" width="${width - 2 * padding}" height="${height - 2 * padding}" fill="#FFFEF0" stroke="#8B4513" stroke-width="2.5"/>`;
  
  // Draw vertical lines
  for (let i = 1; i < 4; i++) {
    const x = padding + (i * cellWidth);
    svg += `<line x1="${x}" y1="${padding}" x2="${x}" y2="${height - padding}" stroke="#8B4513" stroke-width="2"/>`;
  }
  
  // Draw horizontal lines
  for (let i = 1; i < 4; i++) {
    const y = padding + (i * cellHeight);
    svg += `<line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="#8B4513" stroke-width="2"/>`;
  }
  
  // Add house labels and planets with better positioning
  for (let house = 1; house <= 12; house++) {
    const pos = housePositions[house];
    const x = padding + (pos.col * cellWidth);
    const y = padding + (pos.row * cellHeight);
    
    // House label - positioned at top left of cell
    const labelX = x + 8;
    const labelY = y + 18;
    svg += `<text x="${labelX}" y="${labelY}" font-size="10" font-weight="600" fill="#8B4513">${pos.label}</text>`;
    
    // Planets in this house - centered in cell
    const planets = housePlanets[house];
    if (planets.length > 0) {
      const planetsText = planets.join(', ');
      const planetStartY = y + 50; // Start planets below label
      
      // Word wrap for long planet lists
      const maxChars = 14;
      if (planetsText.length > maxChars) {
        const words = planetsText.split(', ');
        let line = '';
        let lineY = planetStartY;
        
        words.forEach((word, index) => {
          const testLine = line.length > 0 ? line + ', ' + word : word;
          if (testLine.length > maxChars && line.length > 0) {
            // Center the text in cell
            const textX = x + (cellWidth / 2);
            svg += `<text x="${textX}" y="${lineY}" font-size="11" fill="#2c3e50" text-anchor="middle">${line}</text>`;
            line = word;
            lineY += 16;
          } else {
            line = testLine;
          }
        });
        
        if (line.length > 0) {
          const textX = x + (cellWidth / 2);
          svg += `<text x="${textX}" y="${lineY}" font-size="11" fill="#2c3e50" text-anchor="middle">${line}</text>`;
        }
      } else {
        // Center single line
        const textX = x + (cellWidth / 2);
        svg += `<text x="${textX}" y="${planetStartY}" font-size="11" fill="#2c3e50" text-anchor="middle">${planetsText}</text>`;
      }
    }
  }
  
  svg += '</svg>';
  
  return svg;
}

/**
 * Escapes HTML special characters in SVG
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = {
  generateSouthIndianChart
};
