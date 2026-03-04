import { useState, useEffect } from 'react';
import { X, Send, Clock, MessageSquare, Trash2 } from 'lucide-react';
import api from '../lib/axios';
import { useAuth } from '../context/AuthContext';

interface Note {
    id: string;
    content: string;
    createdAt: string;
    userId: string;
    user: { id: string, name: string };
}

interface EntityDetailProps {
    isOpen: boolean;
    onClose: () => void;
    entityId: string;
    entityType: 'LEAD' | 'CONTACT' | 'TICKET';
    entityData: any;
    onUpdate?: () => void;
}

const EntityDetail = ({ isOpen, onClose, entityId, entityType, entityData }: EntityDetailProps) => {
    const [notes, setNotes] = useState<Note[]>([]);
    const [newNote, setNewNote] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        if (isOpen && entityId) {
            fetchNotes();
        }
    }, [isOpen, entityId]);

    const fetchNotes = async () => {
        try {
            const { data } = await api.get(`/notes/${entityType}/${entityId}`);
            setNotes(data);
        } catch (error) {
            console.error('Failed to fetch notes', error);
        }
    };

    const handleAddNote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newNote.trim()) return;

        setIsSubmitting(true);
        try {
            await api.post('/notes', {
                content: newNote,
                entityType,
                entityId
            });
            setNewNote('');
            fetchNotes();
        } catch (error) {
            console.error('Failed to add note', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteNote = async (id: string) => {
        try {
            await api.delete(`/notes/${id}`);
            fetchNotes();
        } catch (error) {
            console.error('Failed to delete note', error);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex justify-end bg-black/30 backdrop-blur-sm transition-opacity">
            <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col transform transition-transform animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">{entityData.name || entityData.title}</h2>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{entityType} Detail & Notes</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {/* Entity Info Summary */}
                    <div className="bg-indigo-50/50 rounded-2xl p-5 border border-indigo-100">
                        <div className="grid grid-cols-2 gap-4">
                            {entityType === 'LEAD' && (
                                <>
                                    <div>
                                        <p className="text-[10px] font-bold text-indigo-400 uppercase">AI Lead Score</p>
                                        <div className="flex items-center space-x-2 mt-1">
                                            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                                                    style={{ width: `${entityData.score || 0}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-bold text-indigo-700">{entityData.score || 0}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-indigo-400 uppercase">Status</p>
                                        <p className="text-sm font-bold text-gray-700 mt-1">{entityData.status}</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Collaboration / Notes Section */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-gray-900 flex items-center">
                            <MessageSquare className="w-4 h-4 mr-2 text-indigo-500" />
                            Internal Collaboration
                        </h3>

                        <form onSubmit={handleAddNote} className="relative">
                            <textarea
                                className="w-full border border-gray-200 p-4 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm resize-none pr-12"
                                placeholder="Write an internal note or update..."
                                rows={3}
                                value={newNote}
                                onChange={(e) => setNewNote(e.target.value)}
                            ></textarea>
                            <button
                                type="submit"
                                disabled={isSubmitting || !newNote.trim()}
                                className="absolute right-3 bottom-3 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-200"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </form>

                        <div className="space-y-4 pt-2">
                            {notes.length === 0 ? (
                                <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                    <p className="text-xs text-gray-400">No internal notes yet. Be the first to start the conversation!</p>
                                </div>
                            ) : (
                                notes.map((note) => (
                                    <div key={note.id} className="group relative bg-white border border-gray-100 p-4 rounded-2xl shadow-sm hover:shadow-md transition-all">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center space-x-2">
                                                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-700">
                                                    {note.user.name.charAt(0)}
                                                </div>
                                                <span className="text-xs font-bold text-gray-900">{note.user.name}</span>
                                                <span className="text-[10px] text-gray-400 flex items-center">
                                                    <Clock className="w-3 h-3 mr-1" />
                                                    {new Date(note.createdAt).toLocaleString()}
                                                </span>
                                            </div>
                                            {(user?.role === 'ADMIN' || user?.id === note.user.id) && (
                                                <button
                                                    onClick={() => handleDeleteNote(note.id)}
                                                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-500 transition-all"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 leading-relaxed">{note.content}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EntityDetail;
