# LinkVault - Secure File & Text Sharing Application

LinkVault is a full-stack web application designed for secure, temporary file and text sharing. Inspired by tools like Pastebin and Google Drive, it allows users to upload content, generate unique shareable links, and set strict access controls such as password protection, expiration times, and one-time view limits.

------------------------------------------------------------------------

## Features

### Core Functionality

-   Dual Upload Modes: Support for both plain text (code snippets, notes) and file uploads (images, PDFs, documents).
-   Secure Link Generation: Generates unique, non-sequential URLs for every upload.
-   Auto-Expiration: Content automatically expires and is permanently deleted after a set duration (10m, 1h, 24h, 7d).
-   Access Control: Content is strictly accessible only via the generated link.

### Advanced Features

-   Password Protection: Optional encrypted password protection for sensitive links.
-   Burn After Reading: Single-view links that delete themselves immediately after being accessed.
-   View Limits: Custom maximum number of views before expiration.
-   User Dashboard: Login/Signup system to track and manage uploads.
-   Manual Deletion: Users can delete content instantly before expiry.
-   Background Cleanup: Cron job runs every minute to remove expired files from database and storage.

------------------------------------------------------------------------

## Tech Stack

### Frontend

-   Framework: React.js (Vite)
-   Styling: Tailwind CSS (Glassmorphism UI)
-   State Management: React Hooks
-   HTTP Client: Axios

### Backend

-   Runtime: Node.js
-   Framework: Express.js
-   Database: MongoDB (Metadata & Text storage)
-   Object Storage: Supabase Storage (File storage)
-   Scheduling: node-cron (Cleanup tasks)
-   Security: bcryptjs, cors, helmet

------------------------------------------------------------------------

## Project Structure

    linkvault/
    ├── backend/
    │   ├── config/
    │   │   ├── db.js              # MongoDB connection
    │   │   └── supabase.js        # Supabase client init
    │   ├── controllers/
    │   │   └── uploadController.js # Route handlers (upload, get, download, delete)
    |   |── middleware/
    │   │   └── auth.js
    │   ├── models/
    │   │   └── Upload.js          # Mongoose schema
    │   ├── routes/
    │   │   └── uploadRoutes.js    # Express router
    │   ├── utils/
    │   │   └── cleanup.js         # Cron jobs + cleanup logic
    │   ├── server.js              # Express app entry point
    │   ├── .env                   # Environment variables (not committed)
    │   └── package.json
    ├── frontend/
    │   ├── src/
    │   │   ├── components/
    │   │   │   ├── UploadForm.jsx  # Text/file upload form
    │   │   │   └── LinkDisplay.jsx # Shows the generated link after upload
    │   │   ├── pages/
    │   │   │   ├── Home.jsx        # Landing page
    │   │   │   ├── ViewContent.jsx # Content viewer (text display / file download)
    │   │   │   ├── Auth.jsx        # Login Page
    │   │   │   ├── Dashboard.jsx   # Dashboard Page
    │   │   │   └── NotFound.jsx    # 404 page
    │   │   ├── api.js             # Axios API client
    │   │   ├── App.jsx            # Router + layout
    │   │   ├── index.css          # Design
    │   │   └── main.jsx           # React entry point
    │   ├── package.json
    |   ├── .env
    │   └── vite.config.js
    ├── .gitignore
    └── README.md

------------------------------------------------------------------------

## Setup Instructions

### Prerequisites

-   Node.js (v18+)
-   MongoDB Atlas connection string
-   Supabase account (URL & Key)

------------------------------------------------------------------------

### 1. Clone Repository

``` bash
git clone https://github.com/yourusername/linkvault.git
cd linkvault
```

------------------------------------------------------------------------

### 2. Backend Setup

``` bash
cd backend
npm install
```

Create `.env` file in backend:

``` env
PORT=5000
MONGO_URI=your_mongodb_connection_string
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_BUCKET=uploads
```

Start server:

``` bash
npm run dev
```

Expected output:

    [System] Background Cleanup Job Scheduled

------------------------------------------------------------------------

### 3. Frontend Setup

``` bash
cd ../frontend
npm install
```

Create `.env` file in frontend:

``` env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_KEY=your_supabase_anon_key
```

Start frontend:

``` bash
npm run dev
```

------------------------------------------------------------------------

## API Overview

### Uploads

POST `/api/upload`\
Body: Multipart/Form-Data (file/text, password, expiresAt, maxViews)

Returns:

``` json
{ "id": "...", "type": "...", "expiresAt": "...", "isProtected": true }
```

### Content Retrieval

GET `/api/content/:id`\
Headers: `x-password` (optional)

Returns: File metadata or text content

Errors: - 404 Not found - 410 Expired - 401 Password required - 403 Wrong password

### User Management

GET `/api/my-uploads`\
Headers: `Authorization: Bearer <token>`

DELETE `/api/content/:id`\
Headers: `Authorization: Bearer <token>`\
Action: Permanently deletes item

------------------------------------------------------------------------

## Design Decisions

### Cron Job vs Middleware

Decision: Background cron job using node-cron\
Reason: Cron ensures expired files are always cleaned even with low traffic.

### Object Storage vs Database

Decision: Supabase Storage for files, MongoDB for metadata\
Reason: Storing large binary files in MongoDB degrades performance and increases cost.

### Graceful Expiry UX

Decision: Show expired items instead of hiding them\
Reason: Improves UX and confirms system worked correctly.

------------------------------------------------------------------------

## Architecture

### Upload Flow

User upload -\> Backend auth -\> Upload to Supabase -\> Hash password
-\> Save metadata in MongoDB -\> Return short ID

### Retrieval Flow

Request link -\> Validate expiry/views -\> Verify password (if
protected) -\> Return content

### Cleanup Flow

Cron job (every 1 min) -\> Find expired docs -\> Delete from Supabase
-\> Remove from MongoDB

------------------------------------------------------------------------

## Author
T Nani Nikhil