import React, { useState } from 'react';
import { ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { api } from '@/lib/api';
import {
  EditorialReveal,
  HairlineDivider,
  MaskedText,
} from '@/components/luxury/MotionPrimitives';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      const response = await api.submitContactForm({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        subject: formData.subject,
        message: formData.message,
      });

      if (response.success) {
        setSubmitStatus('success');
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
        });
      } else {
        setSubmitStatus('error');
        setErrorMessage(response.error || 'Failed to send correspondence. Please try again.');
      }
    } catch {
      setSubmitStatus('error');
      setErrorMessage('Failed to send correspondence. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] flex flex-col">
      <Navigation />

      <section className="pt-36 md:pt-44 pb-16 bg-[#F4F0EA] border-b border-[#1B1917]/10">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 lg:px-16">
          <EditorialReveal immediate>
            <span className="editorial-micro text-[#8F7248] block mb-5">
              Private Client Services
            </span>
          </EditorialReveal>
          <MaskedText
            as="h1"
            immediate
            delay={0.1}
            className="font-serif font-light text-[clamp(3rem,6vw,5.4rem)] leading-[1.02] text-[#1B1917] mb-6"
            lines={[
              <span key="c">
                Concierge &amp; <em className="italic">Appointments</em>
              </span>,
            ]}
          />
          <EditorialReveal immediate delay={0.22}>
            <p className="text-[14px] font-light text-[#5C554C] max-w-lg leading-[1.8]">
              Arrange a private viewing in Geneva or Paris, inquire regarding numbered editions, or speak directly with our client advisors.
            </p>
          </EditorialReveal>
        </div>
      </section>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 lg:px-16 py-20 md:py-28">
        <div className="grid lg:grid-cols-12 gap-16 lg:gap-24 items-start">
          {/* Correspondence Form */}
          <EditorialReveal className="lg:col-span-7">
            <span className="editorial-micro text-[#8F7248] block mb-8">
              Write to the Salon
            </span>

            {submitStatus === 'success' && (
              <div className="mb-8 p-5 bg-[#EAE3D5] border-l-2 border-[#8F7248] flex items-center gap-3">
                <CheckCircle className="w-4 h-4 text-[#8F7248] shrink-0" />
                <p className="text-[13px] font-light text-[#1B1917]">
                  Thank you. Our concierge has received your note and will reply within twenty-four hours.
                </p>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="mb-8 p-5 bg-[#F4F0EA] border-l-2 border-[#7A1C1C] flex items-center gap-3">
                <AlertCircle className="w-4 h-4 text-[#7A1C1C] shrink-0" />
                <p className="text-[13px] font-light text-[#7A1C1C]">{errorMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <label htmlFor="firstName" className="editorial-micro text-[#5C554C] block mb-2">
                    First Name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="editorial-micro text-[#5C554C] block mb-2">
                    Last Name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="editorial-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <label htmlFor="email" className="editorial-micro text-[#5C554C] block mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="editorial-micro text-[#5C554C] block mb-2">
                    Telephone (Optional)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="editorial-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="editorial-micro text-[#5C554C] block mb-2">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  required
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="editorial-input"
                />
              </div>

              <div>
                <label htmlFor="message" className="editorial-micro text-[#5C554C] block mb-2">
                  Your Inquiry
                </label>
                <textarea
                  id="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Share details of your preferred timepiece, fragrance, or salon date..."
                  className="editorial-input resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-4 px-10 h-14 bg-[#141311] text-[#FAF8F5] editorial-label tracking-[0.22em] hover:bg-[#2A2520] transition-colors duration-500 disabled:opacity-50 cursor-pointer"
              >
                <span>{isSubmitting ? 'Dispatching...' : 'Send Correspondence'}</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
              </button>
            </form>
          </EditorialReveal>

          {/* Salon Directory */}
          <EditorialReveal delay={0.15} className="lg:col-span-5 space-y-10 bg-[#F4F0EA] border border-[#1B1917]/10 p-8 md:p-12">
            <span className="editorial-micro text-[#8F7248] block">Maison Directory</span>
            <HairlineDivider />

            <div className="space-y-8 text-[14px] font-light text-[#5C554C]">
              <div>
                <p className="editorial-micro text-[#1B1917] mb-2">Geneva Flagship</p>
                <p className="leading-relaxed">Rue du Rhône 42<br />1204 Geneva, Switzerland</p>
              </div>
              <div>
                <p className="editorial-micro text-[#1B1917] mb-2">Paris Perfume Salon</p>
                <p className="leading-relaxed">18 Place Vendôme<br />75001 Paris, France</p>
              </div>
              <div>
                <p className="editorial-micro text-[#1B1917] mb-2">Direct Concierge</p>
                <p className="leading-relaxed">
                  support@valmore.com<br />
                  +1 (555) 123-4567
                </p>
              </div>
              <div>
                <p className="editorial-micro text-[#1B1917] mb-2">Hours</p>
                <p className="leading-relaxed">
                  Monday – Friday · 9:00 – 18:00<br />
                  Saturday · 10:00 – 16:00<br />
                  Sunday · By Private Appointment
                </p>
              </div>
            </div>
          </EditorialReveal>
        </div>
      </main>

      <Footer />
    </div>
  );
}
