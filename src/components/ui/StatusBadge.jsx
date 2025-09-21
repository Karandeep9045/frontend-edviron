import React from 'react';
import { getStatusColor } from '../../utils/helpers';

const StatusBadge = ({ status }) => {
    const colorClass = getStatusColor(status);

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
            {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown'}
        </span>
    );
};

export default StatusBadge;
