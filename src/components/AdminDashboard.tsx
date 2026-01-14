import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Users, Clock, CheckCircle, XCircle, Search, 
  Eye, Trash2, RefreshCw, Filter, ChevronDown, ExternalLink,
  FileSpreadsheet, Loader2, AlertCircle, Mail, Send, Copy
} from 'lucide-react';

interface RSVP {
  id: string;
  full_name: string;
  email: string;
  contact_number: string;
  address: string;
  payment_method: string;
  receipt_url: string;
  receipt_filename: string;
  status: string;
  notes: string;
  confirmation_code: string;
  created_at: string;
}

const AdminDashboard: React.FC = () => {
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [filteredRsvps, setFilteredRsvps] = useState<RSVP[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRsvp, setSelectedRsvp] = useState<RSVP | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<{ id: string; status: 'success' | 'error'; message: string } | null>(null);

  const fetchRsvps = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('rsvps')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRsvps(data || []);
      setFilteredRsvps(data || []);
    } catch (error) {
      console.error('Error fetching RSVPs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRsvps();
  }, []);

  useEffect(() => {
    let filtered = rsvps;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        rsvp =>
          rsvp.full_name.toLowerCase().includes(term) ||
          rsvp.email.toLowerCase().includes(term) ||
          rsvp.contact_number.includes(term) ||
          (rsvp.confirmation_code && rsvp.confirmation_code.toLowerCase().includes(term))
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(rsvp => rsvp.status === statusFilter);
    }

    setFilteredRsvps(filtered);
  }, [searchTerm, statusFilter, rsvps]);

  const sendStatusEmail = async (rsvp: RSVP, newStatus: string) => {
    if (newStatus !== 'confirmed' && newStatus !== 'rejected') return;
    
    setSendingEmail(rsvp.id);
    setEmailStatus(null);

    try {
      const { data, error } = await supabase.functions.invoke('send-email', {
        body: {
          type: newStatus === 'confirmed' ? 'payment_verified' : 'payment_rejected',
          to: rsvp.email,
          guestName: rsvp.full_name,
          confirmationCode: rsvp.confirmation_code || 'N/A'
        }
      });

      if (error) throw error;

      setEmailStatus({
        id: rsvp.id,
        status: 'success',
        message: `Email sent to ${rsvp.email}`
      });

      setTimeout(() => setEmailStatus(null), 3000);
    } catch (error: any) {
      console.error('Failed to send email:', error);
      setEmailStatus({
        id: rsvp.id,
        status: 'error',
        message: 'Failed to send email notification'
      });
    } finally {
      setSendingEmail(null);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const rsvp = rsvps.find(r => r.id === id);
    if (!rsvp) return;

    const previousStatus = rsvp.status;

    try {
      const { error } = await supabase
        .from('rsvps')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setRsvps(prev =>
        prev.map(r =>
          r.id === id ? { ...r, status: newStatus } : r
        )
      );

      if (selectedRsvp?.id === id) {
        setSelectedRsvp(prev => prev ? { ...prev, status: newStatus } : null);
      }

      // Send email notification for confirmed/rejected status changes
      if ((newStatus === 'confirmed' || newStatus === 'rejected') && previousStatus !== newStatus) {
        await sendStatusEmail({ ...rsvp, status: newStatus }, newStatus);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const deleteRsvp = async (id: string) => {
    if (!confirm('Are you sure you want to delete this RSVP?')) return;

    try {
      const { error } = await supabase.from('rsvps').delete().eq('id', id);
      if (error) throw error;

      setRsvps(prev => prev.filter(rsvp => rsvp.id !== id));
      setShowModal(false);
      setSelectedRsvp(null);
    } catch (error) {
      console.error('Error deleting RSVP:', error);
    }
  };

  const copyConfirmationCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const exportToExcel = () => {
    setIsExporting(true);

    try {
      const headers = [
        'Confirmation Code',
        'Full Name',
        'Email',
        'Contact Number',
        'Address',
        'Payment Method',
        'Receipt URL',
        'Status',
        'Notes',
        'Submitted At'
      ];

      const rows = filteredRsvps.map(rsvp => [
        rsvp.confirmation_code || '',
        rsvp.full_name,
        rsvp.email,
        rsvp.contact_number,
        `"${rsvp.address.replace(/"/g, '""')}"`,
        rsvp.payment_method,
        rsvp.receipt_url || '',
        rsvp.status,
        `"${(rsvp.notes || '').replace(/"/g, '""')}"`,
        new Date(rsvp.created_at).toLocaleString()
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `rsvp-export-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const resendEmail = async (rsvp: RSVP, type: 'confirmation' | 'status') => {
    setSendingEmail(rsvp.id);
    setEmailStatus(null);

    try {
      let emailType = 'rsvp_confirmation';
      if (type === 'status') {
        emailType = rsvp.status === 'confirmed' ? 'payment_verified' : 'payment_rejected';
      }

      const { error } = await supabase.functions.invoke('send-email', {
        body: {
          type: emailType,
          to: rsvp.email,
          guestName: rsvp.full_name,
          confirmationCode: rsvp.confirmation_code || 'N/A',
          paymentMethod: rsvp.payment_method
        }
      });

      if (error) throw error;

      setEmailStatus({
        id: rsvp.id,
        status: 'success',
        message: `Email sent to ${rsvp.email}`
      });

      setTimeout(() => setEmailStatus(null), 3000);
    } catch (error: any) {
      console.error('Failed to send email:', error);
      setEmailStatus({
        id: rsvp.id,
        status: 'error',
        message: 'Failed to send email'
      });
    } finally {
      setSendingEmail(null);
    }
  };

  const stats = {
    total: rsvps.length,
    pending: rsvps.filter(r => r.status === 'pending').length,
    confirmed: rsvps.filter(r => r.status === 'confirmed').length,
    rejected: rsvps.filter(r => r.status === 'rejected').length
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      confirmed: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total RSVPs</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="bg-indigo-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-amber-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
            </div>
            <div className="bg-amber-100 p-3 rounded-full">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Confirmed</p>
              <p className="text-3xl font-bold text-gray-900">{stats.confirmed}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Rejected</p>
              <p className="text-3xl font-bold text-gray-900">{stats.rejected}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="rejected">Rejected</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              onClick={fetchRsvps}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Refresh</span>
            </button>

            <button
              onClick={exportToExcel}
              disabled={isExporting || filteredRsvps.length === 0}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <FileSpreadsheet className="h-5 w-5" />
              )}
              <span>Export to Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* RSVP Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <span className="ml-3 text-gray-600">Loading RSVPs...</span>
          </div>
        ) : filteredRsvps.length === 0 ? (
          <div className="text-center py-20">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No RSVPs found</p>
            <p className="text-gray-400 text-sm mt-1">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'RSVPs will appear here once submitted'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Guest Info
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRsvps.map((rsvp) => (
                  <tr key={rsvp.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <code className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-1 rounded">
                          {rsvp.confirmation_code || 'N/A'}
                        </code>
                        {rsvp.confirmation_code && (
                          <button
                            onClick={() => copyConfirmationCode(rsvp.confirmation_code)}
                            className="text-gray-400 hover:text-indigo-600"
                            title="Copy code"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-900">{rsvp.full_name}</p>
                        <p className="text-sm text-gray-500 truncate max-w-xs">{rsvp.address}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-gray-900">{rsvp.email}</p>
                        <p className="text-sm text-gray-500">{rsvp.contact_number}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          rsvp.payment_method === 'gcash' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {rsvp.payment_method === 'gcash' ? 'GCash' : 'Bank'}
                        </span>
                        {rsvp.receipt_url && (
                          <a
                            href={rsvp.receipt_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-800"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(rsvp.status)}`}>
                          {rsvp.status.charAt(0).toUpperCase() + rsvp.status.slice(1)}
                        </span>
                        {emailStatus?.id === rsvp.id && (
                          <span className={`text-xs ${emailStatus.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                            {emailStatus.status === 'success' ? 'Sent!' : 'Failed'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => {
                            setSelectedRsvp(rsvp);
                            setShowModal(true);
                          }}
                          className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="View Details"
                        >
                          <Eye className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => resendEmail(rsvp, 'confirmation')}
                          disabled={sendingEmail === rsvp.id}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50"
                          title="Resend Email"
                        >
                          {sendingEmail === rsvp.id ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            <Mail className="h-5 w-5" />
                          )}
                        </button>
                        <button
                          onClick={() => deleteRsvp(rsvp.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showModal && selectedRsvp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">RSVP Details</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedRsvp(null);
                }}
                className="text-white/80 hover:text-white"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Confirmation Code */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-dashed border-indigo-300 rounded-xl p-4 text-center">
                <p className="text-sm text-gray-500 mb-1">Confirmation Code</p>
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-2xl font-bold text-indigo-600 tracking-wider font-mono">
                    {selectedRsvp.confirmation_code || 'N/A'}
                  </span>
                  {selectedRsvp.confirmation_code && (
                    <button
                      onClick={() => copyConfirmationCode(selectedRsvp.confirmation_code)}
                      className="p-1 text-indigo-500 hover:text-indigo-700"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Full Name</label>
                  <p className="text-gray-900 font-semibold">{selectedRsvp.full_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Email</label>
                  <p className="text-gray-900">{selectedRsvp.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact Number</label>
                  <p className="text-gray-900">{selectedRsvp.contact_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Payment Method</label>
                  <p className="text-gray-900">
                    {selectedRsvp.payment_method === 'gcash' ? 'GCash' : 'Bank Transfer'}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Address</label>
                <p className="text-gray-900">{selectedRsvp.address}</p>
              </div>

              {selectedRsvp.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Notes</label>
                  <p className="text-gray-900">{selectedRsvp.notes}</p>
                </div>
              )}

              {selectedRsvp.receipt_url && (
                <div>
                  <label className="text-sm font-medium text-gray-500 block mb-2">Payment Receipt</label>
                  <a
                    href={selectedRsvp.receipt_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>View Receipt ({selectedRsvp.receipt_filename})</span>
                  </a>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-500 block mb-2">Current Status</label>
                <span className={`px-4 py-2 rounded-full text-sm font-medium border ${getStatusBadge(selectedRsvp.status)}`}>
                  {selectedRsvp.status.charAt(0).toUpperCase() + selectedRsvp.status.slice(1)}
                </span>
              </div>

              <div className="border-t pt-6">
                <label className="text-sm font-medium text-gray-500 block mb-3">Update Status & Send Notification</label>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => updateStatus(selectedRsvp.id, 'pending')}
                    disabled={selectedRsvp.status === 'pending'}
                    className="px-4 py-2 bg-amber-100 text-amber-800 rounded-lg font-medium hover:bg-amber-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark as Pending
                  </button>
                  <button
                    onClick={() => updateStatus(selectedRsvp.id, 'confirmed')}
                    disabled={selectedRsvp.status === 'confirmed' || sendingEmail === selectedRsvp.id}
                    className="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-medium hover:bg-green-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {sendingEmail === selectedRsvp.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Confirm & Notify</span>
                  </button>
                  <button
                    onClick={() => updateStatus(selectedRsvp.id, 'rejected')}
                    disabled={selectedRsvp.status === 'rejected' || sendingEmail === selectedRsvp.id}
                    className="px-4 py-2 bg-red-100 text-red-800 rounded-lg font-medium hover:bg-red-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {sendingEmail === selectedRsvp.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Reject & Notify</span>
                  </button>
                </div>
                {emailStatus?.id === selectedRsvp.id && (
                  <p className={`mt-2 text-sm ${emailStatus.status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                    {emailStatus.message}
                  </p>
                )}
              </div>

              <div className="border-t pt-6">
                <label className="text-sm font-medium text-gray-500 block mb-3">Resend Email</label>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => resendEmail(selectedRsvp, 'confirmation')}
                    disabled={sendingEmail === selectedRsvp.id}
                    className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg font-medium hover:bg-blue-200 transition-all disabled:opacity-50 flex items-center space-x-2"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Resend Confirmation</span>
                  </button>
                  {(selectedRsvp.status === 'confirmed' || selectedRsvp.status === 'rejected') && (
                    <button
                      onClick={() => resendEmail(selectedRsvp, 'status')}
                      disabled={sendingEmail === selectedRsvp.id}
                      className="px-4 py-2 bg-purple-100 text-purple-800 rounded-lg font-medium hover:bg-purple-200 transition-all disabled:opacity-50 flex items-center space-x-2"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Resend Status Email</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="border-t pt-6 flex justify-between">
                <button
                  onClick={() => deleteRsvp(selectedRsvp.id)}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-all flex items-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete RSVP</span>
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedRsvp(null);
                  }}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
