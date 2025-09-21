import React, { useState, useEffect } from 'react';
import { transactionAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StatusBadge from '../components/ui/StatusBadge';

const SchoolTransactions = () => {
    const [schoolId, setSchoolId] = useState('65b0e6293e9f76a9694d84b4');
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10,
    });
    const [sortBy, setSortBy] = useState('payment_time');
    const [sortOrder, setSortOrder] = useState('desc');
    const [pageSize, setPageSize] = useState(10);

    const schoolOptions = [
        { value: '65b0e6293e9f76a9694d84b4', label: 'School A (65b0e6293e9f76a9694d84b4)' },
        { value: '65b0e6293e9f76a9694d84b5', label: 'School B (65b0e6293e9f76a9694d84b5)' },
        { value: '65b0e6293e9f76a9694d84b6', label: 'School C (65b0e6293e9f76a9694d84b6)' },
    ];

    const sortOptions = [
        { value: 'payment_time', label: 'Payment Time' },
        { value: 'order_amount', label: 'Order Amount' },
        { value: 'transaction_amount', label: 'Transaction Amount' },
        { value: 'status', label: 'Status' },
        { value: 'gateway', label: 'Gateway' },
    ];

    useEffect(() => {
        if (schoolId) {
            loadSchoolTransactions();
        }
    }, [schoolId, pagination.currentPage, sortBy, sortOrder, pageSize]);

    const loadSchoolTransactions = async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.currentPage,
                limit: pageSize,
                sort: sortBy,
                order: sortOrder,
            };

            const response = await transactionAPI.getTransactionsBySchool(schoolId, params);
            setTransactions(response.data.data || []);
            setPagination({
                currentPage: response.data.currentPage || 1,
                totalPages: response.data.totalPages || 1,
                totalItems: response.data.totalItems || 0,
                itemsPerPage: response.data.itemsPerPage || 10,
            });
        } catch (error) {
            console.error('Failed to load school transactions:', error);
            setTransactions([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSchoolChange = (e) => {
        setSchoolId(e.target.value);
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    const handlePageChange = (page) => {
        setPagination(prev => ({ ...prev, currentPage: page }));
    };

    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('asc');
        }
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    const getSortIcon = (column) => {
        if (sortBy !== column) {
            return (
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
            );
        }

        return sortOrder === 'asc' ? (
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
        ) : (
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
        );
    };

    const calculateStats = () => {
        const stats = transactions.reduce((acc, transaction) => {
            acc.total += transaction.order_amount || 0;
            acc.count += 1;

            const status = transaction.status?.toLowerCase();
            if (status === 'success') acc.successful += 1;
            else if (status === 'pending') acc.pending += 1;
            else if (status === 'failed') acc.failed += 1;

            return acc;
        }, { total: 0, count: 0, successful: 0, pending: 0, failed: 0 });

        return stats;
    };

    const stats = calculateStats();

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    School Transactions
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    View transactions for a specific school
                </p>
            </div>

            {/* School Selection */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Select
                        label="Select School"
                        options={schoolOptions}
                        value={schoolId}
                        onChange={handleSchoolChange}
                        placeholder="Choose a school"
                        required
                    />

                    <Select
                        label="Sort by"
                        options={sortOptions}
                        value={sortBy}
                        onChange={(e) => {
                            setSortBy(e.target.value);
                            setPagination(prev => ({ ...prev, currentPage: 1 }));
                        }}
                    />

                    <Select
                        label="Items per page"
                        options={[
                            { value: 10, label: '10' },
                            { value: 25, label: '25' },
                            { value: 50, label: '50' },
                        ]}
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(parseInt(e.target.value));
                            setPagination(prev => ({ ...prev, currentPage: 1 }));
                        }}
                    />
                </div>
            </div>

            {/* Stats Cards */}
            {transactions.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                {stats.count}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                                {formatCurrency(stats.total)}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Amount</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-green-600 dark:text-green-400">
                                {stats.successful}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Successful</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-yellow-600 dark:text-yellow-400">
                                {stats.pending}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                            <p className="text-2xl font-semibold text-red-600 dark:text-red-400">
                                {stats.failed}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Failed</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Results Count */}
            <div className="flex justify-between items-center">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing {Math.min((pagination.currentPage - 1) * pagination.itemsPerPage + 1, pagination.totalItems)} to{' '}
                    {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                    {pagination.totalItems} results for school {schoolId}
                </p>

                {transactions.length > 0 && (
                    <Button
                        onClick={() => loadSchoolTransactions()}
                        variant="outline"
                        size="sm"
                    >
                        Refresh
                    </Button>
                )}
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
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Payment Mode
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
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {transaction.payment_mode || 'N/A'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                    </svg>
                                                    <p className="text-lg font-medium">No transactions found</p>
                                                    <p className="text-sm">
                                                        {schoolId ? 'No transactions found for the selected school' : 'Please select a school to view transactions'}
                                                    </p>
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

export default SchoolTransactions;
