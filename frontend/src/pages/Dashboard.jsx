import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUserUploads, deleteContent } from '../api';

const Dashboard = () => {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getUserUploads();
      setUploads(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!window.confirm('Remove this item from your history?')) return;

    try {
      setUploads(uploads.filter((item) => item.uniqueId !== id));
      await deleteContent(id);
    } catch (error) {
      alert('Failed to delete item');
      fetchData();
    }
  };

  if (loading) return <div className="text-center text-white/50 mt-32 animate-pulse font-mono tracking-widest">SYNCING VAULT...</div>;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
            <h2 className="text-4xl font-bold text-white tracking-tight drop-shadow-lg mb-2">My Vault</h2>
            <p className="text-white/40 text-sm">Manage your active and expired secure links.</p>
        </div>
        <div className="text-right">
            <span className="text-2xl font-bold text-blue-400">{uploads.filter(u => new Date(u.expiresAt) > new Date()).length}</span>
            <span className="text-xs text-white/40 uppercase font-bold tracking-widest ml-2">Active</span>
        </div>
      </div>
      
      {uploads.length === 0 ? (
        <div className="glass-strong p-16 rounded-3xl text-center border border-white/5">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
          </div>
          <p className="text-white/60 text-lg mb-6">Your vault is empty.</p>
          <Link to="/" className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-bold transition">
            Create First Upload
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {uploads.map((item) => {
            const isExpired = new Date(item.expiresAt) < new Date();
            const isMaxViewsReached = item.maxViews && item.viewCount >= item.maxViews;
            const isDead = isExpired || isMaxViewsReached;

            return (
              <div 
                key={item.uniqueId}
                className={`relative rounded-3xl p-6 border transition-all duration-300 group flex flex-col justify-between min-h-[180px] ${
                  isDead 
                    ? 'bg-black/20 border-white/5 grayscale opacity-60 hover:opacity-100'
                    : 'glass border-white/10 hover:border-white/30 hover:shadow-2xl hover:-translate-y-1'
                }`}
              >
                {/* --- HEADER --- */}
                <div className="flex justify-between items-start mb-4">
                    {/* Badge */}
                    <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                        isDead 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                            : (item.type === 'file' ? 'bg-purple-500/20 text-purple-200' : 'bg-blue-500/20 text-blue-200')
                    }`}>
                        {isDead ? 'Expired' : item.type}
                    </span>
                    
                    {/* Date */}
                    <span className="text-xs text-white/30 font-mono">
                        {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                </div>
                
                {/* --- CONTENT TITLE --- */}
                <div className="mb-4">
                    {isDead ? (
                        // If dead, just text (no link)
                        <h3 className="font-semibold text-lg text-white/50 line-through truncate cursor-not-allowed" title="Content Expired">
                             {item.type === 'file' ? item.originalName : 'Secure Text Note'}
                        </h3>
                    ) : (
                        // If active, clickable link
                        <Link to={`/${item.uniqueId}`} className="block">
                            <h3 className="font-semibold text-lg text-white group-hover:text-blue-200 transition truncate">
                                {item.type === 'file' ? item.originalName : 'Secure Text Note'}
                            </h3>
                        </Link>
                    )}
                </div>
                
                {/* --- FOOTER --- */}
                <div className="mt-auto">
                    {/* Progress Bar */}
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-3">
                        <div 
                            className={`h-full transition-all duration-500 ${isDead ? 'bg-red-900' : 'bg-gradient-to-r from-blue-400 to-purple-400'}`}
                            style={{ width: `${Math.min((item.viewCount / (item.maxViews || 100)) * 100, 100)}%` }}
                        ></div>
                    </div>

                    <div className="flex justify-between items-center">
                        <div className="text-xs text-white/40 font-mono">
                            {item.viewCount} / {item.maxViews ? item.maxViews : '∞'} Views
                        </div>

                        {/* Delete Button */}
                        <button 
                            onClick={(e) => handleDelete(e, item.uniqueId)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/30 hover:text-red-400 transition"
                            title="Delete from history"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;