import React, { useEffect } from 'react';
import { config } from '../../config/env.js';

const AppTitle = () => {
    useEffect(() => {
        // Update document title
        document.title = config.APP_NAME;
    }, []);

    return null; // This component doesn't render anything
};

export default AppTitle;

