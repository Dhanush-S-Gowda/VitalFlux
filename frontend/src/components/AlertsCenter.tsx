import { AlertTriangle, Bell, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Alert {
  id: number;
  alert_type: string;
  severity: string;
  message: string;
  created_at: string;
  resolved: boolean;
}

export default function AlertsCenter() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = () => {
    fetch('http://localhost:8000/hospitals/1/alerts/')
      .then(res => res.json())
      .then(data => {
        setAlerts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch alerts", err);
        setLoading(false);
      });
  };

  const resolveAlert = async (alertId: number) => {
    try {
      const res = await fetch(`http://localhost:8000/hospitals/1/alerts/${alertId}/resolve`, {
        method: 'PUT',
      });
      if (res.ok) {
        fetchAlerts(); // Refresh the list
      }
    } catch (err) {
      console.error("Failed to resolve alert", err);
    }
  };

  const getAlertIcon = (severity: string) => {
    if (severity === 'Critical') return <AlertTriangle className="w-5 h-5 text-red-600" />;
    if (severity === 'Warning') return <Bell className="w-5 h-5 text-yellow-600" />;
    return <Clock className="w-5 h-5 text-blue-600" />;
  };

  const getSeverityBadge = (severity: string) => {
    const badges = {
      'Critical': 'bg-red-100 text-red-800 border-red-300',
      'Warning': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'Info': 'bg-blue-100 text-blue-800 border-blue-300',
    };
    return badges[severity as keyof typeof badges] || badges['Info'];
  };

  const getSeverityTheme = (severity: string) => {
    const themes = {
      Critical: {
        container: 'bg-red-50 border-red-100',
        accentBorder: 'border-l-4 border-red-500',
        iconBg: 'bg-red-100',
        text: 'text-red-900',
      },
      Warning: {
        container: 'bg-yellow-50 border-yellow-100',
        accentBorder: 'border-l-4 border-yellow-500',
        iconBg: 'bg-yellow-100',
        text: 'text-yellow-900',
      },
      Info: {
        container: 'bg-blue-50 border-blue-100',
        accentBorder: 'border-l-4 border-blue-500',
        iconBg: 'bg-blue-100',
        text: 'text-blue-900',
      }
    } as const;
    return themes[severity as keyof typeof themes] || themes.Info;
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'active') return !alert.resolved;
    if (filter === 'critical') return alert.severity === 'Critical' && !alert.resolved;
    if (filter === 'warning') return alert.severity === 'Warning' && !alert.resolved;
    if (filter === 'resolved') return alert.resolved;
    return true;
  });

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">Alerts Center</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Monitor and manage all hospital system alerts</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <Bell className="w-5 h-5 text-gray-600" />
              <h3 className="font-coolvetica text-neutral-black">Total Alerts</h3>
            </div>
            <p className="font-coolvetica text-gray-900 text-3xl font-bold">{alerts.length}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-6 border border-red-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-coolvetica text-red-900">Critical</h3>
            </div>
            <p className="font-coolvetica text-red-700 text-3xl font-bold">
              {alerts.filter(a => a.severity === 'Critical' && !a.resolved).length}
            </p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <Bell className="w-5 h-5 text-yellow-600" />
              <h3 className="font-coolvetica text-yellow-900">Warning</h3>
            </div>
            <p className="font-coolvetica text-yellow-700 text-3xl font-bold">
              {alerts.filter(a => a.severity === 'Warning' && !a.resolved).length}
            </p>
          </div>
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <h3 className="font-coolvetica text-blue-900">Active</h3>
            </div>
            <p className="font-coolvetica text-blue-700 text-3xl font-bold">
              {alerts.filter(a => !a.resolved).length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-coolvetica ${
              filter === 'all' ? 'bg-bright-blue text-white' : 'bg-soft-gray text-neutral-black border border-titanium'
            }`}
          >
            All Alerts
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg font-coolvetica ${
              filter === 'active' ? 'bg-bright-blue text-white' : 'bg-soft-gray text-neutral-black border border-titanium'
            }`}
          >
            Active Only
          </button>
          <button
            onClick={() => setFilter('critical')}
            className={`px-4 py-2 rounded-lg font-coolvetica ${
              filter === 'critical' ? 'bg-neon-orange text-white' : 'bg-soft-gray text-neutral-black border border-titanium'
            }`}
          >
            Critical
          </button>
          <button
            onClick={() => setFilter('warning')}
            className={`px-4 py-2 rounded-lg font-coolvetica ${
              filter === 'warning' ? 'bg-bright-blue text-white' : 'bg-soft-gray text-neutral-black border border-titanium'
            }`}
          >
            Warning
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className={`px-4 py-2 rounded-lg font-coolvetica ${
              filter === 'resolved' ? 'bg-green-500 text-white' : 'bg-soft-gray text-neutral-black border border-titanium'
            }`}
          >
            Resolved
          </button>
        </div>

        {/* Alerts List */}
        <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="p-6 border-b border-titanium">
            <h2 className="font-coolvetica text-neutral-black">Recent Alerts</h2>
          </div>
          <div className="divide-y divide-titanium">
            {loading ? (
              <div className="p-6 text-center text-gray-500">Loading alerts...</div>
            ) : filteredAlerts.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No alerts found.</div>
            ) : (
              filteredAlerts.map((alert) => {
                const theme = getSeverityTheme(alert.severity);
                return (
                  <div key={alert.id} className={`p-6 transition-colors rounded-none md:rounded-lg ${theme.container} ${theme.accentBorder} ${theme.text}`}>
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${theme.iconBg}`}>
                        {getAlertIcon(alert.severity)}
                      </div>
                      <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <h3 className="font-coolvetica text-neutral-black text-lg font-semibold">{alert.alert_type}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getSeverityBadge(alert.severity)}`}>
                            {alert.severity}
                          </span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          alert.resolved ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-red-100 text-red-700 border border-red-300'
                        }`}>
                          {alert.resolved ? '✓ Resolved' : '● Active'}
                        </span>
                      </div>
                      <p className="font-helvetica text-neutral-black opacity-80 mb-3 text-sm leading-relaxed">{alert.message}</p>
                      <div className="flex items-center justify-between gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-md">
                          <Clock className="w-4 h-4" />
                          {new Date(alert.created_at).toLocaleString()}
                        </span>
                        {!alert.resolved && (
                          <button
                            onClick={() => resolveAlert(alert.id)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg font-coolvetica text-sm hover:bg-green-700 transition-colors flex items-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Mark as Resolved
                          </button>
                        )}
                      </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
