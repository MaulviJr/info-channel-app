// backend/src/utils/mailer.js
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export const sendPasswordResetEmail = async (toEmail, resetUrl) => {
    await transporter.sendMail({
        from: process.env.SMTP_FROM || "Info Channel <no-reply@infochannel.com>",
        to: toEmail,
        subject: "Reset your Info Channel password",
        html: `
            <p>You requested a password reset.</p>
            <p><a href="${resetUrl}">Click here to reset your password</a>. This link expires in 30 minutes.</p>
            <p>If you didn't request this, you can ignore this email.</p>
        `,
    });
};