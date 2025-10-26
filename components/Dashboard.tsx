'use client';

import { AlertTriangle, TrendingUp, Clock, Shield } from 'lucide-react';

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

export default function Dashboard({ alerts }: { alerts: Alert[] }) {
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-900 text-red-200 border-red-700';
      case 'high': return 'bg-orange-900 text-orange-200 border-orange-700';
      case 'medium': return 'bg-yellow-900 text-yellow-200 border-yellow-700';
      case 'low': return 'bg-blue-900 text-blue-200 border-blue-700';
      default: return 'bg-gray-900 text-gray-200 border-gray-700';
    }
  };

  const criticalAlerts = alerts.filter(a => a.severity.toLowerCase() === 'critical').length;
  const highAlerts = alerts.filter(a => a.severity.toLowerCase() === 'high').length;
  const avgRiskRank = alerts.length > 0 ? (alerts.reduce((sum, a) => sum + a.riskRank, 0) / alerts.length).toFixed(1) : '0';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Alerts</p>
              <p className="text-3xl font-bold text-white mt-2">{alerts.length}</p>
            </div>
            <AlertTriangle className="h-10 w-10 text-blue-400" />
          </div>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Critical</p>
              <p className="text-3xl font-bold text-red-400 mt-2">{criticalAlerts}</p>
            </div>
            <Shield className="h-10 w-10 text-red-400" />
          </div>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">High Priority</p>
              <p className="text-3xl font-bold text-orange-400 mt-2">{highAlerts}</p>
            </div>
            <TrendingUp className="h-10 w-10 text-orange-400" />
          </div>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Avg Risk Rank</p>
              <p className="text-3xl font-bold text-yellow-400 mt-2">{avgRiskRank}</p>
            </div>
            <Clock className="h-10 w-10 text-yellow-400" />
          </div>
        </div>
      </div>

      <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
        <h3 className="text-xl font-bold text-white mb-4">Recent Alerts</h3>
        <div className="space-y-4">
          {alerts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No alerts at this time. The system is monitoring for risks.
            </div>
          ) : (
            alerts.slice(0, 10).map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-semibold text-lg">{alert.title}</span>
                      <span className="px-2 py-1 text-xs rounded bg-slate-800 text-white">
                        Risk Rank: {alert.riskRank}/10
                      </span>
                    </div>
                    <p className="text-sm mb-2">{alert.summary}</p>
                    <div className="flex items-center space-x-4 text-xs opacity-75">
                      <span>Source: {alert.source}</span>
                      <span>Impact: {alert.impact}</span>
                      <span>{new Date(alert.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                      alert.severity.toLowerCase() === 'critical' ? 'bg-red-600' :
                      alert.severity.toLowerCase() === 'high' ? 'bg-orange-600' :
                      alert.severity.toLowerCase() === 'medium' ? 'bg-yellow-600' :
                      'bg-blue-600'
                    } text-white`}>
                      {alert.severity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
