import { Request, Response, NextFunction } from 'express';
import { sendContactFormEmails, ContactFormData } from '../utils/email';

export const submitContactForm = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { firstName, lastName, email, phone, subject, message }: ContactFormData = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !subject || !message) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields',
        message: 'Please fill in all required fields (first name, last name, email, subject, message)',
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        success: false,
        error: 'Invalid email format',
        message: 'Please provide a valid email address',
      });
      return;
    }

    // Clean and prepare data
    const contactData: ContactFormData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || undefined,
      subject: subject.trim(),
      message: message.trim(),
    };

    console.log('Processing contact form submission:', {
      name: `${contactData.firstName} ${contactData.lastName}`,
      email: contactData.email,
      subject: contactData.subject,
    });

    // Send emails
    const emailResult = await sendContactFormEmails(contactData);

    console.log('Contact form emails sent successfully:', emailResult);

    res.status(200).json({
      success: true,
      message: 'Thank you for your message! We have received your inquiry and will respond within 24 hours.',
      data: {
        submitted: true,
        emailsSent: true,
      },
    });
  } catch (error: any) {
    console.error('Contact form submission failed:', error);

    res.status(500).json({
      success: false,
      error: 'Failed to process contact form',
      message: 'We apologize, but there was an issue processing your message. Please try again or contact us directly at valmoretimeless@gmail.com.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};