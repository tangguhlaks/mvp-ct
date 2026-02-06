import React from 'react';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    totalRows: number;
    limit: number;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, totalRows, limit }) => {
    if (totalPages <= 1) return null;

    const startRow = (currentPage - 1) * limit + 1;
    const endRow = Math.min(currentPage * limit, totalRows);

    return (
        <div style={containerStyle}>
            <div style={infoStyle}>
                Showing <span style={boldStyle}>{startRow}</span> to <span style={boldStyle}>{endRow}</span> of <span style={boldStyle}>{totalRows}</span> entries
            </div>
            <div style={buttonGroupStyle}>
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    style={{ ...buttonStyle, ...(currentPage === 1 ? disabledStyle : {}) }}
                >
                    Previous
                </button>

                {[...Array(totalPages)].map((_, i) => {
                    const pageNum = i + 1;
                    // Simple pagination: show all for now, can optimize for many pages later
                    return (
                        <button
                            key={pageNum}
                            onClick={() => onPageChange(pageNum)}
                            style={{
                                ...buttonStyle,
                                ...(currentPage === pageNum ? activeStyle : {})
                            }}
                        >
                            {pageNum}
                        </button>
                    );
                })}

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    style={{ ...buttonStyle, ...(currentPage === totalPages ? disabledStyle : {}) }}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

const containerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.25rem',
    background: 'white',
    borderTop: '1px solid #f1f5f9',
    marginTop: '-1px', // Collapse with table border
    borderBottomLeftRadius: 'var(--radius-lg)',
    borderBottomRightRadius: 'var(--radius-lg)',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
};

const infoStyle: React.CSSProperties = {
    fontSize: '0.875rem',
    color: '#64748b',
};

const boldStyle: React.CSSProperties = {
    fontWeight: '600',
    color: '#1e293b',
};

const buttonGroupStyle: React.CSSProperties = {
    display: 'flex',
    gap: '0.375rem',
};

const buttonStyle: React.CSSProperties = {
    padding: '0.375rem 0.75rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    borderRadius: 'var(--radius-md)',
    border: '1px solid #e2e8f0',
    background: 'white',
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s',
};

const activeStyle: React.CSSProperties = {
    background: 'var(--primary)',
    color: 'black',
    borderColor: 'var(--primary)',
};

const disabledStyle: React.CSSProperties = {
    opacity: 0.5,
    cursor: 'not-allowed',
};

export default Pagination;
