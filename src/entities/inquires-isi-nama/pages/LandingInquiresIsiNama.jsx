import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { SplitButton } from 'primereact/splitbutton';
import { useRevoAppContext } from '@revoapp/revoapp';
// import LabelRequired from '../../../shared/components/LabelRequired';
// import { fetchSites, fetchStatusEnum } from '../redux/rekapMovementPart.thunks';
// import { useRekapMovementPart } from '../hooks/useRekapMovementPart';
import '../style/styles.css';
import PdfPreviewCard from '../../../shared/components/PdfPreviewCard';
import { useInquiresIsiNama } from '../hooks/useInquiresIsiNama';
import '../style/styles.css';

const LandingInquiresIsiNama = () => {
    const {
        items, loading, totalRecords, lazyState, selectedItems, createNewData, editMode, editingRow,
        control, errors, handleSubmit,
        setSelectedItems, handleStartNew, onSaveSubmit, handleCancelEditing, handleDeleteBulkRows,
        handleStartEditing, handleDeleteOneRow, onPage, onSort, onFilter,
    } = useInquiresIsiNama();



     const dispatch = useDispatch();
    const { showRevoAppToast } = useRevoAppContext();
    const CalendarIcon = () => <i className="pi pi-calendar" />;

    // const { handleExportReport } = useRekapMovementPart();
    // const { siteOptions, statusOptions, loadingReport } = useSelector((state) => state.rekapMovementPart);

    const [tanggalAwal, setTanggalAwal] = useState(null);
    const [tanggalAkhir, setTanggalAkhir] = useState(null);
    const [site, setSite] = useState(null);
    const [statusNosinAwal, setStatusNosinAwal] = useState(null);
    const [statusNosinTujuan, setStatusNosinTujuan] = useState(null);

    const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
    const [showPreview, setShowPreview] = useState(false);

    // useEffect(() => {
    //     dispatch(fetchSites());
    //     dispatch(fetchStatusEnum());

    //     return () => {
    //         if (pdfPreviewUrl) {
    //             URL.revokeObjectURL(pdfPreviewUrl);
    //         }
    //     };
    // }, [dispatch, pdfPreviewUrl]);


    const onPreviewClick = async () => {
        setShowPreview(true);
        setPdfPreviewUrl(null);

        // const generatedUrl = await handleExportReport({
        //     tanggalAwal, tanggalAkhir, site, statusNosinAwal, statusNosinTujuan,
        //     formatType: 'pdf', isPreview: true
        // });

        if (generatedUrl) {
            setPdfPreviewUrl(generatedUrl);
        } else {
            setShowPreview(false); 
        }
    };

    // const exportItems = [
    //     {
    //         label: 'Export to PDF',
    //         icon: 'pi pi-file-pdf',
    //         command: () => handleExportReport({ tanggalAwal, tanggalAkhir, site, statusNosinAwal, statusNosinTujuan, formatType: 'pdf', isPreview: false })
    //     },
    //     {
    //         label: 'Export to Excel',
    //         icon: 'pi pi-file-excel',
    //         command: () => handleExportReport({ tanggalAwal, tanggalAkhir, site, statusNosinAwal, statusNosinTujuan, formatType: 'xlsx' })
    //     },
    //     {
    //         label: 'Export to CSV',
    //         icon: 'pi pi-align-justify',
    //         command: () => handleExportReport({ tanggalAwal, tanggalAkhir, site, statusNosinAwal, statusNosinTujuan, formatType: 'csv' })
    //     }
    // ];

    return (
        <div className="rekap-movement-part-page">
            <div
                className="card surface-card"
                style={{
                    padding: '0.8rem',
                    borderRadius: '10px',
                    marginBottom: '1rem',
                    position: 'sticky',
                    top: 0,
                    zIndex: 100,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
            >
                <div className="flex justify-content-between align-items-center">
                    <h1
                        className="text-xl font-bold m-0"
                        style={{ color: 'var(--primary-color)' }}
                    >
                        Rekap Moving Part
                    </h1>
                </div>
            </div>

            <div
                className="card"
                style={{ background: 'var(--surface-card)', padding: '1.5rem', borderRadius: '10px', marginBottom: '1rem' }}
            >
                <div className="grid">
                    <div className="col-12 md:col-3">
                        <div className="field">
                            <div className="flex align-items-center mb-2">
                                <label htmlFor="tanggalAwal" className="m-0 mr-1">
                                    Tanggal Ambil (Awal)
                                </label>
                                {/* <LabelRequired /> */}
                            </div>
                            <Calendar
                                id="tanggalAwal"
                                icon={CalendarIcon}
                                value={tanggalAwal}
                                onChange={(e) => setTanggalAwal(e.value)}
                                showIcon
                                dateFormat="dd/mm/yy"
                                placeholder="Select date"
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div className="col-12 md:col-3">
                        <div className="field">
                            <div className="flex align-items-center mb-2">
                                <label htmlFor="tanggalAkhir" className="m-0 mr-1">
                                    Tanggal Ambil (Akhir)
                                </label>
                                {/* <LabelRequired /> */}
                            </div>
                            <Calendar
                                id="tanggalAkhir"
                                icon={CalendarIcon}
                                value={tanggalAkhir}
                                onChange={(e) => setTanggalAkhir(e.value)}
                                showIcon
                                dateFormat="dd/mm/yy"
                                placeholder="Select date"
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div className="col-12 md:col-3">
                        <div className="field">
                            <div className="flex align-items-center mb-2">
                                <label htmlFor="site" className="m-0 mr-1">
                                    Site
                                </label>
                            </div>
                            <Dropdown
                                id="site"
                                value={site}
                                onChange={(e) => setSite(e.value)}
                                // options={siteOptions}
                                placeholder="Select site"
                                className="w-full"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid mt-2">
                    <div className="col-12 md:col-3">
                        <div className="field">
                            <label htmlFor="statusNosinAwal" className="block mb-2">
                                Status Nosin Awal
                            </label>
                            <Dropdown
                                id="statusNosinAwal"
                                value={statusNosinAwal}
                                onChange={(e) => setStatusNosinAwal(e.value)}
                                // options={statusOptions}
                                placeholder="Select status"
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div className="col-12 md:col-3">
                        <div className="field">
                            <label htmlFor="statusNosinTujuan" className="block mb-2">
                                Status Nosin Tujuan
                            </label>
                            <Dropdown
                                id="statusNosinTujuan"
                                value={statusNosinTujuan}
                                onChange={(e) => setStatusNosinTujuan(e.value)}
                                // options={statusOptions}
                                placeholder="Select status"
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div className="col-12 md:col-3 flex align-items-end">
                        <div className="field w-full">
                            <SplitButton
                                label="View Report"
                                icon="pi pi-eye"
                                dropdownIcon="pi pi-angle-down"
                                // onClick={() => handleExportReport({ tanggalAwal, tanggalAkhir, site, statusNosinAwal, statusNosinTujuan, formatType: 'pdf', isPreview: true })}
                                onClick={onPreviewClick}
                                // model={exportItems}
                                disabled={!tanggalAwal || !tanggalAkhir}
                                // loading={loadingReport}
                                style={{ width: '100%' }}
                                pt={{
                                    button: { style: { backgroundColor: '#f97316', borderColor: '#f97316' } },
                                    menuButton: { style: { backgroundColor: '#f97316', borderColor: '#f97316' } }
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
            {showPreview && (
                <PdfPreviewCard 
                    url={pdfPreviewUrl} 
                    // loading={loadingReport} 
                    onClose={() => {
                        setPdfPreviewUrl(null);
                        setShowPreview(false); 
                    }} 
                />
            )}
        </div>
    );
};
export default LandingInquiresIsiNama;
