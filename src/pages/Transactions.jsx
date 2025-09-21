import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { transactionAPI } from '../services/api';
import { formatCurrency, formatDate, debounce, downloadFile } from '../utils/helpers';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StatusBadge from '../components/ui/StatusBadge';

const Transactions = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
    });

    // Filter states
    const [filters, setFilters] = useState({
        search: searchParams.get('search') || '',
        status: searchParams.getAll('status') || [],
        schoolIds: searchParams.getAll('schoolId') || [],
        startDate: searchParams.get('startDate') || '',
        endDate: searchParams.get('endDate') || '',
        sort: searchParams.get('sort') || 'payment_time',
        order: searchParams.get('order') || 'desc',
        page: parseInt(searchParams.get('page')) || 1,
        limit: parseInt(searchParams.get('limit')) || 10,
    });

    const statusOptions = [
        { value: 'success', label: 'Success' },
        { value: 'pending', label: 'Pending' },
        { value: 'failed', label: 'Failed' },
        { value: 'processing', label: 'Processing' },
    ];

    const sortOptions = [
        { value: 'payment_time', label: 'Payment Time' },
        { value: 'order_amount', label: 'Order Amount' },
        { value: 'transaction_amount', label: 'Transaction Amount' },
        { value: 'status', label: 'Status' },
        { value: 'gateway', label: 'Gateway' },
    ];

    // Debounced search function
    const debouncedLoadTransactions = useCallback(
        debounce(() => {
            loadTransactions();
        }, 500),
        [filters]
    );

    useEffect(() => {
        // Update URL params when filters change
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value && value !== '' && value.length > 0) {
                if (Array.isArray(value)) {
                    value.forEach(v => params.append(key, v));
                } else {
                    params.set(key, value.toString());
                }
            }
        });
        setSearchParams(params);

        debouncedLoadTransactions();
    }, [filters, setSearchParams, debouncedLoadTransactions]);

    const loadTransactions = async () => {
        setLoading(true);
        try {
            const params = {
                page: filters.page,
                limit: filters.limit,
                sort: filters.sort,
                order: filters.order,
            };

            if (filters.search) params.search = filters.search;
            if (filters.status.length > 0) params.status = filters.status;
            if (filters.schoolIds.length > 0) params.schoolId = filters.schoolIds;
            if (filters.startDate) params.startDate = filters.startDate;
            if (filters.endDate) params.endDate = filters.endDate;

            const response = await transactionAPI.getAllTransactions(params);
            setTransactions(response.data.data || []);
            setPagination({
                currentPage: response.data.currentPage || 1,
                totalPages: response.data.totalPages || 1,
                totalItems: response.data.totalItems || 0,
                itemsPerPage: response.data.itemsPerPage || 10,
            });
        } catch (error) {
            console.error('Failed to load transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: 1, // Reset to first page when filters change
        }));
    };

    const handleMultiSelectChange = (key, value) => {
        setFilters(prev => {
            const currentValues = prev[key] || [];
            const newValues = currentValues.includes(value)
                ? currentValues.filter(v => v !== value)
                : [...currentValues, value];

            return {
                ...prev,
                [key]: newValues,
                page: 1,
            };
        });
    };

    const handlePageChange = (page) => {
        setFilters(prev => ({
            ...prev,
            page,
        }));
    };

    const handleSort = (column) => {
        setFilters(prev => ({
            ...prev,
            sort: column,
            order: prev.sort === column && prev.order === 'asc' ? 'desc' : 'asc',
            page: 1,
        }));
    };

    const handleExport = async (format) => {
        setExporting(true);
        try {
            const params = {
                format,
                ...filters,
            };
            delete params.page;
            delete params.limit;

            const response = await transactionAPI.exportTransactions(params);
            const filename = `transactions_${new Date().toISOString().split('T')[0]}.${format}`;
            downloadFile(response.data, filename);
        } catch (error) {
            console.error('Failed to export transactions:', error);
            alert('Export failed. Please try again.');
        } finally {
            setExporting(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            search: '',
            status: [],
            schoolIds: [],
            startDate: '',
            endDate: '',
            sort: 'payment_time',
            order: 'desc',
            page: 1,
            limit: 10,
        });
    };

    const getSortIcon = (column) => {
        if (filters.sort !== column) {
            return (
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
            );
        }

        return filters.order === 'asc' ? (
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
        ) : (
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        All Transactions
                    </h1>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">
                        Manage and filter all payment transactions
                    </p>
                </div>
                <div className="flex space-x-2">
                    <Button
                        onClick={() => handleExport('json')}
                        loading={exporting}
                        variant="outline"
                        size="sm"
                    >
                        Export JSON
                    </Button>
                    <Button
                        onClick={() => handleExport('csv')}
                        loading={exporting}
                        variant="outline"
                        size="sm"
                    >
                        Export CSV
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                    <Input
                        label="Search"
                        placeholder="Search transactions..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                            Status
                        </label>
                        <div className="space-y-1">
                            {statusOptions.map(option => (
                                <label key={option.value} className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={filters.status.includes(option.value)}
                                        onChange={() => handleMultiSelectChange('status', option.value)}
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-200">
                                        {option.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <Input
                        label="Start Date"
                        type="date"
                        value={filters.startDate}
                        onChange={(e) => handleFilterChange('startDate', e.target.value)}
                    />

                    <Input
                        label="End Date"
                        type="date"
                        value={filters.endDate}
                        onChange={(e) => handleFilterChange('endDate', e.target.value)}
                    />
                </div>

                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <Select
                            label="Sort by"
                            options={sortOptions}
                            value={filters.sort}
                            onChange={(e) => handleFilterChange('sort', e.target.value)}
                        />
                        <Select
                            label="Order"
                            options={[
                                { value: 'asc', label: 'Ascending' },
                                { value: 'desc', label: 'Descending' },
                            ]}
                            value={filters.order}
                            onChange={(e) => handleFilterChange('order', e.target.value)}
                        />
                        <Select
                            label="Per Page"
                            options={[
                                { value: 10, label: '10' },
                                { value: 25, label: '25' },
                                { value: 50, label: '50' },
                                { value: 100, label: '100' },
                            ]}
                            value={filters.limit}
                            onChange={(e) => handleFilterChange('limit', parseInt(e.target.value))}
                        />
                    </div>
                    <Button
                        onClick={clearFilters}
                        variant="outline"
                        size="sm"
                    >
                        Clear Filters
                    </Button>
                </div>
            </div>

            {/* Results Count */}
            <div className="flex justify-between items-center">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing {Math.min((pagination.currentPage - 1) * pagination.itemsPerPage + 1, pagination.totalItems)} to{' '}
                    {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                    {pagination.totalItems} results
                </p>
            </div>

            {/* Transactions Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('custom_order_id')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>Order ID</span>
                                                {getSortIcon('custom_order_id')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('school_id')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>School ID</span>
                                                {getSortIcon('school_id')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('gateway')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>Gateway</span>
                                                {getSortIcon('gateway')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('order_amount')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>Order Amount</span>
                                                {getSortIcon('order_amount')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('transaction_amount')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>Transaction Amount</span>
                                                {getSortIcon('transaction_amount')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('status')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>Status</span>
                                                {getSortIcon('status')}
                                            </div>
                                        </th>
                                        <th
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                                            onClick={() => handleSort('payment_time')}
                                        >
                                            <div className="flex items-center space-x-1">
                                                <span>Payment Time</span>
                                                {getSortIcon('payment_time')}
                                            </div>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {transactions.length > 0 ? (
                                        transactions.map((transaction, index) => (
                                            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                                    {transaction.custom_order_id || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {transaction.school_id || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {transaction.gateway || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                    {formatCurrency(transaction.order_amount || 0)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                    {formatCurrency(transaction.transaction_amount || 0)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <StatusBadge status={transaction.status} />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {transaction.payment_time ? formatDate(transaction.payment_time) : 'N/A'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    <p className="text-lg font-medium">No transactions found</p>
                                                    <p className="text-sm">Try adjusting your filters or seed the database</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                                <div className="flex-1 flex justify-between sm:hidden">
                                    <Button
                                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                                        disabled={pagination.currentPage <= 1}
                                        variant="outline"
                                        size="sm"
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                                        disabled={pagination.currentPage >= pagination.totalPages}
                                        variant="outline"
                                        size="sm"
                                    >
                                        Next
                                    </Button>
                                </div>
                                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300">
                                            Page {pagination.currentPage} of {pagination.totalPages}
                                        </p>
                                    </div>
                                    <div>
                                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                            <Button
                                                onClick={() => handlePageChange(pagination.currentPage - 1)}
                                                disabled={pagination.currentPage <= 1}
                                                variant="outline"
                                                size="sm"
                                                className="rounded-r-none"
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                onClick={() => handlePageChange(pagination.currentPage + 1)}
                                                disabled={pagination.currentPage >= pagination.totalPages}
                                                variant="outline"
                                                size="sm"
                                                className="rounded-l-none"
                                            >
                                                Next
                                            </Button>
                                        </nav>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Transactions;
