/**
 * Validation utilities for birth details
 * Requirements: 1.2, 1.3, 1.4, 1.5, 3.2
 */

/**
 * Validates date format DD/MM/YYYY
 * @param {string} dateStr - Date string to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function validateDate(dateStr) {
  if (typeof dateStr !== 'string') {
    return false;
  }

  // Check format DD/MM/YYYY
  const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dateStr.match(dateRegex);
  
  if (!match) {
    return false;
  }

  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  // Validate month range
  if (month < 1 || month > 12) {
    return false;
  }

  // Validate day range based on month
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  
  // Check for leap year
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  if (isLeapYear) {
    daysInMonth[1] = 29;
  }

  if (day < 1 || day > daysInMonth[month - 1]) {
    return false;
  }

  // Validate year (reasonable range)
  if (year < 1900 || year > 2100) {
    return false;
  }

  return true;
}

/**
 * Validates time format HH:MM in 24-hour notation
 * @param {string} timeStr - Time string to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function validateTime(timeStr) {
  if (typeof timeStr !== 'string') {
    return false;
  }

  // Check format HH:MM
  const timeRegex = /^(\d{2}):(\d{2})$/;
  const match = timeStr.match(timeRegex);
  
  if (!match) {
    return false;
  }

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  // Validate hours (0-23)
  if (hours < 0 || hours > 23) {
    return false;
  }

  // Validate minutes (0-59)
  if (minutes < 0 || minutes > 59) {
    return false;
  }

  return true;
}

/**
 * Validates latitude and longitude coordinates
 * @param {number} lat - Latitude value
 * @param {number} lon - Longitude value
 * @returns {boolean} - True if valid, false otherwise
 */
function validateCoordinates(lat, lon) {
  // Check if values are numbers
  if (typeof lat !== 'number' || typeof lon !== 'number') {
    return false;
  }

  // Check for NaN
  if (isNaN(lat) || isNaN(lon)) {
    return false;
  }

  // Validate latitude range (-90 to 90)
  if (lat < -90 || lat > 90) {
    return false;
  }

  // Validate longitude range (-180 to 180)
  if (lon < -180 || lon > 180) {
    return false;
  }

  return true;
}

/**
 * Validates timezone value
 * @param {number} tz - Timezone value
 * @returns {boolean} - True if valid, false otherwise
 */
function validateTimezone(tz) {
  // Check if value is a number
  if (typeof tz !== 'number') {
    return false;
  }

  // Check for NaN
  if (isNaN(tz)) {
    return false;
  }

  // Validate timezone range (-12 to 14)
  if (tz < -12 || tz > 14) {
    return false;
  }

  return true;
}

/**
 * Validates all birth details
 * @param {Object} birthDetails - Birth details object
 * @returns {Object} - { valid: boolean, errors: string[] }
 */
function validateBirthDetails(birthDetails) {
  const errors = [];

  // Check required fields
  if (!birthDetails.name || typeof birthDetails.name !== 'string' || birthDetails.name.trim() === '') {
    errors.push('Name is required');
  }

  if (!birthDetails.dob) {
    errors.push('Date of birth is required');
  } else if (!validateDate(birthDetails.dob)) {
    errors.push('Date of birth must be in DD/MM/YYYY format with valid values');
  }

  if (!birthDetails.tob) {
    errors.push('Time of birth is required');
  } else if (!validateTime(birthDetails.tob)) {
    errors.push('Time of birth must be in HH:MM format (24-hour) with valid values');
  }

  if (birthDetails.lat === undefined || birthDetails.lat === null) {
    errors.push('Latitude is required');
  } else if (!validateCoordinates(birthDetails.lat, birthDetails.lon || 0)) {
    errors.push('Latitude must be between -90 and 90 degrees');
  }

  if (birthDetails.lon === undefined || birthDetails.lon === null) {
    errors.push('Longitude is required');
  } else if (!validateCoordinates(birthDetails.lat || 0, birthDetails.lon)) {
    errors.push('Longitude must be between -180 and 180 degrees');
  }

  if (birthDetails.tz === undefined || birthDetails.tz === null) {
    errors.push('Timezone is required');
  } else if (!validateTimezone(birthDetails.tz)) {
    errors.push('Timezone must be between -12 and 14');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateDate,
  validateTime,
  validateCoordinates,
  validateTimezone,
  validateBirthDetails
};
