// Environment configuration
export const config = {
    // API Configuration
    API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',

    // Application Configuration
    APP_NAME: import.meta.env.VITE_APP_NAME || 'School Payments Dashboard',
    APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',

    // Environment
    NODE_ENV: import.meta.env.VITE_NODE_ENV || import.meta.env.MODE || 'development',

    // Debug mode
    DEBUG: import.meta.env.VITE_DEBUG === 'true' || import.meta.env.MODE === 'development',

    // Development helpers
    IS_DEVELOPMENT: import.meta.env.MODE === 'development',
    IS_PRODUCTION: import.meta.env.MODE === 'production',
};

// Log configuration in development
if (config.DEBUG) {
    console.log('🔧 Frontend Configuration:', config);
}

