const cron = require('node-cron');
const Upload = require('../models/Upload');
const { supabase, BUCKET_NAME } = require('../config/supabase');

const cleanupExpiredFiles = async () => {
  try {
    const now = new Date();
    
    const expiredUploads = await Upload.find({ 
      expiresAt: { $lt: now } 
    }).limit(50);

    if (expiredUploads.length === 0) return;

    console.log(`[Cleanup] Found ${expiredUploads.length} expired items.`);

    for (const upload of expiredUploads) {
      // 1. Delete from Supabase (if it's a file)
      if (upload.type === 'file' && upload.fileName) {
        const { error } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([upload.fileName]);

        if (error) {
          console.error(`[Cleanup Error] Failed to delete file ${upload.fileName}:`, error.message);
        }
      }

      // 2. Delete from MongoDB
      await Upload.findByIdAndDelete(upload._id);
      console.log(`[Cleanup] Deleted ${upload.uniqueId}`);
    }
  } catch (error) {
    console.error('[Cleanup Job Failed]', error);
  }
};

// Start the Cron Job
const startCleanupJob = () => {
  // Run every minute: '*/1 * * * *'
  cron.schedule('*/1 * * * *', cleanupExpiredFiles);
  console.log('[System] Background Cleanup Job Scheduled (Every 1 min)');
};

module.exports = { startCleanupJob };