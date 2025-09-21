import React, { useState } from 'react';
import { transactionAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';

const StatusCheck = () => {
    const [customOrderId, setCustomOrderId] = useState('');
    const [loading, setLoading] = useState(false);
    const [transactionData, setTransactionData] = useState(null);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!customOrderId.trim()) {
            setError('Please enter a custom order ID');
            return;
        }

        setLoading(true);
        setError('');
        setTransactionData(null);

        try {
            const response = await transactionAPI.getTransactionStatus(customOrderId.trim());
            setTransactionData(response.data);
            setShowModal(true);
        } catch (error) {
            console.error('Failed to get transaction status:', error);
            if (error.response?.status === 404) {
                setError('Transaction not found. Please check the order ID and try again.');
            } else {
                setError(error.response?.data?.message || 'Failed to get transaction status. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setCustomOrderId('');
        setTransactionData(null);
        setError('');
        setShowModal(false);
    };

    const sampleOrderIds = [
        'ORD_2025_001',
        'ORD_2025_002',
        'ORD_2025_003',
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Transaction Status Check
                </h1>
                <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Enter a custom order ID to check the current status of a transaction
                </p>
            </div>

            {/* Main Form */}
            <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Custom Order ID"
                            placeholder="Enter custom order ID (e.g., ORD_2025_001)"
                            value={customOrderId}
                            onChange={(e) => setCustomOrderId(e.target.value)}
                            error={error}
                            required
                            className="text-lg"
                        />

                        <div className="flex space-x-4">
                            <Button
                                type="submit"
                                loading={loading}
                                disabled={loading || !customOrderId.trim()}
                                className="flex-1"
                            >
                                {loading ? 'Checking Status...' : 'Check Status'}
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClear}
                                disabled={loading}
                            >
                                Clear
                            </Button>
                        </div>
                    </form>

                    {/* Sample Order IDs */}
                    <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                            Sample Order IDs to try:
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {sampleOrderIds.map((orderId) => (
                                <button
                                    key={orderId}
                                    onClick={() => setCustomOrderId(orderId)}
                                    className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                                    disabled={loading}
                                >
                                    {orderId}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Transaction Status Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Transaction Status"
                size="lg"
            >
                {transactionData && (
                    <div className="space-y-6">
                        {/* Status Header */}
                        <div className="text-center p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <div className="mb-4">
                                <StatusBadge status={transactionData.status} />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                Order ID: {transactionData.custom_order_id}
                            </h3>
                            <p className="text-lg text-gray-600 dark:text-gray-400">
                                {formatCurrency(transactionData.order_amount || 0)}
                            </p>
                        </div>

                        {/* Transaction Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                                    Order Information
                                </h4>

                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Order Amount:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {formatCurrency(transactionData.order_amount || 0)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Transaction Amount:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {formatCurrency(transactionData.transaction_amount || 0)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            School ID:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {transactionData.school_id || 'N/A'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Gateway:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {transactionData.gateway || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-lg font-medium text-gray-900 dark:text-white">
                                    Payment Details
                                </h4>

                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Payment Mode:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {transactionData.payment_mode || 'N/A'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Bank Reference:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {transactionData.bank_reference || 'N/A'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Payment Time:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white">
                                            {transactionData.payment_time ? formatDate(transactionData.payment_time) : 'N/A'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Collect ID:
                                        </span>
                                        <span className="text-sm text-gray-900 dark:text-white font-mono">
                                            {transactionData.collect_id || 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Message */}
                        {transactionData.payment_message && (
                            <div className="p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
                                <h5 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                                    Payment Message:
                                </h5>
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    {transactionData.payment_message}
                                </p>
                            </div>
                        )}

                        {/* Error Message */}
                        {transactionData.error_message && transactionData.error_message !== 'NA' && (
                            <div className="p-4 bg-red-50 dark:bg-red-900 rounded-lg">
                                <h5 className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">
                                    Error Message:
                                </h5>
                                <p className="text-sm text-red-700 dark:text-red-300">
                                    {transactionData.error_message}
                                </p>
                            </div>
                        )}

                        {/* Payment Details */}
                        {transactionData.payment_details && (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                    Payment Details:
                                </h5>
                                <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                                    {transactionData.payment_details}
                                </p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex space-x-4 pt-4">
                            <Button
                                onClick={() => {
                                    setShowModal(false);
                                    handleClear();
                                }}
                                variant="outline"
                                className="flex-1"
                            >
                                Check Another Transaction
                            </Button>

                            <Button
                                onClick={() => setShowModal(false)}
                                className="flex-1"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Recent Searches (if any) */}
            <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                        How to use Transaction Status Check
                    </h3>

                    <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">1</span>
                            </div>
                            <p>Enter the custom order ID you received when the transaction was created</p>
                        </div>

                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">2</span>
                            </div>
                            <p>Click "Check Status" to retrieve the current transaction information</p>
                        </div>

                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">3</span>
                            </div>
                            <p>View detailed transaction information including payment status, amounts, and timestamps</p>
                        </div>
                    </div>

                    <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
                        <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            <strong>Note:</strong> Order IDs are case-sensitive. Make sure to enter the exact ID as provided.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatusCheck;
