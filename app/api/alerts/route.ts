import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ALERTS_FILE = path.join(process.cwd(), 'data', 'alerts.json');

function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function getAlerts() {
  ensureDataDir();
  if (!fs.existsSync(ALERTS_FILE)) {
    fs.writeFileSync(ALERTS_FILE, JSON.stringify({ alerts: [] }, null, 2));
    return [];
  }
  const data = JSON.parse(fs.readFileSync(ALERTS_FILE, 'utf-8'));
  return data.alerts || [];
}

export async function GET() {
  try {
    const alerts = getAlerts();
    return NextResponse.json({ alerts });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load alerts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newAlert = await request.json();
    ensureDataDir();
    const alerts = getAlerts();
    alerts.unshift(newAlert);
    fs.writeFileSync(ALERTS_FILE, JSON.stringify({ alerts }, null, 2));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save alert' }, { status: 500 });
  }
}
