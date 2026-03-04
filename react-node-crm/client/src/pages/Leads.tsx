import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Edit2, Phone, Mail, Search, Filter, FileDown, Info, X, FileText } from 'lucide-react';
import api from '../lib/axios';
import EntityDetail from '../components/EntityDetail';

interface Lead {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'LOST' | 'WON';
    source: string | null;
    value: number | null;
    score: number | null;
    owner?: { id: string; name: string };
    createdAt: string;
}

const Leads = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [newLead, setNewLead] = useState({ name: '', email: '', phone: '', value: '', status: 'NEW' });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [showDetail, setShowDetail] = useState(false);

    const [templates, setTemplates] = useState<any[]>([]);

    useEffect(() => {
        fetchLeads();
        fetchTemplates();
    }, []);

    const fetchLeads = async () => {
        try {
            const { data } = await api.get('/leads');
            setLeads(data);
        } catch (error) {
            console.error('Failed to fetch leads', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTemplates = async () => {
        try {
            const { data } = await api.get('/templates');
            setTemplates(data);
        } catch (error) {
            console.error('Failed to fetch templates', error);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/reports/leads/pdf', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'leads_report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('PDF Export failed', error);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && editId) {
                await api.put(`/leads/${editId}`, {
                    ...newLead,
                    value: newLead.value ? Number(newLead.value) : null
                });
            } else {
                await api.post('/leads', {
                    ...newLead,
                    value: newLead.value ? Number(newLead.value) : null
                });
            }
            setShowModal(false);
            setIsEditing(false);
            setEditId(null);
            setNewLead({ name: '', email: '', phone: '', value: '', status: 'NEW' });
            fetchLeads();
        } catch (error) {
            console.error('Failed to save lead', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this lead?')) {
            try {
                await api.delete(`/leads/${id}`);
                fetchLeads();
            } catch (error) {
                console.error('Failed to delete lead', error);
            }
        }
    };

    const handleEdit = (lead: Lead) => {
        setNewLead({
            name: lead.name,
            email: lead.email || '',
            phone: lead.phone || '',
            value: lead.value ? lead.value.toString() : '',
            status: lead.status
        });
        setEditId(lead.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailData, setEmailData] = useState({ subject: '', body: '', to: '', leadId: '' });

    const applyTemplate = (template: any) => {
        setEmailData({ ...emailData, subject: template.subject, body: template.body });
    };

    const handleSendEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/emails/send', {
                subject: emailData.subject,
                body: emailData.body,
                sentTo: emailData.to,
                entityId: emailData.leadId,
                entityType: 'LEAD'
            });
            setShowEmailModal(false);
            setEmailData({ subject: '', body: '', to: '', leadId: '' });
            alert('Simulated email sent!');
        } catch (error) {
            console.error('Failed to send email', error);
        }
    };

    const filteredLeads = useMemo(() => {
        return leads.filter(lead => {
            const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (lead.email && lead.email.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesStatus = statusFilter === 'ALL' || lead.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [leads, searchTerm, statusFilter]);

    const statusColors = {
        NEW: 'bg-blue-100 text-blue-800 border-blue-200',
        CONTACTED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        QUALIFIED: 'bg-purple-100 text-purple-800 border-purple-200',
        WON: 'bg-green-100 text-green-800 border-green-200',
        LOST: 'bg-red-100 text-red-800 border-red-200',
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Leads Management</h1>
                    <p className="mt-1 text-sm text-gray-500">Track and convert your potential customers into deals.</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={handleExport}
                        className="flex items-center px-4 py-2 text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-all font-bold text-sm"
                    >
                        <FileDown className="w-4 h-4 mr-2" />
                        Export PDF
                    </button>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center justify-center px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-200 transition-all font-medium text-sm"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Add New Lead
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative col-span-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search leads by name or email..."
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                        className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none appearance-none"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="NEW">New</option>
                        <option value="CONTACTED">Contacted</option>
                        <option value="QUALIFIED">Qualified</option>
                        <option value="WON">Won</option>
                        <option value="LOST">Lost</option>
                    </select>
                </div>
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-500 font-medium">Loading leads...</p>
                </div>
            ) : filteredLeads.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">No leads found</h3>
                    <p className="text-gray-500 mt-1 max-w-xs mx-auto">
                        {searchTerm || statusFilter !== 'ALL'
                            ? "Try adjusting your search or filters to find what you're looking for."
                            : "Start your sales journey by adding your first potential customer!"}
                    </p>
                    {(searchTerm || statusFilter !== 'ALL') && (
                        <button
                            onClick={() => { setSearchTerm(''); setStatusFilter('ALL'); }}
                            className="mt-4 text-blue-600 font-medium hover:underline"
                        >
                            Clear all filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Lead Info</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider text-center">AI Score</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Contact Details</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredLeads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-gray-900 flex items-center">
                                                {lead.name}
                                                <button
                                                    onClick={() => { setSelectedLead(lead); setShowDetail(true); }}
                                                    className="ml-2 p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                                                >
                                                    <Info className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                            <div className="text-xs text-gray-500 mt-0.5 flex items-center">
                                                <span className="w-2 h-2 rounded-full bg-gray-300 mr-2"></span>
                                                {lead.source || 'Direct Entry'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-full border ${statusColors[lead.status]}`}>
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col items-center">
                                                <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden mb-1">
                                                    <div className="h-full bg-indigo-500" style={{ width: `${lead.score || 0}%` }}></div>
                                                </div>
                                                <span className="text-[10px] font-bold text-indigo-600">{lead.score || 0}/100</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col space-y-1.5">
                                                {lead.email && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Mail className="w-3.5 h-3.5 mr-2 text-gray-400" /> {lead.email}
                                                    </div>
                                                )}
                                                {lead.phone && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Phone className="w-3.5 h-3.5 mr-2 text-gray-400" /> {lead.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                                            <button
                                                onClick={() => {
                                                    setEmailData({ ...emailData, to: lead.email || '', leadId: lead.id });
                                                    setShowEmailModal(true);
                                                }}
                                                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                title="Send Email"
                                                disabled={!lead.email}
                                            >
                                                <Mail className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleEdit(lead)}
                                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                title="Edit Lead"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(lead.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Delete Lead">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
                        <span>Showing {filteredLeads.length} of {leads.length} leads</span>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Lead' : 'Add New Lead'}</h2>
                            <button onClick={() => { setShowModal(false); setIsEditing(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="w-6 h-6 rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Company / Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Acme Corp"
                                    required
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                                    value={newLead.name}
                                    onChange={e => setNewLead({ ...newLead, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Email</label>
                                    <input
                                        type="email"
                                        placeholder="john@example.com"
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newLead.email}
                                        onChange={e => setNewLead({ ...newLead, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Phone</label>
                                    <input
                                        type="text"
                                        placeholder="+1 234..."
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newLead.phone}
                                        onChange={e => setNewLead({ ...newLead, phone: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Expected Value</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                                        <input
                                            type="number"
                                            placeholder="0.00"
                                            className="w-full border border-gray-200 pl-7 pr-3 py-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={newLead.value}
                                            onChange={e => setNewLead({ ...newLead, value: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Initial Status</label>
                                    <select
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-no-repeat bg-[right_1rem_center] bg-[length:1em_1em]"
                                        value={newLead.status}
                                        onChange={e => setNewLead({ ...newLead, status: e.target.value as any })}
                                    >
                                        <option value="NEW">New</option>
                                        <option value="CONTACTED">Contacted</option>
                                        <option value="QUALIFIED">Qualified</option>
                                        <option value="WON">Won</option>
                                        <option value="LOST">Lost</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => { setShowModal(false); setIsEditing(false); setEditId(null); }}
                                    className="flex-1 py-3 px-4 text-gray-700 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 px-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all border-b-4 border-blue-800 active:border-b-0 active:translate-y-1"
                                >
                                    {isEditing ? 'Update Lead' : 'Create Lead'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showEmailModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-900">Compose Email</h2>
                            <button onClick={() => setShowEmailModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <Plus className="w-6 h-6 rotate-45" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            {/* Template Selector */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Quick Templates</label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {templates.map(t => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => applyTemplate(t)}
                                            className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-all border border-indigo-100 flex items-center"
                                        >
                                            <FileText className="w-3 h-3 mr-1.5" />
                                            {t.name}
                                        </button>
                                    ))}
                                    {templates.length === 0 && <span className="text-xs text-gray-400 italic">No templates created yet</span>}
                                </div>
                            </div>

                            <form onSubmit={handleSendEmail} className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">To</label>
                                    <input
                                        type="text"
                                        readOnly
                                        className="w-full border border-gray-200 p-3 rounded-xl bg-gray-50 text-gray-500 outline-none"
                                        value={emailData.to}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Subject</label>
                                    <input
                                        type="text"
                                        placeholder="Enter subject"
                                        required
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={emailData.subject}
                                        onChange={e => setEmailData({ ...emailData, subject: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Message</label>
                                    <textarea
                                        placeholder="Write your message here..."
                                        required
                                        rows={5}
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                        value={emailData.body}
                                        onChange={e => setEmailData({ ...emailData, body: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-3 mt-8">
                                    <button
                                        type="button"
                                        onClick={() => setShowEmailModal(false)}
                                        className="flex-1 py-3 px-4 text-gray-700 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
                                    >
                                        Send Email
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <EntityDetail
                isOpen={showDetail}
                onClose={() => setShowDetail(false)}
                entityId={selectedLead?.id || ''}
                entityType="LEAD"
                entityData={selectedLead}
            />
        </div>
    );
};

export default Leads;
