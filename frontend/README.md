# Benz Healthcare Frontend

React.js frontend application for the Benz Healthcare Catalog system.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- npm or yarn
- Backend API server running on port 4001

### Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm start
   ```
   Application will start on `http://localhost:3006`

3. **Build for Production**:
   ```bash
   npm run build
   ```

## 📁 Project Structure

```
frontend/
├── public/
│   ├── index.html          # Main HTML template
│   ├── favicon.ico         # Application favicon
│   └── manifest.json       # PWA manifest
├── src/
│   ├── components/         # Reusable React components
│   │   ├── Navbar.js       # Navigation component
│   │   ├── Footer.js       # Footer component
│   │   └── LoadingSpinner.js # Loading indicator
│   ├── pages/              # Page components
│   │   ├── Home.js         # Homepage
│   │   ├── Login.js        # Login page
│   │   ├── Register.js     # Registration page
│   │   ├── Catalog.js      # Catalog listing
│   │   ├── Accreditation.js # Accreditation management
│   │   └── Profile.js      # User profile
│   ├── services/           # API service functions
│   │   ├── api.js          # API configuration
│   │   ├── authService.js  # Authentication services
│   │   ├── catalogService.js # Catalog API calls
│   │   └── accreditationService.js # Accreditation API calls
│   ├── styles/             # CSS stylesheets
│   │   ├── App.css         # Main application styles
│   │   ├── Navbar.css      # Navigation styles
│   │   └── components/     # Component-specific styles
│   ├── utils/              # Utility functions
│   │   ├── auth.js         # Authentication helpers
│   │   └── constants.js    # Application constants
│   ├── App.js              # Main App component
│   ├── App.css             # App-specific styles
│   └── index.js            # React entry point
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies and scripts
└── README.md               # This documentation
```

## 🎨 Features

### Core Functionality
- **User Authentication**: Login and registration system
- **Healthcare Catalog**: Browse and manage healthcare services
- **Accreditation Management**: View and manage certifications
- **Responsive Design**: Mobile-friendly interface
- **Real-time Updates**: Dynamic content loading

### User Interface
- Clean and modern design
- Intuitive navigation
- Form validation and error handling
- Loading states and feedback
- Responsive grid layouts

## 🔧 Configuration

### API Configuration

Update the API base URL in `src/services/api.js`:

```javascript
// Development
const API_BASE_URL = 'http://localhost:4001/api';

// Production
const API_BASE_URL = 'https://your-backend-domain.com/api';
```

### Environment Variables

Create a `.env` file in the frontend root (optional):

```env
REACT_APP_API_URL=http://localhost:4001/api
REACT_APP_APP_NAME=Benz Healthcare
REACT_APP_VERSION=1.0.0
```

## 🛠️ Available Scripts

### Development
```bash
npm start          # Start development server
npm test           # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint issues
```

### Production
```bash
npm run build      # Build for production
npm run serve      # Serve production build locally
npm run analyze    # Analyze bundle size
```

## 📱 Components Overview

### Core Components

#### App.js
- Main application component
- Routing configuration
- Global state management
- Authentication context

#### Navbar.js
- Navigation menu
- User authentication status
- Responsive mobile menu
- Route highlighting

#### Pages

**Home.js**
- Landing page
- Feature highlights
- Call-to-action sections

**Login.js**
- User authentication form
- Form validation
- Error handling
- Redirect after login

**Register.js**
- User registration form
- Password confirmation
- Terms and conditions

**Catalog.js**
- Healthcare service listings
- Search and filter functionality
- Pagination
- Item details modal

**Accreditation.js**
- Certification management
- Document upload
- Status tracking
- Expiration alerts

### Services

#### authService.js
```javascript
// Authentication functions
login(email, password)
register(userData)
logout()
getCurrentUser()
isAuthenticated()
```

#### catalogService.js
```javascript
// Catalog management
getAllItems()
getItemById(id)
createItem(itemData)
updateItem(id, itemData)
deleteItem(id)
```

#### accreditationService.js
```javascript
// Accreditation management
getAccreditations()
createAccreditation(data)
updateAccreditation(id, data)
deleteAccreditation(id)
```

## 🎨 Styling

### CSS Architecture
- Component-based styling
- Responsive design principles
- CSS Grid and Flexbox layouts
- Mobile-first approach

### Design System
- Consistent color palette
- Typography scale
- Spacing system
- Component variants

### Responsive Breakpoints
```css
/* Mobile */
@media (max-width: 768px) { ... }

/* Tablet */
@media (min-width: 769px) and (max-width: 1024px) { ... }

/* Desktop */
@media (min-width: 1025px) { ... }
```

## 🚀 Deployment

### Static Hosting (Recommended)

1. **Build the Application**:
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**:
   ```bash
   # Install Netlify CLI
   npm install -g netlify-cli
   
   # Deploy
   netlify deploy --prod --dir=build
   ```

3. **Deploy to Vercel**:
   ```bash
   # Install Vercel CLI
   npm install -g vercel
   
   # Deploy
   vercel --prod
   ```

### Traditional Web Server

1. **Build the Application**:
   ```bash
   npm run build
   ```

2. **Upload Build Folder**:
   - Upload the contents of the `build/` folder to your web server
   - Configure server to serve `index.html` for all routes

### Docker Deployment

1. **Create Dockerfile**:
   ```dockerfile
   FROM node:16-alpine as build
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --only=production
   COPY . .
   RUN npm run build
   
   FROM nginx:alpine
   COPY --from=build /app/build /usr/share/nginx/html
   COPY nginx.conf /etc/nginx/nginx.conf
   EXPOSE 80
   CMD ["nginx", "-g", "daemon off;"]
   ```

2. **Build and Run**:
   ```bash
   docker build -t benz-healthcare-frontend .
   docker run -p 80:80 benz-healthcare-frontend
   ```

## 🧪 Testing

### Unit Tests
```bash
npm test                    # Run tests
npm run test:coverage      # Run with coverage
npm run test:watch         # Watch mode
```

### E2E Testing
```bash
npm run test:e2e           # Run end-to-end tests
```

### Testing Structure
```
src/
├── __tests__/             # Test files
│   ├── components/        # Component tests
│   ├── pages/            # Page tests
│   └── services/         # Service tests
└── setupTests.js         # Test configuration
```

## 🔧 Development Guidelines

### Code Style
- Use functional components with hooks
- Follow React best practices
- Implement proper error boundaries
- Use PropTypes for type checking

### State Management
- Use React Context for global state
- Local state for component-specific data
- Custom hooks for reusable logic

### Performance Optimization
- Code splitting with React.lazy()
- Memoization with React.memo()
- Optimize images and assets
- Bundle analysis and optimization

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Failed**:
   - Check backend server is running on port 4001
   - Verify API_BASE_URL in services/api.js
   - Check CORS configuration on backend

2. **Build Errors**:
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check for TypeScript errors
   - Verify all imports are correct

3. **Routing Issues**:
   - Ensure server is configured for SPA routing
   - Check React Router configuration
   - Verify route paths are correct

### Debug Mode

Enable debug logging:
```javascript
// In src/services/api.js
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  console.log('API Request:', config);
}
```

## 📊 Performance Monitoring

### Bundle Analysis
```bash
npm run analyze
```

### Lighthouse Audit
- Run Lighthouse in Chrome DevTools
- Focus on Performance, Accessibility, SEO
- Implement suggested improvements

## 🔒 Security

- Input validation and sanitization
- XSS protection
- CSRF token handling
- Secure authentication token storage
- Content Security Policy headers

---

**For backend API documentation, see `../backend/README.md`**
**For overall project setup, see `../README.md`**