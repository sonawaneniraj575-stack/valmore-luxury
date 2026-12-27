import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

// Helper → use onboarding@resend.dev in dev/test until domain is verified
const getFromAddress = (label: string) => {
  const useResendDev = process.env.NODE_ENV !== "production";
  const senderEmail = useResendDev
    ? "onboarding@resend.dev"
    : "noreply@valmore.com";

  return `${label} <${senderEmail}>`;
};

// Email template for admin notification
const createAdminNotificationTemplate = (data: ContactFormData) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Contact Form Submission</title>
  <style>
    body { font-family: 'Georgia', serif; line-height: 1.6; color: #334155; background-color: #f8fafc; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
    .header { background: #1e293b; color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; }
    .field { margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #e2e8f0; }
    .label { font-weight: bold; color: #475569; margin-bottom: 5px; }
    .value { color: #1e293b; }
    .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 14px; color: #64748b; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0; font-size: 24px; font-weight: 300;">New Contact Form Submission</h1>
      <p style="margin: 10px 0 0; opacity: 0.9;">Valmoré Luxury Collection</p>
    </div>
    
    <div class="content">
      <div class="field">
        <div class="label">Name:</div>
        <div class="value">${data.firstName} ${data.lastName}</div>
      </div>
      
      <div class="field">
        <div class="label">Email:</div>
        <div class="value">${data.email}</div>
      </div>
      
      ${data.phone ? `
        <div class="field">
          <div class="label">Phone:</div>
          <div class="value">${data.phone}</div>
        </div>
      ` : ''}
      
      <div class="field">
        <div class="label">Subject:</div>
        <div class="value">${data.subject}</div>
      </div>
      
      <div class="field">
        <div class="label">Message:</div>
        <div class="value" style="white-space: pre-wrap;">${data.message}</div>
      </div>
    </div>
    
    <div class="footer">
      <p>This message was sent from the Valmoré website contact form.</p>
    </div>
  </div>
</body>
</html>
`;

// Email template for customer acknowledgment
const createCustomerAcknowledgmentTemplate = (data: ContactFormData) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank you for contacting Valmoré</title>
  <style>
    body { font-family: 'Georgia', serif; line-height: 1.6; color: #334155; background-color: #f8fafc; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
    .header { background: linear-gradient(135deg, #1e293b, #334155); color: white; padding: 40px 30px; text-align: center; }
    .content { padding: 40px 30px; }
    .footer { background: #f1f5f9; padding: 30px; text-align: center; }
    .contact-info { background: #f8fafc; padding: 20px; border-radius: 6px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Thank You</h1>
      <p style="margin: 15px 0 0; opacity: 0.9; font-size: 18px;">for contacting Valmoré</p>
    </div>
    
    <div class="content">
      <p style="font-size: 16px; margin-bottom: 25px;">Dear ${data.firstName},</p>
      
      <p style="margin-bottom: 20px;">Thank you for reaching out to Valmoré Luxury Collection. We have received your message regarding "<strong>${data.subject}</strong>" and truly appreciate your interest in our exquisite timepieces and fragrances.</p>
      
      <p style="margin-bottom: 25px;">Our dedicated customer service team will review your inquiry and respond within 24 hours. We're committed to providing you with exceptional service that matches the luxury of our products.</p>
      
      <div class="contact-info">
        <h3 style="margin: 0 0 15px; color: #1e293b; font-size: 16px;">In the meantime, you can also reach us:</h3>
        <p style="margin: 5px 0;"><strong>Email:</strong> valmoretimeless@gmail.com</p>
        <p style="margin: 5px 0;"><strong>Phone:</strong> +1 (555) 123-4567</p>
        <p style="margin: 5px 0;"><strong>Hours:</strong> Monday-Friday, 9AM-6PM EST</p>
      </div>
      
      <p style="margin-bottom: 0;">We look forward to assisting you with your luxury needs.</p>
      
      <p style="margin: 25px 0 0; font-style: italic;">Warm regards,<br>The Valmoré Team</p>
    </div>
    
    <div class="footer">
      <p style="margin: 0; color: #64748b; font-size: 14px;">
        This is an automated response. Please do not reply to this email.<br>
        Visit us at <strong>valmore.com</strong> | Follow us on social media
      </p>
    </div>
  </div>
</body>
</html>
`;

export const sendContactFormEmails = async (data: ContactFormData) => {
  try {
    // Send notification email to admin
    const adminEmail = await resend.emails.send({
      from: getFromAddress("Valmoré Website"),
      to: ['valmoretimeless@gmail.com'],
      subject: `New Contact Form Submission: ${data.subject}`,
      html: createAdminNotificationTemplate(data),
      replyTo: data.email,
    });

    // Send acknowledgment email to customer
    const customerEmail = await resend.emails.send({
      from: getFromAddress("Valmoré Customer Service"),
      to: [data.email],
      subject: 'Thank you for contacting Valmoré - We\'ll be in touch soon',
      html: createCustomerAcknowledgmentTemplate(data),
    });

    return {
      success: true,
      adminEmailId: adminEmail.data?.id,
      customerEmailId: customerEmail.data?.id,
    };
  } catch (error: any) {
    console.error('Email sending failed:', error);
    throw new Error(`Failed to send emails: ${error.message}`);
  }
};

export const sendSingleEmail = async (to: string, subject: string, html: string, from?: string) => {
  try {
    const result = await resend.emails.send({
      from: from || getFromAddress("Valmoré"),
      to: [to],
      subject,
      html,
    });

    return {
      success: true,
      emailId: result.data?.id,
    };
  } catch (error: any) {
    console.error('Email sending failed:', error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};
