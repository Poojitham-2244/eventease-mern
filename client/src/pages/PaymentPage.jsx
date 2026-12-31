import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import qrImage from '../assets/qr1.jpeg';

const PaymentPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [upiId, setUpiId] = useState('');
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Retrieve selected registration and event data
  const registrationId = localStorage.getItem('selectedRegistrationId');
  const eventId = localStorage.getItem('selectedEventId');
  const savedAmount = localStorage.getItem('selectedAmount');

  useEffect(() => {
    if (savedAmount) {
      setAmount(savedAmount);
    }
  }, [savedAmount]);

  const handleMakePayment = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!upiId.trim() || !amount || Number(amount) <= 0) {
      setErrorMsg('⚠️ Please enter a valid UPI ID and amount.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: user?.name || 'Dynamic User',
        method: 'UPI',
        upi_id: upiId.trim(),
        amount: Number(amount),
        registrationId: registrationId || null,
        eventId: eventId || null
      };

      const res = await paymentService.processPayment(payload);

      if (res.status === 'success') {
        setPaymentSuccess({
          message: res.message || `✅ Payment Successful! ₹${amount} recorded under ${upiId}.`,
          transactionId: res.data?.transactionId || 'TXN_' + Math.floor(100000 + Math.random() * 900000),
          amount: amount,
          upi_id: upiId
        });
      } else {
        setErrorMsg(res.message || 'Payment failed. Please try again.');
      }
    } catch (err) {
      console.error('Payment Error:', err);
      setErrorMsg(err.message || '⚠️ Server error during payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = () => {
    // Clean up temporary items
    localStorage.removeItem('selectedRegistrationId');
    localStorage.removeItem('selectedEventId');
    localStorage.removeItem('selectedAmount');
    navigate('/dashboard');
  };

  return (
    <div className="page-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '85vh', padding: '20px' }}>
      <div className="payment-card">
        {!paymentSuccess ? (
          <>
            <h2>📱 Scan & Pay via UPI</h2>
            <p style={{ color: '#666', fontSize: '14px', margin: '8px 0 15px 0' }}>
              Scan the QR below with GPay, Paytm, or PhonePe to make your payment.
            </p>

            {/* QR Code Container */}
            <div className="qr-box">
              <img
                src={qrImage}
                alt="EventEase UPI QR Code"
                onError={(e) => {
                  e.target.src = '/qr1.jpeg';
                }}
              />
            </div>

            {errorMsg && <div className="message-box message-error">{errorMsg}</div>}

            <form onSubmit={handleMakePayment}>
              <div style={{ textAlign: 'left', marginBottom: '10px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#2c3e50' }}>Your UPI ID *</label>
                <input
                  type="text"
                  placeholder="Enter your UPI ID (example@upi)"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginTop: '5px',
                    borderRadius: '8px',
                    border: '1.5px solid #ccc',
                    fontSize: '15px'
                  }}
                />
              </div>

              <div style={{ textAlign: 'left', marginBottom: '15px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#2c3e50' }}>Amount (₹) *</label>
                <input
                  type="number"
                  placeholder="Enter Amount (e.g. 999)"
                  required
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginTop: '5px',
                    borderRadius: '8px',
                    border: '1.5px solid #ccc',
                    fontSize: '15px'
                  }}
                />
              </div>

              <button type="submit" className="btn-pay" disabled={submitting}>
                {submitting ? 'Verifying Payment...' : 'Confirm Payment'}
              </button>

              <button
                type="button"
                className="btn-cancel"
                onClick={() => navigate('/dashboard')}
              >
                Cancel
              </button>
            </form>
          </>
        ) : (
          /* Payment Success Confirmation View */
          <div style={{ padding: '10px 0' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '10px' }}>🎉</div>
            <h2 style={{ color: '#27ae60', marginBottom: '10px' }}>Payment Successful!</h2>
            <p style={{ color: '#555', fontSize: '15px', lineHeight: '1.5', marginBottom: '20px' }}>
              Thank you! Your payment of <strong>₹{paymentSuccess.amount}</strong> has been successfully verified and recorded.
            </p>

            <div
              style={{
                background: '#f8f9fa',
                padding: '15px',
                borderRadius: '12px',
                textAlign: 'left',
                fontSize: '14px',
                color: '#444',
                marginBottom: '20px',
                border: '1px solid #e9ecef'
              }}
            >
              <div style={{ marginBottom: '6px' }}>
                <strong>Transaction ID:</strong> {paymentSuccess.transactionId}
              </div>
              <div style={{ marginBottom: '6px' }}>
                <strong>Payer UPI ID:</strong> {paymentSuccess.upi_id}
              </div>
              <div style={{ marginBottom: '6px' }}>
                <strong>Payment Mode:</strong> UPI (Instant)
              </div>
              <div>
                <strong>Status:</strong> <span style={{ color: '#27ae60', fontWeight: 'bold' }}>✓ Verified & Confirmed</span>
              </div>
            </div>

            <button className="btn" onClick={handleFinish}>
              Return to User Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentPage;
