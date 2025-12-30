import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import ejs from 'ejs';
import path from 'path';

dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true, // true for 465, false for other ports
    service: process.env.SMTP_SERVICE,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    },
    tls: {
    // Temporary development fix
    rejectUnauthorized: false
  }
});

// Render an EJS email template
const renderEmailTemplate = async (templateName: string, data: Record<string, any>): Promise<any> => {
    const templatePath = path.join(
        process.cwd(),
        "apps",
        "order-service",
        "src",
        "utils",
        "emailTemplates",
        `${templateName}.ejs`
    );

    return ejs.renderFile(templatePath, data);
};

// send an email using nodemailer
export const sendEmail = async (to: string, subject: string, templateName: string, data: Record<string, any>) => {
    try {
        const html = await renderEmailTemplate(templateName, data);

        await transporter.sendMail({
            from: `<${process.env.SMTP_USER}`,
            to,
            subject,
            html,
        });
        return true;
    } catch (error) {
        console.log("Error sending email", error);
        return false;
    }
}