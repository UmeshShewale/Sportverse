import { loadScript } from './utils';

const RAZORPAY_KEY_ID = 'rzp_test_wz8rUYm8EZ9juV';

class PaymentService {
  constructor() {
    this.razorpay = null;
    this.isLoaded = false;
  }

  async loadRazorpay() {
    if (this.isLoaded) return;
    
    try {
      console.log('Loading Razorpay script...');
      await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      console.log('Razorpay script loaded successfully');
      
      // Test if Razorpay is accessible
      if (typeof window.Razorpay === 'undefined') {
        throw new Error('Razorpay is not available after loading script');
      }
      
      this.isLoaded = true;
      console.log('Razorpay is ready to use');
    } catch (error) {
      console.error('Failed to load Razorpay:', error);
      throw new Error('Failed to load payment gateway: ' + error.message);
    }
  }

  async createOrder(amount, currency = 'INR') {
    try {
      console.log('Creating order for amount:', amount);
      
      // First check if backend is accessible
      try {
        const healthResponse = await fetch('/api/payment/health');
        console.log('Backend health check status:', healthResponse.status);
        if (healthResponse.ok) {
          const healthData = await healthResponse.json();
          console.log('Backend health check response:', healthData);
        }
      } catch (healthError) {
        console.error('Backend health check failed:', healthError);
      }
      
      const response = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount * 100, // Razorpay expects amount in paise
          currency: currency,
        }),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        let errorMessage = 'Failed to create order';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (jsonError) {
          console.error('Failed to parse error response:', jsonError);
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      let data;
      try {
        data = await response.json();
        console.log('Order created successfully:', data);
      } catch (jsonError) {
        console.error('Failed to parse response:', jsonError);
        throw new Error('Invalid response from server');
      }
      
      return data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  async initiatePayment(orderData, userData, isPlayer = true) {
    try {
      console.log('Initiating payment with order data:', orderData);
      console.log('User data:', userData);
      
      await this.loadRazorpay();
      console.log('Razorpay script loaded successfully');

      const options = {
        key: RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'SportVerse',
        description: `${isPlayer ? 'Player' : 'Team'} Registration Fee`,
        order_id: orderData.id,
        handler: async (response) => {
          try {
            console.log('Payment successful:', response);
            
            // Verify payment on backend
            const verificationResponse = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                userData: userData,
                isPlayer: isPlayer,
              }),
            });

            console.log('Verification response status:', verificationResponse.status);

            if (!verificationResponse.ok) {
              let errorMessage = 'Payment verification failed';
              try {
                const errorData = await verificationResponse.json();
                errorMessage = errorData.message || errorMessage;
              } catch (jsonError) {
                console.error('Failed to parse verification error response:', jsonError);
                errorMessage = `HTTP ${verificationResponse.status}: ${verificationResponse.statusText}`;
              }
              throw new Error(errorMessage);
            }

            let result;
            try {
              result = await verificationResponse.json();
              console.log('Verification result:', result);
            } catch (jsonError) {
              console.error('Failed to parse verification response:', jsonError);
              throw new Error('Invalid verification response from server');
            }
            
            if (result.status === 'SUCCESS') {
              // Redirect to login page after successful registration
              window.location.href = '/login?registered=true';
            } else {
              throw new Error(result.message || 'Registration failed');
            }
            
            return result;
          } catch (error) {
            console.error('Payment verification error:', error);
            alert(`Payment verification failed: ${error.message}`);
            throw error;
          }
        },
        prefill: {
          name: userData.name,
          email: userData.email,
        },
        theme: {
          color: '#8B5CF6',
        },
        modal: {
          ondismiss: () => {
            console.log('Payment modal dismissed');
          },
        },
        notes: {
          address: 'SportVerse Registration'
        },
        config: {
          display: {
            blocks: {
              banks: {
                name: 'Pay using HDFC Bank',
                instruments: [
                  {
                    method: 'card',
                    issuers: ['HDFC']
                  },
                  {
                    method: 'netbanking',
                    banks: ['HDFC']
                  }
                ]
              }
            }
          }
        }
      };

      console.log('Creating Razorpay instance with options:', options);
      
      if (!window.Razorpay) {
        throw new Error('Razorpay is not loaded. Please check your internet connection.');
      }

      const razorpay = new window.Razorpay(options);
      console.log('Razorpay instance created, opening modal...');
      
      razorpay.open();
      console.log('Razorpay modal opened successfully');
      
    } catch (error) {
      console.error('Payment initiation error:', error);
      alert(`Payment initiation failed: ${error.message}`);
      throw error;
    }
  }

  getRegistrationAmount(isPlayer) {
    return isPlayer ? 10000 : 100000; // ₹10,000 for players, ₹100,000 for teams
  }

  // Test backend connectivity
  async testBackendConnection() {
    try {
      console.log('Testing backend connection...');
      const response = await fetch('/api/payment/health');
      console.log('Backend test response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Backend test response:', data);
        return true;
      } else {
        console.error('Backend test failed with status:', response.status);
        return false;
      }
    } catch (error) {
      console.error('Backend test error:', error);
      return false;
    }
  }

  // Test Razorpay connectivity
  async testRazorpayConnection() {
    try {
      console.log('Testing Razorpay connection...');
      await this.loadRazorpay();
      
      // Test if we can create a minimal Razorpay instance
      const testOptions = {
        key: RAZORPAY_KEY_ID,
        amount: 100,
        currency: 'INR',
        name: 'Test',
        description: 'Test Payment',
        order_id: 'test_order_' + Date.now(),
        handler: function(response) {
          console.log('Test payment successful:', response);
        }
      };
      
      const razorpay = new window.Razorpay(testOptions);
      console.log('Razorpay test instance created successfully');
      return true;
    } catch (error) {
      console.error('Razorpay test error:', error);
      return false;
    }
  }
}

export default new PaymentService();
