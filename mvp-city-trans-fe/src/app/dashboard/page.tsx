'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { DashboardStats } from '@/types';
import Link from 'next/link';

export default function DashboardPage() {
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: DashboardStats }>('/dashboard/stats');
            setStats(res.data);
        } catch (err) {
            console.error('Failed to fetch dashboard stats', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
        fetchData();
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid rgba(250, 202, 6, 0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                <p style={{ color: '#94a3b8' }}>Loading dashboard data...</p>
            </div>
        </div>
    );

    return (
        <div className="fade-in">
            <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '900', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>Dashboard</h1>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Welcome back, <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{user?.username}</span></p>
                </div>
                <div style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                <StatCard title="Total Revenue" value={formatCurrency(stats?.total_revenue || 0)} icon="💰" color="#10b981" />
                <StatCard title="Total Orders" value={stats?.total_registrations || 0} icon="📝" color="var(--primary)" />
                <StatCard title="Vehicles" value={stats?.total_vehicles || 0} icon="🚐" color="#3b82f6" />
                <StatCard title="Drivers" value={stats?.total_drivers || 0} icon="👨‍✈️" color="#8b5cf6" />
                <StatCard title="Customers" value={stats?.total_customers || 0} icon="👥" color="#f59e0b" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                <div className="card glass" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Recent Registrations</h3>
                        <Link href="/dashboard/operational/registration" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>View All</Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats?.recent_registrations && stats.recent_registrations.length > 0 ? (
                            stats.recent_registrations.map((reg) => (
                                <div key={reg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--surface-highlight)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '0.5rem' }}>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(250,202,6,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem' }}>👤</div>
                                        <div>
                                            <div style={{ fontSize: '0.875rem', fontWeight: '600' }}>{reg.customer?.full_name}</div>
                                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{reg.travel_time?.route?.from_pool?.city} ➜ {reg.travel_time?.route?.to_pool?.city}</div>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--secondary)' }}>Seat {reg.seat_number}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{new Date(reg.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>No recent registrations</p>
                        )}
                    </div>
                </div>

                <div className="card glass" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '700' }}>Upcoming Travels</h3>
                        <Link href="/dashboard/operational/travel-time" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }}>Manage Schedule</Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {stats?.upcoming_travels && stats.upcoming_travels.length > 0 ? (
                            stats.upcoming_travels.map((tt) => (
                                <div key={tt.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.75rem', background: 'var(--surface-highlight)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                                    <div style={{ minWidth: '60px', textAlign: 'center', padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                                        <div style={{ fontSize: '0.625rem', color: '#3b82f6', fontWeight: 'bold', textTransform: 'uppercase' }}>{new Date(tt.departure_time).toLocaleDateString('id-ID', { month: 'short' })}</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#3b82f6', lineHeight: 1 }}>{new Date(tt.departure_time).getDate()}</div>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '0.875rem', fontWeight: '700' }}>{tt.route?.from_pool?.city} ➜ {tt.route?.to_pool?.city}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{tt.driver?.name} • {tt.vehicle?.fleet_number}</div>
                                    </div>
                                    <div style={{ fontWeight: '700', color: '#94a3b8' }}>
                                        {new Date(tt.departure_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>No upcoming travels</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon, color }: any) {
    return (
        <div className="card glass" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem' }}>
            <div style={{
                width: '52px', height: '52px',
                borderRadius: '16px',
                background: `${color}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem',
                border: `1px solid ${color}30`
            }}>
                {icon}
            </div>
            <div>
                <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.025em', marginBottom: '0.25rem' }}>{title}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '900', letterSpacing: '-0.02em', color: 'var(--foreground)' }}>{value}</div>
            </div>
        </div>
    );
}
