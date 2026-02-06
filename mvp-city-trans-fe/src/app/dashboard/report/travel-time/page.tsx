'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { TravelTimeReportItem, Driver, Vehicle, Route, TravelTimeReportResponse } from '@/types';
import Pagination from '@/components/Pagination';
import Modal from '@/components/Modal';

export default function TravelTimeReportPage() {
    const [reportData, setReportData] = useState<TravelTimeReportItem[]>([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [routes, setRoutes] = useState<Route[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal State
    const [selectedTravelTime, setSelectedTravelTime] = useState<TravelTimeReportItem | null>(null);
    const [isPassengerModalOpen, setIsPassengerModalOpen] = useState(false);

    // Filter State
    const [filters, setFilters] = useState({
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        driver_id: 0,
        vehicle_id: 0,
        route_id: 0,
        page: 1,
        limit: 10
    });

    const [pagination, setPagination] = useState<any>(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                month: filters.month.toString(),
                year: filters.year.toString(),
                page: filters.page.toString(),
                limit: filters.limit.toString(),
                ...(filters.driver_id > 0 && { driver_id: filters.driver_id.toString() }),
                ...(filters.vehicle_id > 0 && { vehicle_id: filters.vehicle_id.toString() }),
                ...(filters.route_id > 0 && { route_id: filters.route_id.toString() })
            });

            const [reportRes, driversRes, vehiclesRes, routesRes] = await Promise.all([
                api.get<TravelTimeReportResponse>(`/travel-times/report?${queryParams.toString()}`),
                api.get<{ data: { rows: Driver[] } }>('/drivers?limit=1000'),
                api.get<{ data: { rows: Vehicle[] } }>('/vehicles?limit=1000'),
                api.get<{ data: { rows: Route[] } }>('/routes?limit=1000')
            ]);

            setReportData(reportRes.data.rows || []);
            setTotalRevenue(reportRes.total_revenue || 0);
            setTotalCustomers(reportRes.total_customers || 0);
            setPagination(reportRes.data);
            setDrivers(driversRes.data.rows.filter((d: Driver) => d.is_active));
            setVehicles(vehiclesRes.data.rows.filter((v: Vehicle) => v.is_active));
            setRoutes(routesRes.data.rows.filter((r: Route) => r.is_active));
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filters]);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleOpenPassengerModal = (tt: TravelTimeReportItem) => {
        setSelectedTravelTime(tt);
        setIsPassengerModalOpen(true);
    };

    const handleClosePassengerModal = () => {
        setSelectedTravelTime(null);
        setIsPassengerModalOpen(false);
    };

    if (loading && reportData.length === 0) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{
                    width: '40px', height: '40px', border: '3px solid rgba(250, 202, 6, 0.1)',
                    borderTopColor: 'var(--primary)', borderRadius: '50%',
                    animation: 'spin 1s linear infinite', margin: '0 auto 1rem'
                }}></div>
                <p style={{ color: '#94a3b8' }}>Generating report...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Travel Time Report</h1>
                    <p style={{ color: '#64748b', fontSize: '0.875rem' }}>View performance and revenue summary for travel times</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="glass fade-in" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid var(--primary)' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Total Revenue</p>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--primary)' }}>{formatCurrency(totalRevenue)}</h2>
                </div>
                <div className="glass fade-in" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', borderLeft: '4px solid #10b981', animationDelay: '0.1s' }}>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem' }}>Total Customers (Passengers)</p>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#10b981' }}>{totalCustomers} <span style={{ fontSize: '1rem', fontWeight: '400', color: '#64748b' }}>People</span></h2>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="glass fade-in" style={{ padding: '1.25rem', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                <div>
                    <label style={{ ...labelStyle, color: 'var(--primary)', marginBottom: '0.25rem' }}>Period (Month-Year)*</label>
                    <input
                        type="month"
                        className="input-field"
                        value={`${filters.year}-${String(filters.month).padStart(2, '0')}`}
                        onChange={e => {
                            const [year, month] = e.target.value.split('-');
                            setFilters({ ...filters, year: parseInt(year), month: parseInt(month), page: 1 });
                        }}
                        required
                    />
                </div>
                <div>
                    <label style={{ ...labelStyle, marginBottom: '0.25rem' }}>Driver</label>
                    <select
                        className="input-field"
                        value={filters.driver_id}
                        onChange={e => setFilters({ ...filters, driver_id: Number(e.target.value), page: 1 })}
                    >
                        <option value={0}>All Drivers</option>
                        {drivers.map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={{ ...labelStyle, marginBottom: '0.25rem' }}>Vehicle</label>
                    <select
                        className="input-field"
                        value={filters.vehicle_id}
                        onChange={e => setFilters({ ...filters, vehicle_id: Number(e.target.value), page: 1 })}
                    >
                        <option value={0}>All Vehicles</option>
                        {vehicles.map(v => (
                            <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={{ ...labelStyle, marginBottom: '0.25rem' }}>Route</label>
                    <select
                        className="input-field"
                        value={filters.route_id}
                        onChange={e => setFilters({ ...filters, route_id: Number(e.target.value), page: 1 })}
                    >
                        <option value={0}>All Routes</option>
                        {routes.map(r => (
                            <option key={r.id} value={r.id}>{r.from_pool?.city} ➜ {r.to_pool?.city}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={() => setFilters({
                        month: new Date().getMonth() + 1,
                        year: new Date().getFullYear(),
                        driver_id: 0,
                        vehicle_id: 0,
                        route_id: 0,
                        page: 1,
                        limit: 10
                    })}
                    className="btn btn-action"
                    style={{ background: 'var(--surface-highlight)', height: '2.5rem', width: 'fit-content', padding: '0 1rem' }}
                >
                    Reset
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Departure / Arrival</th>
                            <th>Driver</th>
                            <th>Vehicle</th>
                            <th>Route</th>
                            <th style={{ textAlign: 'center' }}>Participants</th>
                            <th style={{ textAlign: 'right' }}>Revenue</th>
                            <th style={{ textAlign: 'center' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reportData.map((tt, i) => (
                            <tr key={tt.id}>
                                <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (filters.page - 1) * filters.limit).padStart(2, '0')}</td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>🛫</span>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                                                {tt.departure_time ? new Date(tt.departure_time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>🛬</span>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                                                {tt.arrival_time ? new Date(tt.arrival_time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontWeight: '600' }}>{tt.driver?.name}</span>
                                        <code style={{ fontSize: '0.7rem', color: 'var(--primary)', opacity: 0.8 }}>{tt.driver?.code}</code>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontWeight: '600' }}>{tt.vehicle?.name}</span>
                                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{tt.vehicle?.fleet_number}</span>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontWeight: '600' }}>{tt.route?.from_pool?.city}</span>
                                        <span style={{ opacity: 0.3 }}>➜</span>
                                        <span style={{ fontWeight: '600' }}>{tt.route?.to_pool?.city}</span>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                                        {tt.route?.from_pool?.name} - {tt.route?.to_pool?.name}
                                    </div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <span style={{
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        background: tt.customer_count > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(148, 163, 184, 0.1)',
                                        color: tt.customer_count > 0 ? '#10b981' : '#64748b',
                                        fontWeight: '600',
                                        fontSize: '0.875rem'
                                    }}>
                                        {tt.customer_count} People
                                    </span>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
                                        {formatCurrency(tt.total_revenue)}
                                    </span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <button
                                        onClick={() => handleOpenPassengerModal(tt)}
                                        className="btn btn-action"
                                        style={{
                                            background: 'var(--surface-highlight)',
                                            color: 'var(--primary)',
                                            fontSize: '0.75rem',
                                            padding: '0.5rem 0.75rem'
                                        }}
                                    >
                                        Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {reportData.length === 0 && !loading && (
                            <tr>
                                <td colSpan={8} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>📊</div>
                                    <p>No data found for the selected filter.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
                {pagination && (
                    <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.total_pages}
                        totalRows={pagination.total_rows}
                        limit={pagination.limit}
                        onPageChange={(page) => setFilters({ ...filters, page })}
                    />
                )}
            </div>

            <Modal
                isOpen={isPassengerModalOpen}
                onClose={handleClosePassengerModal}
                title={`Passengers Detail - ${selectedTravelTime?.route?.from_pool?.city} ➜ ${selectedTravelTime?.route?.to_pool?.city}`}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(250, 202, 6, 0.05)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid rgba(250, 202, 6, 0.1)',
                        fontSize: '0.875rem'
                    }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <span style={{ color: '#94a3b8' }}>Departure:</span>
                            <span style={{ fontWeight: '600' }}>
                                {selectedTravelTime?.departure_time ? new Date(selectedTravelTime.departure_time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                            </span>
                            <span style={{ color: '#94a3b8' }}>Driver:</span>
                            <span style={{ fontWeight: '600' }}>{selectedTravelTime?.driver?.name}</span>
                            <span style={{ color: '#94a3b8' }}>Vehicle:</span>
                            <span style={{ fontWeight: '600' }}>{selectedTravelTime?.vehicle?.name} ({selectedTravelTime?.vehicle?.fleet_number})</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.50rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--primary)', marginBottom: '0.5rem' }}>Passenger List</h3>
                        {selectedTravelTime?.registrations && selectedTravelTime.registrations.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {selectedTravelTime.registrations.map(reg => (
                                    <div key={reg.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem',
                                        background: 'var(--surface-highlight)',
                                        borderRadius: 'var(--radius-md)',
                                        border: '1px solid var(--border)'
                                    }}>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>{reg.customer?.full_name}</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{reg.customer?.email}</span>
                                                <span style={{
                                                    fontSize: '0.7rem',
                                                    fontWeight: '700',
                                                    color: reg.payment_status === 'Paid' ? '#10b981' : '#f59e0b',
                                                    textTransform: 'uppercase'
                                                }}>
                                                    • {reg.payment_status || 'Pending'}
                                                </span>
                                            </div>
                                        </div>
                                        <div style={{
                                            background: 'var(--primary)',
                                            color: '#000',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: '800'
                                        }}>
                                            SEAT {reg.seat_number}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', background: 'var(--surface-highlight)', borderRadius: 'var(--radius-lg)' }}>
                                <p>No passengers registered for this travel time.</p>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <button onClick={handleClosePassengerModal} className="btn btn-primary">Close</button>
                    </div>
                </div>
            </Modal>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div >
    );
}

const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' };
