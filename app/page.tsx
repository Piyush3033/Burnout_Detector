'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BurnoutAPI from '@/lib/api';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await BurnoutAPI.getCurrentUser();
        // User is authenticated, go to dashboard
        router.push('/dashboard');
      } catch (err) {
        // Not authenticated, go to login
        router.push('/login');
      }
    };

    checkAuth();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
