'use client';

import { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Play } from 'lucide-react';

export default function AdminPanel() {
  const [config, setConfig] = useState({
    sources: ['https://www.reuters.com', 'https://www.bbc.com/news', 'https://www.cnbc.com'],
    keywords: ['geopolitical', 'economic downturn', 'supply chain', 'recession', 'trade war', 'sanctions'],
    industry: 'Automobile',
    emails: [''],
    whatsappNumbers: [''],
    scanInterval: 'hourly'
  });

  const [newSource, setNewSource] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/config');
      if (response.ok) {
        const data = await response.json();
        if (data.config) {
          setConfig(data.config);
        }
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    setMessage('');
    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (response.ok) {
        setMessage('Configuration saved successfully!');
      } else {
        setMessage('Error saving configuration');
      }
    } catch (error) {
      setMessage('Error saving configuration');
    }
    setSaving(false);
  };

  const triggerManualScan = async () => {
    setScanning(true);
    setMessage('');
    try {
      const response = await fetch('/api/scan', {
        method: 'POST'
      });
      if (response.ok) {
        setMessage('Manual scan triggered successfully!');
      } else {
        setMessage('Error triggering scan');
      }
    } catch (error) {
      setMessage('Error triggering scan');
    }
    setScanning(false);
  };

  const addSource = () => {
    if (newSource.trim()) {
      setConfig({ ...config, sources: [...config.sources, newSource.trim()] });
      setNewSource('');
    }
  };

  const removeSource = (index: number) => {
    setConfig({ ...config, sources: config.sources.filter((_, i) => i !== index) });
  };

  const addKeyword = () => {
    if (newKeyword.trim()) {
      setConfig({ ...config, keywords: [...config.keywords, newKeyword.trim()] });
      setNewKeyword('');
    }
  };

  const removeKeyword = (index: number) => {
    setConfig({ ...config, keywords: config.keywords.filter((_, i) => i !== index) });
  };

  const addEmail = () => {
    if (newEmail.trim()) {
      setConfig({ ...config, emails: [...config.emails, newEmail.trim()] });
      setNewEmail('');
    }
  };

  const removeEmail = (index: number) => {
    setConfig({ ...config, emails: config.emails.filter((_, i) => i !== index) });
  };

  const addWhatsapp = () => {
    if (newWhatsapp.trim()) {
      setConfig({ ...config, whatsappNumbers: [...config.whatsappNumbers, newWhatsapp.trim()] });
      setNewWhatsapp('');
    }
  };

  const removeWhatsapp = (index: number) => {
    setConfig({ ...config, whatsappNumbers: config.whatsappNumbers.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Admin Control Panel</h2>
        <div className="flex space-x-3">
          <button
            onClick={triggerManualScan}
            disabled={scanning}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            <Play className="h-4 w-4 mr-2" />
            {scanning ? 'Scanning...' : 'Manual Scan'}
          </button>
          <button
            onClick={saveConfig}
            disabled={saving}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Config'}
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.includes('Error') ? 'bg-red-900/50 text-red-200' : 'bg-green-900/50 text-green-200'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">News Sources</h3>
          <div className="space-y-2 mb-4">
            {config.sources.map((source, index) => (
              <div key={index} className="flex items-center justify-between bg-slate-600 p-3 rounded">
                <span className="text-gray-200 text-sm">{source}</span>
                <button onClick={() => removeSource(index)} className="text-red-400 hover:text-red-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex space-x-2">
            <input
              type="text"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              placeholder="Add new source URL"
              className="flex-1 px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:outline-none focus:border-blue-500"
            />
            <button onClick={addSource} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Keywords</h3>
          <div className="space-y-2 mb-4">
            {config.keywords.map((keyword, index) => (
              <div key={index} className="flex items-center justify-between bg-slate-600 p-3 rounded">
                <span className="text-gray-200 text-sm">{keyword}</span>
                <button onClick={() => removeKeyword(index)} className="text-red-400 hover:text-red-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex space-x-2">
            <input
              type="text"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              placeholder="Add new keyword"
              className="flex-1 px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:outline-none focus:border-blue-500"
            />
            <button onClick={addKeyword} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Industry</h3>
          <input
            type="text"
            value={config.industry}
            onChange={(e) => setConfig({ ...config, industry: e.target.value })}
            placeholder="Enter industry"
            className="w-full px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="bg-slate-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Scan Interval</h3>
          <select
            value={config.scanInterval}
            onChange={(e) => setConfig({ ...config, scanInterval: e.target.value })}
            className="w-full px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:outline-none focus:border-blue-500"
          >
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Email Addresses</h3>
          <div className="space-y-2 mb-4">
            {config.emails.filter(e => e).map((email, index) => (
              <div key={index} className="flex items-center justify-between bg-slate-600 p-3 rounded">
                <span className="text-gray-200 text-sm">{email}</span>
                <button onClick={() => removeEmail(index)} className="text-red-400 hover:text-red-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex space-x-2">
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Add email address"
              className="flex-1 px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:outline-none focus:border-blue-500"
            />
            <button onClick={addEmail} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-slate-700 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">WhatsApp Numbers</h3>
          <div className="space-y-2 mb-4">
            {config.whatsappNumbers.filter(w => w).map((number, index) => (
              <div key={index} className="flex items-center justify-between bg-slate-600 p-3 rounded">
                <span className="text-gray-200 text-sm">{number}</span>
                <button onClick={() => removeWhatsapp(index)} className="text-red-400 hover:text-red-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex space-x-2">
            <input
              type="tel"
              value={newWhatsapp}
              onChange={(e) => setNewWhatsapp(e.target.value)}
              placeholder="Add WhatsApp number"
              className="flex-1 px-3 py-2 bg-slate-600 text-white rounded border border-slate-500 focus:outline-none focus:border-blue-500"
            />
            <button onClick={addWhatsapp} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
