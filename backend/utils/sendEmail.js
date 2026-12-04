import nodemailer from "nodemailer";

export const sendOtpEmail = async ({ to, subject, otp, purpose }) => {
    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        requireTLS: true,
        tls: {
            rejectUnauthorized: false,
        },
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const mailOptions = {
        from: `"Product Store Security" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                <h2 style="color: #2b6cb0; margin-bottom: 12px;">${subject}</h2>
                <p style="color: #4a5568; font-size: 14px;">Use the verification code below to ${purpose}. This code expires in <strong>10 minutes</strong>.</p>
                <div style="background: #ebf8ff; color: #2b6cb0; font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; border-radius: 6px; margin: 20px 0;">
                    ${otp}
                </div>
                <p style="color: #718096; font-size: 12px;">If you did not request this code, you can safely ignore this email.</p>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
};