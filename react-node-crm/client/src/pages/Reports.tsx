import { useState, useEffect } from 'react';
import { BarChart2, FileDown, TrendingUp, DollarSign, Target, PieChart } from 'lucide-react';
import api from '../lib/axios';

const Reports = () => {
    const [salesData, setSalesData] = useState<any[]>([]);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const { data } = await api.get('/reports/sales');
                setSalesData(data);
            } catch (error) {
                console.error('Failed to fetch reports', error);
            }
        };

        fetchReports();
    }, []);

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

    const totalValue = salesData.reduce((acc, curr) => acc + (Number(curr._sum.value) || 0), 0);
    const totalLeads = salesData.reduce((acc, curr) => acc + curr._count._all, 0);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Business Intelligence</h1>
                    <p className="text-sm text-gray-500 mt-1">Real-time performance analytics and data exports.</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all font-bold text-sm"
                >
                    <FileDown className="w-4 h-4 mr-2" />
                    Export Full PDF Report
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                        <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Pipeline Value</p>
                        <p className="text-2xl font-bold text-gray-900">${totalValue.toLocaleString()}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Target className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Active Leads</p>
                        <p className="text-2xl font-bold text-gray-900">{totalLeads}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
                    <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                        <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500">Avg. Deal Value</p>
                        <p className="text-2xl font-bold text-gray-900">${totalLeads > 0 ? (totalValue / totalLeads).toFixed(0).toLocaleString() : 0}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-bold text-gray-900 flex items-center">
                            <BarChart2 className="w-5 h-5 mr-2 text-indigo-500" />
                            Status Performance
                        </h3>
                    </div>
                    <div className="space-y-6">
                        {salesData.map((item) => (
                            <div key={item.status} className="space-y-2">
                                <div className="flex justify-between text-sm items-center">
                                    <span className="font-bold text-gray-700 capitalize">{item.status.toLowerCase()}</span>
                                    <span className="text-gray-500 font-medium">{item._count._all} Leads • ${Number(item._sum.value || 0).toLocaleString()}</span>
                                </div>
                                <div className="w-full bg-gray-50 rounded-full h-3 overflow-hidden border border-gray-100">
                                    <div
                                        className="bg-indigo-600 h-full rounded-full transition-all duration-700 ease-out"
                                        style={{ width: `${(item._count._all / (totalLeads || 1)) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-bold text-gray-900 flex items-center">
                            <PieChart className="w-5 h-5 mr-2 text-indigo-500" />
                            Value Distribution
                        </h3>
                    </div>
                    <div className="flex flex-col items-center justify-center h-64">
                        {/* Simple visual representation */}
                        <div className="relative w-48 h-48 rounded-full border-8 border-indigo-50 flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-xs font-bold text-gray-400 uppercase">Grand Total</p>
                                <p className="text-xl font-black text-indigo-600">${totalValue.toLocaleString()}</p>
                            </div>
                            {/* Simulated segments */}
                            {salesData.map((_, idx) => (
                                <div
                                    key={idx}
                                    className="absolute inset-0 rounded-full border-8 border-transparent"
                                    style={{
                                        borderTopColor: idx % 2 === 0 ? '#6366f1' : '#a5b4fc',
                                        transform: `rotate(${idx * 70}deg)`,
                                        opacity: 0.8
                                    }}
                                ></div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-8 w-full">
                            {salesData.slice(0, 4).map((item, idx) => (
                                <div key={idx} className="flex items-center text-xs font-bold text-gray-500">
                                    <div className={`w-2 h-2 rounded-full mr-2 ${idx % 2 === 0 ? 'bg-indigo-600' : 'bg-indigo-300'}`}></div>
                                    <span className="capitalize">{item.status.toLowerCase()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
