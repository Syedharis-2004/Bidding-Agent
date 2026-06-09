import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Sparkles, Mail, Lock, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import GlassCard from '../components/GlassCard';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passError, setPassError] = useState('');
  const [success, setSuccess] = useState(false);

  const { register, loading, error, clearError } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPassError('');
    clearError();

    if (password.length < 6) {
      setPassError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setPassError('Passwords do not match.');
      return;
    }

    const ok = await register(email, password);
    if (ok) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-darkBg relative overflow-hidden px-4">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full filter blur-[80px]"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full filter blur-[80px]"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex bg-indigo-600 p-2.5 rounded-2xl shadow-glow mb-4">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-white">Create Account</h1>
          <p className="text-sm text-glassSub mt-1">Start scanning, matching, and bidding automatically</p>
        </div>

        <GlassCard className="border border-white/10 shadow-2xl">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="inline-flex bg-emerald-500/10 p-4 rounded-full border border-emerald-500/20 mb-2">
                <CheckCircle2 className="h-10 w-10 text-emerald-400 animate-pulse" />
              </div>
              <h2 className="text-lg font-bold text-white">Registration Successful!</h2>
              <p className="text-xs text-glassSub">
                Your account is ready. Redirecting you to the login screen...
              </p>
            </div>
          ) : (
            <>
              {(error || passError) && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error || passError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-white/30">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => {
                        clearError();
                        setEmail(e.target.value);
                      }}
                      className="w-full glass-input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-white/30">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        clearError();
                        setPassError('');
                        setPassword(e.target.value);
                      }}
                      className="w-full glass-input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-glassSub uppercase tracking-wider mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-white/30">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => {
                        clearError();
                        setPassError('');
                        setConfirmPassword(e.target.value);
                      }}
                      className="w-full glass-input pl-10"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full glass-btn-primary flex items-center justify-center gap-2 mt-6"
                >
                  <span>{loading ? 'Creating...' : 'Sign Up'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-6 text-center text-xs text-glassSub border-t border-white/5 pt-5">
                Already have an account?{' '}
                <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                  Log in here
                </Link>
              </div>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default Register;
