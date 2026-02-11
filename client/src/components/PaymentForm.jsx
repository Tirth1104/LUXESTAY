import { useState } from 'react';
import api from '../api/axios';

const PaymentForm = ({ bookingId, amount, onPaymentSuccess }) => {
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        setLoading(true);
        try {
            // Mock payment
            await api.post('/payments', {
                bookingId,
                amount,
                method: 'Credit Card',
            });
            alert('Payment Successful!');
            onPaymentSuccess();
        } catch (error) {
            console.error('Payment failed:', error);
            alert('Payment Failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mt-4 p-4 border rounded-md bg-gray-50">
            <h3 className="text-lg font-medium text-gray-900">Payment Details</h3>
            <p className="mt-2 text-sm text-gray-500">Amount to pay: ${amount}</p>
            <button
                onClick={handlePayment}
                disabled={loading}
                className="mt-4 w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
                {loading ? 'Processing...' : 'Pay Now'}
            </button>
        </div>
    );
};

export default PaymentForm;
