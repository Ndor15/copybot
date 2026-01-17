'use client';

import { useEffect, useState } from 'react';

export function MonitorControl() {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkStatus = async () => {
    try {
      const response = await fetch('/api/monitor');
      const data = await response.json();
      if (data.success) {
        setIsActive(data.isActive);
      }
    } catch (err) {
      console.error('Error checking monitor status:', err);
    }
  };

  const toggleMonitor = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isActive ? 'stop' : 'start',
        }),
      });

      const data = await response.json();
      if (data.success) {
        await checkStatus();
      }
    } catch (err) {
      console.error('Error toggling monitor:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">Copy Trading Monitor</h3>
          <p className="text-gray-400 text-sm">
            {isActive
              ? 'Actively monitoring and copying trades'
              : 'Monitor is stopped. Start to begin copying trades.'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span
              className={`w-4 h-4 rounded-full ${
                isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-600'
              }`}
            />
            <span className="text-white font-semibold">
              {isActive ? 'Active' : 'Stopped'}
            </span>
          </div>
          <button
            onClick={toggleMonitor}
            disabled={loading}
            className={`px-8 py-3 rounded-lg font-bold text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed ${
              isActive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {loading ? 'Loading...' : isActive ? 'Stop Monitor' : 'Start Monitor'}
          </button>
        </div>
      </div>
    </div>
  );
}
