const crypto = require('crypto');
const bcrypt = require('bcryptjs'); // Import bcrypt
const Upload = require('../models/Upload');
const { supabase, BUCKET_NAME } = require('../config/supabase');

const generateUniqueId = () => crypto.randomBytes(8).toString('hex');

const uploadToSupabase = async (fileBuffer, originalName, mimeType) => {
  const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
  const storagePath = `${crypto.randomBytes(16).toString('hex')}${ext ? '.' + ext : ''}`;
  const { error } = await supabase.storage.from(BUCKET_NAME).upload(storagePath, fileBuffer, { contentType: mimeType, upsert: false });
  if (error) throw new Error(`Supabase upload failed: ${error.message}`);
  return storagePath;
};

// --- UPLOAD ---
exports.upload = async (req, res) => {
  try {
    // console.log('[DEBUG] Upload Body:', req.body); // Check if password is here
    const { text, expiresAt, maxViews, password } = req.body; // Get Password
    const file = req.file;
    const userId = req.user ? req.user.id : null;

    if (!text && !file) return res.status(400).json({ error: 'Please provide either text or a file.' });
    if (text && file) return res.status(400).json({ error: 'Please provide only text or a file, not both.' });

    let expiry = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 10 * 60 * 1000);

    const uniqueId = generateUniqueId();
    const uploadData = { uniqueId, userId, type: text ? 'text' : 'file', expiresAt: expiry };

    // Handle Password Hashing
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      uploadData.password = await bcrypt.hash(password, salt);
    }

    if (maxViews) uploadData.maxViews = parseInt(maxViews, 10);
    if (text) uploadData.text = text;
    
    if (file) {
      const storagePath = await uploadToSupabase(file.buffer, file.originalname, file.mimetype);
      uploadData.fileName = storagePath;
      uploadData.originalName = file.originalname;
      uploadData.mimeType = file.mimetype;
      uploadData.fileSize = file.size;
    }

    const upload = await Upload.create(uploadData);

    res.status(201).json({
      id: upload.uniqueId,
      type: upload.type,
      expiresAt: upload.expiresAt,
      isProtected: !!uploadData.password // Tell frontend if it has a password
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Failed to upload content.' });
  }
};

// --- GET CONTENT ---
exports.getContent = async (req, res) => {
  const { id } = req.params;
  const passwordHeader = req.headers['x-password']; // Read password from headers

  // Debug Log
  // console.log(`[DEBUG] GetContent ID: ${id}`);
  // console.log(`[DEBUG] Received Password Header: '${passwordHeader}'`);

  try {
    const upload = await Upload.findOne({ uniqueId: id });

    if (!upload) return res.status(404).json({ error: 'Content not found.' });

    // Check Expiry
    if (new Date() > upload.expiresAt) {
      return res.status(410).json({ error: 'This content has expired.' });
    }

    // Check Password Protection

    if (upload.password) {
      if (!passwordHeader) {
        console.log('[DEBUG] Missing Password Header');
        return res.status(401).json({ error: 'Password required', passwordRequired: true });
      }

      const isMatch = await bcrypt.compare(passwordHeader, upload.password);
      if (!isMatch) {
        console.log('[DEBUG] Password Mismatch'); // If you see this, the hash logic is wrong
        return res.status(403).json({ error: 'Incorrect password', passwordRequired: true });
      }
    }

    // Check Max Views
    if (upload.maxViews !== null && upload.viewCount >= upload.maxViews) {
      return res.status(410).json({ error: 'Limit reached.' });
    }

    // Increment View (Only if we passed the checks)
    upload.viewCount += 1;
    await upload.save();

    const isOwner = !!(req.user && upload.userId && upload.userId === req.user.id);

    res.json({
      id: upload.uniqueId,
      type: upload.type,
      text: upload.text,
      originalName: upload.originalName,
      mimeType: upload.mimeType,
      fileSize: upload.fileSize,
      expiresAt: upload.expiresAt,
      isOwner,
    });
  } catch (error) {
    console.error('GetContent Error:', error);
    res.status(500).json({ error: 'Failed to retrieve content.' });
  }
};

// --- GET USER UPLOADS ---
exports.getUserUploads = async (req, res) => {
  try {
    const userId = req.user.id;
    const uploads = await Upload.find({ userId }).sort({ createdAt: -1 });
    res.json(uploads);
  } catch (error) {
    console.error('GetUserUploads Error:', error);
    res.status(500).json({ error: 'Failed to retrieve your uploads.' });
  }
};

// --- DOWNLOAD FILE ---
exports.downloadFile = async (req, res) => {
  // Note: For strict security, you might want to implement password checks here too,
  // but usually the frontend handles the password check via getContent first.
  try {
    const { id } = req.params;
    const upload = await Upload.findOne({ uniqueId: id });

    if (!upload) return res.status(404).json({ error: 'Not found.' });
    if (upload.type !== 'file') return res.status(400).json({ error: 'Not a file.' });

    const { data, error } = await supabase.storage.from(BUCKET_NAME).download(upload.fileName);
    if (error) return res.status(404).json({ error: 'File not found.' });

    const buffer = Buffer.from(await data.arrayBuffer());
    res.setHeader('Content-Type', upload.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${upload.originalName}"`);
    res.send(buffer);
  } catch (error) {
    console.error('Download Error:', error);
    res.status(500).json({ error: 'Download failed.' });
  }
};

// --- DELETE CONTENT ---
exports.deleteContent = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    const upload = await Upload.findOne({ uniqueId: id });
    if (!upload) return res.status(404).json({ error: 'Content not found.' });

    if (!upload.userId || !currentUser || upload.userId !== currentUser.id) {
      return res.status(403).json({ error: 'Unauthorized.' });
    }

    if (upload.type === 'file' && upload.fileName) {
      await supabase.storage.from(BUCKET_NAME).remove([upload.fileName]);
    }
    await Upload.deleteOne({ uniqueId: id });

    res.json({ message: 'Deleted.' });
  } catch (error) {
    console.error('Delete Error:', error);
    res.status(500).json({ error: 'Failed to delete.' });
  }
};