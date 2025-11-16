# File Storage Service

A modern, full-stack file management system with support for hierarchical folders, file sharing, drag-and-drop uploads, and real-time search. Built with Next.js, NestJS, PostgreSQL, and Docker.

## Features

- ✅ **Authentication** - Secure JWT-based authentication
- ✅ **File Management** - Upload, download, rename, delete, and clone files
- ✅ **Folder Hierarchy** - Nested folders with breadcrumb navigation
- ✅ **Drag & Drop** - Upload files by dragging anywhere on the page
- ✅ **Drag to Reorder** - Reorder files and folders by dragging
- ✅ **File Preview** - Preview images, videos, audio, and PDFs
- ✅ **Search** - Real-time search across all files and folders
- ✅ **Public/Private** - Control file visibility with public/private toggle
- ✅ **Responsive UI** - Works on desktop, tablet, and mobile

## Prerequisites

Before you begin, ensure you have the following installed:

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Git**

## Installation

If you have any previous Docker containers, images, or volumes, clean them up first:
```bash
# Stop all running containers
docker stop $(docker ps -aq) 2>/dev/null || true

# Remove all containers
docker rm $(docker ps -aq) 2>/dev/null || true

# Remove all images
docker rmi $(docker images -q) 2>/dev/null || true

# Remove all volumes
docker volume rm $(docker volume ls -q) 2>/dev/null || true

# Remove all networks (except default ones)
docker network prune -f

# Clean up all unused data
docker system prune -a --volumes -f
```

**Note:** This will delete ALL Docker containers, images, and volumes on your system. Only run this if you're sure you want to start completely fresh.

## Installation & Setup

### 1. Clone the Repository
```bash
git clone ...
cd vReal
```

### 2. Environment Configuration

The project uses default environment variables that work out of the box. If you want to customize them:

**Backend** (`backend/.env` - optional):
```env
DB_HOST=db
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=file_service
DB_DATABASE=file_service
JWT_SECRET=supersecretkey
PORT=4000
```

**Frontend** (`frontend/.env` - optional):
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 3. Build and Start the Application
```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode (background)
docker-compose up --build -d
```

This will:
- Build the backend (NestJS) Docker image
- Build the frontend (Next.js) Docker image
- Start PostgreSQL database
- Run database migrations
- Start the backend API on `http://localhost:4000`
- Start the frontend on `http://localhost:3000`

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api
- **API Documentation**: http://localhost:4000/api-docs

### 5. Create Your First Account

1. Open http://localhost:3000
2. Click "Sign Up"
3. Enter your email and password
4. You'll be automatically logged in

## 🎯 Usage Guide

### Uploading Files

**Method 1: Drag & Drop**
- Drag files from your computer anywhere onto the page
- Files will upload to the current folder

**Method 2: Upload Button**
- Click the "Upload File" button
- Select files from your computer

### Managing Folders

- **Create Folder**: Click "New Folder" button
- **Navigate**: Click on any folder to open it
- **Go Back**: Click breadcrumb navigation at the top

### File Operations

Hover over any file or folder and click the three-dot menu (⋮):
- **View** - Preview images, videos, audio, PDFs
- **Download** - Download the file
- **Make Public/Private** - Toggle visibility
- **Clone** - Create a copy
- **Rename** - Change the name
- **Delete** - Remove permanently

### Reordering

- Drag and drop files or folders to reorder them
- Order is saved automatically

### Searching

- Type in the search bar to find files and folders
- Search works across all your files, even in nested folders
- Click "Clear" or empty the search to return to normal view

## 🏗️ Architecture
```
vReal/
├── frontend/          # Next.js 14 (App Router)
│   ├── src/
│   │   ├── app/       # Pages and layouts
│   │   ├── components/# React components
│   │   ├── store/     # Zustand state management
│   │   ├── lib/       # API calls and utilities
│   │   └── types/     # TypeScript types
│   └── package.json
│
├── backend/           # NestJS API
│   ├── src/
│   │   ├── auth/      # Authentication module
│   │   ├── files/     # File management module
│   │   ├── users/     # User module
│   │   └── migrations/# Database migrations
│   └── package.json
│
└── docker-compose.yml # Docker orchestration
```

## 🔧 Development Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop Services
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (deletes database data)
docker-compose down -v
```

### Database Access
```bash
# Access PostgreSQL shell
docker exec -it vreal_db psql -U postgres -d file_service

# Common queries
\dt                    # List tables
SELECT * FROM users;   # View users
SELECT * FROM files;   # View files
\q                     # Quit
```

### Backend Shell
```bash
# Access backend container
docker exec -it vreal_backend sh

# Run migrations
yarn migration:run

# Generate new migration
yarn migration:generate ./src/migrations/MigrationName
```

## 🔌 API Documentation

Once the application is running, access the interactive API documentation:

**Swagger UI**: http://localhost:4000/api-docs

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

#### Files
- `GET /api/files` - Get files in current folder
- `GET /api/files/search` - Search files
- `POST /api/files/upload` - Upload file
- `POST /api/files/folder` - Create folder
- `POST /api/files/:id/clone` - Clone file/folder
- `POST /api/files/reorder` - Reorder items
- `GET /api/files/:id` - Get file details
- `GET /api/files/:id/download` - Download file
- `PATCH /api/files/:id` - Update file/folder
- `DELETE /api/files/:id` - Delete file/folder

All file endpoints require JWT authentication via `Authorization: Bearer <token>` header.

## 🐛 Troubleshooting

### Port Already in Use

If ports 3000, 4000, or 5432 are already in use:
```bash
# Find what's using the port (Linux/Mac)
lsof -i :3000
lsof -i :4000
lsof -i :5432

# Find what's using the port (Windows)
netstat -ano | findstr :3000

# Kill the process or change ports in docker-compose.yml
```

### Migration Errors
```bash
# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up --build

# Or manually run migrations
docker exec -it vreal_backend yarn migration:run
```

### Frontend Build Errors
```bash
# Clear Next.js cache
docker-compose down
docker-compose up --build
```

## 📄 License

This project is licensed under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Support

If you encounter any issues or have questions, please create an issue on GitHub.