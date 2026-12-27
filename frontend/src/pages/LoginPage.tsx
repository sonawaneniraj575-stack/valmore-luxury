import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    const from = (location.state as any)?.from?.pathname || '/';
    return <Navigate to={from} replace />;
  }

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        toast.success('Welcome back to Maison VALMORÉ.');
        const from = (location.state as any)?.from?.pathname || '/';
        navigate(from, { replace: true });
      } else {
        setErrors({ general: result.error || 'Invalid email or password' });
      }
    } catch {
      setErrors({ general: 'Unable to connect to server' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] grid lg:grid-cols-12">
      {/* Left Editorial Visual */}
      <div className="hidden lg:block lg:col-span-6 relative bg-[#141311] overflow-hidden">
        <img
          src="/images/watch-editorial.jpg"
          alt="VALMORÉ Swiss timepiece"
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/75 via-[#141311]/20 to-transparent" />
        <div className="absolute bottom-14 left-14 right-14 text-[#FAF8F5]">
          <span className="editorial-micro text-[#C5A880] block mb-3">Genève · Paris</span>
          <p className="font-serif text-4xl font-light leading-tight">
            Private Client <em className="italic">Sanctuary</em>
          </p>
        </div>
      </div>

      {/* Right Archival Form */}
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

        <div className="max-w-md w-full mx-auto py-12">
          <span className="editorial-micro text-[#8F7248] block mb-4">Client Account</span>
          <h1 className="font-serif text-5xl font-light text-[#1B1917] mb-3">
            Welcome <em className="italic">Back</em>
          </h1>
          <p className="text-[13px] font-light text-[#5C554C] mb-12">
            Sign in to access your order archive and private client privileges.
          </p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {errors.general && (
              <div className="p-4 border-l-2 border-[#7A1C1C] bg-[#F4F0EA] text-[12px] text-[#7A1C1C]">
                {errors.general}
              </div>
            )}

            <div>
              <label htmlFor="email" className="editorial-micro text-[#5C554C] block mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className="editorial-input"
                disabled={isSubmitting}
                placeholder="client@example.com"
              />
              {errors.email && <p className="text-[11px] text-[#7A1C1C] mt-2">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="editorial-micro text-[#5C554C] block mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                className="editorial-input"
                disabled={isSubmitting}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-[11px] text-[#7A1C1C] mt-2">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full h-14 bg-[#141311] text-[#FAF8F5] editorial-label tracking-[0.22em] hover:bg-[#2A2520] transition-colors flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.25]" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-[#1B1917]/12 text-[13px] font-light text-[#5C554C]">
            New to Maison VALMORÉ?{' '}
            <Link to="/signup" className="text-[#1B1917] underline underline-offset-4 hover:text-[#8F7248]">
              Create an account
            </Link>
          </div>
        </div>

        <p className="editorial-micro text-[#8C8378]">© {new Date().getFullYear()} VALMORÉ</p>
      </div>
    </div>
  );
}
