import React from 'react';

const Input = ({
    label,
    error,
    className = '',
    required = false,
    ...props
}) => {
    const inputClasses = `
    w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm 
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
    dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400
    ${error ? 'border-red-500 focus:ring-red-500' : ''}
    ${className}
  `;

    return (
        <div className="space-y-1">
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            <input
                className={inputClasses}
                {...props}
            />
            {error && (
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}
        </div>
    );
};

export default Input;
