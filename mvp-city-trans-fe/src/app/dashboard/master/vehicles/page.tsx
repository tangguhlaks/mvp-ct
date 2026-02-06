'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Vehicle, VehicleType, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function VehiclesPage() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<Vehicle> | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
    const [formData, setFormData] = useState({
        fleet_number: '',
        name: '',
        vehicle_type_id: 0,
        is_active: true
    });
    const [saving, setSaving] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [vehiclesRes, typesRes] = await Promise.all([
                api.get<{ data: PaginatedResponse<Vehicle> }>(`/vehicles?page=${page}&limit=${limit}`),
                api.get<{ data: PaginatedResponse<VehicleType> }>('/vehicle-types?limit=1000') // Load all for dropdowns
            ]);
            setVehicles(vehiclesRes.data.rows);
            setPagination(vehiclesRes.data);
            setVehicleTypes(typesRes.data.rows);
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page]);

    const handleOpenModal = (vehicle?: Vehicle) => {
        if (vehicle) {
            setEditingVehicle(vehicle);
            setFormData({
                fleet_number: vehicle.fleet_number,
                name: vehicle.name,
                vehicle_type_id: vehicle.vehicle_type_id,
                is_active: vehicle.is_active
            });
        } else {
            setEditingVehicle(null);
            setFormData({
                fleet_number: '',
                name: '',
                vehicle_type_id: vehicleTypes.length > 0 ? vehicleTypes[0].id : 0,
                is_active: true
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingVehicle(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...formData,
                vehicle_type_id: Number(formData.vehicle_type_id)
            };

            if (editingVehicle) {
                await api.put(`/vehicles/${editingVehicle.id}`, payload);
            } else {
                await api.post('/vehicles', payload);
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
        if (!confirm('Are you sure you want to delete this vehicle?')) return;

        try {
            await api.delete(`/vehicles/${id}`);
            setVehicles(vehicles.filter(v => v.id !== id));
        } catch (err: any) {
            alert(err.message || 'Failed to delete vehicle');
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
                <p style={{ color: '#94a3b8' }}>Loading vehicles...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Vehicles</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    <span>+</span> Add Vehicle
                </button>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Fleet Number</th>
                            <th>Vehicle Name</th>
                            <th>Type</th>
                            <th style={{ width: '200px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vehicles.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>🚐</div>
                                    <p>No vehicles found. Start by adding one!</p>
                                </td>
                            </tr>
                        ) : (
                            vehicles.map((vehicle, i) => (
                                <tr key={vehicle.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td>
                                        <code style={{ background: 'rgba(250, 202, 6, 0.1)', color: 'var(--primary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontWeight: 'bold' }}>
                                            {vehicle.fleet_number}
                                        </code>
                                    </td>
                                    <td style={{ fontWeight: '600' }}>{vehicle.name}</td>
                                    <td>
                                        <span style={{ color: '#94a3b8' }}>{vehicle.vehicle_type?.name || '-'}</span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleOpenModal(vehicle)}
                                                className="btn-action btn-action-edit"
                                                title="Edit Vehicle"
                                            >
                                                <span>✏️</span> Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(vehicle.id)}
                                                className="btn-action btn-action-delete"
                                                title="Delete Vehicle"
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
                title={editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                        <div>
                            <label style={labelStyle}>Fleet Number</label>
                            <input
                                type="text"
                                className="input-field"
                                value={formData.fleet_number}
                                onChange={e => setFormData({ ...formData, fleet_number: e.target.value })}
                                required
                                placeholder="B 1234 CD"
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Vehicle Name</label>
                            <input
                                type="text"
                                className="input-field"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="Bus 01"
                            />
                        </div>
                    </div>

                    <div>
                        <label style={labelStyle}>Vehicle Type</label>
                        <select
                            className="input-field"
                            value={formData.vehicle_type_id}
                            onChange={e => setFormData({ ...formData, vehicle_type_id: Number(e.target.value) })}
                            required
                        >
                            <option value={0} disabled>Select Type</option>
                            {vehicleTypes.map(type => (
                                <option key={type.id} value={type.id}>
                                    {type.name} ({type.capacity} seats)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                        <button type="button" onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Processing...' : (editingVehicle ? 'Update Vehicle' : 'Create Vehicle')}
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
