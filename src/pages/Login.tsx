import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Wallet, ArrowRight, Activity, Database, CheckCircle } from 'lucide-react';
import { authApi } from '../lib/api';
import { useWallet } from '../blockchain/hooks/useWallet';

export const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { connectWallet, isConnecting } = useWallet();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await authApi.login({ email, password });
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletLogin = async () => {
    await connectWallet();
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left side - Brand */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-slate-900 text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 z-0"></div>
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex items-center gap-3 font-bold text-3xl tracking-tight">
          <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <ShieldCheck size={32} />
          </div>
          MediLedger
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Secure Pharmaceutical Traceability
          </h1>
          <p className="text-slate-400 text-lg mb-12">
            Enterprise-grade blockchain tracking for the modern pharmaceutical supply chain. Ensure authenticity from manufacturer to patient.
          </p>

          <div className="space-y-6">
            {[
              { icon: Activity, title: 'Real-time Tracking', desc: 'Monitor batch movements instantly' },
              { icon: Database, title: 'Immutable Records', desc: 'Blockchain-backed data integrity' },
              { icon: CheckCircle, title: 'Compliance Ready', desc: 'Automated FDA regulatory reporting' }
            ].map((feature, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-blue-400 shrink-0">
                  <feature.icon size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm">
          © {new Date().getFullYear()} MediLedger. All rights reserved.
        </div>
      </div>

      {/* Right side - Login */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 font-bold text-2xl tracking-tight mb-12 text-slate-900 justify-center">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <ShieldCheck size={26} />
            </div>
            MediLedger
          </div>

          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
              <p className="text-slate-500 mt-2">Sign in to your supply chain dashboard</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2">
                <Activity size={16} />
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">Password</label>
                  <a href="#" className="text-sm font-medium text-blue-600 hover:text-blue-700">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 group mt-2"
              >
                {loading ? 'Signing In...' : 'Sign In'}
                {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
              </button>
            </form>

            <div className="mt-8 relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-500">Or continue with Web3</span>
              </div>
            </div>

            <button 
              onClick={handleWalletLogin}
              disabled={isConnecting}
              className="mt-6 w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-600 text-white font-medium rounded-xl transition-all shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2"
            >
              <Wallet size={18} />
              {isConnecting ? 'Connecting Wallet...' : 'Connect Wallet (MetaMask)'}
            </button>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
              <p className="text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">Demo Credentials</p>
              <div className="grid grid-cols-2 gap-1 text-xs text-blue-700">
                <span className="font-medium">Manufacturer:</span>
                <span>demo@mediledger.com</span>
                <span className="font-medium">Distributor:</span>
                <span>distributor@mediledger.com</span>
                <span className="font-medium">Pharmacy:</span>
                <span>pharmacy@mediledger.com</span>
                <span className="font-medium">Regulator:</span>
                <span>regulator@mediledger.com</span>
                <span className="font-medium col-span-2 mt-1">Password: <code className="bg-blue-100 px-1 rounded">demo@123</code></span>
              </div>
            </div>

            <p className="mt-6 text-center text-slate-500 text-sm">
              Don't have an account?{' '}
              <Link to="/signup" className="text-blue-600 font-semibold hover:text-blue-700">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
