import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import api from '../../services/api';

/**
 * Student Fees Portal Component
 * Updated with Indian Rupee (₹) currency formatting.
 */
const StudentFees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    setLoading(true);
    try {
      const res = await api.get('/fees');
      setFees(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch student fees:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalInvoiced = fees.reduce((acc, f) => acc + f.totalAmount, 0);
  const totalPaid = fees.reduce((acc, f) => acc + (f.paidAmount || 0), 0);
  const totalBalance = totalInvoiced - totalPaid;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fee Invoices & Payments</h1>
        <p className="text-sm text-slate-500 mt-1">Review your semester fee breakdowns, payment status, and institutional financial clearances.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Invoiced</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">₹{totalInvoiced.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Total Paid
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">₹{totalPaid.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-xs font-semibold text-rose-600 uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Balance Due
          </div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1">₹{totalBalance.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Fee Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-4 px-6">Academic Session / Sem</th>
                <th className="py-4 px-6">Fee Breakdown</th>
                <th className="py-4 px-6">Total Amount</th>
                <th className="py-4 px-6">Paid Amount</th>
                <th className="py-4 px-6">Due Date</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">Loading fee invoices...</td>
                </tr>
              ) : fees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">No fee invoices found.</td>
                </tr>
              ) : (
                fees.map((fee) => (
                  <tr key={fee._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      {fee.academicSession} (Sem {fee.semester})
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-xs text-slate-600">Tuition: ₹{fee.tuitionFee?.toLocaleString('en-IN')}</div>
                      <div className="text-xs text-slate-500">Library: ₹{fee.libraryFee?.toLocaleString('en-IN')} | Lab: ₹{fee.laboratoryFee?.toLocaleString('en-IN')}</div>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      ₹{fee.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 font-semibold text-emerald-700">
                      ₹{fee.paidAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {new Date(fee.dueDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        fee.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : fee.status === 'partial'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {fee.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentFees;
