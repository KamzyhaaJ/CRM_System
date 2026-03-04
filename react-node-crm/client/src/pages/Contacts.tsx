import { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Edit2, Phone, Mail, Briefcase, Search, UserCheck, Info, X } from 'lucide-react';
import api from '../lib/axios';
import EntityDetail from '../components/EntityDetail';

interface Contact {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    jobTitle: string | null;
    owner?: { id: string; name: string };
    createdAt: string;
}

const Contacts = () => {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [newContact, setNewContact] = useState({ name: '', email: '', phone: '', jobTitle: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);

    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailData, setEmailData] = useState({ subject: '', body: '', to: '', contactId: '' });

    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
    const [showDetail, setShowDetail] = useState(false);

    const handleSendEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/emails/send', {
                subject: emailData.subject,
                body: emailData.body,
                sentTo: emailData.to,
                entityId: emailData.contactId,
                entityType: 'CONTACT'
            });
            setShowEmailModal(false);
            setEmailData({ subject: '', body: '', to: '', contactId: '' });
            alert('Simulated email sent!');
        } catch (error) {
            console.error('Failed to send email', error);
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        try {
            const { data } = await api.get('/contacts');
            setContacts(data);
        } catch (error) {
            console.error('Failed to fetch contacts', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && editId) {
                await api.put(`/contacts/${editId}`, newContact);
            } else {
                await api.post('/contacts', newContact);
            }
            setShowModal(false);
            setIsEditing(false);
            setEditId(null);
            setNewContact({ name: '', email: '', phone: '', jobTitle: '' });
            fetchContacts();
        } catch (error) {
            console.error('Failed to save contact', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this contact?')) {
            try {
                await api.delete(`/contacts/${id}`);
                fetchContacts();
            } catch (error) {
                console.error('Failed to delete contact', error);
            }
        }
    };

    const handleEdit = (contact: Contact) => {
        setNewContact({
            name: contact.name,
            email: contact.email || '',
            phone: contact.phone || '',
            jobTitle: contact.jobTitle || ''
        });
        setEditId(contact.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const filteredContacts = useMemo(() => {
        return contacts.filter(contact =>
            contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (contact.email && contact.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (contact.jobTitle && contact.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [contacts, searchTerm]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Contacts Catalog</h1>
                    <p className="mt-1 text-sm text-gray-500">Your network of verified professionals and partners.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center justify-center px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-200 transition-all font-medium"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    New Contact
                </button>
            </div>

            <div className="relative bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <Search className="absolute left-7 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by name, email, or role..."
                    className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-500 font-medium">Loading network...</p>
                </div>
            ) : filteredContacts.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <UserCheck className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">No contacts found</h3>
                    <p className="text-gray-500 mt-1 max-w-xs mx-auto">
                        {searchTerm
                            ? "We couldn't find anyone matching that search. Try a different name or email."
                            : "Add your first professional contact to start building your network."}
                    </p>
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="mt-4 text-blue-600 font-medium hover:underline"
                        >
                            Show all contacts
                        </button>
                    )}
                </div>
            ) : (
                <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Professional</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Title / Position</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Contact Details</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredContacts.map((contact) => (
                                    <tr key={contact.id} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs mr-3">
                                                    {contact.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-gray-900 flex items-center">
                                                        {contact.name}
                                                        <button
                                                            onClick={() => { setSelectedContact(contact); setShowDetail(true); }}
                                                            className="ml-2 p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                                                        >
                                                            <Info className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                    <div className="text-xs text-gray-500">Added {new Date(contact.createdAt).toLocaleDateString()}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center text-sm text-gray-700">
                                                <Briefcase className="w-4 h-4 mr-2 text-gray-400" />
                                                {contact.jobTitle || <span className="text-gray-400 italic font-normal">Not specified</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col space-y-1.5">
                                                {contact.email && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Mail className="w-3.5 h-3.5 mr-2 text-gray-400" /> {contact.email}
                                                    </div>
                                                )}
                                                {contact.phone && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <Phone className="w-3.5 h-3.5 mr-2 text-gray-400" /> {contact.phone}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right space-x-1">
                                            <button
                                                onClick={() => {
                                                    setEmailData({ ...emailData, to: contact.email || '', contactId: contact.id });
                                                    setShowEmailModal(true);
                                                }}
                                                className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                title="Send Email"
                                                disabled={!contact.email}
                                            >
                                                <Mail className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleEdit(contact)}
                                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                                title="Edit Professional"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(contact.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Remove Contact">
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
                            <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Contact' : 'Add New Professional'}</h2>
                            <button onClick={() => { setShowModal(false); setIsEditing(false); setEditId(null); }} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Jane Cooper"
                                    required
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                                    value={newContact.name}
                                    onChange={e => setNewContact({ ...newContact, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-bold text-gray-700 ml-1">Job Title / Role</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Senior VP of Sales"
                                    className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newContact.jobTitle}
                                    onChange={e => setNewContact({ ...newContact, jobTitle: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Work Email</label>
                                    <input
                                        type="email"
                                        placeholder="jane@company.com"
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newContact.email}
                                        onChange={e => setNewContact({ ...newContact, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-bold text-gray-700 ml-1">Direct Phone</label>
                                    <input
                                        type="text"
                                        placeholder="+1 (555) 000-0000"
                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={newContact.phone}
                                        onChange={e => setNewContact({ ...newContact, phone: e.target.value })}
                                    />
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
                                    {isEditing ? 'Update Contact' : 'Save Contact'}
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
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSendEmail} className="p-6 space-y-4">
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
                                    className="flex-1 py-3 px-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
                                >
                                    Send Email
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <EntityDetail
                isOpen={showDetail}
                onClose={() => setShowDetail(false)}
                entityId={selectedContact?.id || ''}
                entityType="CONTACT"
                entityData={selectedContact}
            />
        </div>
    );
};

export default Contacts;
