import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const REPORTS_FILE = path.join(process.cwd(), 'data', 'reports.json');

function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function getReports() {
  ensureDataDir();
  if (!fs.existsSync(REPORTS_FILE)) {
    fs.writeFileSync(REPORTS_FILE, JSON.stringify({ reports: [] }, null, 2));
    return [];
  }
  const data = JSON.parse(fs.readFileSync(REPORTS_FILE, 'utf-8'));
  return data.reports || [];
}

export async function GET() {
  try {
    const reports = getReports();
    return NextResponse.json({ reports });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load reports' }, { status: 500 });
  }
}
