# Astrology PDF Generator

A professional Tamil-language astrological report generator that creates detailed PDF reports using AstrologyAPI.com data.

## 🌟 Features

- **Tamil Language Support** - Full Tamil UI and PDF reports
- **Comprehensive Reports** - 12-page detailed astrological analysis
- **Real-time Data** - Fetches live data from AstrologyAPI.com
- **Professional PDFs** - High-quality A4 format with embedded charts
- **Modern Stack** - Node.js backend with vanilla JavaScript frontend

## 📋 What's Included

### Report Contents (12 Pages)
1. Birth Details (Ayanamsha, Sunrise, Sunset)
2. Panchang Details (Tithi, Nakshatra, Yog, Karan)
3. Ghat Chakra Information
4. Planetary Positions Table
5. Planet Cards Visual Grid
6. D1 Chart (Rasi) - SVG
7. D9 Chart (Navamsa) - SVG
8-9. Vimshottari Dasha Periods
10. Moon Sign Details
11. Ascendant/Lagna Report with Image
12. Footer

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or higher
- AstrologyAPI.com account and API credentials

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd astro-pdf-generator
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
ASTROLOGY_USER_ID=your_user_id
ASTROLOGY_API_KEY=your_api_key
PORT=3001
NODE_ENV=development
LOGO_PATH=./assets/astro.jpg
```

4. **Start the server**
```bash
npm start
```

5. **Open the frontend**
Open `frontend/index.html` in your browser or serve it with a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js http-server
npx http-server frontend -p 8000
```

Navigate to `http://localhost:8000`

## 📁 Project Structure

```
astro-pdf-generator/
├── frontend/
│   ├── index.html          # Main HTML page
│   ├── style.css           # Styling
│   ├── script.js           # Client-side JavaScript
│   └── assets/
│       ├── astro.jpg       # Logo image
│       └── lagna-image.jpg # Lagna zodiac image
│
├── backend/
│   ├── server.js           # Express server entry point
│   ├── controllers/
│   │   └── astroController.js  # Request handlers
│   ├── routes/
│   │   └── astroRoutes.js      # API routes
│   ├── services/
│   │   ├── astrologyApiService.js  # AstrologyAPI.com client
│   │   ├── vedicService.js         # Data fetching orchestration
│   │   ├── dataMapper.js           # Data transformation
│   │   ├── pdfService.js           # PDF generation
│   │   ├── validation.js           # Input validation
│   │   └── translationService.js   # Tamil translations
│   ├── templates/
│   │   └── smallTemplate.html  # PDF HTML template
│   ├── assets/
│   │   ├── astro.jpg
│   │   └── lagna-image.jpg
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
└── README.md (this file)
```

## 🔧 Tech Stack

### Frontend
- HTML5, CSS3, Vanilla JavaScript
- Google Fonts (Noto Sans Tamil)
- Fetch API for HTTP requests

### Backend
- **Node.js** v18+
- **Express.js** v4.18.2 - Web framework
- **Puppeteer** v24.15.0 - PDF generation
- **Axios** v1.6.0 - HTTP client
- **dotenv** v16.3.1 - Environment configuration

### External API
- **AstrologyAPI.com** - Astrological data provider
- Base URL: `https://json.astrologyapi.com/v1/`
- Authentication: Basic Auth
- Language: Tamil (ta)

## 📡 API Endpoints Used

The application uses 8 endpoints from AstrologyAPI.com:

1. `/birth_details` - Birth information
2. `/basic_panchang` - Panchang details
3. `/ghat_chakra` - Ghat Chakra
4. `/planets` - Planetary positions
5. `/current_vdasha` - Vimshottari Dasha
6. `/horo_chart_image/D1` - D1 Chart SVG
7. `/horo_chart_image/D9` - D9 Chart SVG
8. `/horo_chart_image/chalit` - Chalit Chart SVG

## 🎯 Usage

### Web Interface

1. Open the frontend in your browser
2. Fill in the birth details form:
   - Name (பெயர்)
   - Date of Birth (DD/MM/YYYY)
   - Time of Birth (HH:MM)
   - Latitude (அட்சரேகை)
   - Longitude (தீர்க்கரேகை)
   - Timezone (நேர மண்டலம்)
   - Email (optional)
3. Click "PDF உருவாக்கு" (Generate PDF)
4. Download the generated PDF

### API Endpoint

**POST** `/api/generate-small-pdf`

**Request Body:**
```json
{
  "name": "தமிழ்செல்வன்",
  "dob": "15/08/1995",
  "tob": "14:30",
  "lat": "13.0827",
  "lon": "80.2707",
  "tz": "5.5",
  "email": "test@example.com"
}
```

**Response:**
- Content-Type: `application/pdf`
- Binary PDF data

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ASTROLOGY_USER_ID` | Your AstrologyAPI.com user ID | Yes |
| `ASTROLOGY_API_KEY` | Your AstrologyAPI.com API key | Yes |
| `PORT` | Server port (default: 3001) | No |
| `NODE_ENV` | Environment (development/production) | No |
| `LOGO_PATH` | Path to logo image | No |

### Customization

#### Change Logo
Replace `backend/assets/astro.jpg` with your logo image.

#### Change Lagna Image
Replace `backend/assets/lagna-image.jpg` with your zodiac image.

#### Modify PDF Template
Edit `backend/templates/smallTemplate.html` to customize the PDF layout.

#### Update Styling
Modify the CSS within the template or add external stylesheets.

## 🔒 Security

- Never commit `.env` file to version control
- Keep API credentials secure
- Use environment variables for sensitive data
- Validate all user inputs
- Sanitize data before PDF generation

## 📊 Performance

- **API Response Time**: 2-3 seconds (parallel calls)
- **PDF Generation**: 2-3 seconds
- **Total Request Time**: 3-5 seconds
- **PDF Size**: 800KB - 1MB
- **Concurrent Requests**: Supported

## 🐛 Troubleshooting

### Server won't start
- Check if port 3001 is available
- Verify Node.js version (v18+)
- Ensure all dependencies are installed

### PDF generation fails
- Verify API credentials in `.env`
- Check internet connection
- Ensure Puppeteer/Chromium is installed correctly
- Check server logs for detailed errors

### API errors
- Verify AstrologyAPI.com credentials
- Check API quota/limits
- Ensure correct date/time format

### Tamil text not displaying
- Ensure Google Fonts (Noto Sans Tamil) is loading
- Check internet connection for font CDN
- Verify font declarations in CSS

## 📝 Development

### Running in Development Mode
```bash
cd backend
npm start
```

### Code Structure
- **MVC Pattern** - Clean separation of concerns
- **Service Layer** - Business logic isolation
- **Error Handling** - Comprehensive error management
- **Validation** - Input validation at controller level

## 🚢 Deployment

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Use process manager (PM2, Forever)
- [ ] Set up reverse proxy (Nginx, Apache)
- [ ] Enable HTTPS
- [ ] Configure firewall
- [ ] Set up monitoring
- [ ] Configure logging
- [ ] Backup strategy

### Example PM2 Deployment
```bash
npm install -g pm2
cd backend
pm2 start server.js --name astro-pdf-generator
pm2 save
pm2 startup
```

## 📄 License

ISC

## 👥 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check server logs
4. Contact support

## 🔄 Version

**Version**: 1.0.0  
**Node.js**: v18+  
**Status**: Production Ready

---

**Made with ❤️ for Tamil Astrology Community**
