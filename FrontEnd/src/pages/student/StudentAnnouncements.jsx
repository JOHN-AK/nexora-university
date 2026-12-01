import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Pin, Calendar, Check } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Announcements Component
 * Displays published announcements and allows marking them as read.
 */
const StudentAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements');
      setAnnouncements(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.post(`/announcements/${id}/read`);
      setAnnouncements(prev =>
        prev.map(a => (a._id === id ? { ...a, isRead: true } : a))
      );
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Campus Announcements & Notices</h1>
        <p className="text-sm text-slate-500 mt-1">Stay informed with official academic bulletins, exam schedules, and institutional notices.</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 shadow-sm text-slate-500">
            Loading campus announcements...
          </div>
        ) : announcements.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-100 shadow-sm text-slate-500">
            No announcements available right now.
          </div>
        ) : (
          announcements.map((ann) => (
            <div
              key={ann._id}
              className={`bg-white p-6 rounded-2xl border transition-all shadow-sm ${
                !ann.isRead ? 'border-blue-200 bg-blue-50/10' : 'border-slate-100'
              }`}
            >
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {ann.isPinned && <Pin className="w-4 h-4 text-amber-500 flex-shrink-0 fill-amber-500" />}
                    <h2 className="text-lg font-bold text-slate-900">{ann.title}</h2>
                    {!ann.isRead && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
                        New
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="capitalize px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">{ann.category}</span>
                    <span>•</span>
                    <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {!ann.isRead ? (
                  <button
                    onClick={() => handleMarkAsRead(ann._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" /> Mark as Read
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> Read
                  </span>
                )}
              </div>

              <div className="mt-4 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {ann.content}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentAnnouncements;