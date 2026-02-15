import { useState } from 'react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    const { error } = isLogin 
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    
    setLoading(false);
    if (error) setMsg(error.message);
    else navigate('/');
  };

  return (
    <div className="flex flex-col items-center justify-center pt-10">
      <div className="w-full max-w-md glass-strong rounded-3xl p-8 shadow-2xl animate-fade-in">
        <h2 className="text-3xl font-bold text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-pink-200">
          {isLogin ? 'Welcome Back' : 'Join LinkVault'}
        </h2>
        <p className="text-center text-white/40 mb-8 text-sm">Secure, anonymous, temporary storage.</p>

        {msg && <div className="mb-4 p-3 rounded-xl bg-red-500/20 text-red-200 text-sm text-center border border-red-500/20">{msg}</div>}

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-white/50 mb-1 ml-1">EMAIL</label>
            <input
              type="email"
              className="w-full glass-input rounded-xl px-4 py-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-white/50 mb-1 ml-1">PASSWORD</label>
            <input
              type="password"
              className="w-full glass-input rounded-xl px-4 py-3"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            disabled={loading}
            className="w-full py-3 mt-4 rounded-xl bg-white text-indigo-900 font-bold hover:bg-blue-50 transition shadow-lg disabled:opacity-50"
          >
            {loading ? 'Processing...' : isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => setIsLogin(!isLogin)} className="text-sm text-white/60 hover:text-white transition underline decoration-white/30">
            {isLogin ? "Need an account? Sign Up" : "Have an account? Log In"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;