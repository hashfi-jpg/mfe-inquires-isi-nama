import React from 'react';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';

const PdfPreviewCard = ({
    url,
    onClose,
    title = "Preview PDF",
    height = "600px",
    loading = false // FIX 1: Tambahkan prop loading
}) => {
    // FIX 2: Tampilkan card jika sedang loading ATAU url sudah ada
    if (!url && !loading) return null;

    return (
        <div className="card mt-3" style={{
            background: 'var(--surface-card)',
            padding: '0',
            borderRadius: '10px',
            overflow: 'hidden',
            height: height,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #dee2e6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="m-0 text-lg" style={{ color: 'var(--primary-color)' }}>{title}</h2>
                <Button icon="pi pi-times" rounded text severity="danger" aria-label="Close" onClick={onClose} disabled={loading} />
            </div>

            <div style={{ flex: 1, width: '100%', position: 'relative', padding: '5px' }}>
                {loading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
                        <ProgressSpinner style={{ width: '50px', height: '50px' }} strokeWidth="4" animationDuration=".5s" />
                        <p className="mt-3" style={{ color: '#6c757d', fontWeight: '500' }}>Memuat dokumen PDF...</p>
                    </div>
                ) : (
                    <iframe
                        src={`${url}#toolbar=1&navpanes=0&scrollbar=1`}
                        title={title}
                        width="100%"
                        height="100%"
                        style={{ border: 'none', display: 'block' }}
                    />
                )}
            </div>
        </div>
    );
};

export default PdfPreviewCard;