import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        index: true,
    },
    password: {
        type: String,
        required: true,
    },
    // MFA & Password Reset fields
    mfaEnabled: {
        type: Boolean,
        default: false,
    },
    otpCode: {
        type: String,
        default: null,
    },
    otpExpires: {
        type: Date,
        default: null,
    },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;