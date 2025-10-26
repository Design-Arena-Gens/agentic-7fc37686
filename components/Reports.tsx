'use client';

import { useState, useEffect } from 'react';
import { Download, Calendar, FileText } from 'lucide-react';

interface Report {
  id: string;
  type: string;
  generatedAt: string;
  alertCount: number;
  criticalCount: number;
  summary: string;
}

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/reports');
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
    setLoading(false);
  };

  const downloadReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `risk-report-${reportId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Reports</h2>
        <div className="flex space-x-3">
          <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-white">Daily Reports</h3>
            <Calendar className="h-6 w-6 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white">{reports.filter(r => r.type === 'daily').length}</p>
          <p className="text-sm text-gray-400 mt-1">Generated today</p>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-white">Weekly Reports</h3>
            <Calendar className="h-6 w-6 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-white">{reports.filter(r => r.type === 'weekly').length}</p>
          <p className="text-sm text-gray-400 mt-1">Generated this week</p>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-white">Real-time Alerts</h3>
            <Calendar className="h-6 w-6 text-red-400" />
          </div>
          <p className="text-3xl font-bold text-white">{reports.filter(r => r.type === 'realtime').length}</p>
          <p className="text-sm text-gray-400 mt-1">Sent today</p>
        </div>
      </div>

      <div className="bg-slate-700 p-6 rounded-lg border border-slate-600">
        <h3 className="text-xl font-bold text-white mb-4">Report History</h3>
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No reports generated yet. Reports will appear here once the system starts scanning.
            </div>
          ) : (
            reports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 bg-slate-600 rounded-lg hover:bg-slate-500 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-blue-400" />
                    <div>
                      <h4 className="font-semibold text-white">
                        {report.type.charAt(0).toUpperCase() + report.type.slice(1)} Report
                      </h4>
                      <p className="text-sm text-gray-400">
                        {new Date(report.generatedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 ml-8 text-sm text-gray-300">
                    {report.alertCount} alerts ({report.criticalCount} critical) - {report.summary}
                  </div>
                </div>
                <button
                  onClick={() => downloadReport(report.id)}
                  className="ml-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
