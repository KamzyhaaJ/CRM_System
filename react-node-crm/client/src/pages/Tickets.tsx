import { useState, useEffect, useMemo } from 'react';
import { Plus, AlertCircle, CheckCircle, Clock, Edit2, Trash2, X, Info, Filter, Search } from 'lucide-react';
import api from '../lib/axios';
import EntityDetail from '../components/EntityDetail';

interface Ticket {
    id: string;
    title: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED' | 'RESOLVED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    createdAt: string;
    createdBy: { name: string };
    assignee?: { id: string; name: string };
}

const Tickets = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 'MEDIUM', status: 'OPEN' });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [showDetail, setShowDetail] = useState(false);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const { data } = await api.get('/tickets');
            setTickets(data);
        } catch (error) {
            console.error('Failed to fetch tickets', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && editId) {
                await api.put(`/tickets/${editId}`, newTicket);
            } else {
                await api.post('/tickets', newTicket);
            }
            setShowModal(false);
            setIsEditing(false);
            setEditId(null);
            setNewTicket({ title: '', description: '', priority: 'MEDIUM', status: 'OPEN' });
            fetchTickets();
        } catch (error) {
            console.error('Failed to save ticket', error);
        }
    };

    const handleEdit = (ticket: Ticket) => {
        setNewTicket({
            title: ticket.title,
            description: '',
            priority: ticket.priority,
            status: ticket.status
        });
        setEditId(ticket.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this ticket?')) {
            try {
                await api.delete(`/tickets/${id}`);
                fetchTickets();
            } catch (error) {
                console.error('Failed to delete ticket', error);
            }
        }
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            await api.put(`/tickets/${id}`, { status });
            fetchTickets();
        } catch (error) {
            console.error('Failed to update status', error);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'OPEN': return <AlertCircle className="w-4 h-4 text-red-500" />;
            case 'IN_PROGRESS': return <Clock className="w-4 h-4 text-yellow-500" />;
            case 'RESOLVED': return <CheckCircle className="w-4 h-4 text-green-500" />;
            default: return <CheckCircle className="w-4 h-4 text-gray-400" />;
        }
    };
    const filteredTickets = useMemo(() => {
        return tickets.filter(ticket => {
            const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (ticket.createdBy?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [tickets, searchTerm, statusFilter]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
                    <p className="mt-1 text-sm text-gray-500">Track and resolve customer issues through collaboration.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center justify-center px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all font-medium text-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    New Support Ticket
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <div className="relative col-span-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search tickets by title, ID, or creator..."
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                        className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                    </select>
                </div>
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
                </div>
            ) : filteredTickets.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-dotted border-gray-200 shadow-sm">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">No tickets found</h3>
                    <p className="text-gray-500 mt-1 max-w-xs mx-auto">
                        {searchTerm || statusFilter !== 'ALL'
                            ? "Try adjusting your filters to find what you're looking for."
                            : "Queue is clear! All tickets are resolved."}
                    </p>
                    {(searchTerm || statusFilter !== 'ALL') && (
                        <button
                            onClick={() => { setSearchTerm(''); setStatusFilter('ALL'); }}
                            className="mt-4 text-indigo-600 font-medium hover:underline"
                        >
                            Reset filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ticket Details</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Priority</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ownership</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredTickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-indigo-50/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-gray-900 flex items-center">
                                                {ticket.title}
                                                <button
                                                    onClick={() => { setSelectedTicket(ticket); setShowDetail(true); }}
                                                    className="ml-2 p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                                                >
                                                    <Info className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                            <div className="text-[10px] text-gray-500 mt-0.5 font-mono uppercase">ID: #{ticket.id.slice(0, 8)}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div
                                                className="flex items-center cursor-pointer group"
                                                onClick={() => updateStatus(ticket.id, ticket.status === 'OPEN' ? 'IN_PROGRESS' : ticket.status === 'IN_PROGRESS' ? 'RESOLVED' : 'OPEN')}
                                            >
                                                <div className="mr-2 group-hover:scale-110 transition-transform">
                                                    {getStatusIcon(ticket.status)}
                                                </div>
                                                <span className="text-xs font-bold text-gray-700 capitalize group-hover:text-indigo-600 transition-colors">{ticket.status.toLowerCase().replace('_', ' ')}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-full border
                        ${ticket.priority === 'HIGH' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                                    ticket.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                        'bg-emerald-50 text-emerald-700 border-emerald-100'}`}>
                                                {ticket.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col space-y-1">
                                                <div className="text-xs text-gray-600 flex items-center">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mr-2"></span>
                                                    By: {ticket.createdBy?.name || 'Unknown'}
                                                </div>
                                                <div className="text-xs text-gray-600 flex items-center">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-2"></span>
                                                    To: {ticket.assignee?.name || 'Unassigned'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right space-x-1">
                                            <button
                                                onClick={() => handleEdit(ticket)}
                                                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                title="Edit"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(ticket.id)}
                                                className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Ticket' : 'Create New Ticket'}</h2>
                            <button onClick={() => { setShowModal(false); setIsEditing(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Subject</label>
                                <input
                                    type="text"
                                    placeholder="Brief summary of the issue"
                                    required
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    value={newTicket.title}
                                    onChange={e => setNewTicket({ ...newTicket, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
                                <textarea
                                    placeholder="Provide more details..."
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none"
                                    value={newTicket.description}
                                    onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Priority</label>
                                    <select
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                        value={newTicket.priority}
                                        onChange={e => setNewTicket({ ...newTicket, priority: e.target.value })}
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Status</label>
                                    <select
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                        value={newTicket.status}
                                        onChange={e => setNewTicket({ ...newTicket, status: e.target.value })}
                                    >
                                        <option value="OPEN">Open</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="RESOLVED">Resolved</option>
                                        <option value="CLOSED">Closed</option>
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
                                    className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
                                >
                                    {isEditing ? 'Update Ticket' : 'Create Ticket'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <EntityDetail
                isOpen={showDetail}
                onClose={() => setShowDetail(false)}
                entityId={selectedTicket?.id || ''}
                entityType="TICKET"
                entityData={selectedTicket}
            />
        </div>
    );
};

export default Tickets;
