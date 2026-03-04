import { useState, useEffect } from 'react';
import { DollarSign, UserCheck, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import api from '../lib/axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="p-6 bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500">{title}</p>
                <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
            </div>
            <div className={`p-3 rounded-full ${color}`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/dashboard/stats');
                setStats(data);
            } catch (error) {
                console.error('Failed to fetch dashboard stats', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (isLoading) {
        return <div className="flex items-center justify-center h-full">Loading Dashboard...</div>;
    }

    const isSales = user?.role === 'SALES' || user?.role === 'ADMIN' || user?.role === 'MANAGER';
    const isSupport = user?.role === 'SUPPORT' || user?.role === 'ADMIN' || user?.role === 'MANAGER';

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {user?.role === 'SALES' ? 'Sales Overview' :
                            user?.role === 'SUPPORT' ? 'Support Portal' :
                                'Dashboard Overview'}
                    </h1>
                    <p className="text-sm text-gray-500">Welcome back, {user?.name}! Here's your focus for today.</p>
                </div>
                {isSales && (
                    <Link to="/leads" className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">
                        + New Lead
                    </Link>
                )}
                {user?.role === 'SUPPORT' && (
                    <Link to="/tickets" className="px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
                        + New Ticket
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                {isSales && (
                    <>
                        <StatCard title="Total Revenue" value={`$${Number(stats?.revenue || 0).toLocaleString()}`} icon={DollarSign} color="bg-emerald-500" />
                        <StatCard title="Active Leads" value={stats?.activeLeads || 0} icon={UserCheck} color="bg-blue-500" />
                        <StatCard title="Win Rate" value={stats?.winRate || '0%'} icon={TrendingUp} color="bg-indigo-500" />
                    </>
                )}
                {isSupport && (
                    <StatCard title="Open Tickets" value={stats?.openTickets || 0} icon={AlertCircle} color="bg-rose-500" />
                )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="p-6 bg-white rounded-lg shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">Recent Leads</h3>
                        <Link to="/leads" className="text-sm text-blue-600 hover:underline">View all</Link>
                    </div>
                    <div className="space-y-4">
                        {stats?.recentLeads?.length > 0 ? (
                            stats.recentLeads.map((lead: any) => (
                                <div key={lead.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div>
                                        <p className="font-medium text-gray-900">{lead.name}</p>
                                        <p className="text-xs text-gray-500">{new Date(lead.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${lead.status === 'WON' ? 'bg-green-100 text-green-800' :
                                        lead.status === 'LOST' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                        }`}>
                                        {lead.status}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-6">
                                <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                <p className="text-gray-500">No recent leads found</p>
                            </div>
                        )}
                    </div>
                </div>
                <div className="p-6 bg-white rounded-lg shadow-sm border border-gray-100">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Activity Timeline</h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                        {stats?.recentActivities?.length > 0 ? (
                            stats.recentActivities.map((activity: any) => (
                                <div key={activity.id} className="flex space-x-3 pb-3 border-b border-gray-50 last:border-0 relative">
                                    <div className="flex-shrink-0">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${activity.action === 'CREATE' ? 'bg-green-100 text-green-600' :
                                            activity.action === 'UPDATE' ? 'bg-blue-100 text-blue-600' :
                                                activity.action === 'STATUS_CHANGE' ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'
                                            }`}>
                                            {activity.action === 'CREATE' ? 'C' : activity.action === 'UPDATE' ? 'U' : 'D'}
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-gray-900">{activity.description}</p>
                                        <div className="flex items-center mt-1 text-xs text-gray-500">
                                            <span className="font-semibold text-gray-700 mr-2">{activity.user.name}</span>
                                            <span>•</span>
                                            <span className="ml-2">{new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-gray-400">No recent activities logged yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
