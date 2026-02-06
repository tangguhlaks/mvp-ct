import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="dashboard-layout" style={{
            display: 'grid',
            gridTemplateColumns: 'var(--sidebar-width, 260px) 1fr',
            transition: 'grid-template-columns 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            minHeight: '100vh'
        }}>
            <Sidebar />
            <main className="main-content" style={{ padding: '2rem', overflowY: 'auto' }}>
                {children}
            </main>
        </div>
    );
}
