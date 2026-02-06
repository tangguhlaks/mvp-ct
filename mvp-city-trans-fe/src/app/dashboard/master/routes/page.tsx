'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Route, Pool, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function RoutesPage() {
    const [routes, setRoutes] = useState<Route[]>([]);
    const [pools, setPools] = useState<Pool[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<Route> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoute, setEditingRoute] = useState<Route | null>(null);
    const [formData, setFormData] = useState({
        from_pool_id: 0,
        to_pool_id: 0,
        cost_driver: '' as string | number,
        transits: [] as { pool_id: number, note: string, order: number }[]
    });
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [routesRes, poolsRes] = await Promise.all([
                api.get<{ data: PaginatedResponse<Route> }>(`/routes?page=${page}&limit=${limit}`),
                api.get<{ data: PaginatedResponse<Pool> }>('/pools?limit=1000') // Load all for dropdowns
            ]);
            setRoutes(routesRes.data.rows);
            setPagination(routesRes.data);
            setPools(poolsRes.data.rows.filter(p => p.is_active));
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page]);

    const handleOpenModal = (route?: Route) => {
        if (route) {
            setEditingRoute(route);
            setFormData({
                from_pool_id: route.from_pool_id,
                to_pool_id: route.to_pool_id,
                cost_driver: route.cost_driver,
                transits: route.transits?.map(t => ({
                    pool_id: t.pool_id,
                    note: t.note,
                    order: t.order
                })) || []
            });
        } else {
            setEditingRoute(null);
            setFormData({
                from_pool_id: pools[0]?.id || 0,
                to_pool_id: pools[1]?.id || pools[0]?.id || 0,
                cost_driver: '',
                transits: []
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingRoute(null);
        setFormData({ from_pool_id: 0, to_pool_id: 0, cost_driver: '', transits: [] });
    };

    const handleAddTransit = () => {
        // Find first available pool that is not origin or destination
        const availablePool = pools.find(p => p.id !== formData.from_pool_id && p.id !== formData.to_pool_id);

        setFormData({
            ...formData,
            transits: [
                ...formData.transits,
                { pool_id: availablePool?.id || pools[0]?.id || 0, note: '', order: formData.transits.length + 1 }
            ]
        });
    };

    const handleRemoveTransit = (index: number) => {
        const newTransits = formData.transits.filter((_, i) => i !== index)
            .map((t, i) => ({ ...t, order: i + 1 }));
        setFormData({ ...formData, transits: newTransits });
    };

    const handleTransitChange = (index: number, field: string, value: any) => {
        const newTransits = [...formData.transits];
        newTransits[index] = { ...newTransits[index], [field]: value };
        setFormData({ ...formData, transits: newTransits });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.from_pool_id === formData.to_pool_id) {
            alert('Origin and Destination pools cannot be the same!');
            return;
        }

        // Validate transits
        const poolIds = [formData.from_pool_id, formData.to_pool_id, ...formData.transits.map(t => t.pool_id)];
        const uniquePoolIds = new Set(poolIds);
        if (uniquePoolIds.size !== poolIds.length) {
            alert('All pools in the route (including transits) must be unique!');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                ...formData,
                cost_driver: Number(formData.cost_driver) || 0
            };
            if (editingRoute) {
                await api.put(`/routes/${editingRoute.id}`, payload);
            } else {
                await api.post('/routes', payload);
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
        if (!confirm('Are you sure you want to delete this route?')) return;
        try {
            await api.delete(`/routes/${id}`);
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to delete');
        }
    };

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid rgba(250, 202, 6, 0.1)',
                    borderTopColor: 'var(--primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 1rem'
                }}></div>
                <p style={{ color: '#94a3b8' }}>Loading routes...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Master Routes</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    <span>+</span> Add Route
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Route (From ➜ To)</th>
                            <th>Driver Cost</th>
                            <th>Transits</th>
                            <th style={{ width: '180px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {routes.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>🛤️</div>
                                    <p>No routes found. Start by adding one!</p>
                                </td>
                            </tr>
                        ) : (
                            routes.map((r, i) => (
                                <tr key={r.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: '600' }}>{r.from_pool?.name}</span>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.from_pool?.city}</span>
                                            </div>
                                            <span style={{ color: 'var(--primary)', opacity: 0.5 }}>➜</span>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: '600' }}>{r.to_pool?.name}</span>
                                                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.to_pool?.city}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ fontWeight: '700', color: 'var(--secondary)' }}>
                                            {formatCurrency(r.cost_driver || 0)}
                                        </span>
                                    </td>
                                    <td>
                                        {r.transits && r.transits.length > 0 ? (
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                                                {r.transits.sort((a, b) => a.order - b.order).map((t, idx) => (
                                                    <span key={idx} className="badge" style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', background: 'rgba(250, 202, 6, 0.1)', color: 'var(--primary)' }}>
                                                        {t.pool?.name}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Direct</span>
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleOpenModal(r)}
                                                className="btn-action btn-action-edit"
                                                title="Edit Route"
                                            >
                                                <span>✏️</span> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(r.id)}
                                                className="btn-action btn-action-delete"
                                                title="Delete Route"
                                            >
                                                <span>🗑️</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                {pagination && (
                    <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.total_pages}
                        totalRows={pagination.total_rows}
                        limit={pagination.limit}
                        onPageChange={setPage}
                    />
                )}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingRoute ? 'Edit Route' : 'Add Route'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Origin Pool</label>
                            <select
                                className="input-field"
                                value={formData.from_pool_id}
                                onChange={e => setFormData({ ...formData, from_pool_id: Number(e.target.value) })}
                                required
                                style={{ appearance: 'none' }}
                            >
                                <option value="">Select Origin</option>
                                {pools.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.city})</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Destination Pool</label>
                            <select
                                className="input-field"
                                value={formData.to_pool_id}
                                onChange={e => setFormData({ ...formData, to_pool_id: Number(e.target.value) })}
                                required
                                style={{ appearance: 'none' }}
                            >
                                <option value="">Select Destination</option>
                                {pools.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.city})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Driver Cost (IDR)</label>
                        <input
                            type="number"
                            className="input-field"
                            value={formData.cost_driver}
                            onChange={e => setFormData({ ...formData, cost_driver: e.target.value === '' ? '' : Number(e.target.value) })}
                            required
                            min={0}
                            placeholder="E.g. 150000"
                        />
                    </div>

                    <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <label style={{ ...labelStyle, marginBottom: 0 }}>Transit Pools</label>
                            <button type="button" onClick={handleAddTransit} className="btn" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', background: 'rgba(250,202,6,0.1)', color: 'var(--primary)' }}>
                                + Add Transit
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {formData.transits.length === 0 ? (
                                <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.875rem', padding: '1rem' }}>No transit pools added</p>
                            ) : (
                                formData.transits.map((transit, index) => (
                                    <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: '0.5rem', alignItems: 'start' }}>
                                        <select
                                            className="input-field"
                                            value={transit.pool_id}
                                            onChange={e => handleTransitChange(index, 'pool_id', Number(e.target.value))}
                                            required
                                            style={{ fontSize: '0.875rem' }}
                                        >
                                            {pools
                                                .filter(p => p.id !== formData.from_pool_id && p.id !== formData.to_pool_id)
                                                .map(p => (
                                                    <option key={p.id} value={p.id}>{p.name}</option>
                                                ))}
                                        </select>
                                        <input
                                            type="text"
                                            className="input-field"
                                            value={transit.note}
                                            onChange={e => handleTransitChange(index, 'note', e.target.value)}
                                            placeholder="Notes (optional)"
                                            style={{ fontSize: '0.875rem' }}
                                        />
                                        <button type="button" onClick={() => handleRemoveTransit(index)} className="btn" style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
                                            🗑️
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Processing...' : (editingRoute ? 'Update Route' : 'Create Route')}
                        </button>
                    </div>
                </form>
            </Modal>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' };
