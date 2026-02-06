'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { VehicleType, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function VehicleTypesPage() {
    const [types, setTypes] = useState<VehicleType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<VehicleType> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingType, setEditingType] = useState<VehicleType | null>(null);
    const [formData, setFormData] = useState({ name: '', capacity: 0, is_active: true });
    const [saving, setSaving] = useState(false);

    const fetchTypes = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: PaginatedResponse<VehicleType> }>(`/vehicle-types?page=${page}&limit=${limit}`);
            setTypes(res.data.rows);
            setPagination(res.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load vehicle types');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTypes();
    }, [page]);

    const handleOpenModal = (type?: VehicleType) => {
        if (type) {
            setEditingType(type);
            setFormData({ name: type.name, capacity: type.capacity, is_active: type.is_active });
        } else {
            setEditingType(null);
            setFormData({ name: '', capacity: 0, is_active: true });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingType(null);
        setFormData({ name: '', capacity: 0, is_active: true });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editingType) {
                await api.put(`/vehicle-types/${editingType.id}`, formData);
            } else {
                await api.post('/vehicle-types', formData);
            }
            handleCloseModal();
            fetchTypes();
        } catch (err: any) {
            alert(err.message || 'Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this vehicle type?')) return;
        try {
            await api.delete(`/vehicle-types/${id}`);
            fetchTypes();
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
                <p style={{ color: '#94a3b8' }}>Loading vehicle types...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Vehicle Types</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    <span>+</span> Add Type
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Type Name</th>
                            <th>Passenger Capacity</th>
                            <th style={{ width: '200px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {types.length === 0 ? (
                            <tr>
                                <td colSpan={4} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>📋</div>
                                    <p>No vehicle types found. Start by creating one!</p>
                                </td>
                            </tr>
                        ) : (
                            types.map((t, i) => (
                                <tr key={t.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td style={{ fontWeight: '600' }}>{t.name}</td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontSize: '1.25rem' }}>👤</span>
                                            <span style={{ fontWeight: '500' }}>{t.capacity}</span>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Seats</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleOpenModal(t)}
                                                className="btn-action btn-action-edit"
                                                title="Edit Type"
                                            >
                                                <span>✏️</span> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(t.id)}
                                                className="btn-action btn-action-delete"
                                                title="Delete Type"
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
                title={editingType ? 'Edit Vehicle Type' : 'Add Vehicle Type'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label style={labelStyle}>Type Name</label>
                        <input
                            className="input-field"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            required
                            placeholder="e.g. Executive Bus, Mini Van"
                        />
                    </div>
                    <div>
                        <label style={labelStyle}>Seat Capacity</label>
                        <input
                            type="number"
                            className="input-field"
                            value={formData.capacity}
                            onChange={e => setFormData({ ...formData, capacity: Number(e.target.value) })}
                            required
                            min={1}
                            placeholder="Number of seats"
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Processing...' : (editingType ? 'Update Type' : 'Create Type')}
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
