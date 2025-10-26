# AI Risk Monitor

An intelligent AI agent that continuously scans news sources to identify risks and potential disruptions to businesses and industries, providing real-time alerts and comprehensive reports.

## Features

- **Automated News Scanning**: Continuously monitors reputable news sources for risk indicators
- **Keyword Detection**: Identifies risks based on configurable keywords (geopolitical, economic downturn, supply chain issues, etc.)
- **Risk Assessment**: Analyzes and ranks risks by severity and potential impact
- **Industry-Specific Monitoring**: Customizable industry focus (default: Automobile)
- **Real-Time Alerts**: Immediate notifications for critical and high-priority risks
- **Comprehensive Reports**: Daily and weekly summary reports
- **Multi-Channel Notifications**: Delivers alerts via email and WhatsApp
- **Data Backup**: Automatically stores reports in Google Sheets
- **Admin Control Panel**: Easy configuration of sources, keywords, and notification settings
- **Manual Scan Trigger**: On-demand risk scanning capability

## Setup Instructions

### 1. Environment Configuration

Copy `.env.example` to `.env.local` and configure the following:

```bash
# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# WhatsApp Configuration (optional)
WHATSAPP_API_URL=https://api.whatsapp.com/send
WHATSAPP_API_KEY=your-whatsapp-api-key

# Google Sheets Configuration (optional)
GOOGLE_SHEETS_CREDENTIALS={"type":"service_account",...}
GOOGLE_SHEETS_ID=your-spreadsheet-id
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

### 4. Build for Production

```bash
npm run build
npm start
```

## Usage

### Admin Control Panel

1. Navigate to the **Admin Control** tab
2. Configure the following settings:
   - **News Sources**: Add or remove news source URLs
   - **Keywords**: Define risk-related keywords to monitor
   - **Industry**: Specify the industry to focus on
   - **Email Addresses**: Add email addresses for notifications
   - **WhatsApp Numbers**: Add WhatsApp numbers for alerts
   - **Scan Interval**: Set automated scan frequency (hourly/daily/weekly)
3. Click **Save Config** to apply changes
4. Use **Manual Scan** to trigger an immediate risk scan

### Dashboard

View real-time risk alerts with:
- Total alert count
- Critical and high-priority alert counts
- Average risk ranking
- Detailed alert information including severity, impact, and source

### Reports

Access historical reports:
- Daily reports
- Weekly reports
- Real-time alert history
- Download reports for offline review

## Automated Scanning

The system automatically performs:
- **Hourly Scans**: Monitors news sources every hour
- **Daily Reports**: Generated at 9:00 AM daily
- **Weekly Reports**: Generated every Monday at 9:00 AM

## Risk Severity Levels

- **Critical**: Severe disruption to supply chain and production (Risk Rank: 9-10)
- **High**: Significant impact on market demand and operations (Risk Rank: 7-8)
- **Medium**: Moderate impact on business planning (Risk Rank: 5-6)
- **Low**: Minor impact on operations (Risk Rank: 1-4)

## Notification Delivery

- **Real-Time Alerts**: Sent immediately for critical and high-priority risks via email and WhatsApp
- **Daily Reports**: Sent via email and WhatsApp
- **Weekly Reports**: Sent via email only

## Data Storage

All reports and alerts are automatically backed up to Google Sheets (when configured), providing:
- Historical data tracking
- Easy data analysis
- Secure cloud storage

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **News Scanning**: Axios, Cheerio
- **Notifications**: Nodemailer (Email), WhatsApp API
- **Data Storage**: Google Sheets API
- **Scheduling**: node-cron

## License

Proprietary - All rights reserved
