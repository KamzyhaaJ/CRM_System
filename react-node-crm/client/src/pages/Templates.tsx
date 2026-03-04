import { useState, useEffect } from 'react';
import { Plus, FileText, Trash2, Edit2, X, Send, Save } from 'lucide-react';
import api from '../lib/axios';

interface Template {
    id: string;
    name: string;
    subject: string;
    body: string;
    createdAt: string;
}

const Templates = () => {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({ name: '', subject: '', body: '' });

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const { data } = await api.get('/templates');
            setTemplates(data);
        } catch (error) {
            console.error('Failed to fetch templates', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && editId) {
                await api.put(`/templates/${editId}`, formData);
            } else {
                await api.post('/templates', formData);
            }
            setShowModal(false);
            setFormData({ name: '', subject: '', body: '' });
            fetchTemplates();
        } catch (error) {
            console.error('Failed to save template', error);
        }
    };

    const handleEdit = (template: Template) => {
        setFormData({
            name: template.name,
            subject: template.subject,
            body: template.body
        });
        setEditId(template.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Delete this template?')) {
            try {
                await api.delete(`/templates/${id}`);
                fetchTemplates();
            } catch (error) {
                console.error('Failed to delete template', error);
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Communication Library</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage email templates for faster, consistent outreach.</p>
                </div>
                <button
                    onClick={() => { setShowModal(true); setIsEditing(false); setFormData({ name: '', subject: '', body: '' }); }}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all font-bold text-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Template
                </button>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
            ) : templates.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-dotted border-gray-200 shadow-sm">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">No templates yet</h3>
                    <p className="text-gray-500 mt-1 max-w-xs mx-auto">Build your library of email templates to save time on common responses.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map((template) => (
                        <div key={template.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group relative">
                            <div className="absolute top-4 right-4 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEdit(template)} className="p-1.5 text-gray-400 hover:text-indigo-600 bg-gray-50 rounded-lg">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(template.id)} className="p-1.5 text-gray-400 hover:text-rose-600 bg-gray-50 rounded-lg">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="flex items-start space-x-4 mb-4">
                                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                                    <Send className="w-5 h-5" />
                                </div>
                                <div className="pr-12">
                                    <h3 className="font-bold text-gray-900 line-clamp-1">{template.name}</h3>
                                    <p className="text-xs text-gray-400 mt-0.5">Updated {new Date(template.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Subject</p>
                                    <p className="text-sm text-gray-700 line-clamp-1 font-medium">{template.subject}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Body Preview</p>
                                    <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed">{template.body}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Template' : 'New Template'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Friendly Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Welcome Email, Initial Quote"
                                    required
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Email Subject</label>
                                <input
                                    type="text"
                                    placeholder="The subject line the recipient will see"
                                    required
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    value={formData.subject}
                                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Message Body</label>
                                <textarea
                                    required
                                    rows={10}
                                    className="w-full border border-gray-200 p-4 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-sans text-gray-700"
                                    placeholder="Write your email content here..."
                                    value={formData.body}
                                    onChange={e => setFormData({ ...formData, body: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 px-4 text-gray-700 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                                >
                                    Discard
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all flex items-center justify-center"
                                >
                                    <Save className="w-5 h-5 mr-2" />
                                    {isEditing ? 'Save Changes' : 'Create Template'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Templates;
