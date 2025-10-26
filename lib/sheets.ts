import { google } from 'googleapis';

interface Alert {
  id: string;
  title: string;
  severity: string;
  riskRank: number;
  impact: string;
  source: string;
  timestamp: string;
  summary: string;
}

interface Config {
  industry: string;
}

export async function saveToGoogleSheets(alerts: Alert[], config: Config) {
  try {
    const credentials = process.env.GOOGLE_SHEETS_CREDENTIALS;
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
    
    if (!credentials || !spreadsheetId) {
      console.log('Google Sheets not configured. Skipping backup.');
      return;
    }
    
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(credentials),
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });
    
    const sheets = google.sheets({ version: 'v4', auth });
    
    const rows = alerts.map(alert => [
      alert.id,
      new Date(alert.timestamp).toLocaleString(),
      alert.severity,
      alert.riskRank,
      alert.title,
      alert.summary,
      alert.impact,
      alert.source,
      config.industry
    ]);
    
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Alerts!A:I',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: rows
      }
    });
    
    console.log(`Saved ${alerts.length} alerts to Google Sheets`);
  } catch (error) {
    console.error('Google Sheets backup error:', error);
  }
}

export async function initializeGoogleSheet() {
  try {
    const credentials = process.env.GOOGLE_SHEETS_CREDENTIALS;
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
    
    if (!credentials || !spreadsheetId) {
      return;
    }
    
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(credentials),
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });
    
    const sheets = google.sheets({ version: 'v4', auth });
    
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Alerts!A1:I1',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          'Alert ID',
          'Timestamp',
          'Severity',
          'Risk Rank',
          'Title',
          'Summary',
          'Impact',
          'Source',
          'Industry'
        ]]
      }
    });
    
    console.log('Google Sheets initialized');
  } catch (error) {
    console.error('Google Sheets initialization error:', error);
  }
}
