import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function SignupPage() {
  const { register, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const validateForm = () => {
    const e: { [key: string]: string } = {};
    if (formData.firstName.trim().length < 2) e.firstName = 'Required';
    if (formData.lastName.trim().length < 2) e.lastName = 'Required';
    if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Valid email required';
    if (formData.password.length < 6) e.password = 'Minimum 6 characters';
    else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      e.password = 'Include uppercase, lowercase, and a number';
    }
    if (formData.password !== formData.confirmPassword) e.confirmPassword = 'Passwords do not match';
    if (!formData.acceptTerms) e.acceptTerms = 'Please accept the terms to proceed';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const result = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email,
        password: formData.password,
      });
      if (result.success) {
        toast.success('Welcome to Maison VALMORÉ.');
        navigate('/', { replace: true });
      } else {
        setErrors({ general: result.error || 'Registration failed. Please try again.' });
      }
    } catch {
      setErrors({ general: 'Unable to connect to server' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] grid lg:grid-cols-12">
      <div className="hidden lg:block lg:col-span-6 relative bg-[#141311] overflow-hidden">
        <img
          src="/images/perfume-editorial.jpg"
          alt="VALMORÉ Parisian extrait"
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/75 via-[#141311]/20 to-transparent" />
        <div className="absolute bottom-14 left-14 right-14 text-[#FAF8F5]">
          <span className="editorial-micro text-[#C5A880] block mb-3">Private Registry</span>
          <p className="font-serif text-4xl font-light leading-tight">
            Enter <em className="italic">the Maison</em>
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 flex flex-col justify-between p-8 md:p-16 lg:p-20">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 editorial-micro text-[#5C554C] hover:text-[#1B1917] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.25]" />
            <span>Back to Maison</span>
          </Link>
        </div>

        <div className="max-w-md w-full mx-auto py-10">
          <span className="editorial-micro text-[#8F7248] block mb-4">Client Registry</span>
          <h1 className="font-serif text-5xl font-light text-[#1B1917] mb-3">
            Create <em className="italic">Account</em>
          </h1>
          <p className="text-[13px] font-light text-[#5C554C] mb-10">
            Receive private access to numbered releases and archival orders.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.general && (
              <div className="p-4 border-l-2 border-[#7A1C1C] bg-[#F4F0EA] text-[12px] text-[#7A1C1C]">
                {errors.general}
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label htmlFor="firstName" className="editorial-micro text-[#5C554C] block mb-1.5">
                  First Name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="editorial-input"
                />
                {errors.firstName && <p className="text-[11px] text-[#7A1C1C] mt-1">{errors.firstName}</p>}
              </div>
              <div>
                <label htmlFor="lastName" className="editorial-micro text-[#5C554C] block mb-1.5">
                  Last Name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="editorial-input"
                />
                {errors.lastName && <p className="text-[11px] text-[#7A1C1C] mt-1">{errors.lastName}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="email" className="editorial-micro text-[#5C554C] block mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="editorial-input"
              />
              {errors.email && <p className="text-[11px] text-[#7A1C1C] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="editorial-micro text-[#5C554C] block mb-1.5">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="editorial-input"
              />
              {errors.password && <p className="text-[11px] text-[#7A1C1C] mt-1">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="editorial-micro text-[#5C554C] block mb-1.5">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="editorial-input"
              />
              {errors.confirmPassword && (
                <p className="text-[11px] text-[#7A1C1C] mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="flex items-start gap-3 pt-2">
              <Checkbox
                id="acceptTerms"
                checked={formData.acceptTerms}
                onCheckedChange={(checked) => {
                  setFormData((prev) => ({ ...prev, acceptTerms: Boolean(checked) }));
                  if (errors.acceptTerms) setErrors((prev) => ({ ...prev, acceptTerms: '' }));
                }}
                className="rounded-none mt-0.5"
              />
              <label htmlFor="acceptTerms" className="text-[12px] font-light text-[#5C554C] leading-relaxed">
                I accept the{' '}
                <Link to="/terms" className="text-[#1B1917] underline underline-offset-4">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-[#1B1917] underline underline-offset-4">
                  Privacy Policy
                </Link>
              </label>
            </div>
            {errors.acceptTerms && <p className="text-[11px] text-[#7A1C1C]">{errors.acceptTerms}</p>}

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full h-14 bg-[#141311] text-[#FAF8F5] editorial-label tracking-[0.22em] hover:bg-[#2A2520] transition-colors flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Register Account</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#1B1917]/12 text-[13px] font-light text-[#5C554C]">
            Already registered?{' '}
            <Link to="/login" className="text-[#1B1917] underline underline-offset-4 hover:text-[#8F7248]">
              Sign in here
            </Link>
          </div>
        </div>

        <p className="editorial-micro text-[#8C8378]">© {new Date().getFullYear()} VALMORÉ</p>
      </div>
    </div>
  );
}
