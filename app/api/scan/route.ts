import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { scanNewsForRisks } from '@/lib/scanner';
import { sendNotifications } from '@/lib/notifications';
import { saveToGoogleSheets } from '@/lib/sheets';

const CONFIG_FILE = path.join(process.cwd(), 'data', 'config.json');
const ALERTS_FILE = path.join(process.cwd(), 'data', 'alerts.json');
const REPORTS_FILE = path.join(process.cwd(), 'data', 'reports.json');

function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function getConfig() {
  ensureDataDir();
  if (!fs.existsSync(CONFIG_FILE)) {
    return {
      sources: ['https://www.reuters.com', 'https://www.bbc.com/news', 'https://www.cnbc.com'],
      keywords: ['geopolitical', 'economic downturn', 'supply chain', 'recession', 'trade war', 'sanctions'],
      industry: 'Automobile',
      emails: [],
      whatsappNumbers: [],
      scanInterval: 'hourly'
    };
  }
  return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
}

function saveAlerts(alerts: any[]) {
  ensureDataDir();
  fs.writeFileSync(ALERTS_FILE, JSON.stringify({ alerts }, null, 2));
}

function saveReport(report: any) {
  ensureDataDir();
  let reports = [];
  if (fs.existsSync(REPORTS_FILE)) {
    const data = JSON.parse(fs.readFileSync(REPORTS_FILE, 'utf-8'));
    reports = data.reports || [];
  }
  reports.unshift(report);
  fs.writeFileSync(REPORTS_FILE, JSON.stringify({ reports }, null, 2));
}

export async function POST() {
  try {
    const config = getConfig();
    
    const newAlerts = await scanNewsForRisks(config);
    
    if (newAlerts.length > 0) {
      let existingAlerts = [];
      if (fs.existsSync(ALERTS_FILE)) {
        const data = JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf-8'));
        existingAlerts = data.alerts || [];
      }
      
      const allAlerts = [...newAlerts, ...existingAlerts];
      saveAlerts(allAlerts);
      
      const report = {
        id: Date.now().toString(),
        type: 'realtime',
        generatedAt: new Date().toISOString(),
        alertCount: newAlerts.length,
        criticalCount: newAlerts.filter((a: any) => a.severity.toLowerCase() === 'critical').length,
        summary: `Scan completed: ${newAlerts.length} new risks detected`
      };
      saveReport(report);
      
      await sendNotifications(newAlerts, config);
      
      await saveToGoogleSheets(newAlerts, config);
    }
    
    return NextResponse.json({ 
      success: true, 
      alertsFound: newAlerts.length,
      message: `Scan completed. Found ${newAlerts.length} new alerts.`
    });
  } catch (error) {
    console.error('Scan error:', error);
    return NextResponse.json({ 
      error: 'Failed to complete scan',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
