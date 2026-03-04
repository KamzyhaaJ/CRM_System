import { useState, useEffect } from 'react';
import { Mail, Calendar, User, Search } from 'lucide-react';
import api from '../lib/axios';

interface EmailRecord {
    id: string;
    subject: string;
    body: string;
    sentTo: string;
    createdAt: string;
    sender: {
        name: string;
        email: string;
    };
    entityType?: string;
    entityId?: string;
}

const Emails = () => {
    const [emails, setEmails] = useState<EmailRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchEmails();
    }, []);

    const fetchEmails = async () => {
        try {
            const { data } = await api.get('/emails');
            setEmails(data);
        } catch (error) {
            console.error('Failed to fetch emails', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredEmails = emails.filter(email =>
        email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.sentTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.body.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Email History</h1>
                    <p className="mt-1 text-sm text-gray-500">Track all simulated communications sent from the CRM.</p>
                </div>
            </div>

            <div className="relative bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <Search className="absolute left-7 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Search by subject, recipient, or content..."
                    className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-100">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-500 font-medium">Loading sent messages...</p>
                </div>
            ) : filteredEmails.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail className="w-8 h-8 text-gray-300" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">No emails found</h3>
                    <p className="text-gray-500 mt-1 max-w-xs mx-auto">
                        {searchTerm
                            ? "No matches found for your search."
                            : "Emails you send to Leads or Contacts will appear here."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredEmails.map((email) => (
                        <div key={email.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center">
                                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mr-4">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 leading-none">{email.subject}</h3>
                                        <p className="text-sm text-gray-500 mt-1.5 flex items-center">
                                            <span className="font-medium text-gray-700 mr-1">To:</span> {email.sentTo}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs font-medium text-gray-400 flex items-center justify-end">
                                        <Calendar className="w-3 h-3 mr-1" />
                                        {new Date(email.createdAt).toLocaleString()}
                                    </div>
                                    <div className="mt-1 flex items-center justify-end text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full inline-flex font-bold uppercase tracking-wider">
                                        {email.entityType || 'GENERAL'}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700 whitespace-pre-wrap border border-gray-100">
                                {email.body}
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-xs">
                                <span className="text-gray-500 flex items-center italic">
                                    <User className="w-3 h-3 mr-1" />
                                    Sent by: {email.sender.name}
                                </span>
                                <span className="text-gray-400">
                                    ID: {email.id.substring(0, 8)}...
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Emails;
