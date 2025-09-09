# Benz Healthcare Catalog - MERN Stack Application

A comprehensive healthcare catalog application built with the MERN stack (MongoDB, Express.js, React, Node.js) for managing healthcare services, products, and accreditations.

## 🏗️ Project Structure

```
benz_catalog/
├── backend/                 # Node.js/Express.js API server
│   ├── config/             # Database and server configuration
│   ├── controllers/        # API route controllers
│   ├── middleware/         # Custom middleware functions
│   ├── models/             # MongoDB/Mongoose data models
│   ├── routes/             # API route definitions
│   ├── uploads/            # File upload storage
│   ├── .env               # Environment variables (not in repo)
│   ├── .gitignore         # Backend-specific Git ignore rules
│   ├── package.json       # Backend dependencies
│   └── server.js          # Main server entry point
├── frontend/               # React.js client application
│   ├── public/            # Static assets
│   ├── src/               # React source code
│   │   ├── components/    # Reusable React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service functions
│   │   ├── styles/        # CSS stylesheets
│   │   ├── App.js         # Main App component
│   │   └── index.js       # React entry point
│   ├── .gitignore         # Frontend-specific Git ignore rules
│   └── package.json       # Frontend dependencies
├── .gitignore             # Project-wide Git ignore rules
└── README.md              # This documentation file
```

## 🚀 Features

- **Healthcare Catalog Management**: Browse and manage healthcare services and products
- **User Authentication**: Secure login and registration system
- **Accreditation System**: Manage healthcare accreditations and certifications
- **Responsive Design**: Mobile-friendly user interface
- **File Upload**: Support for document and image uploads
- **RESTful API**: Well-structured backend API endpoints
- **MongoDB Integration**: Robust data storage and retrieval

## 🛠️ Technology Stack

### Backend
- **Node.js**: JavaScript runtime environment
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Token authentication
- **Multer**: File upload handling
- **CORS**: Cross-origin resource sharing
- **bcryptjs**: Password hashing

### Frontend
- **React.js**: User interface library
- **React Router**: Client-side routing
- **Axios**: HTTP client for API requests
- **CSS3**: Styling and responsive design

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14.0.0 or higher)
- **npm** (v6.0.0 or higher)
- **MongoDB** (v4.0.0 or higher)
- **Git** (for version control)

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/pharmagp/benzzhealthcare.git
cd benzzhealthcare
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment variables file
cp .env.example .env

# Edit .env file with your configuration
# Required variables:
# MONGODB_URI=mongodb://localhost:27017/benz_healthcare
# JWT_SECRET=your_jwt_secret_key
# PORT=4001
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install
```

### 4. Database Setup

Ensure MongoDB is running on your system:

```bash
# Start MongoDB service (varies by OS)
# Windows: net start MongoDB
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

## 🚀 Running the Application

### Development Mode

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```
   The backend server will start on `http://localhost:4001`

2. **Start the Frontend Development Server**:
   ```bash
   cd frontend
   npm start
   ```
   The frontend will start on `http://localhost:3006`

3. **Access the Application**:
   Open your browser and navigate to `http://localhost:3006`

### Production Mode

1. **Build the Frontend**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Start the Backend in Production**:
   ```bash
   cd backend
   npm start
   ```

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/benz_healthcare

# Server Configuration
PORT=4001
NODE_ENV=development

# Authentication
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3006
```

### Frontend Configuration

The frontend is configured to connect to the backend API. Update the API base URL in `src/services/api.js` if needed:

```javascript
const API_BASE_URL = 'http://localhost:4001/api';
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Healthcare Catalog Endpoints
- `GET /api/catalog` - Get all catalog items
- `POST /api/catalog` - Create new catalog item
- `PUT /api/catalog/:id` - Update catalog item
- `DELETE /api/catalog/:id` - Delete catalog item

### Accreditation Endpoints
- `GET /api/accreditation` - Get all accreditations
- `POST /api/accreditation` - Create new accreditation
- `PUT /api/accreditation/:id` - Update accreditation
- `DELETE /api/accreditation/:id` - Delete accreditation

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📦 Deployment

### Using Docker (Recommended)

1. **Build Docker Images**:
   ```bash
   # Backend
   cd backend
   docker build -t benz-healthcare-backend .
   
   # Frontend
   cd ../frontend
   docker build -t benz-healthcare-frontend .
   ```

2. **Run with Docker Compose**:
   ```bash
   docker-compose up -d
   ```

### Manual Deployment

1. **Deploy Backend** (Node.js hosting service):
   - Upload backend files to your server
   - Install dependencies: `npm install --production`
   - Set environment variables
   - Start the application: `npm start`

2. **Deploy Frontend** (Static hosting service):
   - Build the application: `npm run build`
   - Upload the `build` folder to your static hosting service

### Environment-Specific Configurations

- **Development**: Use `npm run dev` for hot reloading
- **Staging**: Set `NODE_ENV=staging` and appropriate database URLs
- **Production**: Set `NODE_ENV=production` and secure environment variables

## 🔒 Security Considerations

- Always use HTTPS in production
- Keep JWT secrets secure and rotate regularly
- Validate and sanitize all user inputs
- Implement rate limiting for API endpoints
- Use environment variables for sensitive configuration
- Regularly update dependencies to patch security vulnerabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions, please contact:
- Email: support@benzzhealthcare.com
- GitHub Issues: [Create an issue](https://github.com/pharmagp/benzzhealthcare/issues)

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
- **v1.1.0** - Added accreditation management system
- **v1.2.0** - Enhanced UI/UX and performance improvements

---

**Built with ❤️ by the Benz Healthcare Team**
