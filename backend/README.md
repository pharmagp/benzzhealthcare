# Benz Healthcare Backend API

Node.js/Express.js backend server for the Benz Healthcare Catalog application.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (v4.0+)
- npm or yarn

### Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Setup**:
   Create a `.env` file in the backend root directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/benz_healthcare
   JWT_SECRET=your_super_secret_jwt_key
   PORT=4001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3006
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Server will start on `http://localhost:4001`

4. **Start Production Server**:
   ```bash
   npm start
   ```

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js         # MongoDB connection configuration
├── controllers/
│   ├── authController.js   # Authentication logic
│   ├── catalogController.js # Catalog management
│   └── accreditationController.js # Accreditation management
├── middleware/
│   ├── auth.js            # JWT authentication middleware
│   └── upload.js          # File upload middleware
├── models/
│   ├── User.js            # User data model
│   ├── Catalog.js         # Catalog item model
│   └── Accreditation.js   # Accreditation model
├── routes/
│   ├── auth.js            # Authentication routes
│   ├── catalog.js         # Catalog routes
│   └── accreditation.js   # Accreditation routes
├── uploads/               # File upload storage
├── .env                   # Environment variables (create this)
├── .gitignore            # Git ignore rules
├── package.json          # Dependencies and scripts
└── server.js             # Main server entry point
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)

### Catalog Management
- `GET /api/catalog` - Get all catalog items
- `GET /api/catalog/:id` - Get specific catalog item
- `POST /api/catalog` - Create new catalog item (protected)
- `PUT /api/catalog/:id` - Update catalog item (protected)
- `DELETE /api/catalog/:id` - Delete catalog item (protected)

### Accreditation Management
- `GET /api/accreditation` - Get all accreditations
- `GET /api/accreditation/:id` - Get specific accreditation
- `POST /api/accreditation` - Create new accreditation (protected)
- `PUT /api/accreditation/:id` - Update accreditation (protected)
- `DELETE /api/accreditation/:id` - Delete accreditation (protected)

### Health Check
- `GET /health` - Server health status

## 🗄️ Database Models

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (default: 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

### Catalog Model
```javascript
{
  title: String (required),
  description: String,
  category: String,
  price: Number,
  image: String,
  availability: Boolean,
  createdBy: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

### Accreditation Model
```javascript
{
  name: String (required),
  description: String,
  issuer: String,
  validFrom: Date,
  validTo: Date,
  certificate: String,
  status: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. **Register/Login**: Returns JWT token
2. **Protected Routes**: Include token in Authorization header:
   ```
   Authorization: Bearer <your_jwt_token>
   ```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/benz_healthcare` |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `PORT` | Server port | `4001` |
| `NODE_ENV` | Environment mode | `development` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3006` |

## 🚀 Deployment

### Production Environment

1. **Set Environment Variables**:
   ```bash
   export NODE_ENV=production
   export MONGODB_URI=mongodb://your-production-db
   export JWT_SECRET=your-production-secret
   export PORT=4001
   ```

2. **Install Production Dependencies**:
   ```bash
   npm install --production
   ```

3. **Start Server**:
   ```bash
   npm start
   ```

### Docker Deployment

1. **Build Image**:
   ```bash
   docker build -t benz-healthcare-backend .
   ```

2. **Run Container**:
   ```bash
   docker run -p 4001:4001 \
     -e MONGODB_URI=mongodb://mongo:27017/benz_healthcare \
     -e JWT_SECRET=your_secret \
     benz-healthcare-backend
   ```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### API Testing with curl

**Register User**:
```bash
curl -X POST http://localhost:4001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

**Login**:
```bash
curl -X POST http://localhost:4001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🔧 Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run lint` - Run ESLint

### Adding New Routes

1. Create controller in `controllers/`
2. Create route file in `routes/`
3. Add route to `server.js`

### Database Connection

The application automatically connects to MongoDB on startup. Connection status is logged to the console.

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**:
   ```bash
   # Find process using port 4001
   netstat -ano | findstr :4001
   # Kill the process
   taskkill /PID <process_id> /F
   ```

2. **MongoDB Connection Failed**:
   - Ensure MongoDB is running
   - Check MONGODB_URI in .env file
   - Verify network connectivity

3. **JWT Token Issues**:
   - Ensure JWT_SECRET is set in .env
   - Check token format in Authorization header
   - Verify token hasn't expired

## 📊 Monitoring

### Health Check
Access `http://localhost:4001/health` to verify server status.

### Logs
Server logs include:
- Request/Response information
- Database connection status
- Error messages and stack traces

## 🔒 Security

- Passwords are hashed using bcryptjs
- JWT tokens for authentication
- CORS configured for frontend domain
- Input validation and sanitization
- Rate limiting (recommended for production)

---

**For more information, see the main project README.md**