import { useState, useRef } from 'react';
import { uploadContent } from '../api';

function UploadForm({ onSuccess }) {
  const [mode, setMode] = useState('text');
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  
  // Settings
  const [expiryOption, setExpiryOption] = useState('10m'); 
  const [maxViews, setMaxViews] = useState(''); 
  const [password, setPassword] = useState('');
  const [isCustomViews, setIsCustomViews] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);

  const getExpiryDate = () => {
    const now = Date.now();
    switch (expiryOption) {
      case '10m': return new Date(now + 10 * 60 * 1000).toISOString();
      case '1h':  return new Date(now + 60 * 60 * 1000).toISOString();
      case '24h': return new Date(now + 24 * 60 * 60 * 1000).toISOString();
      case '7d':  return new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString();
      default:    return new Date(now + 10 * 60 * 1000).toISOString();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'text' && !text.trim()) { setError('Please enter some text.'); return; }
    if (mode === 'file' && !file) { setError('Please select a file.'); return; }

    const formData = new FormData();
    if (mode === 'text') formData.append('text', text);
    else formData.append('file', file);

    const expiresAt = getExpiryDate();
    if (expiresAt) formData.append('expiresAt', expiresAt);
    
    if (maxViews) {
      const views = parseInt(maxViews);
      if (isNaN(views) || views < 1) { setError('Max views must be positive.'); return; }
      formData.append('maxViews', maxViews);
    }

    // NEW: Append Password
    if (password) formData.append('password', password);

    setLoading(true);

    try {
      const result = await uploadContent(formData);
      onSuccess(result);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Upload failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) { setFile(droppedFile); setMode('file'); setError(''); }
  };

  const handleViewLimitChange = (type) => {
    if (type === 'unlimited') { setMaxViews(''); setIsCustomViews(false); } 
    else if (type === 'burn') { setMaxViews('1'); setIsCustomViews(false); } 
    else if (type === 'custom') { setMaxViews('5'); setIsCustomViews(true); }
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in-up">
      <form
        onSubmit={handleSubmit}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleFileDrop}
        className="glass-strong rounded-3xl p-1 overflow-hidden shadow-2xl backdrop-blur-xl"
      >
        {/* Toggle Tabs */}
        <div className="flex bg-black/20 p-1 rounded-t-3xl">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`flex-1 py-3 rounded-2xl text-sm font-bold tracking-wide transition-all duration-300 ${
              mode === 'text' ? 'bg-white/10 text-white shadow-lg border border-white/10' : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            TEXT / CODE
          </button>
          <button
            type="button"
            onClick={() => setMode('file')}
            className={`flex-1 py-3 rounded-2xl text-sm font-bold tracking-wide transition-all duration-300 ${
              mode === 'file' ? 'bg-white/10 text-white shadow-lg border border-white/10' : 'text-white/40 hover:text-white hover:bg-white/5'
            }`}
          >
            FILE UPLOAD
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Input Area */}
          {mode === 'text' ? (
            <div className="relative group">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your secret content here..."
                rows={6}
                className="w-full glass-input rounded-2xl p-5 text-sm placeholder-white/30 resize-y focus:ring-2 focus:ring-blue-500/50 transition-all font-mono"
              />
              <div className="absolute bottom-3 right-3 text-[10px] text-white/20 uppercase font-bold tracking-wider pointer-events-none">
                {text.length} chars
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 group relative overflow-hidden ${
                file ? 'border-green-400/50 bg-green-400/10' : 'border-white/20 hover:border-blue-400/50 hover:bg-white/5'
              }`}
            >
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:bg-white/10 transition duration-300 shadow-lg">
                {file ? (
                   <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                ) : (
                   <svg className="w-8 h-8 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                )}
              </div>
              {file ? (
                <div className="animate-fade-in">
                  <p className="font-bold text-white text-lg truncate px-4">{file.name}</p>
                  <p className="text-sm text-green-300 mt-1">{(file.size / 1024).toFixed(2)} KB</p>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="mt-4 text-xs text-white/50 hover:text-white underline">Remove</button>
                </div>
              ) : (
                <p className="font-medium text-white text-lg">Click or Drag file here</p>
              )}
              <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => { if(e.target.files[0]) { setFile(e.target.files[0]); setError(''); } }} />
            </div>
          )}

          {/* Settings Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Auto-Delete After</label>
              <div className="relative">
                <select value={expiryOption} onChange={(e) => setExpiryOption(e.target.value)} className="w-full glass-input rounded-xl px-4 py-3 text-sm appearance-none cursor-pointer text-white bg-transparent focus:bg-gray-900">
                  <option value="10m" className="bg-gray-900">10 Minutes</option>
                  <option value="1h" className="bg-gray-900">1 Hour</option>
                  <option value="24h" className="bg-gray-900">24 Hours</option>
                  <option value="7d" className="bg-gray-900">7 Days</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-white/50">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">View Limit</label>
              <div className="flex bg-black/20 p-1 rounded-xl">
                <button type="button" onClick={() => handleViewLimitChange('unlimited')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${!maxViews && !isCustomViews ? 'bg-white/20 text-white shadow-sm' : 'text-white/40 hover:text-white'}`}>∞ Unlimited</button>
                <button type="button" onClick={() => handleViewLimitChange('burn')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${maxViews === '1' ? 'bg-red-500/20 text-red-200 border border-red-500/20' : 'text-white/40 hover:text-red-300'}`}>1 View</button>
                <button type="button" onClick={() => handleViewLimitChange('custom')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${isCustomViews ? 'bg-blue-500/20 text-blue-200 border border-blue-500/20' : 'text-white/40 hover:text-blue-300'}`}># Custom</button>
              </div>
              {isCustomViews && (<div className="animate-fade-in-down mt-2"><input type="number" min="1" value={maxViews} onChange={(e) => setMaxViews(e.target.value)} placeholder="Limit..." className="w-full glass-input rounded-xl px-4 py-2 text-sm text-center" /></div>)}
            </div>
          </div>

          {/* NEW: Password Input */}
          <div className="space-y-2">
             <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Password Protection (Optional)</label>
             <div className="relative">
               <input 
                 type="password"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 placeholder="Leave empty for no password"
                 className="w-full glass-input rounded-xl px-4 py-3 text-sm placeholder-white/30"
               />
               <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-white/30">
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
               </div>
             </div>
          </div>

          {error && <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 animate-shake"><span className="text-red-200 text-sm font-medium">{error}</span></div>}

          <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm tracking-widest uppercase shadow-lg shadow-purple-900/40 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50">
            {loading ? 'Securing Data...' : 'Generate Secure Link'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UploadForm;