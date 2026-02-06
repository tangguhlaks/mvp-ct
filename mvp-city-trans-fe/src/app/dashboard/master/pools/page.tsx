'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Pool, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function PoolsPage() {
    const [pools, setPools] = useState<Pool[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<Pool> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPool, setEditingPool] = useState<Pool | null>(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        city: '',
    });
    const [saving, setSaving] = useState(false);

    const fetchPools = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: PaginatedResponse<Pool> }>(`/pools?page=${page}&limit=${limit}`);
            setPools(res.data.rows);
            setPagination(res.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load pools');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPools();
    }, [page]);

    const handleOpenModal = (pool?: Pool) => {
        if (pool) {
            setEditingPool(pool);
            setFormData({
                code: pool.code,
                name: pool.name,
                city: pool.city,
            });
        } else {
            setEditingPool(null);
            setFormData({
                code: '',
                name: '',
                city: '',
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPool(null);
        setFormData({ code: '', name: '', city: '' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingPool) {
                await api.put(`/pools/${editingPool.id}`, formData);
            } else {
                await api.post('/pools', formData);
            }
            handleCloseModal();
            fetchPools();
        } catch (err: any) {
            alert(err.message || 'Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this pool?')) return;
        try {
            await api.delete(`/pools/${id}`);
            fetchPools();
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
                <p style={{ color: '#94a3b8' }}>Loading pools...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Master Pools</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    <span>+</span> Add Pool
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Code</th>
                            <th>Name</th>
                            <th>City</th>
                            <th style={{ width: '200px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pools.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>📍</div>
                                    <p>No pools found. Start by adding one!</p>
                                </td>
                            </tr>
                        ) : (
                            pools.map((p, i) => (
                                <tr key={p.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{p.code}</td>
                                    <td style={{ fontWeight: '500' }}>{p.name}</td>
                                    <td>{p.city}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleOpenModal(p)}
                                                className="btn-action btn-action-edit"
                                                title="Edit Pool"
                                            >
                                                <span>✏️</span> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(p.id)}
                                                className="btn-action btn-action-delete"
                                                title="Delete Pool"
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
                title={editingPool ? 'Edit Pool' : 'Add Pool'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Pool Code</label>
                            <input
                                className="input-field"
                                value={formData.code}
                                onChange={e => setFormData({ ...formData, code: e.target.value })}
                                required
                                placeholder="e.g. PL-JKT"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Pool Name</label>
                            <input
                                className="input-field"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="e.g. Jakarta Central"
                            />
                        </div>
                    </div>
                    <div>
                        <label style={labelStyle}>City</label>
                        <input
                            className="input-field"
                            value={formData.city}
                            onChange={e => setFormData({ ...formData, city: e.target.value })}
                            required
                            placeholder="e.g. Jakarta"
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Processing...' : (editingPool ? 'Update Pool' : 'Create Pool')}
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

const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' };
