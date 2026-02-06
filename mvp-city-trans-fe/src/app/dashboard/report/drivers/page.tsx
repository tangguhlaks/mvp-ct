'use client';

import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { Driver, PaginatedResponse } from '@/types';
import Pagination from '@/components/Pagination';

interface DriverReportItem {
    driver_id: number;
    driver_name: string;
    driver_code: string;
    total_trips: number;
    total_revenue: number;
}

export default function DriverReportPage() {
    const [reportData, setReportData] = useState<DriverReportItem[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [pagination, setPagination] = useState<PaginatedResponse<DriverReportItem> | null>(null);

    // Filter State
    const [filters, setFilters] = useState({
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
        driver_id: 0,
        page: 1,
        limit: 10
    });

    const fetchData = async () => {
        try {
            setLoading(true);

            // Build filter query string
            const queryParams = new URLSearchParams({
                year: filters.year.toString(),
                month: filters.month.toString(),
                page: filters.page.toString(),
                limit: filters.limit.toString(),
                ...(filters.driver_id > 0 && { driver_id: filters.driver_id.toString() })
            });

            const [reportRes, driversRes] = await Promise.all([
                api.get<{ data: PaginatedResponse<DriverReportItem> }>(`/reports/drivers?${queryParams.toString()}`),
                api.get<{ data: PaginatedResponse<Driver> }>('/drivers?limit=1000')
            ]);

            setReportData(reportRes.data.rows || []);
            setPagination(reportRes.data);
            setDrivers(driversRes.data.rows.filter(d => d.is_active));
        } catch (err: any) {
            setError(err.message || 'Failed to load report');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [filters]);

    const handleClearFilters = () => {
        setFilters({
            year: new Date().getFullYear(),
            month: new Date().getMonth() + 1,
            driver_id: 0,
            page: 1,
            limit: 10
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const totalAllTrips = (reportData || []).reduce((sum, item) => sum + (item?.total_trips || 0), 0);
    const totalAllRevenue = (reportData || []).reduce((sum, item) => sum + (item?.total_revenue || 0), 0);

    if (loading && (!reportData || reportData.length === 0)) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid rgba(250, 202, 6, 0.1)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
                <p style={{ color: '#94a3b8' }}>Loading driver report...</p>
            </div>
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Driver Report</h1>
                    <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Driver performance statistics per period</p>
                </div>
            </div>

            {/* Filter Section */}
            <div className="glass fade-in" style={{ padding: '1.25rem', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' }}>
                        Period (Month-Year)
                    </label>
                    <input
                        type="month"
                        className="input-field"
                        value={`${filters.year}-${String(filters.month).padStart(2, '0')}`}
                        onChange={(e) => {
                            const [year, month] = e.target.value.split('-');
                            setFilters({ ...filters, year: parseInt(year), month: parseInt(month), page: 1 });
                        }}
                    />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.875rem', color: '#94a3b8' }}>
                        Driver
                    </label>
                    <select
                        className="input-field"
                        value={filters.driver_id}
                        onChange={(e) => setFilters({ ...filters, driver_id: Number(e.target.value), page: 1 })}
                    >
                        <option value={0}>All Drivers</option>
                        {drivers.map(d => (
                            <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={handleClearFilters}
                    className="btn"
                    style={{ background: 'var(--surface-highlight)', height: '2.5rem', width: 'fit-content', padding: '0 1rem' }}
                >
                    Reset
                </button>
            </div>

            {/* Summary Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Total Drivers</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{pagination?.total_rows || 0}</div>
                </div>
                <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Trips (This Page)</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{totalAllTrips}</div>
                </div>
                <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Revenue (This Page)</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>{formatCurrency(totalAllRevenue)}</div>
                </div>
            </div>

            <div className="table-container fade-in">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th style={{ width: '60px' }}>No</th>
                            <th>Driver</th>
                            <th style={{ textAlign: 'center' }}>Total Trips</th>
                            <th style={{ textAlign: 'right' }}>Total Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!reportData || reportData.length === 0 ? (
                            <tr>
                                <td colSpan={4} style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.2 }}>📊</div>
                                    <p>No data found for the selected period.</p>
                                </td>
                            </tr>
                        ) : (
                            reportData.map((item, i) => (
                                <tr key={item.driver_id}>
                                    <td style={{ color: '#64748b', fontWeight: 'bold' }}>{String(i + 1 + (filters.page - 1) * filters.limit).padStart(2, '0')}</td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: '600' }}>{item.driver_name}</span>
                                            <code style={{ fontSize: '0.7rem', color: 'var(--primary)', opacity: 0.8 }}>{item.driver_code}</code>
                                        </div>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <span style={{ background: 'var(--surface-highlight)', padding: '4px 12px', borderRadius: '6px', fontWeight: 'bold', border: '1px solid var(--border)' }}>
                                            {item.total_trips}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <span style={{ fontWeight: '600', color: item.total_revenue > 0 ? '#10b981' : '#64748b', fontSize: '0.875rem' }}>
                                            {formatCurrency(item.total_revenue)}
                                        </span>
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
                        onPageChange={(page) => setFilters({ ...filters, page })}
                    />
                )}
            </div>

            <style jsx>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
