import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { Toaster } from 'sonner';
import { SmoothScroll } from '@/components/luxury/SmoothScroll';
import { CustomCursor } from '@/components/luxury/CustomCursor';
import HomePage from '@/pages/HomePage';
import WatchesPage from '@/pages/WatchesPage';
import PerfumesPage from '@/pages/PerfumesPage';
import ProductsPage from '@/pages/ProductsPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import CheckoutPage from '@/pages/CheckoutPage';
import OrderConfirmationPage from '@/pages/OrderConfirmationPage';
import AccountPage from '@/pages/AccountPage';
import AdminPage from '@/pages/AdminPage';
import HeritagePage from '@/pages/HeritagePage';
import ContactPage from '@/pages/ContactPage';
import NotFoundPage from '@/pages/NotFoundPage';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

function LegalPlaceholder({ title, body }: { title: string; body: string }) {
  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navigation />
      <main className="flex-1 pt-40 pb-28 px-6 md:px-12 max-w-3xl mx-auto w-full">
        <span className="editorial-micro text-[#8F7248] block mb-4">Maison Legal</span>
        <h1 className="font-serif text-4xl md:text-5xl font-light mb-8">{title}</h1>
        <div className="h-px w-full bg-[#1B1917]/15 mb-10" />
        <p className="text-[#5C554C] leading-relaxed font-light">{body}</p>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CartProvider>
          <Router>
            <SmoothScroll>
              <div className="min-h-screen bg-[#FAF8F5] text-[#1B1917] grain-surface">
                <CustomCursor />
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/watches" element={<WatchesPage />} />
                  <Route path="/perfumes" element={<PerfumesPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/heritage" element={<HeritagePage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route
                    path="/terms"
                    element={
                      <LegalPlaceholder
                        title="Terms & Conditions"
                        body="Maison VALMORÉ terms and conditions are currently being updated. For private client inquiries or legal correspondence, please reach out to our concierge."
                      />
                    }
                  />
                  <Route
                    path="/privacy"
                    element={
                      <LegalPlaceholder
                        title="Privacy Policy"
                        body="Your discretion is paramount. All client information entrusted to Maison VALMORÉ is strictly protected and never disclosed to third parties."
                      />
                    }
                  />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </div>
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: '#141311',
                    color: '#FAF8F5',
                    border: '1px solid rgba(197, 168, 128, 0.35)',
                    borderRadius: '0px',
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    fontSize: '12px',
                    letterSpacing: '0.04em',
                  },
                }}
              />
            </SmoothScroll>
          </Router>
        </CartProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
