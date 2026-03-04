import { LayoutDashboard, Users, UserCircle, Briefcase, Ticket, LogOut, Shield, Mail, BarChart2, FileText } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import clsx from 'clsx';

const Sidebar = () => {
    const { logout, user } = useAuth();

    const allNavItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', roles: ['ADMIN', 'MANAGER', 'SALES', 'SUPPORT'] },
        { icon: Users, label: 'Leads', path: '/leads', roles: ['ADMIN', 'MANAGER', 'SALES'] },
        { icon: UserCircle, label: 'Contacts', path: '/contacts', roles: ['ADMIN', 'MANAGER', 'SALES', 'SUPPORT'] },
        { icon: Briefcase, label: 'Opportunities', path: '/opportunities', roles: ['ADMIN', 'MANAGER', 'SALES'] },
        { icon: Ticket, label: 'Tickets', path: '/tickets', roles: ['ADMIN', 'MANAGER', 'SUPPORT'] },
        { icon: Mail, label: 'Email History', path: '/emails', roles: ['ADMIN', 'MANAGER', 'SALES', 'SUPPORT'] },
        { icon: FileText, label: 'Templates', path: '/templates', roles: ['ADMIN', 'MANAGER', 'SALES'] },
        { icon: BarChart2, label: 'Reports', path: '/reports', roles: ['ADMIN', 'MANAGER'] },
        { icon: Shield, label: 'Management', path: '/admin', roles: ['ADMIN', 'MANAGER'] },
    ];

    const navItems = allNavItems.filter(item =>
        user && item.roles.includes(user.role)
    );

    return (
        <div className="flex flex-col w-64 h-screen text-white bg-gray-900 border-r border-gray-800">
            <div className="flex items-center justify-center h-16 border-b border-gray-800">
                <h1 className="text-xl font-bold tracking-wider text-blue-500">CRM PRO</h1>
            </div>

            <nav className="flex-1 px-2 py-4 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            clsx(
                                'flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-150 ease-in-out',
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                            )
                        }
                    >
                        <item.icon className="w-5 h-5 mr-3" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={logout}
                    className="flex items-center w-full px-4 py-2 text-sm font-medium text-gray-400 transition-colors rounded-md hover:bg-red-900 hover:text-red-100 group"
                >
                    <LogOut className="w-5 h-5 mr-3 group-hover:text-red-300" />
                    Sign Out
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
