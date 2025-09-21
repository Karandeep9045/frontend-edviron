# Frontend Environment Setup

## 🔧 Environment Variables Configuration

The frontend uses Vite's environment variable system. All environment variables must be prefixed with `VITE_` to be accessible in the browser.

### 📝 Create .env File

Create a `.env` file in the frontend root directory:

```bash
# Navigate to frontend directory
cd frontend

# Create .env file
touch .env
```

### 📋 Environment Variables

Add these variables to your `.env` file:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000

# Application Configuration
VITE_APP_NAME=School Payments Dashboard
VITE_APP_VERSION=1.0.0

# Development Configuration
VITE_NODE_ENV=development

# Optional: Enable debug mode
VITE_DEBUG=true
```

### 🔄 Environment-Specific Configurations

#### Development (.env.development)

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_DEBUG=true
VITE_NODE_ENV=development
```

#### Production (.env.production)

```env
VITE_API_BASE_URL=https://your-api-domain.com
VITE_DEBUG=false
VITE_NODE_ENV=production
```

### 🎯 How Variables Are Used

#### API Configuration

- `VITE_API_BASE_URL`: Base URL for all API calls
- Used in `src/services/api.js`
- Defaults to `http://localhost:3000`

#### Application Configuration

- `VITE_APP_NAME`: Application title (shown in navbar and browser tab)
- `VITE_APP_VERSION`: Application version
- Used in `src/config/env.js`

#### Debug Configuration

- `VITE_DEBUG`: Enables console logging and debug features
- `VITE_NODE_ENV`: Environment mode

### 📁 File Structure

```
frontend/
├── .env                    # Main environment file (create this)
├── .env.example           # Example environment file (optional)
├── .env.development       # Development-specific (optional)
├── .env.production        # Production-specific (optional)
├── src/
│   ├── config/
│   │   └── env.js         # Environment configuration
│   └── services/
│       └── api.js         # API service using env vars
└── ENV-SETUP.md          # This file
```

### 🚀 Usage Examples

#### In JavaScript Files

```javascript
// Import the config
import { config } from "../config/env.js";

// Use environment variables
console.log("API URL:", config.API_BASE_URL);
console.log("App Name:", config.APP_NAME);
console.log("Debug Mode:", config.DEBUG);
```

#### Direct Access (less recommended)

```javascript
// Direct access to Vite env vars
const apiUrl = import.meta.env.VITE_API_BASE_URL;
const appName = import.meta.env.VITE_APP_NAME;
```

### ⚠️ Important Notes

1. **Prefix Required**: All variables must start with `VITE_`
2. **Public Variables**: All `VITE_` variables are exposed to the browser
3. **No Secrets**: Don't put sensitive data in frontend env vars
4. **Restart Required**: Restart dev server after changing env vars
5. **Build Time**: Variables are replaced at build time, not runtime

### 🔒 Security Considerations

- ❌ **Don't store secrets** (API keys, passwords) in frontend env vars
- ❌ **Don't store sensitive data** that shouldn't be public
- ✅ **Only store public configuration** (API URLs, app names, feature flags)
- ✅ **Use backend environment variables** for sensitive data

### 🧪 Testing Configuration

To verify your environment setup:

1. **Start the development server**:

   ```bash
   npm run dev
   ```

2. **Check browser console** for the configuration log:

   ```
   🔧 Frontend Configuration: {
     API_BASE_URL: "http://localhost:3000",
     APP_NAME: "School Payments Dashboard",
     DEBUG: true,
     ...
   }
   ```

3. **Verify API calls** go to the correct URL in Network tab

### 🔄 Changing Environment Variables

1. **Update .env file** with new values
2. **Restart development server**:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```
3. **Verify changes** in browser console

### 📦 Build Configuration

For production builds:

```bash
# Build with production env vars
npm run build

# Preview production build
npm run preview
```

### 🐛 Troubleshooting

#### Variables Not Loading

- ✅ Check variable names start with `VITE_`
- ✅ Restart development server
- ✅ Check `.env` file is in frontend root
- ✅ Verify no syntax errors in `.env` file

#### API Calls Failing

- ✅ Check `VITE_API_BASE_URL` is correct
- ✅ Verify backend is running on specified URL
- ✅ Check CORS configuration in backend

#### App Name Not Updating

- ✅ Check `VITE_APP_NAME` in `.env`
- ✅ Restart development server
- ✅ Hard refresh browser (Ctrl+Shift+R)

---

## 🎉 Quick Setup

```bash
# 1. Create .env file
echo "VITE_API_BASE_URL=http://localhost:3000
VITE_APP_NAME=School Payments Dashboard
VITE_APP_VERSION=1.0.0
VITE_DEBUG=true" > .env

# 2. Start development server
npm run dev

# 3. Check console for configuration log
```

Your frontend environment is now configured! 🚀

