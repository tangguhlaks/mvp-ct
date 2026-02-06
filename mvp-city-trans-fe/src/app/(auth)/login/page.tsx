'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/services/api';
import { LoginResponse } from '@/types';
import Link from 'next/link';
import Image from 'next/image';

export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await api.post<LoginResponse>('/auth/login', { username, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-container">
            <div className="mesh-bg"></div>

            <div className="glass fade-in" style={{
                width: '100%',
                maxWidth: '440px',
                padding: '3rem 2.5rem',
                borderRadius: '1.75rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <div style={{
                            padding: '0.75rem',
                            background: 'rgba(255,255,255,0.03)',
                            borderRadius: '1.25rem',
                            border: '1px solid rgba(255,255,255,0.08)'
                        }}>
                            <Image
                                src="/ct-logo.png"
                                alt="City Trans Logo"
                                width={60}
                                height={60}
                                style={{ objectFit: 'contain' }}
                            />
                        </div>
                    </div>
                    <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>Welcome Back</h2>
                    <p style={{ color: '#64748b', fontSize: '0.925rem' }}>
                        Sign in to City Trans OMS
                    </p>
                </div>

                {error && (
                    <div className="fade-in" style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.08)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        color: '#f87171',
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '1.5rem',
                        fontSize: '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>⚠️</span> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.625rem', fontSize: '0.875rem', fontWeight: '600', color: '#94a3b8' }}>
                            Username
                        </label>
                        <input
                            type="text"
                            className="input-field"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter your username"
                            required
                        />
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem' }}>
                            <label style={{ fontSize: '0.875rem', fontWeight: '600', color: '#94a3b8' }}>
                                Password
                            </label>
                            <Link href="#" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '600' }} className="hover-primary">
                                Forgot password?
                            </Link>
                        </div>
                        <input
                            type="password"
                            className="input-field"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ marginTop: '1.5rem', width: '100%', fontSize: '1rem' }}
                    >
                        {loading ? 'Authenticating...' : 'Sign In'}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                        <span style={{ fontSize: '0.875rem', color: '#475569' }}>
                            Authorized Personnel Only
                        </span>
                    </div>
                </form>
            </div>

            <footer style={{ position: 'fixed', bottom: '2rem', color: '#475569', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                POWERED BY CITY TRANS CORE V1.0
            </footer>
        </main>
    );
}
