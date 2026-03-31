'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BurnoutAPI from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await BurnoutAPI.getCurrentUser();
        setUser(userData.user);
      } catch (err) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    try {
      await BurnoutAPI.logout();
      router.push('/login');
    } catch (err) {
      setError('Logout failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', description: 'Real-time burnout score' },
    { id: 'today', label: 'Today', description: 'Hourly breakdown' },
    { id: 'weekly', label: 'Weekly', description: '7-day trends' },
    { id: 'monthly', label: 'Monthly', description: '30-day summary' },
    { id: 'analytics', label: 'Analytics', description: 'Insights & recommendations' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-accent shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Burnout Detector</h1>
            <p className="text-blue-100 text-sm mt-1">Enterprise Health Monitoring Platform</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-white text-sm font-medium">{user?.fullName}</p>
              <p className="text-blue-100 text-xs">{user?.department || 'User'}</p>
            </div>
            <Button
              variant="outline"
              className="bg-white/10 hover:bg-white/20 border-white/30 text-white hover:text-white"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-card border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
                title={tab.description}
              >
                {tab.label}
              </button>
            ))}
            {user?.role === 'admin' && (
              <button
                onClick={() => router.push('/admin')}
                className="px-4 py-3 font-medium text-sm border-b-2 border-transparent text-muted-foreground hover:text-foreground transition-all ml-auto"
              >
                Admin Panel
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <Card className="p-8 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border-2 border-primary/20">
              <div className="text-center">
                <p className="text-muted-foreground text-sm mb-3">Current Burnout Score</p>
                <div className="text-7xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4">
                  --
                </div>
                <p className="text-muted-foreground text-sm">Waiting for agent data...</p>
                <p className="text-xs text-muted-foreground mt-2">Start your desktop or mobile agent to begin tracking</p>
              </div>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { name: 'Work Hours', icon: '⏰' },
                { name: 'Stress Level', icon: '😰' },
                { name: 'Sleep Quality', icon: '😴' },
                { name: 'Break Time', icon: '☕' },
                { name: 'Focus Score', icon: '🎯' }
              ].map(metric => (
                <Card key={metric.name} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="text-3xl mb-2">{metric.icon}</div>
                  <p className="text-xs font-medium text-muted-foreground mb-2 uppercase">{metric.name}</p>
                  <div className="text-3xl font-bold text-primary">--</div>
                  <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full w-0 bg-gradient-to-r from-primary to-accent"></div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 p-6">
                <h3 className="font-semibold mb-4">Recent Status</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>✓ System initialized</p>
                  <p>⏳ Waiting for activity data from agents</p>
                  <p>📊 Dashboard ready for real-time updates</p>
                </div>
              </Card>
              <Card className="p-6 bg-accent/5">
                <h3 className="font-semibold mb-4">Quick Tips</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Install desktop agent for OS monitoring</li>
                  <li>• Set up mobile agent for app tracking</li>
                  <li>• Enable push notifications</li>
                </ul>
              </Card>
            </div>
          </div>
        )}

        {/* Today's Breakdown Tab */}
        {activeTab === 'today' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Today's Breakdown</h2>
              <div className="space-y-4">
                <div className="h-80 bg-muted/30 rounded-lg flex items-center justify-center">
                  <p className="text-muted-foreground">Hourly burnout score chart - Awaiting activity data</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">Total Work Hours</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">Breaks Taken</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">Focus Score Avg</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Weekly Analysis Tab */}
        {activeTab === 'weekly' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Weekly Analysis</h2>
              <div className="space-y-4">
                <div className="h-80 bg-muted/30 rounded-lg flex items-center justify-center">
                  <p className="text-muted-foreground">7-day trend chart - Awaiting activity data</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">Avg Score</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">Trend</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">High</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                  <div className="bg-card p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground mb-1">Low</p>
                    <p className="text-2xl font-bold">--</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Monthly Summary Tab */}
        {activeTab === 'monthly' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Monthly Summary & Forecast</h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="h-80 bg-muted/30 rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground">30-day calendar heatmap - Awaiting data</p>
                  </div>
                  <div className="h-80 bg-muted/30 rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground">30-day forecast - Awaiting historical data</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {[30, 25, 20, 15, 10].map((day, i) => (
                    <div key={i} className="bg-card p-4 rounded-lg border text-center">
                      <p className="text-xs text-muted-foreground mb-2">Day {day}</p>
                      <p className="text-lg font-bold">--</p>
                      <p className="text-xs text-muted-foreground mt-2">--</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Analytics & Insights Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Analytics & Insights</h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="h-80 bg-muted/30 rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground">Factor contribution analysis</p>
                  </div>
                  <div className="h-80 bg-muted/30 rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground">Correlation analysis</p>
                  </div>
                </div>
                <Card className="p-4 bg-accent/5 border-accent/20">
                  <h3 className="font-semibold mb-3">AI Recommendations</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>✓ Waiting for data to generate personalized insights...</li>
                  </ul>
                </Card>
              </div>
            </Card>
          </div>
        )}

        {error && (
          <Card className="p-4 bg-destructive/10 border-destructive text-destructive">
            <p>{error}</p>
          </Card>
        )}
      </main>
    </div>
  );
}
