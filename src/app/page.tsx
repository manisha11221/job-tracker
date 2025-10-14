'use client';

import { supabase } from '@/lib/supabase';
import { useEffect, useState, useMemo } from 'react';

type Application = {
  id: number;
  company_name: string;
  contact_number: string | null;
  application_source: string | null;
  job_role: string;
  applied_date_hr: string | null;
  application_status: string;
  applied_date_manisha: string | null;
  manisha_log: string | null;
  notes: string | null;
  recruiter_response: string | null;
  created_at: string;
};

export default function Home() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Filter & Pagination States
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilterFrom, setDateFilterFrom] = useState('');
  const [dateFilterTo, setDateFilterTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Dynamic

  const [formData, setFormData] = useState({
    company_name: '',
    contact_number: '',
    application_source: '',
    job_role: '',
    applied_date_hr: '',
    application_status: 'Applied',
    applied_date_manisha: '',
    manisha_log: [] as string[],
    notes: '',
    recruiter_response: '',
  });

  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching apps:', error);
    } else {
      setApplications(data || []);
    }
    setLoading(false);
  }

  // Filter applications
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch =
        app.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job_role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.application_status.toLowerCase().includes(searchTerm.toLowerCase());

      const anyDate = app.applied_date_hr || app.applied_date_manisha;
      let matchesDate = true;

      if (dateFilterFrom || dateFilterTo) {
        if (anyDate) {
          const appDate = new Date(anyDate);
          const fromDate = dateFilterFrom ? new Date(dateFilterFrom) : null;
          const toDate = dateFilterTo ? new Date(dateFilterTo) : null;

          if (fromDate && appDate < fromDate) matchesDate = false;
          if (toDate && appDate > toDate) matchesDate = false;
        } else {
          matchesDate = false;
        }
      }

      return matchesSearch && matchesDate;
    });
  }, [applications, searchTerm, dateFilterFrom, dateFilterTo]);

  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      company_name: '',
      contact_number: '',
      application_source: '',
      job_role: '',
      applied_date_hr: '',
      application_status: 'Applied',
      applied_date_manisha: '',
      manisha_log: [],
      notes: '',
      recruiter_response: '',
    });
    setShowForm(true);
  };

  const openEditForm = (app: Application) => {
    setEditingId(app.id);
    setFormData({
      company_name: app.company_name,
      contact_number: app.contact_number || '',
      application_source: app.application_source || '',
      job_role: app.job_role,
      applied_date_hr: app.applied_date_hr || '',
      application_status: app.application_status,
      applied_date_manisha: app.applied_date_manisha || '',
      manisha_log: app.manisha_log ? app.manisha_log.split(', ') : [],
      notes: app.notes || '',
      recruiter_response: app.recruiter_response || '',
    });
    setShowForm(true);
  };

  const handleCheckboxChange = (option: string) => {
    setFormData((prev) => {
      const isSelected = prev.manisha_log.includes(option);
      if (isSelected) {
        return { ...prev, manisha_log: prev.manisha_log.filter((item) => item !== option) };
      } else {
        return { ...prev, manisha_log: [...prev.manisha_log, option] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const dataToInsert = {
      company_name: formData.company_name,
      contact_number: formData.contact_number || null,
      application_source: formData.application_source || null,
      job_role: formData.job_role,
      applied_date_hr: formData.applied_date_hr || null,
      application_status: formData.application_status,
      applied_date_manisha: formData.applied_date_manisha || null,
      manisha_log: formData.manisha_log.length > 0 ? formData.manisha_log.join(', ') : null,
      notes: formData.notes || null,
      recruiter_response: formData.recruiter_response || null,
    };

    if (editingId) {
      const { error } = await supabase
        .from('applications')
        .update(dataToInsert)
        .eq('id', editingId);

      if (error) {
        console.error('Error updating app:', error);
        alert('Failed to update');
      } else {
        await fetchApplications();
        setShowForm(false);
      }
    } else {
      const { error } = await supabase.from('applications').insert([dataToInsert]);

      if (error) {
        console.error('Error adding app:', error);
        alert('Failed to save');
      } else {
        await fetchApplications();
        setShowForm(false);
      }
    }

    setSubmitting(false);
  };

  const handleDelete = async (id: number, companyName: string) => {
    if (!confirm(`Are you sure you want to delete "${companyName}"?`)) return;

    const { error } = await supabase.from('applications').delete().eq('id', id);

    if (error) {
      console.error('Error deleting app:', error);
      alert('Failed to delete');
    } else {
      await fetchApplications();
      setCurrentPage(1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">📋 Job Applications Tracker</h1>
          <p className="mt-2 text-gray-600">Track every application in one place</p>
        </header>

        {/* Controls: Show Entries, Search, Date Filters, Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-700 text-sm">Show</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="text-[black] px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-gray-700 text-sm">entries</span>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Search by company, role, or status..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="text-[black] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={dateFilterFrom}
                onChange={(e) => {
                  setDateFilterFrom(e.target.value);
                  setCurrentPage(1);
                }}
                className="text-[black] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="From"
              />
              <input
                type="date"
                value={dateFilterTo}
                onChange={(e) => {
                  setDateFilterTo(e.target.value);
                  setCurrentPage(1);
                }}
                className="text-[black] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="To"
              />
            </div>
          </div>

          <button
            onClick={openAddForm}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-md transition whitespace-nowrap"
          >
            ➕ Add New Application
          </button>
        </div>



        {filteredApplications.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-2xl mx-auto">
            <div className="text-5xl mb-4">📭</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">No matching applications</h2>
            <p className="text-gray-600 mb-6">Try adjusting your search or filters.</p>
            <button
              onClick={openAddForm}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition"
            >
              ➕ Add Your First Application
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-800 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold">S.No.</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Company</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Role</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Applied Date (HR)</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">HR&apos;s Log</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Manisha&apos;s Log</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Contact</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedApplications.map((app, index) => (
                      <tr key={app.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4 text-gray-900">
                          {(currentPage - 1) * itemsPerPage + index + 1}
                        </td>
                        <td className="px-4 py-4 font-medium text-gray-900">{app.company_name}</td>
                        <td className="px-4 py-4 text-gray-700">{app.job_role}</td>
                        <td className="px-4 py-4 text-gray-700">
                          {app.applied_date_hr
                            ? new Date(app.applied_date_hr).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                            : '—'}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${app.application_status === 'Applied'
                                ? 'bg-blue-100 text-blue-800'
                                : app.application_status === 'Accpted'
                                  ? 'bg-green-100 text-green-800'
                                  : app.application_status === 'Rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : app.application_status === 'Pending'
                                      ? 'bg-yellow-100 text-yellow-800'
                                      : app.application_status === 'Processing'
                                        ? 'bg-purple-100 text-purple-800'
                                        : app.application_status === 'Req. Closed'
                                          ? 'bg-orange-100 text-orange-800'
                                          : app.application_status === 'Processed'
                                            ? 'bg-amber-100 text-amber-800'
                                            : app.application_status === 'Email Sent'
                                              ? 'bg-cyan-100 text-cyan-800'
                                              : app.application_status === 'Interview Scheduled'
                                                ? 'bg-teal-100 text-teal-800'
                                                : app.application_status === 'Offer Received'
                                                  ? 'bg-lime-100 text-lime-800'
                                                  : 'bg-gray-100 text-gray-800'
                              }`}
                          >
                            {app.application_status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {app.manisha_log ? (
                            <div className="flex flex-wrap gap-1">
                              {app.manisha_log.split(', ').map((log, idx) => (
                                <span
                                  key={idx}
                                  className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${log === 'Message Sent'
                                      ? 'bg-green-100 text-green-800'
                                      : log === 'Call Connected'
                                        ? 'bg-orange-100 text-orange-800'
                                        : log === 'Email Delivered'
                                          ? 'bg-yellow-100 text-yellow-800'
                                          : log === 'Followed Up'
                                            ? 'bg-blue-100 text-blue-800'
                                            : log === 'No Response'
                                              ? 'bg-red-100 text-red-800'
                                              : 'bg-gray-100 text-gray-800'
                                    }`}
                                >
                                  {log.replace(/"/g, '&quot;')}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-gray-700">{app.contact_number}</td>
                        <td className="px-4 py-4 flex gap-2">
                          <button
                            onClick={() => openEditForm(app)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(app.id, app.company_name)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-gray-700">
                Page {currentPage} of {totalPages || 1}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}

        {/* FORM MODAL */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mt-10">
              <div className="p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {editingId ? '✏️ Edit Application' : '➕ Add New Application'}
                  </h2>
                  <button
                    onClick={() => setShowForm(false)}
                    className="text-gray-500 hover:text-gray-800 text-2xl"
                  >
                    &times;
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name}
                        onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Job Role *</label>
                      <input
                        type="text"
                        name="job_role"
                        value={formData.job_role}
                        onChange={(e) => setFormData({ ...formData, job_role: e.target.value })}
                        required
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Contact
                      </label>
                      <input
                        type="text"
                        name="contact_number"
                        value={formData.contact_number}
                        onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Application Source
                      </label>
                      <input
                        type="text"
                        name="application_source"
                        value={formData.application_source}
                        onChange={(e) => setFormData({ ...formData, application_source: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Applied Date (HR)
                      </label>
                      <input
                        type="date"
                        name="applied_date_hr"
                        value={formData.applied_date_hr}
                        onChange={(e) => setFormData({ ...formData, applied_date_hr: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Applied Date (Manisha)
                      </label>
                      <input
                        type="date"
                        name="applied_date_manisha"
                        value={formData.applied_date_manisha}
                        onChange={(e) =>
                          setFormData({ ...formData, applied_date_manisha: e.target.value })
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Application Status
                      </label>
                      <select
                        name="application_status"
                        value={formData.application_status}
                        onChange={(e) =>
                          setFormData({ ...formData, application_status: e.target.value })
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                      >
                        <option value="Applied">🔵 Applied</option>
                        <option value="Accpted">🟢 Accpted</option>
                        <option value="Rejected">🔴 Rejected</option>
                        <option value="Pending">🟡 Pending</option>
                        <option value="Processing">🟣 Processing</option>
                        <option value="Req. Closed">🟠 Req. Closed</option>
                        <option value="Processed">🟤 Processed</option>
                        <option value="Email Sent">🔵 Email Sent</option>
                        <option value="Interview Scheduled">🟢 Interview Scheduled</option>
                        <option value="Offer Received">🟩 Offer Received</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Manisha Log</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'Message Sent',
                        'Call Connected',
                        'Email Delivered',
                        'Followed Up',
                        'No Response',
                      ].map((option) => (
                        <label key={option} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.manisha_log.includes(option)}
                            onChange={() => handleCheckboxChange(option)}
                            className="h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500"
                          />
                          <span className="text-gray-900">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recruiter Response
                    </label>
                    <textarea
                      name="recruiter_response"
                      value={formData.recruiter_response}
                      onChange={(e) =>
                        setFormData({ ...formData, recruiter_response: e.target.value })
                      }
                      rows={2}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-5 py-2.5 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow transition disabled:opacity-60"
                    >
                      {submitting
                        ? 'Saving...'
                        : editingId
                          ? '✅ Update Application'
                          : '✅ Save Application'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}