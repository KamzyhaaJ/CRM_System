import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({ children }: { children: ReactNode }) => {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-100">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto">
                    <div className="px-8 py-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
