const { supabase } = require('../config/supabase');

const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    console.log('[AUTH] No Authorization header found. Treating as guest.');
    return next();
  }

  const token = authHeader.split(' ')[1];

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error) {
      console.error('[AUTH ERROR] Supabase rejected token:', error.message);
    } else if (user) {
      console.log(`[AUTH SUCCESS] User identified: ${user.email} (${user.id})`);
      req.user = user;
    }
  } catch (err) {
    console.error('[AUTH EXCEPTION]', err.message);
  }
  
  next();
};

const requireAuth = async (req, res, next) => {
  await optionalAuth(req, res, () => {
    if (!req.user) {
      console.warn('[AUTH BLOCK] Unauthorized access attempt to protected route.');
      return res.status(401).json({ error: 'Unauthorized: You must be logged in.' });
    }
    next();
  });
};

module.exports = { optionalAuth, requireAuth };