import React, { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { handleError, handleSuccess } from '../../util';
import '../../styles/signup.css';

function Signup() {
    const [step, setStep] = useState(1); // Track current step (1: email entry, 2: OTP entry)
    const [signupInfo, setSignupInfo] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
    });
    const [otp, setOtp] = useState(''); // Store OTP entered by user

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSignupInfo({ ...signupInfo, [name]: value });
    };

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        const { email, name, password, phone } = signupInfo;
    
        if (!email || !name || !password || !phone) {
            return handleError('Please provide all details (name, email, password, phone).');
        }
    
        try {
            const response = await fetch('http://localhost:8080/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name, password, phone }), // Include all necessary fields
            });
            const result = await response.json();
            if (result.success) {
                handleSuccess(result.message);
                setStep(2); // Move to OTP entry step
            } else {
                handleError(result.message);
            }
        } catch (err) {
            handleError('Something went wrong. Please try again.');
        }
    };
    

    const handleOTPSubmit = async (e) => {
        e.preventDefault();
        const { name, email, password, phone } = signupInfo;
        if (!otp) {
            return handleError('Please enter the OTP.');
        }
        try {
            const response = await fetch('http://localhost:8080/auth/verify-and-register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, phone, otp }),
            });
            const result = await response.json();
            if (result.success) {
                handleSuccess(result.message);
                setSignupInfo({ name: '', email: '', password: '', phone: '' });
                setOtp('');
                setStep(1); // Reset form

                // Store JWT token in localStorage and redirect to dashboard or login page
                localStorage.setItem('authToken', result.token);
                window.location.href = '/login'; // Change to desired redirect page
            } else {
                handleError(result.message);
            }
        } catch (err) {
            handleError('Something went wrong. Please try again.');
        }
    };

    return (
        <div className="container signup-container">
            <h1>{step === 1 ? 'Signup' : 'Verify OTP'}</h1>
            {step === 1 ? (
                <form onSubmit={handleEmailSubmit}>
                    <div>
                        <label htmlFor="name">Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your name..."
                            value={signupInfo.name}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email..."
                            value={signupInfo.email}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password..."
                            value={signupInfo.password}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="phone">Phone</label>
                        <input
                            type="phone"
                            name="phone"
                            placeholder="Enter your phone number..."
                            value={signupInfo.phone}
                            onChange={handleChange}
                        />
                    </div>
                    <button type="submit">Send OTP</button>
                </form>
            ) : (
                <form onSubmit={handleOTPSubmit}>
                    <div>
                        <label htmlFor="otp">OTP</label>
                        <input
                            type="text"
                            name="otp"
                            placeholder="Enter OTP sent to your email..."
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                        />
                    </div>
                    <button type="submit">Verify OTP</button>
                </form>
            )}
            <ToastContainer />
        </div>
    );
}

export default Signup;
