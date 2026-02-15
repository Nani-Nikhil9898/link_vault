import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getContent, deleteContent, getDownloadUrl } from '../api';

const ViewContent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Password States
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [unlockLoading, setUnlockLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async (password = null) => {
    try {
      setLoading(true);
      const result = await getContent(id, password);
      setData(result);
      setPasswordRequired(false);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.data?.passwordRequired) {
        setPasswordRequired(true);
        if(err.response?.status === 403) setError('Incorrect Password');
      } else {
        setError(err.response?.data?.error || 'Failed to load content');
      }
    } finally {
      setLoading(false);
      setUnlockLoading(false);
    }
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    setUnlockLoading(true);
    setError('');
    fetchData(passwordInput);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete permanently?')) return;
    try {
      await deleteContent(id);
      navigate('/');
    } catch (err) {
      alert('Failed to delete.');
    }
  };

  if (passwordRequired) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 glass-strong rounded-3xl text-center shadow-2xl animate-fade-in-up">
        <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
            <svg className="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Password Protected</h2>
        <p className="text-white/50 mb-6 text-sm">Enter the password to access this secure content.</p>
        
        <form onSubmit={handleUnlock} className="space-y-4">
          <input
            type="password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            className="w-full glass-input rounded-xl px-4 py-3 text-center tracking-widest"
            placeholder="••••••"
            autoFocus
          />
          {error && <div className="text-red-300 text-sm bg-red-500/20 p-2 rounded-lg">{error}</div>}
          <button 
            type="submit"
            disabled={unlockLoading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-bold transition"
          >
            {unlockLoading ? 'Unlocking...' : 'Unlock Vault'}
          </button>
        </form>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center mt-32 space-y-4 animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-white/50 text-sm font-medium tracking-widest uppercase">Decrypting Vault...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 glass-strong rounded-3xl text-center shadow-2xl animate-fade-in-up">
        <h2 className="text-2xl font-bold text-white mb-3">Link Unavailable</h2>
        <p className="text-white/60 mb-8">{error}</p>
        <button onClick={() => navigate('/')} className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white">Return Home</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto glass-strong rounded-3xl p-1 shadow-2xl animate-fade-in-up mt-10">
      <div className="bg-white/5 p-6 sm:p-8 border-b border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 rounded-t-3xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            {data.type === 'text' ? (
              <svg className="w-6 h-6 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            ) : (
              <svg className="w-6 h-6 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
            )}
          </div>
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-purple-200">Secure Content</h2>
        </div>
        <div className="text-right flex flex-col items-end">
             <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-1">Auto-Deletes At</span>
             <span className="text-sm text-white/80 font-mono bg-black/20 px-3 py-1 rounded-lg border border-white/5">{new Date(data.expiresAt).toLocaleString()}</span>
        </div>
      </div>

      <div className="p-6 sm:p-10">
        {data.type === 'text' ? (
          <div className="relative group">
            <div className="relative bg-[#0f172a]/80 p-6 sm:p-8 rounded-2xl border border-white/10 shadow-inner">
              <pre className="font-mono text-sm text-blue-100 whitespace-pre-wrap leading-relaxed overflow-x-auto">{data.text}</pre>
            </div>
            <button onClick={() => navigator.clipboard.writeText(data.text)} className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/20 rounded-lg text-white/40 hover:text-white transition backdrop-blur-sm border border-white/5" title="Copy">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
            </button>
          </div>
        ) : (
          <div className="text-center py-12 px-6 bg-white/5 rounded-2xl border border-white/10 border-dashed hover:border-white/20 transition duration-500">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(139,92,246,0.15)] ring-1 ring-white/10">
               <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            </div>
            <p className="text-2xl font-bold text-white mb-2">{data.originalName}</p>
            <p className="text-sm text-white/50 mb-8 font-mono bg-white/5 inline-block px-4 py-1 rounded-full">{data.mimeType} • {(data.fileSize / 1024).toFixed(2)} KB</p>
            <a href={getDownloadUrl(id)} className="inline-flex items-center px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white font-bold tracking-wide shadow-lg shadow-purple-900/40 transition transform hover:-translate-y-1">Download File</a>
          </div>
        )}
      </div>

      {data.isOwner && (
        <div className="bg-red-500/5 p-6 border-t border-red-500/10 flex flex-col sm:flex-row justify-between items-center gap-4 rounded-b-3xl">
          <div className="text-xs text-red-200/50 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>You are the owner.</div>
          <button onClick={handleDelete} className="flex items-center px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-300 hover:text-red-200 rounded-xl text-sm font-bold transition border border-red-500/10 hover:border-red-500/30">
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>Delete Permanently
          </button>
        </div>
      )}
    </div>
  );
};

export default ViewContent;