import axios from 'axios';
import * as cheerio from 'cheerio';

interface Config {
  sources: string[];
  keywords: string[];
  industry: string;
}

interface Alert {
  id: string;
  title: string;
  severity: string;
  riskRank: number;
  impact: string;
  source: string;
  timestamp: string;
  summary: string;
  url?: string;
}

export async function scanNewsForRisks(config: Config): Promise<Alert[]> {
  const alerts: Alert[] = [];
  
  for (const source of config.sources) {
    try {
      const articles = await scrapeNewsSource(source, config.keywords, config.industry);
      alerts.push(...articles);
    } catch (error) {
      console.error(`Error scanning ${source}:`, error);
    }
  }
  
  return alerts;
}

async function scrapeNewsSource(url: string, keywords: string[], industry: string): Promise<Alert[]> {
  const alerts: Alert[] = [];
  
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 10000
    });
    
    const $ = cheerio.load(response.data);
    
    const headlines: string[] = [];
    $('h1, h2, h3, h4, a').each((_, element) => {
      const text = $(element).text().trim();
      if (text.length > 20 && text.length < 200) {
        headlines.push(text);
      }
    });
    
    for (const headline of headlines.slice(0, 50)) {
      const matchedKeywords = keywords.filter(keyword => 
        headline.toLowerCase().includes(keyword.toLowerCase())
      );
      
      if (matchedKeywords.length > 0) {
        const alert = analyzeRisk(headline, matchedKeywords, industry, url);
        if (alert) {
          alerts.push(alert);
        }
      }
    }
  } catch (error) {
    console.error(`Error scraping ${url}:`, error);
  }
  
  return alerts;
}

function analyzeRisk(headline: string, matchedKeywords: string[], industry: string, source: string): Alert | null {
  const criticalKeywords = ['war', 'crisis', 'collapse', 'shutdown', 'ban', 'sanctions'];
  const highKeywords = ['recession', 'downturn', 'disruption', 'shortage', 'strike'];
  const mediumKeywords = ['concern', 'risk', 'challenge', 'uncertainty', 'slowdown'];
  
  let severity = 'low';
  let riskRank = 3;
  let impact = 'Minor impact on operations';
  
  const headlineLower = headline.toLowerCase();
  
  if (criticalKeywords.some(kw => headlineLower.includes(kw))) {
    severity = 'critical';
    riskRank = 9;
    impact = 'Severe disruption to supply chain and production';
  } else if (highKeywords.some(kw => headlineLower.includes(kw))) {
    severity = 'high';
    riskRank = 7;
    impact = 'Significant impact on market demand and operations';
  } else if (mediumKeywords.some(kw => headlineLower.includes(kw))) {
    severity = 'medium';
    riskRank = 5;
    impact = 'Moderate impact on business planning';
  }
  
  if (headlineLower.includes(industry.toLowerCase())) {
    riskRank = Math.min(10, riskRank + 1);
  }
  
  return {
    id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: headline,
    severity,
    riskRank,
    impact,
    source: new URL(source).hostname,
    timestamp: new Date().toISOString(),
    summary: `Risk detected related to: ${matchedKeywords.join(', ')}. Potential impact on ${industry} industry.`,
    url: source
  };
}
