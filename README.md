# File Storage Service

A modern, full-stack file management system with support for hierarchical folders, file sharing, drag-and-drop uploads, and real-time search. Built with Next.js, NestJS, PostgreSQL, and Docker.

![Docker](https://img.shields.io/badge/Docker-Ready-blue)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![NestJS](https://img.shields.io/badge/NestJS-10-red)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Features

- ✅ **Authentication** - Secure JWT-based authentication
- ✅ **File Management** - Upload, download, rename, delete, and clone files
- ✅ **Folder Hierarchy** - Nested folders with breadcrumb navigation
- ✅ **Drag & Drop Upload** - Upload files by dragging anywhere on the page
- ✅ **Drag to Reorder** - Reorder files and folders by dragging
- ✅ **File Preview** - Preview images, videos, audio, and PDFs
- ✅ **Real-time Search** - Search across all files and folders instantly
- ✅ **Public/Private** - Control file visibility with public/private toggle
- ✅ **Responsive UI** - Works on desktop, tablet, and mobile

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)
- **Git**

### Installing Docker

#### Windows
1. Download [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/)
2. Run the installer and follow the setup wizard
3. Restart your computer
4. Verify installation: `docker --version` and `docker-compose --version`

#### macOS
1. Download [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop/)
2. Open the downloaded .dmg file and drag Docker to Applications
3. Launch Docker from Applications
4. Verify installation: `docker --version` and `docker-compose --version`

#### Linux (Ubuntu/Debian)
```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt-get update
sudo apt-get install docker-compose-plugin

# Add your user to docker group (optional, avoids using sudo)
sudo usermod -aG docker $USER
newgrp docker

# Verify installation
docker --version
docker compose version
```

## 🛠️ Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/Raplexot/file-storage-service.git
cd file-storage-service
```

### 2. Start the Application

**Option 1: Using the convenience script**
```bash
# Make the script executable (first time only)
chmod +x start.sh

# Start everything
./start.sh
```

**Option 2: Using Docker Compose directly**
```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode (background)
docker-compose up --build -d
```

**Note:** On Linux, you may need to use `sudo`:
```bash
sudo docker-compose up --build
```

### 3. Access the Application

That's it! 🎉 Your application is now running:

- 🌐 **Frontend**: http://localhost:3000
- 🔌 **Backend API**: http://localhost:4000/api
- 📚 **API Documentation**: http://localhost:4000/api-docs

### 4. Create Your First Account

1. Open http://localhost:3000
2. Click **"Sign Up"**
3. Enter your email and password
4. You'll be automatically logged in and ready to go!

## 🧹 Clean Installation (Starting Fresh)

If you want to completely clean your Docker environment and start fresh:
```bash
# Make the cleanup script executable (first time only)
chmod +x clean-docker.sh

# Run the cleanup
./clean-docker.sh

# Then start fresh
./start.sh
```

**Warning:** This will delete ALL Docker containers, images, and volumes on your system. Only use if you want a completely fresh start.

## 🎯 Usage Guide

### Uploading Files

**Method 1: Drag & Drop** (Recommended)
- Simply drag files from your computer anywhere onto the page
- Drop to upload instantly to the current folder
- Works with multiple files at once

**Method 2: Upload Button**
- Click the **"Upload File"** button
- Select one or more files from your computer

### Managing Folders

- **Create Folder**: Click the **"New Folder"** button
- **Open Folder**: Click on any folder card to navigate into it
- **Navigate Back**: Use the breadcrumb navigation at the top
- **Go Home**: Click "Home" in the breadcrumbs

### File & Folder Operations

Hover over any file or folder and click the **three-dot menu (⋮)** to access:

- **👁️ View** - Preview images, videos, audio, and PDFs
- **⬇️ Download** - Download the file to your computer
- **🔒/🔓 Make Public/Private** - Toggle file visibility
- **📋 Clone** - Create a duplicate copy
- **✏️ Rename** - Change the name
- **🗑️ Delete** - Remove permanently (with confirmation)

### Reordering Files & Folders

- Drag and drop any file or folder to reorder
- The new order is saved automatically
- Reordering is disabled during search

### Searching

- Type in the search bar to find files and folders
- Search works across all files, even in nested folders
- Results update in real-time as you type
- Click **"Clear"** or empty the search to return to folder view

## 🏗️ Project Structure
```
file-storage-service/
├── frontend/              # Next.js 14 Frontend
│   ├── src/
│   │   ├── app/          # Next.js App Router pages
│   │   ├── components/   # React components
│   │   ├── store/        # Zustand state management
│   │   ├── lib/          # API calls and utilities
│   │   └── types/        # TypeScript types
│   ├── Dockerfile        # Frontend container config
│   └── package.json
│
├── backend/              # NestJS Backend API
│   ├── src/
│   │   ├── auth/         # Authentication module
│   │   ├── files/        # File management module
│   │   ├── users/        # User module
│   │   └── migrations/   # Database migrations
│   ├── uploads/          # File storage (Docker volume)
│   ├── Dockerfile        # Backend container config
│   ├── docker-entrypoint.sh
│   └── package.json
│
├── docker-compose.yml    # 🐳 Single command to run everything
├── README.md             # 📖 You are here!
├── start.sh              # 🚀 Quick start script
├── clean-docker.sh       # 🧹 Docker cleanup script
└── .gitignore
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
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Stop Services
```bash
# Stop all services (keeps data)
docker-compose down

# Stop and remove volumes (deletes all data including database)
docker-compose down -v
```

### Database Access
```bash
# Access PostgreSQL shell
docker exec -it vreal_db psql -U postgres -d file_service

# Common queries:
\dt                    # List all tables
\d users               # Describe users table
\d files               # Describe files table
SELECT * FROM users;   # View all users
SELECT * FROM files;   # View all files
\q                     # Quit
```

### Backend Shell Access
```bash
# Access backend container shell
docker exec -it vreal_backend sh

# Inside the container:
yarn migration:run              # Run migrations
yarn migration:generate ./src/migrations/MigrationName  # Generate migration
```

## 🔌 API Documentation

Interactive API documentation is available via Swagger UI once the application is running:

**📚 Swagger UI**: http://localhost:4000/api-docs

### Key API Endpoints

#### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user and get JWT token
- `GET /api/auth/me` - Get current authenticated user

#### Files & Folders
- `GET /api/files` - Get files and folders in current directory
- `GET /api/files/search?query=` - Search files and folders by name
- `POST /api/files/upload` - Upload a file (multipart/form-data)
- `POST /api/files/folder` - Create a new folder
- `POST /api/files/:id/clone` - Clone a file or folder
- `POST /api/files/reorder` - Reorder files and folders
- `GET /api/files/:id` - Get file or folder details
- `GET /api/files/:id/download` - Download a file
- `PATCH /api/files/:id` - Update file/folder (rename, toggle visibility)
- `DELETE /api/files/:id` - Delete file or folder

**Note:** All file endpoints require JWT authentication via `Authorization: Bearer <token>` header.

## ⚙️ Environment Configuration (Optional)

The application works out of the box with default settings. To customize:

### Backend Configuration

Create `backend/.env`:
```env
# Database
DB_HOST=db
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=file_service
DB_DATABASE=file_service

# JWT
JWT_SECRET=your-super-secret-key-change-in-production

# Server
PORT=4000
NODE_ENV=development

# CORS (optional)
CORS_ORIGIN=http://localhost:3000
```

### Frontend Configuration

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## 🐛 Troubleshooting

### Port Already in Use

If you see "port already in use" errors:
```bash
# Find what's using the port (Linux/Mac)
sudo lsof -i :3000
sudo lsof -i :4000
sudo lsof -i :5432

# Find what's using the port (Windows)
netstat -ano | findstr :3000

# Solution: Either kill the process or change ports in docker-compose.yml
```

### Container Name Conflicts

If you see "container name already in use":
```bash
# Remove conflicting containers
sudo docker rm -f vreal_db vreal_backend vreal_frontend

# Or use docker-compose to clean up
sudo docker-compose down

# Then restart
./start.sh
```

### Database Connection Issues
```bash
# Check if database container is running
docker ps | grep vreal_db

# View database logs
docker-compose logs db

# Restart database
docker-compose restart db
```

### Migration Errors
```bash
# Option 1: Reset database (⚠️ deletes all data)
docker-compose down -v
docker-compose up --build

# Option 2: Manually run migrations
docker exec -it vreal_backend yarn migration:run
```

### Permission Denied (Linux)

If you get permission denied errors:
```bash
# Add your user to docker group
sudo usermod -aG docker $USER

# Reload group membership
newgrp docker

# Or just use sudo
sudo docker-compose up --build
```

## 📝 Technologies Used

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety and better DX
- **Tailwind CSS** - Utility-first styling
- **Zustand** - Lightweight state management
- **React Dropzone** - Drag & drop file uploads
- **DnD Kit** - Drag and drop interactions
- **Axios** - HTTP client
- **js-cookie** - Cookie management

### Backend
- **NestJS** - Progressive Node.js framework
- **TypeORM** - SQL ORM with TypeScript support
- **PostgreSQL** - Relational database
- **Passport JWT** - JWT authentication
- **Swagger/OpenAPI** - API documentation
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **PostgreSQL 15** - Database server

## 🚢 Production Deployment Tips

For production deployment, consider:

1. **Security**
   - Change `JWT_SECRET` to a strong random string
   - Update database credentials
   - Set `NODE_ENV=production`
   - Enable HTTPS with SSL certificates

2. **Database**
   - Set `synchronize: false` in TypeORM config
   - Use migrations for all schema changes
   - Set up regular backups

3. **CORS**
   - Set specific frontend origin (not `*`)
   - Update `CORS_ORIGIN` in backend `.env`

4. **Performance**
   - Enable Next.js production build optimizations
   - Set up CDN for static assets
   - Use reverse proxy (nginx/traefik)
   - Implement rate limiting

5. **Monitoring**
   - Set up logging (Winston, Morgan)
   - Add health check endpoints
   - Monitor container resources

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 🙏 Support

If you encounter any issues or have questions:
- Create an issue on GitHub
- Check existing issues for solutions
- Review the troubleshooting section above

## ⭐ Show Your Support

If you found this project helpful, please consider giving it a star on GitHub!

---

Made with ❤️ using Next.js, NestJS, and Docker