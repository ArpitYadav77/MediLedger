import React, { useState } from 'react';
import { QrCode, Search, ShieldCheck, AlertTriangle, AlertOctagon, CheckCircle2, Factory, MapPin, Loader2 } from 'lucide-react';
import { scanApi } from '../lib/api';

export const Verify = () => {
  const [batchId, setBatchId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [chainResult, setChainResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    if (!batchId) return;
    setIsScanning(true);
    setResult(null);
    setChainResult(null);
    setError('');
    
    try {
      // 1. Verify via Backend API
      const response = await scanApi.verify(batchId, 'User Location (Simulated)');
      setResult(response.data);

      // 2. Cross-Verify with Blockchain
      try {
        if (window.ethereum) {
          const { BrowserProvider } = await import('ethers');
          const { blockchainService } = await import('../blockchain/services/blockchainService');
          const provider = new BrowserProvider(window.ethereum);
          const chainData = await blockchainService.getBatchFromChain(provider, batchId);
          if (chainData) {
            setChainResult(chainData);
          }
        }
      } catch (err) {
        console.error('Failed to verify on chain:', err);
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">Verify Medicine Authenticity</h1>
        <p className="text-slate-500 max-w-lg mx-auto">Scan the QR code on the packaging or enter the Batch ID manually to verify the origin and journey of your medicine.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center">
            <div className="w-full aspect-square max-w-[280px] mx-auto bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden group">
              {isScanning && (
                <div className="absolute inset-0 bg-blue-500/10 z-10 flex items-center justify-center">
                  <div className="w-full h-1 bg-blue-500 absolute top-0 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_2s_ease-in-out_infinite]"></div>
                </div>
              )}
              <QrCode size={80} className="text-slate-300 mb-4 group-hover:scale-110 transition-transform" />
              <p className="text-sm font-medium text-slate-500">Camera permission required</p>
            </div>
            <button className="mt-6 px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors w-full sm:w-auto">
              Open Camera Scanner
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Manual Entry</h3>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={batchId}
                  onChange={(e) => setBatchId(e.target.value)}
                  placeholder="Enter Batch ID (e.g. BATCH-ABC12345)"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono text-slate-900"
                />
              </div>
              <button 
                onClick={handleVerify}
                disabled={!batchId || isScanning}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-70 flex items-center gap-2"
              >
                {isScanning ? <Loader2 size={18} className="animate-spin" /> : 'Verify'}
              </button>
            </div>
            {error && <p className="mt-4 text-sm text-red-600 font-medium">{error}</p>}
          </div>
        </div>

        <div>
          {result && (
            <div className="animate-fade-in space-y-6">
              {/* Result Banner */}
              <div className={`p-6 rounded-2xl border ${
                result.result === 'genuine' ? 'bg-emerald-50 border-emerald-200' :
                result.result === 'counterfeit' ? 'bg-red-50 border-red-200' :
                'bg-amber-50 border-amber-200'
              }`}>
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                    result.result === 'genuine' ? 'bg-emerald-100 text-emerald-600' :
                    result.result === 'counterfeit' ? 'bg-red-100 text-red-600' :
                    'bg-amber-100 text-amber-600'
                  }`}>
                    {result.result === 'genuine' ? <ShieldCheck size={32} /> :
                     result.result === 'counterfeit' ? <AlertOctagon size={32} /> :
                     <AlertTriangle size={32} />}
                  </div>
                  <div>
                    <h2 className={`text-xl font-bold capitalize ${
                      result.result === 'genuine' ? 'text-emerald-800' :
                      result.result === 'counterfeit' ? 'text-red-800' :
                      'text-amber-800'
                    }`}>
                      {result.result === 'genuine' ? 'Authentic Product' :
                       result.result === 'counterfeit' ? 'Counterfeit Alert' :
                       `${result.result} Record`}
                    </h2>
                    <p className={`text-sm ${
                      result.result === 'genuine' ? 'text-emerald-600' :
                      result.result === 'counterfeit' ? 'text-red-600' :
                      'text-amber-600'
                    }`}>
                      {result.result === 'genuine' ? 'Blockchain record verified successfully.' :
                       result.result === 'counterfeit' ? 'Do not consume. Report immediately.' :
                       'Potential risk detected. Verify with manufacturer.'}
                    </p>
                  </div>
                </div>
              </div>

              {result.batch && (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
                  <h3 className="text-lg font-bold text-slate-900 mb-6">Product Details</h3>
                  
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Drug Name</p>
                      <p className="font-semibold text-slate-900">{result.batch.drugName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Batch ID</p>
                      <p className="font-semibold text-slate-900 font-mono">{batchId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Manufacturer</p>
                      <p className="font-semibold text-slate-900">{result.batch.manufacturer}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Expiry Date</p>
                      <p className="font-semibold text-slate-900">{new Date(result.batch.expiryDate).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-6 border-t border-slate-100 pt-6 flex justify-between items-center">
                    Supply Chain Journey
                    {chainResult ? (
                      <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full flex items-center gap-1"><ShieldCheck size={12}/> Synced On-Chain</span>
                    ) : (
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full flex items-center gap-1"><AlertTriangle size={12}/> DB Record Only</span>
                    )}
                  </h3>
                  
                  {chainResult && (
                    <div className="mb-6 p-4 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500 font-mono break-all space-y-1">
                      <p><span className="font-semibold text-slate-700">On-Chain Owner:</span> {chainResult.currentOwner}</p>
                      <p><span className="font-semibold text-slate-700">On-Chain Status:</span> {chainResult.status}</p>
                    </div>
                  )}

                  <div className="relative pl-8 space-y-8 before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-blue-200 before:to-slate-200">
                    <div className="relative flex items-center justify-between group is-active">
                      <div className="absolute left-0 -ml-[23px] w-8 h-8 rounded-full border-4 border-white flex items-center justify-center bg-blue-500 text-white">
                        <CheckCircle2 size={14} />
                      </div>
                      <div className="w-[calc(100%-1rem)] ml-4">
                        <div className="p-4 rounded-xl border bg-white border-slate-200 shadow-sm transition-all">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="font-bold text-slate-900">Current Status: {result.batch.status}</h4>
                            <span className="text-xs text-slate-500">Latest Sync</span>
                          </div>
                          <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center gap-1.5 text-xs text-slate-600">
                              <Factory size={14} className="text-slate-400" /> {result.batch.manufacturer}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-600">
                              <MapPin size={14} className="text-slate-400" /> Verified Node
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

