import cron from 'node-cron';
import fs from 'fs';
import path from 'path';
import { scanNewsForRisks } from './scanner';
import { sendNotifications, sendDailyReport } from './notifications';
import { saveToGoogleSheets } from './sheets';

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

function getAlerts() {
  ensureDataDir();
  if (!fs.existsSync(ALERTS_FILE)) {
    return [];
  }
  const data = JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf-8'));
  return data.alerts || [];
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

async function performScan() {
  console.log(`[${new Date().toISOString()}] Starting scheduled scan...`);
  
  try {
    const config = getConfig();
    const newAlerts = await scanNewsForRisks(config);
    
    if (newAlerts.length > 0) {
      const existingAlerts = getAlerts();
      const allAlerts = [...newAlerts, ...existingAlerts];
      saveAlerts(allAlerts);
      
      const report = {
        id: Date.now().toString(),
        type: 'realtime',
        generatedAt: new Date().toISOString(),
        alertCount: newAlerts.length,
        criticalCount: newAlerts.filter((a: any) => a.severity.toLowerCase() === 'critical').length,
        summary: `Automated scan: ${newAlerts.length} new risks detected`
      };
      saveReport(report);
      
      await sendNotifications(newAlerts, config);
      await saveToGoogleSheets(newAlerts, config);
      
      console.log(`[${new Date().toISOString()}] Scan completed: ${newAlerts.length} alerts found`);
    } else {
      console.log(`[${new Date().toISOString()}] Scan completed: No new alerts`);
    }
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Scan error:`, error);
  }
}

async function generateDailyReport() {
  console.log(`[${new Date().toISOString()}] Generating daily report...`);
  
  try {
    const config = getConfig();
    const alerts = getAlerts();
    
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyAlerts = alerts.filter((a: any) => new Date(a.timestamp) > oneDayAgo);
    
    const report = {
      id: Date.now().toString(),
      type: 'daily',
      generatedAt: new Date().toISOString(),
      alertCount: dailyAlerts.length,
      criticalCount: dailyAlerts.filter((a: any) => a.severity.toLowerCase() === 'critical').length,
      summary: `Daily report: ${dailyAlerts.length} alerts in the last 24 hours`
    };
    saveReport(report);
    
    await sendDailyReport(dailyAlerts, config);
    
    console.log(`[${new Date().toISOString()}] Daily report generated`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Daily report error:`, error);
  }
}

async function generateWeeklyReport() {
  console.log(`[${new Date().toISOString()}] Generating weekly report...`);
  
  try {
    const config = getConfig();
    const alerts = getAlerts();
    
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weeklyAlerts = alerts.filter((a: any) => new Date(a.timestamp) > oneWeekAgo);
    
    const report = {
      id: Date.now().toString(),
      type: 'weekly',
      generatedAt: new Date().toISOString(),
      alertCount: weeklyAlerts.length,
      criticalCount: weeklyAlerts.filter((a: any) => a.severity.toLowerCase() === 'critical').length,
      summary: `Weekly report: ${weeklyAlerts.length} alerts in the last 7 days`
    };
    saveReport(report);
    
    await sendDailyReport(weeklyAlerts, config);
    
    console.log(`[${new Date().toISOString()}] Weekly report generated`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Weekly report error:`, error);
  }
}

export function startScheduler() {
  console.log('Starting AI Risk Monitor Scheduler...');
  
  cron.schedule('0 * * * *', performScan);
  console.log('Hourly scan scheduled');
  
  cron.schedule('0 9 * * *', generateDailyReport);
  console.log('Daily report scheduled for 9:00 AM');
  
  cron.schedule('0 9 * * 1', generateWeeklyReport);
  console.log('Weekly report scheduled for Monday 9:00 AM');
  
  performScan();
}
