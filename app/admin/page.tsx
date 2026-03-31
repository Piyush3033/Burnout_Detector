'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BurnoutAPI from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [systemHealth, setSystemHealth] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await BurnoutAPI.getCurrentUser();
        if (userData.user?.role !== 'admin') {
          router.push('/dashboard');
          return;
        }
        setUser(userData.user);
        
        // Load admin data
        loadUsersData();
        loadSystemHealth();
        loadAnalytics();
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const loadUsersData = async () => {
    try {
      // Placeholder - would call API endpoint
      setUsers([
        { id: '1', email: 'user1@example.com', fullName: 'John Doe', department: 'Engineering', role: 'employee', isActive: true, lastLogin: new Date() },
        { id: '2', email: 'user2@example.com', fullName: 'Jane Smith', department: 'Product', role: 'manager', isActive: true, lastLogin: new Date() },
        { id: '3', email: 'user3@example.com', fullName: 'Bob Johnson', department: 'Design', role: 'employee', isActive: false, lastLogin: new Date(Date.now() - 7*24*60*60*1000) },
      ]);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadSystemHealth = async () => {
    setSystemHealth({
      services: {
        'API Gateway': { status: 'healthy', uptime: '99.95%' },
        'Auth Service': { status: 'healthy', uptime: '99.95%' },
        'Activity Service': { status: 'healthy', uptime: '99.90%' },
        'Analytics Service': { status: 'healthy', uptime: '99.95%' },
        'ML Service': { status: 'healthy', uptime: '99.85%' },
        'Database': { status: 'healthy', uptime: '99.99%' }
      },
      timestamp: new Date()
    });
  };

  const loadAnalytics = async () => {
    setAnalytics({
      totalUsers: 150,
      activeUsers: 142,
      inactiveUsers: 8,
      avgBurnoutScore: 52.3,
      riskDistribution: {
        low: 45,
        moderate: 65,
        high: 35,
        critical: 5
      }
    });
  };

  const handleLogout = async () => {
    try {
      await BurnoutAPI.logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-red-600 to-orange-600 shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            <p className="text-orange-100 text-sm mt-1">System Management & User Administration</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-white text-sm font-medium">{user?.fullName}</p>
              <p className="text-orange-100 text-xs">Administrator</p>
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
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'users', label: 'Users', icon: '👥' },
              { id: 'analytics', label: 'Analytics', icon: '📊' },
              { id: 'health', label: 'System Health', icon: '🏥' },
              { id: 'audit', label: 'Audit Logs', icon: '📋' },
              { id: 'settings', label: 'Settings', icon: '⚙️' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium text-sm border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">User Management</h2>
                <Button className="bg-gradient-to-r from-red-600 to-orange-600">Add User</Button>
              </div>

              <div className="mb-6">
                <Input
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-md"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold">Name</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Department</th>
                      <th className="text-left py-3 px-4 font-semibold">Role</th>
                      <th className="text-left py-3 px-4 font-semibold">Status</th>
                      <th className="text-left py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u.id} className="border-b hover:bg-muted/50">
                        <td className="py-4 px-4">{u.fullName}</td>
                        <td className="py-4 px-4">{u.email}</td>
                        <td className="py-4 px-4">{u.department}</td>
                        <td className="py-4 px-4 capitalize">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            u.isActive 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-4 px-4 flex gap-2">
                          <Button variant="outline" size="sm">Edit</Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">Disable</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && analytics && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/10 dark:to-blue-900/20">
                <p className="text-muted-foreground text-sm mb-2">Total Users</p>
                <p className="text-3xl font-bold">{analytics.totalUsers}</p>
              </Card>
              <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/10 dark:to-green-900/20">
                <p className="text-muted-foreground text-sm mb-2">Active Users</p>
                <p className="text-3xl font-bold">{analytics.activeUsers}</p>
              </Card>
              <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/10 dark:to-orange-900/20">
                <p className="text-muted-foreground text-sm mb-2">Avg Burnout Score</p>
                <p className="text-3xl font-bold">{analytics.avgBurnoutScore.toFixed(1)}</p>
              </Card>
              <Card className="p-6 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/10 dark:to-red-900/20">
                <p className="text-muted-foreground text-sm mb-2">High/Critical Risk</p>
                <p className="text-3xl font-bold">{analytics.riskDistribution.high + analytics.riskDistribution.critical}</p>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">Risk Distribution</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {Object.entries(analytics.riskDistribution).map(([level, count]) => (
                  <div key={level} className="p-4 bg-muted rounded-lg text-center">
                    <p className="text-sm font-medium capitalize mb-2">{level}</p>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {((count / analytics.totalUsers) * 100).toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* System Health Tab */}
        {activeTab === 'health' && systemHealth && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Service Status</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(systemHealth.services).map(([serviceName, service]: [string, any]) => (
                  <Card key={serviceName} className="p-4 border-l-4 border-l-green-500">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold">{serviceName}</p>
                        <p className="text-sm text-muted-foreground mt-1">Status: {service.status}</p>
                        <p className="text-sm text-muted-foreground">Uptime: {service.uptime}</p>
                      </div>
                      <span className="text-2xl">✅</span>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Audit Logs Tab */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Audit Logs</h2>
              <div className="space-y-3">
                {[
                  { action: 'User Login', user: 'john.doe@example.com', timestamp: '5 min ago' },
                  { action: 'Score Calculated', user: 'System', timestamp: '12 min ago' },
                  { action: 'Alert Generated', user: 'System', timestamp: '25 min ago' },
                  { action: 'User Created', user: 'admin@example.com', timestamp: '1 hour ago' },
                ].map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">{log.action}</p>
                      <p className="text-xs text-muted-foreground">by {log.user}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">System Configuration</h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Burnout Score Thresholds</label>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground mb-1">Low Risk</p>
                      <p className="font-semibold">0-30</p>
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground mb-1">Moderate Risk</p>
                      <p className="font-semibold">30-60</p>
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground mb-1">High Risk</p>
                      <p className="font-semibold">60-80</p>
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-xs text-muted-foreground mb-1">Critical Risk</p>
                      <p className="font-semibold">80-100</p>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-3">Algorithm Weights</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Work Hours</label>
                      <Input type="number" defaultValue="0.20" step="0.05" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Stress Level</label>
                      <Input type="number" defaultValue="0.25" step="0.05" />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1 block">Sleep Quality</label>
                      <Input type="number" defaultValue="0.25" step="0.05" />
                    </div>
                  </div>
                </div>
                <Button className="bg-gradient-to-r from-red-600 to-orange-600">Save Settings</Button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
