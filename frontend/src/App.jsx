import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './supabase'; 
import Home from './pages/Home';
import ViewContent from './pages/ViewContent';
import NotFound from './pages/NotFound';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';

function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => await supabase.auth.signOut();

  return (
    <BrowserRouter>
      {/* BACKGROUND BLOBS */}
      <div className="blob-cont">
        <div className="blob blob-1 rounded-full"></div>
        <div className="blob blob-2 rounded-full"></div>
        <div className="blob blob-3 rounded-full"></div>
      </div>

      <div className="min-h-screen text-white font-sans flex flex-col relative z-10">
        
        {/* GLASS NAVIGATION */}
        <nav className="glass sticky top-4 mx-4 mt-4 rounded-2xl z-50 px-6 py-4">
          <div className="max-w-6xl mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-pink-300 hover:opacity-80 transition">
              LinkVault
            </Link>
            
            <div className="flex items-center gap-6 text-sm font-medium">
              <Link to="/" className="text-gray-300 hover:text-white transition hover:drop-shadow-lg">
                Upload
              </Link>

              {session ? (
                <>
                  <Link to="/dashboard" className="text-gray-300 hover:text-white transition hover:drop-shadow-lg">
                    Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 transition shadow-lg backdrop-blur-md"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link 
                  to="/auth" 
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg transition transform hover:scale-105"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </nav>
        
        {/* Main Content */}
        <div className="container mx-auto px-4 py-12 flex-grow max-w-5xl">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={session ? <Dashboard /> : <Auth />} />
            <Route path="/:id" element={<ViewContent />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <footer className="text-center p-8 text-white/40 text-sm">
          &copy; {new Date().getFullYear()} LinkVault. Secure, temporary file sharing.
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;