'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { TravelTime, Driver, Vehicle, Route, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function TravelTimePage() {
    const [travelTimes, setTravelTimes] = useState<TravelTime[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [routes, setRoutes] = useState<Route[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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

    const [pagination, setPagination] = useState<PaginatedResponse<TravelTime> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<TravelTime | null>(null);
    const [formData, setFormData] = useState({
        driver_id: 0,
        vehicle_id: 0,
        route_id: 0,
        departure_time: '',
        arrival_time: '',
        basic_price: '' as string | number,
        additional_price: 0,
        generate_all_month: false
    });
    const [saving, setSaving] = useState(false);

    // Copy Planning State
    const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
    const [copyTargetYear, setCopyTargetYear] = useState(new Date().getFullYear());
    const [copyTargetMonth, setCopyTargetMonth] = useState(new Date().getMonth() + 2 > 12 ? 1 : new Date().getMonth() + 2);
    const [copying, setCopying] = useState(false);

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

            const [ttRes, driversRes, vehiclesRes, routesRes] = await Promise.all([
                api.get<{ data: PaginatedResponse<TravelTime> }>(`/travel-times?${queryParams.toString()}`),
                api.get<{ data: PaginatedResponse<Driver> }>('/drivers?limit=1000'), // Load all for dropdowns
                api.get<{ data: PaginatedResponse<Vehicle> }>('/vehicles?limit=1000'),
                api.get<{ data: PaginatedResponse<Route> }>('/routes?limit=1000')
            ]);

            // Filter only active records as per user preference
            setTravelTimes(ttRes.data.rows); // Removed .filter(tt => tt.is_active) as per instruction
            setPagination(ttRes.data);
            setDrivers(driversRes.data.rows.filter(d => d.is_active));
            setVehicles(vehiclesRes.data.rows.filter(v => v.is_active));
            setRoutes(routesRes.data.rows.filter(r => r.is_active));
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filters]);

    const handleOpenModal = (item?: TravelTime) => {
        if (item) {
            setEditingItem(item);
            setFormData({
                driver_id: item.driver_id,
                vehicle_id: item.vehicle_id,
                route_id: item.route_id,
                departure_time: item.departure_time ? new Date(item.departure_time).toISOString().slice(0, 16) : '',
                arrival_time: item.arrival_time ? new Date(item.arrival_time).toISOString().slice(0, 16) : '',
                basic_price: item.basic_price,
                additional_price: item.additional_price,
                generate_all_month: false
            });
        } else {
            setEditingItem(null);
            setFormData({
                driver_id: 0,
                vehicle_id: 0,
                route_id: 0,
                departure_time: '',
                arrival_time: '',
                basic_price: '',
                additional_price: 0,
                generate_all_month: false
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleOpenCopyModal = () => setIsCopyModalOpen(true);
    const handleCloseCopyModal = () => setIsCopyModalOpen(false);

    const handleCopyPlanning = async (e: React.FormEvent) => {
        e.preventDefault();
        setCopying(true);
        try {
            await api.post('/travel-times/copy', {
                source_year: filters.year,
                source_month: filters.month,
                target_year: copyTargetYear,
                target_month: copyTargetMonth
            });
            alert('Planning copied successfully!');
            handleCloseCopyModal();
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.error || err.message || 'Failed to copy planning');
        } finally {
            setCopying(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.driver_id === 0 || formData.vehicle_id === 0 || formData.route_id === 0) {
            alert('Please select a Driver, Vehicle, and Route!');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...formData,
                driver_id: Number(formData.driver_id),
                vehicle_id: Number(formData.vehicle_id),
                route_id: Number(formData.route_id),
                departure_time: formData.departure_time ? new Date(formData.departure_time).toISOString() : null,
                arrival_time: formData.arrival_time ? new Date(formData.arrival_time).toISOString() : null,
                basic_price: Number(formData.basic_price),
                additional_price: Number(formData.additional_price),
                generate_all_month: formData.generate_all_month
            };

            if (editingItem) {
                await api.put(`/travel-times/${editingItem.id}`, payload);
            } else {
                await api.post('/travel-times', payload);
            }
            handleCloseModal();
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to remove this travel time assignment?')) return;
        try {
            await api.delete(`/travel-times/${id}`);
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to delete');
        }
    };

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
                <div style={{
                    width: '40px', height: '40px', border: '3px solid rgba(250, 202, 6, 0.1)',
                    borderTopColor: 'var(--primary)', borderRadius: '50%',
                    animation: 'spin 1s linear infinite', margin: '0 auto 1rem'
                }}></div>
                <p style={{ color: '#94a3b8' }}>Loading operational data...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Travel Time Assignments</h1>
                    <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Manage driver and vehicle assignments for routes</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={() => handleOpenCopyModal()} className="btn" style={{ background: 'var(--surface-highlight)' }}>
                        <span>📋</span> Copy Planning
                    </button>
                    <button onClick={() => handleOpenModal()} className="btn btn-primary">
                        <span>+</span> Assign Travel Time
                    </button>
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
                            setFilters({ ...filters, year: parseInt(year), month: parseInt(month) });
                        }}
                        required
                    />
                </div>
                <div>
                    <label style={{ ...labelStyle, marginBottom: '0.25rem' }}>Driver</label>
                    <select
                        className="input-field"
                        value={filters.driver_id}
                        onChange={e => setFilters({ ...filters, driver_id: Number(e.target.value) })}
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
                        onChange={e => setFilters({ ...filters, vehicle_id: Number(e.target.value) })}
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
                        onChange={e => setFilters({ ...filters, route_id: Number(e.target.value) })}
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
                            <th>Driver</th>
                            <th>Vehicle</th>
                            <th>Route</th>
                            <th>Departure / Arrival</th>
                            <th>Price (Basic/Add.)</th>
                            <th style={{ width: '180px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {travelTimes.map((tt, i) => (
                            <tr key={tt.id}>
                                <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (filters.page - 1) * filters.limit).padStart(2, '0')}</td>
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
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600' }}>{tt.route?.from_pool?.city}</span>
                                        </div>
                                        <span style={{ opacity: 0.3 }}>➜</span>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600' }}>{tt.route?.to_pool?.city}</span>
                                        </div>
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                                        {tt.route?.from_pool?.name} to {tt.route?.to_pool?.name}
                                    </div>
                                </td>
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
                                        <span style={{ fontWeight: '600', color: 'var(--primary)', fontSize: '0.875rem' }}>
                                            {formatCurrency(tt.basic_price)}
                                        </span>
                                        <span style={{ fontSize: '0.75rem', color: tt.additional_price > 0 ? '#10b981' : '#94a3b8' }}>
                                            +{formatCurrency(tt.additional_price)}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleOpenModal(tt)} className="btn-action btn-action-edit">Edit</button>
                                        <button onClick={() => handleDelete(tt.id)} className="btn-action btn-action-delete">🗑️</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {travelTimes.length === 0 && !loading && (
                            <tr>
                                <td colSpan={7} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>⏱️</div>
                                    <p>No assignments found. Start by assigning one!</p>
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
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingItem ? 'Edit Assignment' : 'New Travel Time Assignment'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label style={labelStyle}>Driver</label>
                        <select
                            className="input-field"
                            value={formData.driver_id}
                            onChange={e => setFormData({ ...formData, driver_id: Number(e.target.value) })}
                            required
                        >
                            <option value={0} disabled>Select Driver</option>
                            {drivers.map(d => (
                                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Vehicle</label>
                        <select
                            className="input-field"
                            value={formData.vehicle_id}
                            onChange={e => setFormData({ ...formData, vehicle_id: Number(e.target.value) })}
                            required
                        >
                            <option value={0} disabled>Select Vehicle</option>
                            {vehicles.map(v => (
                                <option key={v.id} value={v.id}>{v.name} ({v.fleet_number})</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={labelStyle}>Route</label>
                        <select
                            className="input-field"
                            value={formData.route_id}
                            onChange={e => setFormData({ ...formData, route_id: Number(e.target.value) })}
                            required
                        >
                            <option value={0} disabled>Select Route</option>
                            {routes.map(r => (
                                <option key={r.id} value={r.id}>
                                    {r.from_pool?.city} ➜ {r.to_pool?.city} ({r.from_pool?.name} - {r.to_pool?.name})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Departure Datetime</label>
                            <input
                                type="datetime-local"
                                className="input-field"
                                value={formData.departure_time}
                                onChange={e => setFormData({ ...formData, departure_time: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Arrival Datetime</label>
                            <input
                                type="datetime-local"
                                className="input-field"
                                value={formData.arrival_time}
                                onChange={e => setFormData({ ...formData, arrival_time: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Basic Price (IDR)</label>
                            <input
                                type="number"
                                className="input-field"
                                value={formData.basic_price}
                                onChange={e => setFormData({ ...formData, basic_price: e.target.value === '' ? '' : Number(e.target.value) })}
                                required
                                min={0}
                                placeholder="e.g. 150000"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Additional Price (IDR)</label>
                            <input
                                type="number"
                                className="input-field"
                                value={formData.additional_price}
                                onChange={e => setFormData({ ...formData, additional_price: Number(e.target.value) })}
                                required
                                min={0}
                                placeholder="e.g. 10000"
                            />
                        </div>
                    </div>

                    {!editingItem && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(250,202,6,0.05)', borderRadius: 'var(--radius-md)', border: '1px dashed rgba(250,202,6,0.2)' }}>
                            <input
                                type="checkbox"
                                id="generate_all_month"
                                checked={formData.generate_all_month}
                                onChange={e => setFormData({ ...formData, generate_all_month: e.target.checked })}
                                style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer', accentColor: 'var(--primary)' }}
                            />
                            <label htmlFor="generate_all_month" style={{ cursor: 'pointer', fontSize: '0.875rem', color: 'var(--primary)', fontWeight: '600' }}>
                                Implement in all days on this month
                            </label>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Processing...' : (editingItem ? 'Update Assignment' : 'Create Assignment')}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={isCopyModalOpen}
                onClose={handleCloseCopyModal}
                title="Copy Planning Period"
            >
                <form onSubmit={handleCopyPlanning} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ padding: '1rem', background: 'rgba(250, 202, 6, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(250, 202, 6, 0.1)' }}>
                        <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
                            This will duplicate all <strong>active</strong> assignments from <span style={{ color: 'var(--primary)' }}>{new Date(filters.year, filters.month - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</span> to your chosen target period.
                        </p>
                    </div>

                    <div>
                        <label style={labelStyle}>Target Period (Month-Year)*</label>
                        <input
                            type="month"
                            className="input-field"
                            value={`${copyTargetYear}-${String(copyTargetMonth).padStart(2, '0')}`}
                            onChange={e => {
                                const [year, month] = e.target.value.split('-');
                                setCopyTargetYear(parseInt(year));
                                setCopyTargetMonth(parseInt(month));
                            }}
                            required
                            min={new Date().toISOString().slice(0, 7)}
                        />
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem' }}>Only future periods are allowed.</p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseCopyModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={copying}>
                            {copying ? 'Copying...' : 'Copy Planning Now'}
                        </button>
                    </div>
                </form>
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
