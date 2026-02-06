'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { RegistrationTravel, TravelTime, Customer, PaginatedResponse } from '@/types';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';

export default function RegistrationPage() {
    const [registrations, setRegistrations] = useState<RegistrationTravel[]>([]);
    const [travelTimes, setTravelTimes] = useState<TravelTime[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [pagination, setPagination] = useState<PaginatedResponse<RegistrationTravel> | null>(null);
    const [pools, setPools] = useState<{ id: number; city: string; name: string }[]>([]);

    // Filter State
    const [filterTravelTimeId, setFilterTravelTimeId] = useState<number>(0);
    const [filterCustomerId, setFilterCustomerId] = useState<number>(0);
    const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear());
    const [filterMonth, setFilterMonth] = useState<number>(new Date().getMonth() + 1);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [step, setStep] = useState(1); // 1: Travel Time, 2: Customer, 3: Seat
    const [selectedTravelTime, setSelectedTravelTime] = useState<TravelTime | null>(null);
    const [isNewCustomer, setIsNewCustomer] = useState(false);
    const [occupiedSeats, setOccupiedSeats] = useState<number[]>([]);
    const [routeDetailTT, setRouteDetailTT] = useState<TravelTime | null>(null);

    // Payment Modal State
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedReg, setSelectedReg] = useState<RegistrationTravel | null>(null);
    const [verifying, setVerifying] = useState(false);
    const [sendingInvoice, setSendingInvoice] = useState(false);

    const [formData, setFormData] = useState({
        travel_time_id: 0,
        customer_id: 0,
        seat_number: 0,
        promo_code: '',
        searchDate: new Date().toISOString().split('T')[0],
        searchFrom: 0,
        searchTo: 0,
        new_customer: {
            identity_number: '',
            full_name: '',
            email: ''
        }
    });

    const [saving, setSaving] = useState(false);
    const [promoValidating, setPromoValidating] = useState(false);
    const [promoResult, setPromoResult] = useState<{ valid: boolean; discount: number; name: string } | null>(null);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Build filter query string
            const filterParams = new URLSearchParams();
            filterParams.append('page', page.toString());
            filterParams.append('limit', limit.toString());
            if (filterTravelTimeId > 0) filterParams.append('travel_time_id', filterTravelTimeId.toString());
            if (filterCustomerId > 0) filterParams.append('customer_id', filterCustomerId.toString());
            if (filterYear > 0) filterParams.append('year', filterYear.toString());
            if (filterMonth > 0) filterParams.append('month', filterMonth.toString());

            const [regRes, ttRes, custRes, poolsRes] = await Promise.all([
                api.get<{ data: PaginatedResponse<RegistrationTravel> }>(`/registrations?${filterParams.toString()}`),
                api.get<{ data: PaginatedResponse<TravelTime> }>('/travel-times?limit=1000&sort=departure_time asc'),
                api.get<{ data: PaginatedResponse<Customer> }>('/customers?limit=1000'),
                api.get<{ data: PaginatedResponse<any> }>('/pools?limit=1000')
            ]);
            setRegistrations(regRes.data.rows);
            setPagination(regRes.data);
            setTravelTimes(ttRes.data.rows.filter(tt => tt.is_active));
            setCustomers(custRes.data.rows.filter(c => c.is_active));
            setPools(poolsRes.data.rows);
        } catch (err: any) {
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchOccupiedSeats = async (travelTimeId: number) => {
        try {
            const res = await api.get<{ data: number[] }>(`/registrations/travel-time/${travelTimeId}/occupied-seats`);
            setOccupiedSeats(res.data);
        } catch (err) {
            console.error('Failed to fetch occupied seats', err);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page, filterTravelTimeId, filterCustomerId, filterYear, filterMonth]);

    useEffect(() => {
        const validatePromo = async () => {
            if (!formData.promo_code) {
                setPromoResult(null);
                return;
            }

            setPromoValidating(true);
            try {
                const res = await api.get<{ data: any }>(`/promos/validate/${formData.promo_code}`);
                setPromoResult({
                    valid: true,
                    discount: res.data.discount_amount,
                    name: res.data.name
                });
            } catch (err) {
                setPromoResult({
                    valid: false,
                    discount: 0,
                    name: ''
                });
            } finally {
                setPromoValidating(false);
            }
        };

        const timer = setTimeout(validatePromo, 500);
        return () => clearTimeout(timer);
    }, [formData.promo_code]);

    const handleClearFilters = () => {
        setFilterTravelTimeId(0);
        setFilterCustomerId(0);
        setFilterYear(new Date().getFullYear());
        setFilterMonth(new Date().getMonth() + 1);
        setPage(1);
    };

    const handleOpenModal = () => {
        setStep(1);
        setSelectedTravelTime(null);
        setIsNewCustomer(false);
        setPromoResult(null);
        setFormData({
            travel_time_id: 0,
            customer_id: 0,
            seat_number: 0,
            promo_code: '',
            searchDate: new Date().toISOString().split('T')[0],
            searchFrom: 0,
            searchTo: 0,
            new_customer: { identity_number: '', full_name: '', email: '' }
        });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const nextStep = () => {
        if (step === 1 && !formData.travel_time_id) {
            alert('Please select a travel time');
            return;
        }
        if (step === 2 && !isNewCustomer && !formData.customer_id) {
            alert('Please select a customer');
            return;
        }
        if (step === 2 && isNewCustomer && (!formData.new_customer.full_name || !formData.new_customer.identity_number)) {
            alert('Please fill customer details');
            return;
        }
        if (step === 1) {
            const tt = travelTimes.find(t => t.id === formData.travel_time_id);
            setSelectedTravelTime(tt || null);
            if (tt) fetchOccupiedSeats(tt.id);
        }
        setStep(step + 1);
    };

    const prevStep = () => setStep(step - 1);

    const handleSubmit = async () => {
        if (formData.seat_number === 0) {
            alert('Please select a seat');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                registration: {
                    travel_time_id: formData.travel_time_id,
                    customer_id: isNewCustomer ? 0 : formData.customer_id,
                    seat_number: formData.seat_number
                },
                ...(isNewCustomer && { new_customer: formData.new_customer }),
                promo_code: formData.promo_code
            };

            await api.post('/registrations', payload);
            alert('Booking successful!');
            handleCloseModal();
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.error || err.message || 'Failed to save');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to cancel this registration?')) return;
        try {
            await api.delete(`/registrations/${id}`);
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to delete');
        }
    };

    const handleOpenPaymentModal = (reg: RegistrationTravel) => {
        setSelectedReg(reg);
        setIsPaymentModalOpen(true);
    };

    const handleVerifyPayment = async () => {
        if (!selectedReg) return;
        setVerifying(true);
        try {
            await api.post(`/registrations/${selectedReg.id}/verify-payment`, {});
            alert('Payment verified successfully!');
            setIsPaymentModalOpen(false);
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to verify payment');
        } finally {
            setVerifying(false);
        }
    };

    const handleSendInvoice = async () => {
        if (!selectedReg) return;
        setSendingInvoice(true);
        try {
            await api.post(`/registrations/${selectedReg.id}/send-invoice`, {});
            alert('Invoice sent to email successfully!');
        } catch (err: any) {
            alert(err.message || 'Failed to send invoice');
        } finally {
            setSendingInvoice(false);
        }
    };

    if (loading && registrations.length === 0) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid rgba(250, 202, 6, 0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                <p style={{ color: '#94a3b8' }}>Loading registrations...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Registration Travel</h1>
                <button onClick={handleOpenModal} className="btn btn-primary">
                    <span>+</span> New Booking
                </button>
            </div>

            {/* Filter Section */}
            <div className="glass" style={{ padding: '1.5rem', marginBottom: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' }}>
                            Travel Time
                        </label>
                        <select
                            className="input-field"
                            value={filterTravelTimeId}
                            onChange={(e) => { setFilterTravelTimeId(Number(e.target.value)); setPage(1); }}
                        >
                            <option value={0}>All Travel Times</option>
                            {travelTimes.map(tt => (
                                <option key={tt.id} value={tt.id}>
                                    {tt.route?.from_pool?.city} → {tt.route?.to_pool?.city} - {new Date(tt.departure_time).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' }}>
                            Customer
                        </label>
                        <select
                            className="input-field"
                            value={filterCustomerId}
                            onChange={(e) => { setFilterCustomerId(Number(e.target.value)); setPage(1); }}
                        >
                            <option value={0}>All Customers</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>{c.full_name} ({c.identity_number})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' }}>
                            Period (Month-Year)
                        </label>
                        <input
                            type="month"
                            className="input-field"
                            value={`${filterYear}-${String(filterMonth).padStart(2, '0')}`}
                            onChange={(e) => {
                                const [year, month] = e.target.value.split('-');
                                setFilterYear(parseInt(year));
                                setFilterMonth(parseInt(month));
                                setPage(1);
                            }}
                        />
                    </div>
                    <div>
                        <button
                            onClick={handleClearFilters}
                            className="btn"
                            style={{ width: '100%', background: 'var(--surface-highlight)', height: '42px' }}
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Customer</th>
                            <th>Route & Time</th>
                            <th>Seat</th>
                            <th>Status</th>
                            <th>Payment</th>
                            <th style={{ width: '180px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {registrations.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>📝</div>
                                    <p>No registrations found.</p>
                                </td>
                            </tr>
                        ) : (
                            registrations.map((r, i) => (
                                <tr key={r.id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (page - 1) * limit).padStart(2, '0')}</td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600' }}>{r.customer?.full_name}</span>
                                            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.customer?.identity_number}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                                                {r.travel_time?.route?.from_pool?.city} ➜ {r.travel_time?.route?.to_pool?.city}
                                            </span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>
                                                {r.travel_time?.departure_time ? new Date(r.travel_time.departure_time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-'}
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <span style={{ background: 'var(--surface-highlight)', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold', color: 'var(--primary)', border: '1px solid var(--border)' }}>
                                            #{r.seat_number}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{ color: r.is_active ? '#10b981' : '#ef4444', fontSize: '0.875rem', fontWeight: '500' }}>
                                            {r.is_active ? '● Active' : '● Cancelled'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{
                                                color: r.payment_status === 'Paid' ? '#10b981' : '#f59e0b',
                                                fontSize: '0.75rem',
                                                fontWeight: '600',
                                                background: r.payment_status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                                padding: '2px 8px',
                                                borderRadius: '4px',
                                                display: 'inline-block',
                                                width: 'fit-content'
                                            }}>
                                                {r.payment_status || 'Pending'}
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            {r.is_active && (
                                                <button
                                                    onClick={() => handleOpenPaymentModal(r)}
                                                    className="btn-action"
                                                    style={{ background: 'var(--primary)', color: 'var(--background)' }}
                                                >
                                                    Payment
                                                </button>
                                            )}
                                            <button onClick={() => handleDelete(r.id)} className="btn-action btn-action-delete" disabled={!r.is_active}>
                                                Cancel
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
                title={`New Booking - Step ${step} of 3`}
                maxWidth="800px"
            >
                <div>
                    {/* Progress Bar */}
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '2rem' }}>
                        {[1, 2, 3].map(s => (
                            <div key={s} style={{ flex: 1, height: '4px', borderRadius: '2px', background: s <= step ? 'var(--primary)' : 'var(--surface-highlight)', transition: 'background 0.3s' }}></div>
                        ))}
                    </div>

                    {step === 1 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', background: 'var(--surface-highlight)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                                <div>
                                    <label style={labelStyle}>Booking Date</label>
                                    <input
                                        type="date"
                                        className="input-field"
                                        value={formData.searchDate}
                                        onChange={e => setFormData({ ...formData, searchDate: e.target.value, travel_time_id: 0 })}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyle}>Origin City</label>
                                        <select
                                            className="input-field"
                                            value={formData.searchFrom}
                                            onChange={e => setFormData({ ...formData, searchFrom: Number(e.target.value), travel_time_id: 0 })}
                                        >
                                            <option value={0}>Choose origin...</option>
                                            {pools.map(p => (
                                                <option key={p.id} value={p.id}>{p.city} ({p.name})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Destination City</label>
                                        <select
                                            className="input-field"
                                            value={formData.searchTo}
                                            onChange={e => setFormData({ ...formData, searchTo: Number(e.target.value), travel_time_id: 0 })}
                                        >
                                            <option value={0}>Choose destination...</option>
                                            {pools.map(p => (
                                                <option key={p.id} value={p.id}>{p.city} ({p.name})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.5rem 0' }} />

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Choose Travel Schedule</label>

                                {!formData.searchDate || !formData.searchFrom || !formData.searchTo ? (
                                    <div style={{ background: 'var(--surface-highlight)', padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-md)', color: '#94a3b8' }}>
                                        Please complete filters above first to see available schedules.
                                    </div>
                                ) : (
                                    <div className="table-container" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                                        <table className="data-table" style={{ margin: 0 }}>
                                            <thead>
                                                <tr>
                                                    <th>Departure</th>
                                                    <th>Arrival</th>
                                                    <th>Primary Route</th>
                                                    <th>Transits</th>
                                                    <th>Vehicle</th>
                                                    <th>Price</th>
                                                    <th style={{ width: '80px' }}>Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(() => {
                                                    const filtered = travelTimes.filter(tt => {
                                                        const ttDate = tt.departure_time.split('T')[0];
                                                        if (ttDate !== formData.searchDate) return false;

                                                        // Get sequence of stops: Origin -> Transits -> Destination
                                                        const stops = [
                                                            { pool_id: tt.route?.from_pool_id, order: 0 },
                                                            ...(tt.route?.transits?.map(t => ({ pool_id: t.pool_id, order: t.order })) || []),
                                                            { pool_id: tt.route?.to_pool_id, order: 999999 }
                                                        ];

                                                        const originStop = stops.find(s => s.pool_id === formData.searchFrom);
                                                        const destinationStop = stops.find(s => s.pool_id === formData.searchTo);

                                                        return originStop && destinationStop && originStop.order < destinationStop.order;
                                                    });

                                                    if (filtered.length === 0) {
                                                        return (
                                                            <tr>
                                                                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#ef4444' }}>
                                                                    No schedules found for this route and date.
                                                                </td>
                                                            </tr>
                                                        );
                                                    }

                                                    return filtered.map(tt => (
                                                        <tr key={tt.id} style={{
                                                            background: formData.travel_time_id === tt.id ? 'rgba(250, 202, 6, 0.08)' : 'transparent',
                                                            borderLeft: formData.travel_time_id === tt.id ? '4px solid var(--primary)' : '4px solid transparent',
                                                            transition: 'all 0.25s ease'
                                                        }}>
                                                            <td>
                                                                <div style={{ fontWeight: '600', color: 'var(--primary)' }}>
                                                                    {new Date(tt.departure_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                                </div>
                                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                                                    {new Date(tt.departure_time).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div style={{ fontWeight: '600' }}>
                                                                    {new Date(tt.arrival_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                                </div>
                                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                                                    {new Date(tt.arrival_time).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                                                </div>
                                                            </td>
                                                            <td style={{ fontSize: '0.875rem' }}>
                                                                <div style={{ whiteSpace: 'nowrap' }}>{tt.route?.from_pool?.city} ➜</div>
                                                                <div style={{ whiteSpace: 'nowrap' }}>{tt.route?.to_pool?.city}</div>
                                                            </td>
                                                            <td>
                                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                                    {tt.route?.transits && tt.route.transits.length > 0 ? (
                                                                        tt.route.transits.sort((a, b) => a.order - b.order).map((t, idx) => (
                                                                            <span key={idx} style={{
                                                                                fontSize: '0.7rem',
                                                                                background: 'var(--surface-highlight)',
                                                                                padding: '2px 6px',
                                                                                borderRadius: '4px',
                                                                                border: '1px solid var(--border)',
                                                                                color: t.pool_id === formData.searchFrom || t.pool_id === formData.searchTo ? 'var(--primary)' : 'inherit',
                                                                                fontWeight: t.pool_id === formData.searchFrom || t.pool_id === formData.searchTo ? 'bold' : 'normal'
                                                                            }}>
                                                                                {t.pool?.name || 'Transit'}
                                                                            </span>
                                                                        ))
                                                                    ) : (
                                                                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic' }}>Direct</span>
                                                                    )}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>{tt.vehicle?.vehicle_type?.name}</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{tt.vehicle?.name} ({tt.vehicle?.vehicle_type?.capacity} Seats)</div>
                                                                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Fleet: {tt.vehicle?.fleet_number}</div>
                                                            </td>
                                                            <td style={{ fontWeight: '600' }}>
                                                                Rp {(Number(tt.basic_price) + Number(tt.additional_price)).toLocaleString('id-ID')}
                                                            </td>
                                                            <td>
                                                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                                                    <button
                                                                        onClick={() => setFormData({ ...formData, travel_time_id: tt.id })}
                                                                        className={`btn ${formData.travel_time_id === tt.id ? 'btn-primary' : ''}`}
                                                                        style={{
                                                                            flex: 1,
                                                                            padding: '8px 12px',
                                                                            fontSize: '0.75rem',
                                                                            fontWeight: '600',
                                                                            height: 'auto',
                                                                            borderRadius: '8px',
                                                                            transition: 'all 0.2s ease',
                                                                            boxShadow: formData.travel_time_id === tt.id ? '0 4px 12px rgba(250, 202, 6, 0.2)' : 'none',
                                                                            background: formData.travel_time_id === tt.id ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                                                                            color: formData.travel_time_id === tt.id ? 'var(--background)' : 'inherit',
                                                                            border: formData.travel_time_id === tt.id ? '1px solid var(--primary)' : '1px solid var(--border)'
                                                                        }}
                                                                    >
                                                                        {formData.travel_time_id === tt.id ? 'Selected ✓' : 'Select'}
                                                                    </button>
                                                                    <button
                                                                        onClick={() => setRouteDetailTT(tt)}
                                                                        className="btn glass"
                                                                        style={{
                                                                            padding: '8px',
                                                                            height: '34px',
                                                                            width: '34px',
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            justifyContent: 'center',
                                                                            background: 'rgba(255,255,255,0.05)',
                                                                            border: '1px solid var(--border)',
                                                                            borderRadius: '8px',
                                                                            fontSize: '1rem',
                                                                            transition: 'all 0.2s'
                                                                        }}
                                                                        title="View Journey Timeline"
                                                                    >
                                                                        🗺️
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ));
                                                })()}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', background: 'var(--surface-highlight)', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                                <button
                                    className={`btn ${!isNewCustomer ? 'btn-primary' : ''}`}
                                    style={{ flex: 1, height: '2.5rem', background: !isNewCustomer ? 'var(--primary)' : 'transparent', color: !isNewCustomer ? 'var(--background)' : 'inherit' }}
                                    onClick={() => setIsNewCustomer(false)}
                                >
                                    Existing Master
                                </button>
                                <button
                                    className={`btn ${isNewCustomer ? 'btn-primary' : ''}`}
                                    style={{ flex: 1, height: '2.5rem', background: isNewCustomer ? 'var(--primary)' : 'transparent', color: isNewCustomer ? 'var(--background)' : 'inherit' }}
                                    onClick={() => setIsNewCustomer(true)}
                                >
                                    New Customer
                                </button>
                            </div>

                            {isNewCustomer ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyle}>Identity Number</label>
                                        <input
                                            className="input-field"
                                            value={formData.new_customer.identity_number}
                                            onChange={e => setFormData({ ...formData, new_customer: { ...formData.new_customer, identity_number: e.target.value } })}
                                            placeholder="KTP/Passport"
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Full Name</label>
                                        <input
                                            className="input-field"
                                            value={formData.new_customer.full_name}
                                            onChange={e => setFormData({ ...formData, new_customer: { ...formData.new_customer, full_name: e.target.value } })}
                                            placeholder="Full Name"
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Email</label>
                                        <input
                                            type="email"
                                            className="input-field"
                                            value={formData.new_customer.email}
                                            onChange={e => setFormData({ ...formData, new_customer: { ...formData.new_customer, email: e.target.value } })}
                                            placeholder="email@example.com"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <label style={labelStyle}>Select Customer</label>
                                    <select
                                        className="input-field"
                                        value={formData.customer_id}
                                        onChange={e => setFormData({ ...formData, customer_id: Number(e.target.value) })}
                                    >
                                        <option value={0}>Choose a customer...</option>
                                        {customers.map(c => (
                                            <option key={c.id} value={c.id}>{c.full_name} ({c.identity_number})</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div style={{ marginTop: '0.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                                <label style={{ ...labelStyle, display: 'flex', justifyContent: 'space-between' }}>
                                    Promo Code
                                    <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 'normal' }}>Optional</span>
                                </label>
                                <input
                                    className="input-field"
                                    value={formData.promo_code}
                                    onChange={e => setFormData({ ...formData, promo_code: e.target.value.toUpperCase() })}
                                    placeholder="Enter code (e.g. PROMO2026)"
                                    style={{ letterSpacing: '0.05em', fontWeight: 'bold' }}
                                />
                                {promoValidating && (
                                    <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.4rem' }}>Validating code...</p>
                                )}
                                {!promoValidating && promoResult && (
                                    <p style={{
                                        fontSize: '0.75rem',
                                        marginTop: '0.4rem',
                                        color: promoResult.valid ? '#10b981' : '#ef4444',
                                        fontWeight: '500'
                                    }}>
                                        {promoResult.valid
                                            ? `✓ Promo "${promoResult.name}" applied! Discount: Rp ${promoResult.discount.toLocaleString('id-ID')}`
                                            : '✗ Invalid or expired promo code.'}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 3 && selectedTravelTime && (
                        <div>
                            <div style={{ background: 'var(--surface-highlight)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--border)' }}>
                                <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Vehicle: <span style={{ color: 'var(--foreground)', fontWeight: '600' }}>{selectedTravelTime.vehicle?.name}</span></div>
                                <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Capacity: <span style={{ color: 'var(--foreground)', fontWeight: '600' }}>{selectedTravelTime.vehicle?.vehicle_type?.capacity || '-'} Seats</span></div>
                            </div>

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(4, 1fr)',
                                gap: '10px',
                                background: 'rgba(0,0,0,0.2)',
                                padding: '20px',
                                borderRadius: '15px',
                                border: '2px solid var(--border)'
                            }}>
                                {Array.from({ length: selectedTravelTime.vehicle?.vehicle_type?.capacity || 0 }, (_, i) => i + 1).map(num => {
                                    const isOccupied = occupiedSeats.includes(num);
                                    const isSelected = formData.seat_number === num;
                                    return (
                                        <button
                                            key={num}
                                            disabled={isOccupied}
                                            onClick={() => setFormData({ ...formData, seat_number: num })}
                                            style={{
                                                aspectRatio: '1/1',
                                                borderRadius: '8px',
                                                border: '1px solid',
                                                borderColor: isSelected ? 'var(--primary)' : isOccupied ? 'rgba(239, 68, 68, 0.2)' : 'var(--border)',
                                                background: isSelected ? 'var(--primary)' : isOccupied ? 'rgba(239, 68, 68, 0.1)' : 'var(--surface-highlight)',
                                                color: isSelected ? 'var(--background)' : isOccupied ? '#ef4444' : 'inherit',
                                                fontWeight: 'bold',
                                                cursor: isOccupied ? 'not-allowed' : 'pointer',
                                                opacity: isOccupied ? 0.6 : 1,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.875rem',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            {isOccupied ? 'X' : num}
                                        </button>
                                    );
                                })}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#94a3b8' }}>
                                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--surface-highlight)', border: '1px solid var(--border)' }}></div>
                                    Available
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#94a3b8' }}>
                                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--primary)' }}></div>
                                    Selected
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#94a3b8' }}>
                                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444' }}></div>
                                    Occupied
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem' }}>
                        <div>
                            {step > 1 && (
                                <button onClick={prevStep} className="btn" style={{ background: 'var(--surface-highlight)' }}>Back</button>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button onClick={handleCloseModal} className="btn" style={{ background: 'var(--surface-highlight)' }}>Cancel</button>
                            {step < 3 ? (
                                <button onClick={nextStep} className="btn btn-primary">Next Step</button>
                            ) : (
                                <button onClick={handleSubmit} className="btn btn-primary" disabled={saving}>
                                    {saving ? 'Booking...' : 'Confirm Final Booking'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Route Detail Modal */}
            <Modal
                isOpen={!!routeDetailTT}
                onClose={() => setRouteDetailTT(null)}
                title="Journey Timeline"
                maxWidth="450px"
            >
                {routeDetailTT && (
                    <div style={{ padding: '0.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative', paddingLeft: '0.5rem' }}>
                            {/* Timeline Line */}
                            <div style={{
                                position: 'absolute',
                                left: '15px',
                                top: '10px',
                                bottom: '10px',
                                width: '2px',
                                background: 'var(--primary)',
                                opacity: 0.2
                            }} />

                            {/* Origin */}
                            <div style={{ display: 'flex', gap: '1.5rem', position: 'relative', zIndex: 1, alignItems: 'center' }}>
                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--primary)', border: '4px solid var(--background)', boxShadow: '0 0 0 2px var(--primary)' }} />
                                <div>
                                    <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1rem' }}>{routeDetailTT.route?.from_pool?.city}</div>
                                    <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>{routeDetailTT.route?.from_pool?.name}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.025em', marginTop: '2px' }}>Departure Point</div>
                                </div>
                            </div>

                            {/* Transits */}
                            {routeDetailTT.route?.transits?.sort((a, b) => a.order - b.order).map((t, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '1.5rem', position: 'relative', zIndex: 1, alignItems: 'center' }}>
                                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: 'var(--background)', border: '2px solid var(--primary)', marginLeft: '2px' }} />
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '0.925rem' }}>{t.pool?.city}</div>
                                        <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{t.pool?.name}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic', marginTop: '2px' }}>Stop #{idx + 1}</div>
                                    </div>
                                </div>
                            ))}

                            {/* Destination */}
                            <div style={{ display: 'flex', gap: '1.5rem', position: 'relative', zIndex: 1, alignItems: 'center' }}>
                                <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--primary)', border: '4px solid var(--background)', boxShadow: '0 0 0 2px var(--primary)' }} />
                                <div>
                                    <div style={{ fontWeight: 'bold', color: 'var(--primary)', fontSize: '1rem' }}>{routeDetailTT.route?.to_pool?.city}</div>
                                    <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>{routeDetailTT.route?.to_pool?.name}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.025em', marginTop: '2px' }}>Arrival Point</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setRouteDetailTT(null)}>Done</button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Payment Modal */}
            <Modal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                title="Payment Information"
                maxWidth="600px"
            >
                {selectedReg && (
                    <div style={{ padding: '0.5rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                            {/* QR Section */}
                            <div style={{ background: '#fff', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ fontWeight: 'bold', color: '#000', fontSize: '1.2rem' }}>QRIS</div>
                                <div style={{ width: '150px', height: '150px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                    {/* Dummy QR placeholder */}
                                    <div style={{ fontSize: '3rem' }}>🔳</div>
                                    <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gridTemplateRows: 'repeat(5, 1fr)', gap: '2px', padding: '10px' }}>
                                        {Array.from({ length: 25 }).map((_, i) => (
                                            <div key={i} style={{ background: Math.random() > 0.5 ? '#000' : 'transparent', borderRadius: '1px' }} />
                                        ))}
                                    </div>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>Scan to pay via QRIS</div>
                            </div>

                            {/* Bank Details Section */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <div style={{ background: 'var(--surface-highlight)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Bank Transfer</div>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.5rem' }}>BCA - City Trans</div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.5rem', borderRadius: '4px' }}>
                                        <code style={{ fontSize: '1.2rem', color: 'var(--primary)' }}>1234567890</code>
                                        <button
                                            onClick={() => { navigator.clipboard.writeText('1234567890'); alert('Copied!'); }}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                        >📋</button>
                                    </div>
                                    <div style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>a/n PT. City Trans Abadi</div>
                                </div>

                                <div style={{ background: 'var(--surface-highlight)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Total Amount</div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        {Number(selectedReg.discount_amount) > 0 && (
                                            <>
                                                <div style={{ fontSize: '0.875rem', color: '#ef4444', textDecoration: 'line-through', opacity: 0.6 }}>
                                                    Rp {(Number(selectedReg.travel_time?.basic_price || 0) + Number(selectedReg.travel_time?.additional_price || 0)).toLocaleString('id-ID')}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '600', marginBottom: '4px' }}>
                                                    Discount: -Rp {Number(selectedReg.discount_amount).toLocaleString('id-ID')}
                                                </div>
                                            </>
                                        )}
                                        <div style={{ fontWeight: 'bold', fontSize: '1.4rem', color: 'var(--primary)' }}>
                                            Rp {(Number(selectedReg.travel_time?.basic_price || 0) + Number(selectedReg.travel_time?.additional_price || 0) - Number(selectedReg.discount_amount)).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(59, 130, 246, 0.2)', fontSize: '0.875rem' }}>
                                <div style={{ fontWeight: '600', color: '#60a5fa', marginBottom: '0.25rem' }}>Customer Info</div>
                                <div>{selectedReg.customer?.full_name}</div>
                                <div style={{ color: '#94a3b8' }}>{selectedReg.customer?.email}</div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button
                                    onClick={handleSendInvoice}
                                    className="btn"
                                    style={{
                                        flex: 1,
                                        background: 'rgba(59, 130, 246, 0.15)',
                                        border: '1px solid rgba(59, 130, 246, 0.4)',
                                        color: '#60a5fa',
                                        fontWeight: '600'
                                    }}
                                    disabled={sendingInvoice}
                                >
                                    {sendingInvoice ? 'Sending...' : '📧 Send Invoice'}
                                </button>
                                <button
                                    onClick={handleVerifyPayment}
                                    className="btn btn-primary"
                                    style={{ flex: 1.5 }}
                                    disabled={verifying || selectedReg.payment_status === 'Paid'}
                                >
                                    {verifying ? 'Verifying...' : selectedReg.payment_status === 'Paid' ? '✓ Paid' : 'Verify Payment'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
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
