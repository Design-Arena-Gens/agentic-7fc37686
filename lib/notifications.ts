import nodemailer from 'nodemailer';
import axios from 'axios';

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
  emails: string[];
  whatsappNumbers: string[];
}

export async function sendNotifications(alerts: Alert[], config: Config) {
  const criticalAlerts = alerts.filter(a => a.severity.toLowerCase() === 'critical' || a.severity.toLowerCase() === 'high');
  
  if (criticalAlerts.length > 0) {
    await sendEmailNotifications(criticalAlerts, config.emails);
    await sendWhatsAppNotifications(criticalAlerts, config.whatsappNumbers);
  }
}

async function sendEmailNotifications(alerts: Alert[], emails: string[]) {
  if (!emails || emails.length === 0 || !emails[0]) {
    console.log('No email addresses configured');
    return;
  }
  
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || ''
      }
    });
    
    const emailBody = generateEmailBody(alerts);
    
    for (const email of emails.filter(e => e)) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_USER || 'noreply@riskmonitor.com',
          to: email,
          subject: `🚨 Risk Alert: ${alerts.length} Critical Risks Detected`,
          html: emailBody
        });
        console.log(`Email sent to ${email}`);
      } catch (error) {
        console.error(`Failed to send email to ${email}:`, error);
      }
    }
  } catch (error) {
    console.error('Email notification error:', error);
  }
}

async function sendWhatsAppNotifications(alerts: Alert[], numbers: string[]) {
  if (!numbers || numbers.length === 0 || !numbers[0]) {
    console.log('No WhatsApp numbers configured');
    return;
  }
  
  const whatsappApiUrl = process.env.WHATSAPP_API_URL;
  const whatsappApiKey = process.env.WHATSAPP_API_KEY;
  
  if (!whatsappApiUrl || !whatsappApiKey) {
    console.log('WhatsApp API not configured');
    return;
  }
  
  const message = generateWhatsAppMessage(alerts);
  
  for (const number of numbers.filter(n => n)) {
    try {
      await axios.post(whatsappApiUrl, {
        to: number,
        message: message
      }, {
        headers: {
          'Authorization': `Bearer ${whatsappApiKey}`,
          'Content-Type': 'application/json'
        }
      });
      console.log(`WhatsApp message sent to ${number}`);
    } catch (error) {
      console.error(`Failed to send WhatsApp to ${number}:`, error);
    }
  }
}

function generateEmailBody(alerts: Alert[]): string {
  let html = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
          .alert { border-left: 4px solid #dc2626; padding: 15px; margin: 15px 0; background: #f9f9f9; }
          .alert.high { border-left-color: #ea580c; }
          .alert.medium { border-left-color: #ca8a04; }
          .alert.low { border-left-color: #2563eb; }
          .severity { display: inline-block; padding: 5px 10px; border-radius: 3px; color: white; font-weight: bold; }
          .critical { background: #dc2626; }
          .high { background: #ea580c; }
          .medium { background: #ca8a04; }
          .low { background: #2563eb; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🚨 AI Risk Monitor Alert</h1>
          <p>${alerts.length} Critical Risk(s) Detected</p>
        </div>
        <div style="padding: 20px;">
  `;
  
  for (const alert of alerts) {
    html += `
      <div class="alert ${alert.severity.toLowerCase()}">
        <h3>${alert.title}</h3>
        <p><span class="severity ${alert.severity.toLowerCase()}">${alert.severity.toUpperCase()}</span> Risk Rank: ${alert.riskRank}/10</p>
        <p><strong>Impact:</strong> ${alert.impact}</p>
        <p><strong>Source:</strong> ${alert.source}</p>
        <p><strong>Summary:</strong> ${alert.summary}</p>
        <p style="color: #666; font-size: 12px;">Detected: ${new Date(alert.timestamp).toLocaleString()}</p>
      </div>
    `;
  }
  
  html += `
        </div>
      </body>
    </html>
  `;
  
  return html;
}

function generateWhatsAppMessage(alerts: Alert[]): string {
  let message = `🚨 *AI Risk Monitor Alert*\n\n`;
  message += `${alerts.length} Critical Risk(s) Detected\n\n`;
  
  for (const alert of alerts.slice(0, 3)) {
    message += `*${alert.title}*\n`;
    message += `Severity: ${alert.severity.toUpperCase()} | Risk: ${alert.riskRank}/10\n`;
    message += `Impact: ${alert.impact}\n`;
    message += `Source: ${alert.source}\n\n`;
  }
  
  if (alerts.length > 3) {
    message += `... and ${alerts.length - 3} more alerts\n`;
  }
  
  return message;
}

export async function sendDailyReport(alerts: Alert[], config: Config) {
  const reportBody = generateDailyReportEmail(alerts);
  
  if (config.emails && config.emails.length > 0) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.SMTP_USER || '',
          pass: process.env.SMTP_PASS || ''
        }
      });
      
      for (const email of config.emails.filter(e => e)) {
        await transporter.sendMail({
          from: process.env.SMTP_USER || 'noreply@riskmonitor.com',
          to: email,
          subject: `📊 Daily Risk Report - ${new Date().toLocaleDateString()}`,
          html: reportBody
        });
      }
    } catch (error) {
      console.error('Daily report email error:', error);
    }
  }
}

function generateDailyReportEmail(alerts: Alert[]): string {
  const critical = alerts.filter(a => a.severity.toLowerCase() === 'critical').length;
  const high = alerts.filter(a => a.severity.toLowerCase() === 'high').length;
  const medium = alerts.filter(a => a.severity.toLowerCase() === 'medium').length;
  const low = alerts.filter(a => a.severity.toLowerCase() === 'low').length;
  
  return `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .header { background: #1e293b; color: white; padding: 20px; text-align: center; }
          .stats { display: flex; justify-content: space-around; padding: 20px; }
          .stat { text-align: center; padding: 15px; }
          .stat-value { font-size: 36px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📊 Daily Risk Report</h1>
          <p>${new Date().toLocaleDateString()}</p>
        </div>
        <div style="padding: 20px;">
          <h2>Summary</h2>
          <div class="stats">
            <div class="stat">
              <div class="stat-value" style="color: #dc2626;">${critical}</div>
              <div>Critical</div>
            </div>
            <div class="stat">
              <div class="stat-value" style="color: #ea580c;">${high}</div>
              <div>High</div>
            </div>
            <div class="stat">
              <div class="stat-value" style="color: #ca8a04;">${medium}</div>
              <div>Medium</div>
            </div>
            <div class="stat">
              <div class="stat-value" style="color: #2563eb;">${low}</div>
              <div>Low</div>
            </div>
          </div>
          <p>Total alerts in the last 24 hours: <strong>${alerts.length}</strong></p>
        </div>
      </body>
    </html>
  `;
}
