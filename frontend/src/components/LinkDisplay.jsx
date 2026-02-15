import { useState } from 'react';

function LinkDisplay({ result, onReset }) {
  const [copied, setCopied] = useState(false);

  // --- FIX: Removed '/view' to match your App.jsx route (/:id) ---
  const shareableUrl = `${window.location.origin}/${result.id}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = shareableUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const formatExpiry = () => {
    const expiry = new Date(result.expiresAt);
    const now = new Date();
    const diff = expiry - now;

    if (diff <= 0) return 'Already expired';

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''}`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ${minutes % 60}m`;
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  };

  return (
    <div className="w-full max-w-xl bg-zinc-800/50 border border-zinc-700/50 rounded-xl overflow-hidden shadow-2xl">
      {/* Success Header */}
      <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 sm:px-6 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 animate-pulse">
          <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-emerald-300">Upload Successful!</h3>
          <p className="text-sm text-emerald-400/80">Your secure link is ready to share</p>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-4">
        {/* Link Display */}
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Shareable Link</label>
          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={shareableUrl}
              className="flex-1 bg-zinc-900/50 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-emerald-300 font-mono select-all focus:outline-none focus:border-emerald-500 transition"
              onClick={(e) => e.target.select()}
            />
            <button
              onClick={handleCopy}
              className={`px-4 py-2.5 rounded-lg font-medium text-sm transition flex items-center gap-2 flex-shrink-0 border ${
                copied
                  ? 'bg-emerald-500 text-white border-emerald-500'
                  : 'bg-zinc-800 hover:bg-emerald-600 text-zinc-300 hover:text-white border-zinc-600 hover:border-emerald-500'
              }`}
            >
              {copied ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800">
            <p className="text-xs text-zinc-500 mb-1">Content Type</p>
            <p className="text-sm font-medium text-zinc-300 capitalize">{result.type}</p>
          </div>
          <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800">
            <p className="text-xs text-zinc-500 mb-1">Expires In</p>
            <p className="text-sm font-medium text-amber-400">{formatExpiry()}</p>
          </div>
        </div>

        {/* Max Views Info */}
        {result.maxViews && (
          <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800">
            <p className="text-xs text-zinc-500 mb-1">Max Views Allowed</p>
            <p className="text-sm font-medium text-teal-400">{result.maxViews} view{result.maxViews > 1 ? 's' : ''}</p>
          </div>
        )}

        {/* Notice */}
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-4 py-3 text-xs sm:text-sm text-amber-300/90 leading-relaxed">
          <strong className="block mb-1 text-amber-400">Important:</strong> 
          Save this link now. It cannot be recovered once you leave this page, and content will be permanently deleted after expiry.
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <a
            href={shareableUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-2.5 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-center font-medium text-sm text-white transition border border-zinc-600 hover:border-zinc-500"
          >
            Open Link
          </a>
          <button
            onClick={onReset}
            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-medium text-sm text-white transition shadow-lg shadow-emerald-900/20"
          >
            Upload Another
          </button>
        </div>
      </div>
    </div>
  );
}

export default LinkDisplay;