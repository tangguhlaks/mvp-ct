'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Driver, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function DriversPage() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<Driver> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        working_days: '',
    });
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await api.get<{ data: PaginatedResponse<Driver> }>(`/drivers?page=${page}&limit=${limit}`);
            setDrivers(res.data.rows);
            setPagination(res.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load drivers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page]);

    const handleOpenModal = (driver?: Driver) => {
        if (driver) {
            setEditingDriver(driver);
            setFormData({
                code: driver.code,
                name: driver.name,
                working_days: driver.working_days || '',
            });
        } else {
            setEditingDriver(null);
            setFormData({
                code: '',
                name: '',
                working_days: '',
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingDriver(null);
        setFormData({ code: '', name: '', working_days: '' });
    };

    const days = [
        { id: '1', label: 'Mon' },
        { id: '2', label: 'Tue' },
        { id: '3', label: 'Wed' },
        { id: '4', label: 'Thu' },
        { id: '5', label: 'Fri' },
        { id: '6', label: 'Sat' },
        { id: '7', label: 'Sun' },
    ];

    const handleDayToggle = (dayId: string) => {
        const currentDays = formData.working_days ? formData.working_days.split(',') : [];
        let newDays;
        if (currentDays.includes(dayId)) {
            newDays = currentDays.filter(d => d !== dayId);
        } else {
            newDays = [...currentDays, dayId].sort();
        }
        setFormData({ ...formData, working_days: newDays.join(',') });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const selectedDaysCount = formData.working_days ? formData.working_days.split(',').length : 0;
        if (selectedDaysCount < 5) {
            alert('Please select at least 5 working days.');
            return;
        }

        setSaving(true);
        try {
            if (editingDriver) {
                await api.put(`/drivers/${editingDriver.id}`, formData);
            } else {
                await api.post('/drivers', formData);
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
        if (!confirm('Are you sure you want to deactivate this driver?')) return;
        try {
            await api.delete(`/drivers/${id}`);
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
                <p style={{ color: '#94a3b8' }}>Loading drivers...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Master Drivers</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    <span>+</span> Add Driver
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Code</th>
                            <th>Name</th>
                            <th>Working Days</th>
                            <th style={{ width: '200px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {drivers.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>👨‍✈️</div>
                                    <p>No drivers found. Start by adding one!</p>
                                </td>
                            </tr>
                        ) : (
                            drivers.map((d, i) => (
                                <tr key={d.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{d.code}</td>
                                    <td style={{ fontWeight: '500' }}>{d.name}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                            {d.working_days && d.working_days.split(',').map(day => (
                                                <span key={day} style={{
                                                    background: 'rgba(255,255,255,0.05)',
                                                    padding: '2px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.75rem',
                                                    border: '1px solid var(--border)'
                                                }}>
                                                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][parseInt(day) - 1] || day}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleOpenModal(d)}
                                                className="btn-action btn-action-edit"
                                                title="Edit Driver"
                                            >
                                                <span>✏️</span> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(d.id)}
                                                className="btn-action btn-action-delete"
                                                title="Deactivate Driver"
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
                title={editingDriver ? 'Edit Driver' : 'Add Driver'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label style={labelStyle}>Driver Code</label>
                            <input
                                className="input-field"
                                value={formData.code}
                                onChange={e => setFormData({ ...formData, code: e.target.value })}
                                required
                                placeholder="e.g. DRV001"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Full Name</label>
                            <input
                                className="input-field"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="e.g. John Doe"
                            />
                        </div>
                    </div>
                    <div>
                        <label style={labelStyle}>Working Days (Min 5 days)</label>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '0.5rem',
                            background: 'var(--surface-highlight)',
                            padding: '1rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--border)'
                        }}>
                            {days.map(day => (
                                <div key={day.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="checkbox"
                                        id={`day-${day.id}`}
                                        checked={(formData.working_days || '').split(',').includes(day.id)}
                                        onChange={() => handleDayToggle(day.id)}
                                        style={{ cursor: 'pointer' }}
                                    />
                                    <label
                                        htmlFor={`day-${day.id}`}
                                        style={{
                                            cursor: 'pointer',
                                            fontSize: '0.875rem',
                                            fontWeight: formData.working_days.split(',').includes(day.id) ? '600' : '400',
                                            color: formData.working_days.split(',').includes(day.id) ? 'var(--primary)' : 'inherit'
                                        }}
                                    >
                                        {day.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Processing...' : (editingDriver ? 'Update Driver' : 'Create Driver')}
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
