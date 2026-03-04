import React, { useState, useEffect } from 'react';
import { Users, BarChart2, PieChart, Shield, Mail, Calendar, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/axios';

const AdminDashboard = () => {
    const [managerStats, setManagerStats] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user: currentUser } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'SALES'
    });

    const fetchData = async () => {
        try {
            const [statsRes, usersRes] = await Promise.all([
                api.get('/dashboard/manager'),
                api.get('/auth/users')
            ]);
            setManagerStats(statsRes.data);
            setUsers(usersRes.data);
        } catch (error) {
            console.error('Failed to fetch admin data', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && editId) {
                await api.put(`/auth/users/${editId}`, {
                    name: formData.name,
                    email: formData.email,
                    role: formData.role
                });
            } else {
                await api.post('/auth/register', {
                    ...formData,
                    tenantId: currentUser?.tenantId
                });
            }
            setShowModal(false);
            setIsEditing(false);
            setEditId(null);
            setFormData({ name: '', email: '', password: '', role: 'SALES' });
            fetchData();
        } catch (error) {
            console.error('Failed to save user', error);
        }
    };

    const handleEdit = (user: any) => {
        setFormData({
            name: user.name,
            email: user.email,
            password: '', // Password not editable here
            role: user.role
        });
        setEditId(user.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/auth/users/${id}`);
                fetchData();
            } catch (error) {
                console.error('Failed to delete user', error);
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full py-20 bg-white rounded-xl border border-gray-100">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-gray-500 font-medium">Loading Management Console...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Shield className="w-8 h-8 mr-3 text-indigo-600" />
                        Management Dashboard
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">High-level overview of team performance and user management.</p>
                </div>
            </div>

            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Team Members</p>
                        <p className="text-2xl font-bold text-gray-900">{managerStats?.summary.totalUsers}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <BarChart2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Total Active Leads</p>
                        <p className="text-2xl font-bold text-gray-900">{managerStats?.summary.totalLeads}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <PieChart className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Opportunities Tracked</p>
                        <p className="text-2xl font-bold text-gray-900">{managerStats?.summary.totalOpportunities}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Team Performance */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                        <BarChart2 className="w-5 h-5 mr-2 text-gray-400" />
                        Team Performance
                    </h3>
                    <div className="space-y-6">
                        {managerStats?.teamPerformance.map((rep: any) => (
                            <div key={rep.id} className="space-y-2">
                                <div className="flex justify-between text-sm items-center">
                                    <span className="font-semibold text-gray-700">{rep.name}</span>
                                    <span className="text-gray-500">{rep._count.leads} leads • {rep._count.assignedTickets} tickets</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                    <div
                                        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                                        style={{ width: `${Math.min((rep._count.leads / (managerStats?.summary.totalLeads || 1)) * 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                        <PieChart className="w-5 h-5 mr-2 text-gray-400" />
                        Lead Status Distribution
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        {managerStats?.statusReport.map((item: any) => (
                            <div key={item.status} className="p-4 bg-gray-50 rounded-xl flex items-center justify-between border border-gray-100">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.status}</p>
                                    <p className="text-xl font-bold text-gray-900">{item._count._all}</p>
                                </div>
                                <div className="w-2 h-8 bg-indigo-200 rounded-full"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* User Management */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-900">User Directory</h3>
                    <button
                        onClick={() => { setShowModal(true); setIsEditing(false); setEditId(null); setFormData({ name: '', email: '', password: '', role: 'SALES' }); }}
                        className="text-sm font-bold text-indigo-600 hover:text-indigo-700"
                    >
                        + Add New User
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead>
                            <tr className="bg-gray-50/30">
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">UserInfo</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Join Date</th>
                                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {users.map((user: any) => (
                                <tr key={user.id} className="hover:bg-indigo-50/10 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold mr-3 shadow-inner">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-gray-900">{user.name}</div>
                                                <div className="text-xs text-gray-500 flex items-center mt-1">
                                                    <Mail className="w-3 h-3 mr-1" /> {user.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 text-xs font-bold rounded-full border ${user.role === 'ADMIN' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                            user.role === 'MANAGER' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                                'bg-emerald-50 text-emerald-700 border-emerald-100'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-600 flex items-center">
                                            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                                        <button
                                            onClick={() => handleEdit(user)}
                                            className="text-xs font-bold text-gray-400 hover:text-indigo-600 px-3 py-1 border border-gray-100 rounded-lg hover:border-indigo-200 transition-all"
                                        >
                                            Edit Permissions
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            className="text-xs font-bold text-gray-400 hover:text-red-600 px-3 py-1 border border-gray-100 rounded-lg hover:border-red-200 transition-all"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="text-lg font-bold text-gray-900">{isEditing ? 'Edit Permissions' : 'Add New User'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border border-gray-200 p-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full border border-gray-200 p-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            {!isEditing && (
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Default Password</label>
                                    <input
                                        type="password"
                                        required
                                        className="w-full border border-gray-200 p-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            )}
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Access Level</label>
                                <select
                                    className="w-full border border-gray-200 p-2.5 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="SALES">Sales Agent</option>
                                    <option value="SUPPORT">Support Agent</option>
                                    <option value="MANAGER">Manager</option>
                                    <option value="ADMIN">Administrator</option>
                                </select>
                            </div>
                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 text-sm font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-100 transition-all"
                                >
                                    {isEditing ? 'Save Changes' : 'Create Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
