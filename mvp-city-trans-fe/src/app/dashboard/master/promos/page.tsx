'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Promo, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function PromosPage() {
    const [promos, setPromos] = useState<Promo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<Promo> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPromo, setEditingPromo] = useState<Promo | null>(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        discount_amount: '' as string | number,
        start_date: '',
        end_date: '',
    });
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: PaginatedResponse<Promo> }>(`/promos?page=${page}&limit=${limit}`);
            setPromos(res.data.rows);
            setPagination(res.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page]);

    const handleOpenModal = (promo?: Promo) => {
        if (promo) {
            setEditingPromo(promo);
            setFormData({
                code: promo.code,
                name: promo.name,
                discount_amount: promo.discount_amount,
                start_date: promo.start_date.split('T')[0],
                end_date: promo.end_date.split('T')[0],
            });
        } else {
            setEditingPromo(null);
            setFormData({
                code: '',
                name: '',
                discount_amount: '',
                start_date: new Date().toISOString().split('T')[0],
                end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPromo(null);
        setFormData({ code: '', name: '', discount_amount: '', start_date: '', end_date: '' });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...formData,
                discount_amount: Number(formData.discount_amount),
                start_date: new Date(formData.start_date).toISOString(),
                end_date: new Date(formData.end_date).toISOString(),
            };

            if (editingPromo) {
                await api.put(`/promos/${editingPromo.id}`, payload);
            } else {
                await api.post('/promos', payload);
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
        if (!confirm('Are you sure you want to deactivate this promo?')) return;
        try {
            await api.delete(`/promos/${id}`);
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
                    width: '40px',
                    height: '40px',
                    border: '3px solid rgba(250, 202, 6, 0.1)',
                    borderTopColor: 'var(--primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 1rem'
                }}></div>
                <p style={{ color: '#94a3b8' }}>Loading promos...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Master Promotions</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    <span>+</span> Add Promo
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Code</th>
                            <th>Promo Name</th>
                            <th>Discount</th>
                            <th>Validity Period</th>
                            <th style={{ width: '180px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {promos.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>🏷️</div>
                                    <p>No promotions found. Start by adding one!</p>
                                </td>
                            </tr>
                        ) : (
                            promos.map((p, i) => (
                                <tr key={p.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td>
                                        <code style={{ background: 'rgba(250, 202, 6, 0.1)', color: 'var(--primary)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 'bold' }}>
                                            {p.code}
                                        </code>
                                    </td>
                                    <td><span style={{ fontWeight: '600' }}>{p.name}</span></td>
                                    <td><span style={{ fontWeight: '700', color: 'var(--secondary)' }}>{formatCurrency(p.discount_amount)}</span></td>
                                    <td>
                                        <div style={{ fontSize: '0.85rem' }}>
                                            <span style={{ color: '#94a3b8' }}>{new Date(p.start_date).toLocaleDateString()}</span>
                                            <span style={{ margin: '0 0.5rem', opacity: 0.3 }}>➜</span>
                                            <span style={{ color: '#94a3b8' }}>{new Date(p.end_date).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => handleOpenModal(p)} className="btn-action btn-action-edit">Edit</button>
                                            <button onClick={() => handleDelete(p.id)} className="btn-action btn-action-delete">🗑️</button>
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
                title={editingPromo ? 'Edit Promotion' : 'Add New Promotion'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Promo Code</label>
                            <input
                                type="text"
                                className="input-field"
                                value={formData.code}
                                onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                required
                                placeholder="E.g. DISKON50"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Discount Amount (IDR)</label>
                            <input
                                type="number"
                                className="input-field"
                                value={formData.discount_amount}
                                onChange={e => setFormData({ ...formData, discount_amount: e.target.value === '' ? '' : Number(e.target.value) })}
                                required
                                min={0}
                                placeholder="E.g. 50000"
                            />
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Promotion Name</label>
                        <input
                            type="text"
                            className="input-field"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder="E.g. Year End Sale"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Start Date</label>
                            <input
                                type="date"
                                className="input-field"
                                value={formData.start_date}
                                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>End Date</label>
                            <input
                                type="date"
                                className="input-field"
                                value={formData.end_date}
                                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : (editingPromo ? 'Update Promo' : 'Create Promo')}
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
