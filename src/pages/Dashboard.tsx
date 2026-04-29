import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Package, Truck, CheckCircle2, AlertTriangle, Play, Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { batchApi, alertApi } from '../lib/api';

const StatCard = ({ stat }: { stat: any }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
    <p className="text-sm font-medium text-slate-500 mb-2">{stat.label}</p>
    <div className="flex items-end justify-between">
      <h3 className="text-3xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{stat.value}</h3>
      <div className={`flex items-center gap-1 text-sm font-medium ${
        stat.trend === 'up' ? 'text-emerald-600 bg-emerald-50' : 
        stat.trend === 'down' ? 'text-red-600 bg-red-50' : 
        'text-slate-600 bg-slate-50'
      } px-2 py-1 rounded-lg`}>
        {stat.trend === 'up' ? <ArrowUpRight size={16} /> : 
         stat.trend === 'down' ? <ArrowDownRight size={16} /> : 
         <TrendingUp size={16} />}
        {stat.change}
      </div>
    </div>
  </div>
);

import { useContract } from '../blockchain/hooks/useContract';
import { useWallet } from '../blockchain/hooks/useWallet';

export const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const [batches, setBatches] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { isConnected, connectWallet } = useWallet();
  const { getSigner, blockchainService } = useContract();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [batchesRes, alertsRes] = await Promise.all([
          batchApi.getAll(),
          alertApi.getAll({ status: 'open' })
        ]);
        setBatches(batchesRes.data.batches);
        setAlerts(alertsRes.data.alerts);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statsList = [
    { label: 'Active Batches', value: batches.length, change: '+12%', trend: 'up' },
    { label: 'In Transit', value: batches.filter(b => b.status === 'in_transit').length, change: '+5%', trend: 'up' },
    { label: 'Total Verified', value: batches.filter(b => b.verificationStatus === 'genuine').length, change: '+18%', trend: 'up' },
    { label: 'Open Alerts', value: alerts.length, change: '-2%', trend: 'down' },
  ];

  const handleTransfer = async () => {
    if (!isConnected) {
      alert('Please connect your wallet first to transfer.');
      connectWallet();
      return;
    }
    const batchId = prompt('Enter Batch ID to transfer (e.g. BAT-2024-8991):');
    if (!batchId) return;
    const newOwner = prompt('Enter new owner wallet address:');
    if (!newOwner) return;

    try {
      const signer = await getSigner();
      console.log('Sending transfer tx to blockchain...');
      const receipt = await blockchainService.transferBatchOnChain(signer, batchId, newOwner);
      const txHash = receipt?.transactionHash ?? receipt?.hash ?? 'confirmed';
      console.log('Transfer Tx:', txHash);
      alert(`Batch ${batchId} transferred successfully on blockchain! TX: ${txHash}`);
    } catch (err: any) {
      console.error(err);
      alert('Transfer failed: ' + (err.reason || err.message));
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-blue-600" size={48} />
        <p className="text-slate-500 font-medium text-lg">Initializing Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back, {currentUser.fullName}</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm">
            <Play size={16} /> Generate Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsList.map((stat, i) => (
          <StatCard key={i} stat={stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
              <button onClick={() => navigate('/batches')} className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-sm font-medium text-slate-500">
                    <th className="pb-3 px-2 font-medium">Batch ID</th>
                    <th className="pb-3 px-2 font-medium">Drug</th>
                    <th className="pb-3 px-2 font-medium">Status</th>
                    <th className="pb-3 px-2 font-medium text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-50">
                  {batches.slice(0, 5).map((batch) => (
                    <tr key={batch._id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-3 px-2 font-medium text-slate-900">{batch.batchId}</td>
                      <td className="py-3 px-2 text-slate-600">{batch.drugName}</td>
                      <td className="py-3 px-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 capitalize">
                          {batch.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        {batch.verificationStatus === 'genuine' ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 font-medium">
                            <CheckCircle2 size={16} /> Verified
                          </span>
                        ) : batch.verificationStatus === 'counterfeit' ? (
                          <span className="inline-flex items-center gap-1.5 text-red-600 font-medium">
                            <AlertTriangle size={16} /> Counterfeit
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-amber-600 font-medium">
                            <AlertTriangle size={16} /> {batch.verificationStatus}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {batches.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-slate-500">No recent activity</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900">Critical Alerts</h2>
              <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-lg">{alerts.length} New</span>
            </div>
            
            <div className="space-y-4">
              {alerts.slice(0, 3).map((alert) => (
                <div key={alert._id} onClick={() => navigate('/alerts')} className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-red-50/50 hover:border-red-100 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-red-600">{alert.type.replace('_', ' ')}</span>
                    <span className="text-xs text-slate-400">{new Date(alert.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-slate-700 group-hover:text-slate-900">{alert.message}</p>
                </div>
              ))}
              {alerts.length === 0 && (
                <div className="py-6 text-center text-slate-500 text-sm">No active alerts</div>
              )}
            </div>
            
            <button onClick={() => navigate('/alerts')} className="w-full mt-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
              View Alerts Center
            </button>
          </div>
          
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => navigate('/create')} className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-center transition-all group">
                <div className="w-10 h-10 mx-auto bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Package size={20} />
                </div>
                <span className="text-sm font-medium text-slate-700">New Batch</span>
              </button>
              <button onClick={handleTransfer} className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50 text-center transition-all group">
                <div className="w-10 h-10 mx-auto bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Truck size={20} />
                </div>
                <span className="text-sm font-medium text-slate-700">Transfer</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

