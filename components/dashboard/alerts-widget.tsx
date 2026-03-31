'use client';

import { Card } from '@/components/ui/card';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

interface Alert {
  id: string;
  level: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  action?: string;
  timestamp: string;
}

interface AlertsWidgetProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
}

const getAlertIcon = (level: string) => {
  switch (level) {
    case 'critical':
      return <AlertCircle className="w-5 h-5 text-red-600" />;
    case 'warning':
      return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    default:
      return <Info className="w-5 h-5 text-blue-600" />;
  }
};

const getAlertStyle = (level: string) => {
  switch (level) {
    case 'critical':
      return 'bg-red-50 border-red-200 text-red-900';
    case 'warning':
      return 'bg-yellow-50 border-yellow-200 text-yellow-900';
    default:
      return 'bg-blue-50 border-blue-200 text-blue-900';
  }
};

export default function AlertsWidget({ alerts, onDismiss }: AlertsWidgetProps) {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-primary" />
        Alerts & Notifications
      </h3>

      {alerts.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No active alerts</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border-l-4 ${getAlertStyle(alert.level)}`}
            >
              <div className="flex items-start gap-3">
                {getAlertIcon(alert.level)}
                <div className="flex-1">
                  <h4 className="font-semibold text-sm">{alert.title}</h4>
                  <p className="text-sm opacity-90 mt-1">{alert.message}</p>
                  {alert.action && (
                    <button className="text-xs font-semibold mt-2 underline hover:opacity-75">
                      {alert.action}
                    </button>
                  )}
                </div>
                {onDismiss && (
                  <button
                    onClick={() => onDismiss(alert.id)}
                    className="text-xs opacity-60 hover:opacity-100"
                  >
                    ✕
                  </button>
                )}
              </div>
              <p className="text-xs opacity-60 mt-2">{alert.timestamp}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
