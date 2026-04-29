import React, { useState, useEffect } from 'react';
import { Search, Filter, Download, Plus, MoreVertical, ShieldCheck, AlertTriangle, Box, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { batchApi } from '../lib/api';

export const Batches = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    fetchBatches();
  }, [activeTab]);

  const fetchBatches = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = {};
      if (activeTab !== 'All') {
        params.status = activeTab.toLowerCase().replace(' ', '_');
      }
      const response = await batchApi.getAll(params);
      setBatches(response.data.batches);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch batches');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('manufacture') || s.includes('created')) return 'bg-blue-50 text-blue-700 border-blue-200';
    if (s.includes('transit')) return 'bg-purple-50 text-purple-700 border-purple-200';
    if (s.includes('delivered')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (s.includes('flagged')) return 'bg-red-50 text-red-700 border-red-200';
    if (s.includes('expired')) return 'bg-slate-100 text-slate-700 border-slate-300';
    return 'bg-slate-50 text-slate-700 border-slate-200';
  };

  const getVerificationIcon = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'genuine' || s === 'verified') return <ShieldCheck size={16} className="text-emerald-500" />;
    if (s === 'counterfeit') return <AlertTriangle size={16} className="text-red-500" />;
    return <AlertTriangle size={16} className="text-amber-500" />;
  };

  const filteredBatches = batches.filter(batch => 
    batch.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch.drugName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Batch Management</h1>
          <p className="text-slate-500">Track and manage your pharmaceutical batches</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm">
            <Download size={18} /> Export
          </button>
          <button 
            onClick={() => navigate('/create')}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm shadow-blue-600/20"
          >
            <Plus size={18} /> Create Batch
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-2">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search batches by ID, drug name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
              />
            </div>
            <button className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 bg-white shadow-sm transition-colors">
              <Filter size={18} />
            </button>
          </div>
          
          <div className="flex gap-2">
            {['All', 'In Transit', 'Delivered', 'Flagged'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  tab === activeTab ? 'bg-slate-200 text-slate-900' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-3">
              <Loader2 className="animate-spin text-blue-600" size={40} />
              <p className="text-slate-500 font-medium">Loading batches...</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="p-4">Batch Info</th>
                  <th className="p-4 hidden md:table-cell">Manufacturer</th>
                  <th className="p-4 hidden lg:table-cell">Dates</th>
                  <th className="p-4">Current Owner</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Verification</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBatches.length > 0 ? filteredBatches.map((batch) => (
                  <tr key={batch._id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Box size={20} />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{batch.batchId}</div>
                          <div className="text-sm text-slate-500">{batch.drugName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 hidden md:table-cell text-sm text-slate-700">{batch.manufacturer?.companyName || 'Unknown'}</td>
                    <td className="p-4 hidden lg:table-cell">
                      <div className="text-sm text-slate-700">MFG: {new Date(batch.manufacturingDate).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-400">EXP: {new Date(batch.expiryDate).toLocaleDateString()}</div>
                    </td>
                    <td className="p-4 text-sm font-medium text-slate-700">{batch.currentOwner?.companyName || 'Unknown'}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${getStatusColor(batch.status)}`}>
                        {batch.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-700 capitalize">
                        {getVerificationIcon(batch.verificationStatus)}
                        <span className="hidden sm:inline">{batch.verificationStatus}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Box size={40} className="text-slate-300" />
                        <p>No batches found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

