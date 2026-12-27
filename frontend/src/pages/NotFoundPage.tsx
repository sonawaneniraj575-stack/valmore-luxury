import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-4">
        <div className="mb-8">
          <h1 className="font-serif text-8xl font-light text-slate-300 mb-4">404</h1>
          <h2 className="font-serif text-2xl font-light text-slate-900 mb-4">
            Page Not Found
          </h2>
          <p className="text-slate-600 leading-relaxed">
            The page you're looking for doesn't exist or has been moved. 
            Let us help you find what you're searching for.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button size="lg" className="w-full sm:w-auto">
              <Home className="h-4 w-4 mr-2" />
              Go Home
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => window.history.back()}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-200">
          <p className="text-sm text-slate-500 mb-4">Need help finding something?</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center text-sm">
            <Link to="/watches" className="text-slate-600 hover:text-slate-900">
              Browse Watches
            </Link>
            <span className="hidden sm:inline text-slate-300">•</span>
            <Link to="/perfumes" className="text-slate-600 hover:text-slate-900">
              Explore Perfumes
            </Link>
            <span className="hidden sm:inline text-slate-300">•</span>
            <Link to="/contact" className="text-slate-600 hover:text-slate-900">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}