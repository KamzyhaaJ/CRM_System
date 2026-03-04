import { useState, useEffect } from 'react';
import { Plus, DollarSign, Calendar, TrendingUp, X, Edit2, Trash2 } from 'lucide-react';
import api from '../lib/axios';

interface Opportunity {
    id: string;
    leadId: string;
    lead: { name: string };
    stage: string;
    amount: number | null;
    probability: number | null;
    estimatedCloseDate: string | null;
}

interface Lead {
    id: string;
    name: string;
}

const Stages = ['PROSPECTING', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'CLOSED'];

const Opportunities = () => {
    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [leads, setLeads] = useState<Lead[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [dragOverStage, setDragOverStage] = useState<string | null>(null);
    const [newDeal, setNewDeal] = useState({
        leadId: '',
        stage: 'PROSPECTING',
        amount: '',
        probability: '50',
        estimatedCloseDate: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    useEffect(() => {
        fetchOpportunities();
        fetchLeads();
    }, []);

    const fetchOpportunities = async () => {
        try {
            const { data } = await api.get('/opportunities');
            setOpportunities(data);
        } catch (error) {
            console.error('Failed to fetch opportunities', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchLeads = async () => {
        try {
            const { data } = await api.get('/leads');
            setLeads(data);
        } catch (error) {
            console.error('Failed to fetch leads', error);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...newDeal,
                amount: newDeal.amount ? Number(newDeal.amount) : null,
                probability: newDeal.probability ? Number(newDeal.probability) : null,
            };

            if (isEditing && editId) {
                await api.put(`/opportunities/${editId}`, payload);
            } else {
                await api.post('/opportunities', payload);
            }
            setShowModal(false);
            setIsEditing(false);
            setEditId(null);
            setNewDeal({ leadId: '', stage: 'PROSPECTING', amount: '', probability: '50', estimatedCloseDate: '' });
            fetchOpportunities();
        } catch (error) {
            console.error('Failed to save opportunity', error);
        }
    };

    const handleEdit = (opp: Opportunity) => {
        setNewDeal({
            leadId: opp.leadId,
            stage: opp.stage,
            amount: opp.amount ? opp.amount.toString() : '',
            probability: opp.probability ? opp.probability.toString() : '50',
            estimatedCloseDate: opp.estimatedCloseDate ? opp.estimatedCloseDate.split('T')[0] : ''
        });
        setEditId(opp.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this deal?')) {
            try {
                await api.delete(`/opportunities/${id}`);
                fetchOpportunities();
            } catch (error) {
                console.error('Failed to delete deal', error);
            }
        }
    };

    const handleDragStart = (e: React.DragEvent, id: string) => {
        e.dataTransfer.setData('opportunityId', id);
    };

    const handleDragOver = (e: React.DragEvent, stage: string) => {
        e.preventDefault();
        setDragOverStage(stage);
    };

    const handleDrop = async (e: React.DragEvent, newStage: string) => {
        setDragOverStage(null);
        const id = e.dataTransfer.getData('opportunityId');
        const opportunity = opportunities.find((o) => o.id === id);

        if (opportunity && opportunity.stage !== newStage) {
            setOpportunities((prev) =>
                prev.map((o) => (o.id === id ? { ...o, stage: newStage } : o))
            );

            try {
                await api.put(`/opportunities/${id}`, { stage: newStage });
            } catch (error) {
                console.error('Failed to update stage', error);
                fetchOpportunities();
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-20 bg-white rounded-xl border border-gray-100">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading projects...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sales Pipeline</h1>
                    <p className="text-sm text-gray-500">Track deals from prospecting to close.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    New Deal
                </button>
            </div>

            <div className="flex-1 overflow-x-auto overflow-y-hidden -mx-4 px-4">
                <div className="flex h-full min-w-max space-x-4 pb-4">
                    {Stages.map((stage) => (
                        <div
                            key={stage}
                            className={`flex flex-col w-72 rounded-lg transition-colors duration-200 ${dragOverStage === stage ? 'bg-blue-50 border-2 border-dashed border-blue-300' : 'bg-gray-100 border-2 border-transparent'
                                }`}
                            onDragOver={(e) => handleDragOver(e, stage)}
                            onDragLeave={() => setDragOverStage(null)}
                            onDrop={(e) => handleDrop(e, stage)}
                        >
                            <div className="p-3 font-semibold text-gray-700 bg-gray-200/50 flex justify-between items-center rounded-t-lg">
                                <span className="text-xs uppercase tracking-wider">{stage.replace('_', ' ')}</span>
                                <span className="text-xs font-normal text-gray-500 bg-white px-2 py-0.5 rounded-full shadow-sm">
                                    {opportunities.filter((o) => o.stage === stage).length}
                                </span>
                            </div>
                            <div className="flex-1 p-3 space-y-3 overflow-y-auto">
                                {opportunities
                                    .filter((o) => o.stage === stage)
                                    .map((opportunity) => (
                                        <div
                                            key={opportunity.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, opportunity.id)}
                                            className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm cursor-move hover:shadow-md transition-all active:scale-95 group"
                                        >
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{opportunity.lead.name}</h3>
                                                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleEdit(opportunity)}
                                                        className="p-1 text-gray-400 hover:text-blue-600 rounded"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(opportunity.id)}
                                                        className="p-1 text-gray-400 hover:text-red-600 rounded"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="mt-3 space-y-2">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <DollarSign className="w-4 h-4 mr-1.5 text-emerald-500" />
                                                    <span className="font-medium">{opportunity.amount ? `$${Number(opportunity.amount).toLocaleString()}` : 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-500">
                                                    <TrendingUp className="w-4 h-4 mr-1.5 text-blue-400" />
                                                    <span>{opportunity.probability}% probability</span>
                                                </div>
                                                {opportunity.estimatedCloseDate && (
                                                    <div className="flex items-center text-xs text-gray-400 pt-1 border-t border-gray-50">
                                                        <Calendar className="w-3.5 h-3.5 mr-1" />
                                                        {new Date(opportunity.estimatedCloseDate).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-lg font-bold text-gray-900">{isEditing ? 'Edit Deal' : 'Create New Deal'}</h2>
                            <button onClick={() => { setShowModal(false); setIsEditing(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-gray-700">Select Lead</label>
                                <select
                                    required
                                    className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                    value={newDeal.leadId}
                                    onChange={e => setNewDeal({ ...newDeal, leadId: e.target.value })}
                                >
                                    <option value="">Choose a lead...</option>
                                    {leads.map(lead => (
                                        <option key={lead.id} value={lead.id}>{lead.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Deal Amount ($)</label>
                                    <input
                                        type="number"
                                        className="w-full border border-gray-300 p-2.5 rounded-lg"
                                        placeholder="0.00"
                                        value={newDeal.amount}
                                        onChange={e => setNewDeal({ ...newDeal, amount: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-gray-700">Probability (%)</label>
                                    <input
                                        type="number"
                                        className="w-full border border-gray-300 p-2.5 rounded-lg"
                                        value={newDeal.probability}
                                        onChange={e => setNewDeal({ ...newDeal, probability: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-sm font-semibold text-gray-700">Estimated Close Date</label>
                                <input
                                    type="date"
                                    className="w-full border border-gray-300 p-2.5 rounded-lg"
                                    value={newDeal.estimatedCloseDate}
                                    onChange={e => setNewDeal({ ...newDeal, estimatedCloseDate: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => { setShowModal(false); setIsEditing(false); setEditId(null); }}
                                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md shadow-blue-200 transition-all"
                                >
                                    {isEditing ? 'Update Deal' : 'Create Deal'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Opportunities;
