import User from '../models/user.models.js'; // Ensure filename matches user.model.js
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendOtpEmail } from '../utils/sendEmail.js';

// Helper to issue JWT cookie
const issueAuthCookie = (res, userId) => {
    const exp = Date.now() + 1000 * 60 * 60 * 24 * 30;
    const token = jwt.sign({ sub: userId, exp }, process.env.JWT_SECRET);
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('Authorization', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000
    });
};

// Helper to generate 6-digit OTP and save hashed version
const generateAndSendOtp = async (user, subject, purpose) => {
    const otp = crypto.randomInt(100000, 999999).toString();
    user.otpCode = bcrypt.hashSync(otp, 10);
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins
    await user.save();

    await sendOtpEmail({ to: user.email, subject, otp, purpose });
};

async function signup(req, res) {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const hash = bcrypt.hashSync(password, 10);
        const newUser = await User.create({ name, email, password: hash });
        issueAuthCookie(res, newUser._id);

        res.status(201).json({
            message: 'User created successfully',
            user: { id: newUser._id, name: newUser.name, email: newUser.email, mfaEnabled: newUser.mfaEnabled }
        });
    } catch (error) {
        console.error('Error during signup:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // If MFA is enabled, send OTP instead of logging in immediately
        if (user.mfaEnabled) {
            await generateAndSendOtp(
                user,
                'Your Login Verification Code',
                'complete your sign-in'
            );
            return res.status(200).json({
                mfaRequired: true,
                email: user.email,
                message: 'Verification code sent to your email'
            });
        }

        // Standard login if MFA is off
        issueAuthCookie(res, user._id);
        res.status(200).json({
            mfaRequired: false,
            message: 'Login successful',
            user: { id: user._id, name: user.name, email: user.email, mfaEnabled: user.mfaEnabled }
        });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function verifyMfa(req, res) {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and verification code are required' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.otpCode || !user.otpExpires || user.otpExpires < new Date()) {
            return res.status(400).json({ message: 'Verification code expired or invalid' });
        }

        const isOtpValid = bcrypt.compareSync(otp, user.otpCode);
        if (!isOtpValid) {
            return res.status(401).json({ message: 'Invalid verification code' });
        }

        // Clear used OTP and issue session cookie
        user.otpCode = null;
        user.otpExpires = null;
        await user.save();

        issueAuthCookie(res, user._id);
        res.status(200).json({
            message: 'MFA verification successful',
            user: { id: user._id, name: user.name, email: user.email, mfaEnabled: user.mfaEnabled }
        });
    } catch (error) {
        console.error('Error verifying MFA:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function forgotPassword(req, res) {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email });
        // Always return 200 to prevent email enumeration attacks
        if (!user) {
            return res.status(200).json({ message: 'If that email exists, a reset code has been sent.' });
        }

        await generateAndSendOtp(
            user,
            'Password Reset Code',
            'reset your Product Store password'
        );

        res.status(200).json({ message: 'Password reset code sent to your email.' });
    } catch (error) {
        console.error('Error in forgotPassword:', error);
        res.status(500).json({ message: 'Failed to send reset email' });
    }
}

async function resetPassword(req, res) {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const user = await User.findOne({ email });
        if (!user || !user.otpCode || !user.otpExpires || user.otpExpires < new Date()) {
            return res.status(400).json({ message: 'Reset code is invalid or expired' });
        }

        const isOtpValid = bcrypt.compareSync(otp, user.otpCode);
        if (!isOtpValid) {
            return res.status(401).json({ message: 'Invalid reset code' });
        }

        user.password = bcrypt.hashSync(newPassword, 10);
        user.otpCode = null;
        user.otpExpires = null;
        await user.save();

        res.status(200).json({ message: 'Password reset successful! You can now log in.' });
    } catch (error) {
        console.error('Error in resetPassword:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function toggleMfa(req, res) {
    try {
        const user = req.user;
        user.mfaEnabled = !user.mfaEnabled;
        await user.save();

        res.status(200).json({
            mfaEnabled: user.mfaEnabled,
            message: `Two-Factor Authentication ${user.mfaEnabled ? 'enabled' : 'disabled'}`
        });
    } catch (error) {
        console.error('Error toggling MFA:', error);
        res.status(500).json({ message: 'Failed to update MFA setting' });
    }
}

async function logout(req, res) {
    try {
        const isProduction = process.env.NODE_ENV === 'production';
        res.clearCookie('Authorization', {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            ...(isProduction && { domain: '.onrender.com' })
        });
        res.sendStatus(200);
    } catch (error) {
        console.log('Error during logout:', error);
        res.sendStatus(400);
    }
}

async function checkAuth(req, res) {
    try {
        res.status(200).json({
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                mfaEnabled: req.user.mfaEnabled
            }
        });
    } catch (err) {
        return res.sendStatus(400);
    }
}

export default {
    signup,
    login,
    verifyMfa,
    forgotPassword,
    resetPassword,
    toggleMfa,
    logout,
    checkAuth
};