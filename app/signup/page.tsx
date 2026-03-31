'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BurnoutAPI from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function SignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [serverOnline, setServerOnline] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    department: '',
  });

  // Test server connection on mount
  useEffect(() => {
    const testConnection = async () => {
      console.log('[v0] Checking server connection on signup page load...');
      const isOnline = await BurnoutAPI.testConnection();
      setServerOnline(isOnline);
      
      if (!isOnline) {
        console.warn('[v0] Server appears to be offline');
        setError('Server is not responding. Is the backend running on localhost:3001?');
      }
    };
    
    testConnection();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.email || !formData.password || !formData.fullName) {
      setError('Please fill in all required fields');
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    if (formData.password.length < 12) {
      setError('Password must be at least 12 characters');
      return false;
    }

    if (!/[A-Z]/.test(formData.password)) {
      setError('Password must contain an uppercase letter');
      return false;
    }

    if (!/[0-9]/.test(formData.password)) {
      setError('Password must contain a number');
      return false;
    }

    if (!/[!@#$%^&*]/.test(formData.password)) {
      setError('Password must contain a special character (!@#$%^&*)');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    // Check server connection before attempting signup
    if (!serverOnline) {
      setError('Cannot connect to server. Is the backend running on localhost:3001?');
      return;
    }

    setLoading(true);
    console.log('[v0] Submitting signup form...');

    try {
      console.log('[v0] Calling BurnoutAPI.signup()...');
      
      const response = await BurnoutAPI.signup(
        formData.email,
        formData.password,
        formData.fullName,
        formData.department
      );

      console.log('[v0] Signup successful:', response);

      if (response.token) {
        console.log('[v0] Token received, redirecting to dashboard...');
        router.push('/dashboard');
      }
    } catch (err: any) {
      console.error('[v0] Signup error:', err);
      
      let errorMessage = err.message || 'Signup failed. Please try again.';
      
      // Provide more specific error messages
      if (errorMessage.includes('Cannot connect to server') || errorMessage.includes('Failed to fetch')) {
        errorMessage = 'Cannot reach the server. Make sure the backend is running on localhost:3001';
      } else if (errorMessage.includes('Email already registered')) {
        errorMessage = 'This email is already registered. Please use a different email or login.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-card">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Create Account</h1>
          <p className="text-muted-foreground">Join the burnout detection network</p>
        </div>

        {!serverOnline && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded text-sm mb-6">
            <strong>Server Offline:</strong> The backend is not responding. Ensure the Node.js backend is running on port 3001.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Full Name*</label>
            <Input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="John Doe"
              required
              disabled={loading || !serverOnline}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email*</label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              disabled={loading || !serverOnline}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Department</label>
            <Input
              type="text"
              name="department"
              value={formData.department}
              onChange={handleChange}
              placeholder="Engineering (optional)"
              disabled={loading || !serverOnline}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Password* (12+ chars, uppercase, number, special char)
            </label>
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="SecurePass123!"
              required
              disabled={loading || !serverOnline}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Confirm Password*</label>
            <Input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="SecurePass123!"
              required
              disabled={loading || !serverOnline}
              className="w-full"
            />
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/30 text-destructive px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading || !serverOnline}
            className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-lg"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-muted-foreground mt-6 text-sm">
          Already have an account?{' '}
          <a href="/login" className="text-primary hover:underline font-semibold">
            Login
          </a>
        </p>
      </Card>
    </div>
  );
}
