import React, { useState, useEffect } from 'react';
import { UploadCloud, Save, CheckCircle2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useContract } from '../blockchain/hooks/useContract';
import { useWallet } from '../blockchain/hooks/useWallet';
import { batchApi, userApi } from '../lib/api';

export const CreateBatch = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    drugName: '',
    manufacturingDate: '',
    expiryDate: '',
    composition: '',
    quantity: '',
    storageConditions: 'Room Temperature (15-25°C)',
    notes: '',
    assignedDistributor: '',
  });

  const [distributors, setDistributors] = useState<any[]>([]);

  const { isConnected, connectWallet } = useWallet();
  const { getSigner, blockchainService } = useContract();

  useEffect(() => {
    fetchDistributors();
  }, []);

  const fetchDistributors = async () => {
    try {
      const res = await userApi.getByRole('Distributor');
      setDistributors(res.data.users);
    } catch (err) {
      console.error('Error fetching distributors:', err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateBatch = async () => {
    if (!formData.drugName || !formData.manufacturingDate || !formData.expiryDate || !formData.quantity) {
      setError('Please fill in all required fields marked with *');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      
      // 1. Save to MongoDB via backend API
      const apiFormData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        // Skip quantity here to set it manually below
        if (key !== 'quantity') {
          apiFormData.append(key, value);
        }
      });
      // Ensure quantity is sent as a single string/number value
      apiFormData.append('quantity', String(Number(formData.quantity)));
      
      if (file) {
        apiFormData.append('certificate', file);
      }

      const response = await batchApi.create(apiFormData as any);
      
      const { batch } = response.data;
      
      // 2. Blockchain Transaction (optional — app works without wallet)
      if (isConnected) {
        try {
          const signer = await getSigner();
          console.log('[Blockchain] Sending createBatch tx...');

          // ethers v6: tx.wait() returns a TransactionReceipt which has .hash
          const receipt = await blockchainService.createBatchOnChain(
            signer,
            batch.batchId,
            batch.drugName
          );

          // ethers v6 receipt has .hash (the tx hash)
          const txHash = receipt?.hash ?? receipt?.transactionHash ?? '';
          console.log('[Blockchain] Tx confirmed:', txHash);

          // 3. Sync txHash back to MongoDB
          await batchApi.syncBlockchain(batch.batchId, {
            txHash,
            chainStatus: 'synced',
            chainTimestamp: new Date(),
          });
        } catch (blockchainErr: any) {
          console.error('[Blockchain] Sync failed:', blockchainErr);
          // Non-fatal — batch already saved to MongoDB
          await batchApi.syncBlockchain(batch.batchId, { chainStatus: 'failed' }).catch(() => {});
        }
      } else {
        // Mark as pending — user can sync later after connecting wallet
        await batchApi.syncBlockchain(batch.batchId, { chainStatus: 'pending' }).catch(() => {});
      }

      navigate('/batches');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create batch record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const SectionNav = () => (
    <div className="flex flex-col gap-2">
      {[
        { id: 1, title: 'Basic Information' },
        { id: 2, title: 'Manufacturing Details' },
        { id: 3, title: 'Compliance & Supply' }
      ].map((sec) => (
        <button
          key={sec.id}
          onClick={() => setActiveSection(sec.id)}
          className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
            activeSection === sec.id 
              ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm' 
              : 'text-slate-500 hover:bg-slate-50 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
              activeSection === sec.id ? 'bg-blue-200 text-blue-800' : 'bg-slate-200 text-slate-600'
            }`}>
              {sec.id}
            </span>
            {sec.title}
          </div>
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create New Batch</h1>
          <p className="text-slate-500">Enter medicine details to generate a secure blockchain record</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors flex items-center gap-2 shadow-sm">
            <Save size={18} /> Save Draft
          </button>
          <button 
            onClick={handleCreateBatch}
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm shadow-blue-600/20 disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            {isSubmitting ? 'Processing...' : 'Create Record'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <div className="sticky top-24">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 px-2">Progress Steps</h3>
            <SectionNav />
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
            <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">
              {activeSection === 1 && "Basic Drug Information"}
              {activeSection === 2 && "Manufacturing Details"}
              {activeSection === 3 && "Compliance & Assignment"}
            </h2>

            {activeSection === 1 && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Drug Name *</label>
                    <input 
                      type="text" 
                      name="drugName"
                      value={formData.drugName}
                      onChange={handleInputChange}
                      placeholder="e.g. Amoxicillin 500mg" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Batch ID (Auto-generated)</label>
                    <input type="text" value="System Assigned" disabled className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-400 font-mono" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Active Composition</label>
                  <textarea 
                    name="composition"
                    value={formData.composition}
                    onChange={handleInputChange}
                    placeholder="List active pharmaceutical ingredients (API)" 
                    rows={3} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none text-slate-900"
                  ></textarea>
                </div>
                
                <div className="flex justify-end pt-4">
                  <button onClick={() => setActiveSection(2)} className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2">
                    Next Step <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 2 && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Manufacturing Date *</label>
                    <input 
                      type="date" 
                      name="manufacturingDate"
                      value={formData.manufacturingDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Expiry Date *</label>
                    <input 
                      type="date" 
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Quantity (Units) *</label>
                    <input 
                      type="number" 
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      placeholder="10000" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Storage Conditions</label>
                    <select 
                      name="storageConditions"
                      value={formData.storageConditions}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none text-slate-900"
                    >
                      <option>Room Temperature (15-25°C)</option>
                      <option>Refrigerated (2-8°C)</option>
                      <option>Frozen (-20°C)</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-between pt-4">
                  <button onClick={() => setActiveSection(1)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                    Previous
                  </button>
                  <button onClick={() => setActiveSection(3)} className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2">
                    Next Step <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 3 && (
              <div className="space-y-6 animate-fade-in">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Assign to Distributor</label>
                  <select 
                    name="assignedDistributor"
                    value={formData.assignedDistributor}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none text-slate-900"
                  >
                    <option value="">Select a verified distributor...</option>
                    {distributors.map(d => (
                      <option key={d._id} value={d._id}>{d.companyName}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Compliance Documents (CoA, Quality Reports)</label>
                  <div className="mt-2 relative border-2 border-dashed border-slate-300 rounded-2xl p-10 flex flex-col items-center justify-center bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-all cursor-pointer group overflow-hidden">
                    <input 
                      type="file" 
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                      <UploadCloud size={28} className="text-blue-500" />
                    </div>
                    {file ? (
                      <p className="text-sm font-medium text-blue-700 mb-1">{file.name}</p>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-700 mb-1">Click to upload or drag and drop</p>
                        <p className="text-xs text-slate-500">PDF, JPG, PNG (max. 10MB)</p>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Internal Notes</label>
                  <textarea 
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Any additional information..." 
                    rows={2} 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none text-slate-900"
                  ></textarea>
                </div>
                
                <div className="flex justify-between pt-4">
                  <button onClick={() => setActiveSection(2)} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">
                    Previous
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

