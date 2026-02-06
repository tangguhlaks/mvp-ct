'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useTheme } from './ThemeProvider';

const menuItems = [
    { label: 'Dashboard', href: '/dashboard', icon: '🏠' },
    {
        label: 'Master Data',
        icon: '📁',
        children: [
            { label: 'Vehicles', href: '/dashboard/master/vehicles', icon: '🚐' },
            { label: 'Vehicle Types', href: '/dashboard/master/vehicle-types', icon: '📋' },
            { label: 'Drivers', href: '/dashboard/master/drivers', icon: '👨‍✈️' },
            { label: 'Pools', href: '/dashboard/master/pools', icon: '📍' },
            { label: 'Routes', href: '/dashboard/master/routes', icon: '🛤️' },
            { label: 'Promos', href: '/dashboard/master/promos', icon: '🏷️' },
            { label: 'Customers', href: '/dashboard/master/customers', icon: '👥' },
        ]
    },
    {
        label: 'Operational',
        icon: '⚙️',
        children: [
            { label: 'Travel Time', href: '/dashboard/operational/travel-time', icon: '⏱️' },
            { label: 'Registration Travel', href: '/dashboard/operational/registration', icon: '📝' },
        ]
    },
    {
        label: 'Report',
        icon: '📊',
        children: [
            { label: 'Driver Report', href: '/dashboard/report/drivers', icon: '👨‍✈️' },
            { label: 'Travel Time Report', href: '/dashboard/report/travel-time', icon: '⏱️' },
        ]
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { theme, toggleTheme } = useTheme();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [expandedGroups, setExpandedGroups] = useState<string[]>(['Master Data']);

    // Initial state from localStorage if available
    useEffect(() => {
        const saved = localStorage.getItem('sidebar_collapsed');
        if (saved !== null) {
            setIsCollapsed(JSON.parse(saved));
        }
    }, []);

    const toggleSidebar = () => {
        const newState = !isCollapsed;
        setIsCollapsed(newState);
        localStorage.setItem('sidebar_collapsed', JSON.stringify(newState));
        document.documentElement.style.setProperty('--sidebar-width', newState ? '80px' : '260px');
    };

    const toggleGroup = (label: string) => {
        setExpandedGroups(prev =>
            prev.includes(label)
                ? prev.filter(g => g !== label)
                : [...prev, label]
        );
    };

    return (
        <aside
            className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}
            style={{
                width: isCollapsed ? '80px' : '260px',
                transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
                zIndex: 50,
                backgroundColor: 'var(--surface)',
                borderRight: '1px solid var(--border)',
                boxShadow: isCollapsed ? 'none' : '0 10px 50px rgba(0,0,0,0.5)',
                height: '100vh',
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            {/* Modern Floating Toggle Button */}
            <button
                onClick={toggleSidebar}
                style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: '#94a3b8',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '0.65rem',
                    position: 'absolute',
                    right: '-12px',
                    top: '32px',
                    zIndex: 100,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                    transition: 'all 0.2s'
                }}
                className="hover-primary"
                title={isCollapsed ? 'Expand' : 'Collapse'}
            >
                {isCollapsed ? '❯' : '❮'}
            </button>

            {/* Content Wrapper to handle clipping */}
            <div style={{
                padding: '1.5rem',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
                overflowX: 'hidden'
            }}>
                <div style={{
                    marginBottom: '2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem',
                    padding: isCollapsed ? '0' : '0.5rem',
                    alignItems: isCollapsed ? 'center' : 'flex-start'
                }}>
                    {!isCollapsed ? (
                        <>
                            <h1 style={{
                                fontWeight: '900',
                                fontSize: '1.5rem',
                                whiteSpace: 'nowrap',
                                letterSpacing: '-0.03em',
                                background: 'linear-gradient(to bottom, #ffffff, #94a3b8)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                lineHeight: 1
                            }}>
                                City Trans
                            </h1>
                            <span style={{
                                fontSize: '0.6rem',
                                color: 'var(--primary)',
                                fontWeight: '700',
                                textTransform: 'uppercase',
                                letterSpacing: '0.1em',
                                opacity: 0.8
                            }}>
                                Order Management System
                            </span>
                        </>
                    ) : (
                        <div style={{
                            fontSize: '1.25rem',
                            fontWeight: '900',
                            color: 'var(--primary)',
                            background: 'rgba(250, 202, 6, 0.1)',
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '12px'
                        }}>
                            CT
                        </div>
                    )}
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        color: '#64748b',
                        marginBottom: '0.5rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        textAlign: isCollapsed ? 'center' : 'left',
                        opacity: isCollapsed ? 0.5 : 1
                    }}>
                        {isCollapsed ? '•••' : 'Main Menu'}
                    </div>

                    {menuItems.map((item) => {
                        const isGroup = !!item.children;
                        const isExpanded = expandedGroups.includes(item.label);
                        const isPathActive = item.href ? pathname === item.href : item.children?.some(child => pathname.startsWith(child.href));

                        return (
                            <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                {isGroup ? (
                                    <>
                                        <button
                                            onClick={() => !isCollapsed && toggleGroup(item.label)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: isCollapsed ? 'center' : 'flex-start',
                                                gap: '0.75rem',
                                                padding: '0.75rem',
                                                borderRadius: 'var(--radius-md)',
                                                background: !isCollapsed && isPathActive ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                                                color: isPathActive ? 'var(--primary)' : '#94a3b8',
                                                border: 'none',
                                                width: '100%',
                                                cursor: isCollapsed ? 'default' : 'pointer',
                                                transition: 'all 0.2s',
                                                textAlign: 'left',
                                                fontWeight: isPathActive ? 600 : 400,
                                            }}
                                            className="sidebar-item"
                                        >
                                            <span style={{ fontSize: '1.25rem', minWidth: '24px', textAlign: 'center' }}>{item.icon}</span>
                                            {!isCollapsed && (
                                                <>
                                                    <span style={{ flex: 1, whiteSpace: 'nowrap' }}>{item.label}</span>
                                                    <span style={{
                                                        transition: 'transform 0.3s',
                                                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                                        fontSize: '0.75rem',
                                                        opacity: 0.5
                                                    }}>
                                                        ❯
                                                    </span>
                                                </>
                                            )}
                                        </button>

                                        {!isCollapsed && isExpanded && (
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '0.25rem',
                                                marginLeft: '0.5rem',
                                                paddingLeft: '1rem',
                                                borderLeft: '1px solid var(--border)',
                                                marginTop: '0.25rem'
                                            }}>
                                                {item.children?.map(subItem => (
                                                    <MenuItem
                                                        key={subItem.href}
                                                        item={subItem}
                                                        isActive={pathname.startsWith(subItem.href)}
                                                        isCollapsed={false}
                                                        isSubItem={true}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        {isCollapsed && isPathActive && (
                                            <div style={{
                                                position: 'absolute',
                                                left: 0,
                                                width: '3px',
                                                height: '24px',
                                                background: 'var(--primary)',
                                                borderRadius: '0 4px 4px 0'
                                            }}></div>
                                        )}
                                    </>
                                ) : (
                                    <MenuItem item={item} isActive={pathname === item.href} isCollapsed={isCollapsed} />
                                )}
                            </div>
                        );
                    })}
                </nav>

                <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                    <button
                        onClick={toggleTheme}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#94a3b8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isCollapsed ? 'center' : 'flex-start',
                            gap: '0.75rem',
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            fontSize: '0.875rem'
                        }}
                        className="hover-bg-surface"
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        <span style={{ fontSize: '1.25rem' }}>{theme === 'dark' ? '☀️' : '🌙'}</span>
                        {!isCollapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
                    </button>

                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            window.location.href = '/login';
                        }}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#94a3b8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isCollapsed ? 'center' : 'flex-start',
                            gap: '0.75rem',
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            fontSize: '0.875rem'
                        }}
                        className="hover-bg-surface"
                        title="Logout"
                    >
                        <span style={{ fontSize: '1.25rem' }}>🚪</span>
                        {!isCollapsed && <span>Logout</span>}
                    </button>
                </div>
            </div>
        </aside>
    );
}

function MenuItem({ item, isActive, isCollapsed, isSubItem = false }: { item: any; isActive: boolean; isCollapsed: boolean; isSubItem?: boolean }) {
    return (
        <Link
            href={item.href}
            title={isCollapsed ? item.label : ''}
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                gap: '0.75rem',
                padding: isSubItem ? '0.625rem 0.75rem' : '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: isActive ? 'linear-gradient(90deg, rgba(250, 202, 6, 0.1), transparent)' : 'transparent',
                color: isActive ? 'var(--primary)' : '#94a3b8',
                borderLeft: (!isCollapsed && isActive && !isSubItem) ? '3px solid var(--primary)' : '3px solid transparent',
                transition: 'all 0.2s',
                fontWeight: isActive ? 600 : 400,
                position: 'relative'
            }}
            className="sidebar-item"
        >
            <span style={{
                fontSize: isSubItem ? '1rem' : '1.25rem',
                minWidth: isSubItem ? '20px' : '24px',
                textAlign: 'center',
                opacity: isSubItem ? 0.7 : 1
            }}>
                {item.icon}
            </span>
            {!isCollapsed && (
                <span style={{
                    whiteSpace: 'nowrap',
                    fontSize: isSubItem ? '0.8125rem' : '0.875rem',
                    opacity: 1,
                    transition: 'opacity 0.2s 0.1s'
                }}>
                    {item.label}
                </span>
            )}

            {isCollapsed && isActive && (
                <div style={{
                    position: 'absolute',
                    left: 0,
                    top: '20%',
                    bottom: '20%',
                    width: '3px',
                    background: 'var(--primary)',
                    borderRadius: '0 4px 4px 0'
                }}></div>
            )}
        </Link>
    );
}
