import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
    return (
        <main className="auth-container">
            <div className="mesh-bg"></div>

            <div className="glass fade-in" style={{
                maxWidth: '480px',
                width: '100%',
                textAlign: 'center',
                padding: '4rem 2.5rem',
                borderRadius: '2rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        padding: '1rem',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: '1.5rem',
                        boxShadow: 'inset 0 0 20px rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <Image
                            src="/ct-logo.png"
                            alt="City Trans Logo"
                            width={100}
                            height={100}
                            style={{ objectFit: 'contain' }}
                            priority
                        />
                    </div>
                </div>

                <div style={{ marginBottom: '3rem' }}>
                    <h1 style={{
                        fontSize: '3.5rem',
                        fontWeight: '900',
                        marginBottom: '0.5rem',
                        letterSpacing: '-0.02em',
                        background: 'linear-gradient(to bottom, #ffffff 30%, #faca06 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        lineHeight: 1.1
                    }}>
                        City Trans
                    </h1>
                    <div style={{
                        display: 'inline-block',
                        padding: '0.25rem 1rem',
                        borderRadius: 'var(--radius-full)',
                        background: 'rgba(250, 202, 6, 0.1)',
                        border: '1px solid rgba(250, 202, 6, 0.2)',
                        color: 'var(--primary)',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.15em',
                        marginTop: '0.5rem'
                    }}>
                        Order Management System
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <Link href="/login" className="btn btn-primary" style={{ width: '100%', padding: '1.125rem', fontSize: '1rem' }}>
                        Get Started
                        <span style={{ fontSize: '1.25rem' }}>→</span>
                    </Link>

                    <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '1rem' }}>
                        Experience the next generation of transportation management.
                    </p>
                </div>
            </div>

            <footer style={{ position: 'fixed', bottom: '2rem', color: '#475569', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                © 2026 CITY TRANS INC. ALL RIGHTS RESERVED.
            </footer>
        </main>
    );
}
