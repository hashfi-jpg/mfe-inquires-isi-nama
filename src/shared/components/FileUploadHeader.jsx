// src/components/FileUploadHeader.jsx

import React from 'react';
import { Button } from 'primereact/button';
import { SplitButton } from 'primereact/splitbutton';
import PropTypes from 'prop-types';
import { useFileUploadHeader } from '../hooks/useFileUploadHeader'; // <-- Import hook baru
import '../styles/FileUploadHeader.css';

const FileUploadHeader = (props) => {
    // Panggil hook dan dapatkan semua yang dibutuhkan untuk render
    const {
        fileInputRef,
        selectedFileName,
        invalidFileUpload,
        loading,
        onBrowse,
        onResetFile,
        handleFileUpload,
        handleFileChange,
        onDownloadTemplate,
        onExportExcel,
        exportItems,
    } = useFileUploadHeader(props);

    const { showDownloadTemplateButton, showExportButton } = props;

    return (
        <div>
            <div className="actions-row mb-4" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                <button
                    type="button"
                    className="file-input-display"
                    style={{
                        background: 'var(--surface-card)',
                        border: '1px solid var(--surface-300)',
                        borderRadius: '6px',
                        padding: '0.8rem 1rem',
                        minWidth: '200px',
                        color: 'var(--surface-600)',
                        height: '100%'
                    }}
                    onClick={onBrowse}
                >
                    {selectedFileName}
                </button>

                <input
                    className={'browse-input inputfile-input'}
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx, .xls"
                    onChange={handleFileChange} // <-- Gunakan handler dari hook
                    style={{
                        width: '0.1px',
                        height: '0.1px',
                        opacity: 0,
                        overflow: 'hidden',
                        position: 'absolute',
                        zIndex: -1
                    }}
                />

                <Button label="Browse" className="p-button-primary" onClick={onBrowse} />
                <Button
                    disabled={invalidFileUpload}
                    label="Upload"
                    icon="pi pi-upload"
                    loading={loading}
                    className="p-button-primary"
                    onClick={() => {
                        handleFileUpload();
                        onResetFile();
                    }}
                />
                {showDownloadTemplateButton && <Button label="Download Template" icon="pi pi-download" className="p-button-primary" onClick={onDownloadTemplate} />}
                {showExportButton && <SplitButton label="Export" icon="pi pi-download" dropdownIcon="pi pi-angle-down" model={exportItems} className="p-button-outlined" onClick={() => onExportExcel()} />}
            </div>

            <style>{`
                .p-button.p-button-primary:disabled {
                    background: #cccccc !important;
                    border-color: #cccccc !important;
                    cursor: not-allowed !important;
                }
            `}</style>
        </div>
    );
};

// PropTypes tetap sama
FileUploadHeader.propTypes = {
    showDownloadTemplateButton: PropTypes.bool,
    showExportButton: PropTypes.bool,
};

export default FileUploadHeader;