# Watching The Vote — Backend API Server

High-performance, lightweight REST API server powering dynamic election content, reports, press releases, real-time election-day incident updates, and multimedia uploads for Yiaga Africa's Watching The Vote platform.

## Architecture

- **Runtime**: Node.js (ES modules, zero extra external dependencies required)
- **Data Persistence**: Atomic JSON datastore (`backend/data/store.json`)
- **File Storage**: Upload directory (`backend/uploads/`) with static serving and MIME-type handling
- **API Format**: RESTful JSON endpoints with complete CORS support

## Getting Started

### Development Mode (auto-restart on changes)
```sh
npm run dev
# or from project root:
npm run dev:backend
```

### Production Mode
```sh
npm start
# or from project root:
npm run start:backend
```

Default port is `5001`. You can configure a custom port via the `PORT` environment variable:
```sh
PORT=8080 npm start
```

## API Endpoints

### System & Overview
- `GET /api/health` — Service health check
- `GET /api/stats` — Overall statistics and entity counters
- `PUT /api/stats` — Update headline statistics

### Elections
- `GET /api/elections` — List all elections (upcoming, planning, completed)
- `POST /api/elections` — Add new election
- `PUT /api/elections/:slug` — Update election details
- `DELETE /api/elections/:slug` — Delete election

### Reports & Publications
- `GET /api/reports` — List all published reports
- `POST /api/reports` — Add new report with metadata and file download URL
- `DELETE /api/reports/:id` — Delete report

### News & Press Releases
- `GET /api/news` — List all articles and statements
- `POST /api/news` — Publish new press release or analysis
- `DELETE /api/news/:slug` — Delete article

### Critical Incidents Feed
- `GET /api/incidents` — Real-time election-day incident logs
- `POST /api/incidents` — Log new incident from field observers
- `DELETE /api/incidents/:id` — Resolve or remove incident

### Multimedia & Media Assets
- `GET /api/media` — List situation room and field media items
- `POST /api/media` — Add photo or infographic metadata
- `DELETE /api/media/:id` — Delete media item

### File Uploads
- `POST /api/upload` — Upload PDF documents, spreadsheets, or images (multipart or binary)
- `GET /api/uploads` — List all uploaded files
- `GET /uploads/:filename` — Static download / preview of uploaded files
