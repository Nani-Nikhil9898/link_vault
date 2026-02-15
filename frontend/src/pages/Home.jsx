import { useState } from 'react';
import UploadForm from '../components/UploadForm';
import LinkDisplay from '../components/LinkDisplay';

function Home() {
  const [uploadResult, setUploadResult] = useState(null);

  const handleUploadSuccess = (result) => {
    setUploadResult(result);
  };

  const handleReset = () => {
    setUploadResult(null);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-bold mb-3">
          Share content <span className="text-emerald-400">securely</span>
        </h2>
        <p className="text-zinc-400 max-w-lg mx-auto">
          Upload text or files and get a unique, shareable link. 
          Content auto-expires for your privacy — no account needed.
        </p>
      </div>

      {/* Upload Form or Link Display */}
      {!uploadResult ? (
        <UploadForm onSuccess={handleUploadSuccess} />
      ) : (
        <LinkDisplay result={uploadResult} onReset={handleReset} />
      )}
    </div>
  );
}

export default Home;
