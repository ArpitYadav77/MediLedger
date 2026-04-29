import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Filter, ShieldAlert, Truck, MoreVertical, Loader2, CheckCircle2 } from 'lucide-react';
import { alertApi } from '../lib/api';

export const Alerts = () => {
  const [filter, setFilter] = useState('All');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, [filter]);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const params: any = { status: 'open' };
      if (filter !== 'All') {
        params.type = filter.toLowerCase();
      }
      const res = await alertApi.getAll(params);
      setAlerts(res.data.alerts);
    } catch (err) {
      console.error('Error fetching alerts:', err);
      setError('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await alertApi.resolve(id, 'Resolved via Alerts dashboard');
      setAlerts(prev => prev.filter(a => a._id !== id));
    } catch (err) {
      alert('Failed to resolve alert');
    }
  };

  const getAlertIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('counterfeit')) return <ShieldAlert size={20} className="text-red-500" />;
    if (t.includes('expiry') || t.includes('expired')) return <Clock size={20} className="text-amber-500" />;
    if (t.includes('delay') || t.includes('transit')) return <Truck size={20} className="text-blue-500" />;
    return <AlertTriangle size={20} className="text-slate-500" />;
  };

  const getSeverityColor = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('counterfeit')) return 'bg-red-100 text-red-700 border-red-200';
    if (t.includes('expired')) return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Risk & Alerts Center</h1>
          <p className="text-slate-500">Monitor supply chain anomalies and compliance issues</p>
        </div>
        <div className="flex gap-2">
          {['All', 'Counterfeit', 'Expired', 'System'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                filter === f 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md shadow-slate-900/10' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-slate-600">Active Alerts</span>
                <span className="font-bold text-slate-900">{alerts.length}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-slate-600">Critical</span>
                <span className="font-bold text-red-600">{alerts.filter(a => a.type.includes('counterfeit')).length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Warnings</span>
                <span className="font-bold text-amber-600">{alerts.filter(a => !a.type.includes('counterfeit')).length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-3 space-y-4">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-20 text-center shadow-sm">
              <Loader2 size={40} className="mx-auto text-blue-600 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Scanning for risks...</p>
            </div>
          ) : alerts.length > 0 ? (
            alerts.map((alert) => (
              <div key={alert._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow group flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  alert.type.includes('counterfeit') ? 'bg-red-50' : 'bg-amber-50'
                }`}>
                  {getAlertIcon(alert.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 capitalize">{alert.type.replace('_', ' ')} Alert</span>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border capitalize ${getSeverityColor(alert.type)}`}>
                        {alert.type.includes('counterfeit') ? 'High' : 'Medium'} Risk
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">{new Date(alert.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 text-sm mt-1">{alert.message}</p>
                  
                  <div className="mt-4 flex gap-3">
                    <button className="text-sm font-medium text-blue-600 hover:text-blue-700">Batch Details</button>
                    <button 
                      onClick={() => handleResolve(alert._id)}
                      className="text-sm font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                    >
                      <CheckCircle2 size={14} /> Resolve
                    </button>
                  </div>
                </div>
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                  <MoreVertical size={18} />
                </button>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
              <ShieldAlert size={48} className="mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 mb-2">All Clear</h3>
              <p className="text-slate-500">No alerts match your current filters. Your supply chain is secure.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

