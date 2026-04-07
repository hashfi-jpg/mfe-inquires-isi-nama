import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import PropTypes from 'prop-types';
import {DataTable} from 'primereact/datatable';
import {Column} from 'primereact/column';
import {Button} from 'primereact/button';
import {Paginator} from 'primereact/paginator';
import {Checkbox} from 'primereact/checkbox';
import {Calendar} from 'primereact/calendar';
import {InputText} from 'primereact/inputtext';
import {OverlayPanel} from 'primereact/overlaypanel';
import TableIcon from '../../icons/TableIcon';
import {getSortOrder, useDataTableAdd} from '../../hooks/useDataTableAdd';
import {Chips} from 'primereact/chips';
import {FilterMatchMode, FilterService} from 'primereact/api';
import {InputNumber} from 'primereact/inputnumber';

FilterService.register('exclude', (value, filter) => {
    // Jika tidak ada input di filter (chips kosong), tampilkan semua data
    if (filter === undefined || filter === null || filter.length === 0) {
        return true;
    }

    // Jika cell data kosong (null/undefined), anggap data tidak ada di list filter (tampilkan)
    if (value === undefined || value === null) {
        return true;
    }

    // Negasi dari operasi IN: pastikan value BUKAN salah satu dari item di dalam array filter
    return !filter.some(item => String(item).toLowerCase() === String(value).toLowerCase());
});

export const TableHeader = React.memo(({
                                           title,
                                           canCreate,
                                           canDelete,
                                           editMode,
                                           createNewData,
                                           onDeleteSelected,
                                           handleAdd,
                                           selectedItems,
                                           additionalButton,
                                           op,
                                           showSelection
                                       }) => (
    <div className="flex flex-wrap align-items-center justify-content-between gap-2">
        <span className="text-xl text-primary font-bold">{title}</span>
        <div className="flex justify-content-end gap-2" style={{transform: 'scale(0.8)'}}>
            {canCreate && <Button label="Add" icon="pi pi-plus" severity="info" disabled={editMode || createNewData}
                                  onClick={handleAdd}/>}
            {additionalButton}
            {canDelete && showSelection && <Button label="Delete" icon="pi pi-trash" severity="danger"
                                                   disabled={!selectedItems?.length || editMode || createNewData}
                                                   onClick={onDeleteSelected}/>}
            <Button icon={<TableIcon/>} className="p-button-rounded p-button-text" onClick={(e) => op.current.toggle(e)}
                    aria-label="Toggle Column Selector" disabled={editMode || createNewData}/>
        </div>
        <hr style={{width: '100%', borderColor: 'var(--primary-color)'}}/>
    </div>
));

export const GoToPageInput = ({first, rows, totalRecords, onPageChange, disabled}) => {
    const pageCount = Math.ceil(totalRecords / rows) || 1;
    const currentPage = Math.floor(first / rows) + 1;
    const [pageInput, setPageInput] = useState(currentPage);

    useEffect(() => {
        setPageInput(currentPage);
    }, [currentPage]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            let newPage = pageInput;

            if (!newPage || newPage < 1) newPage = 1;
            if (newPage > pageCount) newPage = pageCount;

            const newFirst = (newPage - 1) * rows;

            if (onPageChange) {
                onPageChange({
                    first: newFirst,
                    rows: rows,
                    page: newPage - 1,
                    pageCount: pageCount
                });
            }
            setPageInput(newPage);
        }
    };

    return (
        <div className="flex align-items-center gap-2 ml-4 text-color-secondary"
             style={{borderLeft: '1px solid var(--surface-border)', paddingLeft: '1rem'}}>
            <span className="text-sm">Go to page:</span>

            <InputNumber disabled={disabled} value={pageInput} onValueChange={(e) => setPageInput(e.value)}
                         onKeyDown={handleKeyDown} min={1} max={pageCount} useGrouping={false} allowEmpty={false}
                         inputClassName="text-center" inputStyle={{width: '3.5rem'}}/>

            <span className="text-sm">/ {pageCount}</span>
        </div>
    );
};

const DateRangeFilter = ({
                             value,
                             filterCallback,
                             showConfigurableTime = false,
                             showTime: initialShowTime = false,
                             showSeconds: initialShowSeconds = false
                         }) => {
    const startRef = useRef(null);
    const endRef = useRef(null);

    // 1. Helper Parsing (String API YYYY-MM-DD -> Date Object)
    const parseDateFromState = (val) => {
        if (!val) return null;
        // Mengganti spasi dengan 'T' (contoh: '2023-01-01 11:15' -> '2023-01-01T11:15')
        // Agar new Date() tidak Invalid Date di beberapa browser (Safari)
        const isoFormat = val.replace(' ', 'T');
        const parsed = new Date(isoFormat);
        return isNaN(parsed.getTime()) ? null : parsed;
    };

    const [withTime, setWithTime] = useState(() => {
        if (Array.isArray(value) && value[0] && typeof value[0] === 'string') {
            return value[0].length > 10;
        }
        return initialShowTime;
    });

    const [withSeconds, setWithSeconds] = useState(() => {
        if (Array.isArray(value) && value[0] && typeof value[0] === 'string') {
            return value[0].length > 16;
        }
        return initialShowSeconds;
    });

    const [localDates, setLocalDates] = useState(() => {
        const rawValues = Array.isArray(value) ? value : [null, null];
        return rawValues.map(parseDateFromState);
    });

    const [start, end] = localDates;

    // 2. Helper Formatting (Date Object -> String API YYYY-MM-DD)
    const formatDateForApi = (date, useTime, useSeconds) => {
        if (!date) return null;
        const pad = (n) => String(n).padStart(2, '0');

        // Tetap kirim ke API dengan format YYYY-MM-DD
        let str = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

        if (useTime) {
            str += ` ${pad(date.getHours())}:${pad(date.getMinutes())}`;
            if (useSeconds) {
                str += `:${pad(date.getSeconds())}`;
            }
        }
        return str;
    };

    // 3. Mask dan Placeholder TAMPILAN UI (DD-MM-YYYY)
    let placeholderFormat = 'DD-MM-YYYY';
    let maskFormat = '99-99-9999';

    if (withTime) {
        placeholderFormat += ' HH:mm';
        maskFormat += ' 99:99';
        if (withSeconds) {
            placeholderFormat += ':ss';
            maskFormat += ':99';
        }
    }

    const handleDateChange = (event, type) => {
        let newDate = event.value;
        const rawValue = event.target.value || '';

        // 4. Logika Auto-Correction ketika user MENGETIK MANUAL menggunakan mask DD-MM-YYYY
        if ((newDate === null || isNaN(newDate)) && rawValue.length === maskFormat.length) {
            const parts = rawValue.match(/(\d+)/g);
            if (parts && parts.length >= 3) {
                const correctedDate = new Date(
                    parseInt(parts[2]), // [2] = Tahun
                    parseInt(parts[1]) - 1, // [1] = Bulan
                    parseInt(parts[0]), // [0] = Hari
                    parseInt(parts[3] || 0), // Jam
                    parseInt(parts[4] || 0), // Menit
                    parseInt(parts[5] || 0) // Detik
                );
                if (!isNaN(correctedDate.getTime())) {
                    newDate = correctedDate;
                }
            }
        }

        const currentStart = localDates[0];
        const currentEnd = localDates[1];

        let nextStart = currentStart;
        let nextEnd = currentEnd;

        if (type === 'start') nextStart = newDate;
        if (type === 'end') nextEnd = newDate;

        setLocalDates([nextStart, nextEnd]);

        // Hasil akhir yang dikirim ke State/API adalah format YYYY-MM-DD
        const formattedStart = formatDateForApi(nextStart, withTime, withSeconds);
        const formattedEnd = formatDateForApi(nextEnd, withTime, withSeconds);

        filterCallback([formattedStart, formattedEnd]);
    };

    const handleOptionChange = (newWithTime, newWithSeconds) => {
        setWithTime(newWithTime);
        setWithSeconds(newWithSeconds);
    };

    const applyFilter = (refToClose) => {
        const formattedStart = formatDateForApi(start, withTime, withSeconds);
        const formattedEnd = formatDateForApi(end, withTime, withSeconds);

        if (!formattedStart && !formattedEnd) {
            filterCallback(null);
        } else {
            filterCallback([formattedStart, formattedEnd]);
        }

        if (refToClose && refToClose.current) {
            refToClose.current.hide();
        }
    };


    const clearFilter = (refToClose) => {
        setLocalDates([null, null]);
        filterCallback(null); // <-- Ubah bagian ini

        setWithTime(initialShowTime);
        setWithSeconds(initialShowSeconds);

        if (refToClose && refToClose.current) {
            refToClose.current.hide();
        }
    };

    const footerTemplate = (ref, type) => (
        <div className="flex align-items-center justify-content-between p-2 border-top-1 surface-border">
            <Button
                label="Now"
                icon="pi pi-clock"
                className="p-button-text p-button-sm"
                onClick={() => {
                    handleDateChange({value: new Date(), target: {value: ''}}, type);
                }}
            />
            <div className="flex gap-2">
                <Button label="Clear" icon="pi pi-times" className="p-button-text p-button-secondary p-button-sm"
                        onClick={() => clearFilter(ref)}/>
                <Button label="Apply" icon="pi pi-check" className="p-button-sm" onClick={() => applyFilter(ref)}/>
            </div>
        </div>
    );

    return (
        <div className="flex flex-column gap-2 mt-2" style={{minWidth: '320px'}}>
            {showConfigurableTime && (
                <div className="flex align-items-center gap-3 px-1 mb-2">
                    <div className="flex align-items-center">
                        <Checkbox inputId="cb-time" checked={withTime}
                                  onChange={(e) => handleOptionChange(e.checked, e.checked ? withSeconds : false)}/>
                        <label htmlFor="cb-time" className="ml-2 text-sm cursor-pointer">
                            With Time
                        </label>
                    </div>

                    {withTime && (
                        <div className="flex align-items-center">
                            <Checkbox inputId="cb-seconds" checked={withSeconds}
                                      onChange={(e) => handleOptionChange(true, e.checked)}/>
                            <label htmlFor="cb-seconds" className="ml-2 text-sm cursor-pointer">
                                Seconds
                            </label>
                        </div>
                    )}
                </div>
            )}

            <label className="font-semibold text-sm">Start Date</label>
            <Calendar
                ref={startRef}
                value={start}
                maxDate={end || undefined}
                onChange={(e) => handleDateChange(e, 'start')}
                dateFormat="dd-mm-yy" // UI kalender akan otomatis me-render Date menjadi DD-MM-YYYY
                showTime={withTime}
                showSeconds={withSeconds}
                hourFormat="24"
                placeholder={`Start (${placeholderFormat})`}
                showIcon={true}
                showOnFocus={false}
                touchUI={false}
                mask={maskFormat}
                keepInvalid={true}
                appendTo={document.body}
                panelClassName="datepicker-caption-start"
                footerTemplate={() => footerTemplate(startRef, 'start')}
                className="w-full"
                inputClassName="p-inputtext-sm"
                hideOnDateTimeSelect={false}
            />

            <label className="font-semibold text-sm mt-2">End Date</label>
            <Calendar
                ref={endRef}
                value={end}
                minDate={start || undefined}
                onChange={(e) => handleDateChange(e, 'end')}
                dateFormat="dd-mm-yy" // UI kalender merender DD-MM-YYYY
                showTime={withTime}
                showSeconds={withSeconds}
                hourFormat="24"
                placeholder={`End (${placeholderFormat})`}
                showIcon={true}
                showOnFocus={false}
                touchUI={false}
                mask={maskFormat}
                keepInvalid={true}
                appendTo={document.body}
                panelClassName="datepicker-caption-end"
                footerTemplate={() => footerTemplate(endRef, 'end')}
                className="w-full"
                inputClassName="p-inputtext-sm"
                hideOnDateTimeSelect={false}
            />
        </div>
    );
};

TableHeader.propTypes = {
    title: PropTypes.string,
    canCreate: PropTypes.bool,
    canDelete: PropTypes.bool,
    editMode: PropTypes.bool,
    createNewData: PropTypes.bool,
    onDeleteSelected: PropTypes.func,
    handleAdd: PropTypes.func,
    selectedItems: PropTypes.array,
    additionalButton: PropTypes.node,
    op: PropTypes.object,
    showSelection: PropTypes.bool
};
TableHeader.displayName = 'TableHeader';

const ColumnSelector = React.memo(({visibleColumns, onToggle, onToggleAll}) => {
    const isAllVisible = useMemo(() => visibleColumns.every((col) => col.visible), [visibleColumns]);
    const isSomeVisible = useMemo(() => visibleColumns.some((col) => col.visible) && !isAllVisible, [visibleColumns, isAllVisible]);
    return (
        <div className="column-selector p-3">
            <div className="flex align-items-center mb-2">
                <Checkbox checked={isAllVisible} onChange={(e) => onToggleAll(e.checked)}
                          indeterminate={isSomeVisible}/>
                <p className="ml-2 font-bold">Show All</p>
            </div>
            <div className="separator" style={{borderBottom: '1px solid #dee2e6'}}></div>
            {visibleColumns.map((col) => (
                <div key={col.field} className="flex align-items-center my-2">
                    <Checkbox checked={col.visible} onChange={() => onToggle(col.field, !col.visible)}/>
                    <label className="ml-2" style={{cursor: 'pointer'}}>
                        {col.header}
                    </label>
                </div>
            ))}
        </div>
    );
});
ColumnSelector.propTypes = {
    visibleColumns: PropTypes.array.isRequired,
    onToggle: PropTypes.func.isRequired,
    onToggleAll: PropTypes.func.isRequired
};
ColumnSelector.displayName = 'ColumnSelector';

// --- Komponen Utama (Presentation) ---
const DataTableAdd = (props) => {
    const {
        title,
        value,
        loading,
        columns,
        selectedItems,
        setSelectedItems,
        useLazy = true,
        lazyState = {first: 0, rows: 10, page: 1, sortField: null, sortOrder: null, filters: {}},
        totalRecords = 0,
        onPage,
        onSort,
        onFilter,
        createNewData,
        setCreateNewData,
        onSaveNew,
        onSaveEdit,
        onDeleteSelected,
        handleCancelEditing,
        editMode,
        perPageAllowed = [10, 25, 50, 100],
        dataKey = 'id',
        canCreate = false,
        canDelete = false,
        additionalButton,
        useHeaderGrouping = false,
        showSelection = true,
        emptyDataModel = {},
        scrollHeight = 'calc(100vh - 425px)'
    } = props;

    const getMatchModeOptions = useCallback((column) => {
        const baseStringOptions = [
            { label: 'Starts With', value: FilterMatchMode.STARTS_WITH },
            { label: 'Contains', value: FilterMatchMode.CONTAINS },
            { label: 'Not Contains', value: FilterMatchMode.NOT_CONTAINS },
            { label: 'Ends With', value: FilterMatchMode.ENDS_WITH },
            { label: 'Equals', value: FilterMatchMode.EQUALS },
            { label: 'Not Equals', value: FilterMatchMode.NOT_EQUALS }
        ];

        if (column?.filterType === 'withOneOf') {
            return [
                { label: 'Is one of', value: FilterMatchMode.IN },
                { label: 'Is not one of', value: 'exclude' },
                ...baseStringOptions
            ];
        }

        if (column?.filterType === 'onlyOneOf') {
            return [
                { label: 'Is one of', value: FilterMatchMode.IN },
                { label: 'Is not one of', value: 'exclude' }
            ];
        }

        return column?.filterMatchModeOptions;
    }, []);

    // --- Presentation-specific Callbacks ---
    const getFilterElement = useCallback((column) => {
        if (column.filterType === 'custom') return column.filterElement;

        // --- NEW STANDARD: ONE-OF (Chips Input) + Paste Support ---
        if (column.filterType === 'withOneOf' || column.filterType === 'onlyOneOf') {
            return (options) => {
                // Daftar tipe match mode yang menggunakan input teks (string) biasa
                const stringMatchModes = [FilterMatchMode.STARTS_WITH, FilterMatchMode.CONTAINS, FilterMatchMode.NOT_CONTAINS, FilterMatchMode.ENDS_WITH, FilterMatchMode.EQUALS, FilterMatchMode.NOT_EQUALS];

                // 1. Jika user memilih salah satu tipe filter string di atas, tampilkan InputText
                if (options.filterModel && stringMatchModes.includes(options.filterModel.matchMode)) {
                    // Konversi ke string jika sebelumnya array (dari sisa state Chips)
                    const stringValue = Array.isArray(options.value) ? options.value.join(' ') : options.value;

                    return <InputText value={stringValue || ''} onChange={(e) => options.filterCallback(e.target.value)}
                                      placeholder="Search..."/>;
                }

                // 2. Jika user memilih mode 'Is one of' atau 'Is not one of', tetap tampilkan Chips
                const handlePaste = (e) => {
                    const pasteData = e.clipboardData.getData('text');

                    if (pasteData) {
                        e.preventDefault(); // Stop default paste agar tidak masuk sebagai teks biasa

                        const newValues = pasteData
                            .split(/[\n\r\t]+/)
                            .map((val) => val.trim())
                            .filter((val) => val !== '');

                        if (newValues.length > 0) {
                            const currentValues = Array.isArray(options.value) ? options.value : [];
                            const mergedValues = [...new Set([...currentValues, ...newValues])];
                            options.filterCallback(mergedValues);
                        }
                    }
                };

                return (
                    <Chips
                        value={Array.isArray(options.value) ? options.value : []}
                        onChange={(e) => options.filterCallback(e.value)}
                        className="w-full"
                        placeholder="Type & Enter..."
                        allowDuplicate={false}
                        separator="|"
                        style={{minWidth: '250px', maxWidth: '300px'}}
                        onPaste={handlePaste}
                        pt={{
                            input: {onPaste: handlePaste}
                        }}
                        inputProps={{
                            onPaste: handlePaste
                        }}
                    />
                );
            };
        }

        if (column.filterType === 'dateRange') {
            return (options) => <DateRangeFilter value={options.value} filterCallback={options.filterCallback}
                                                 showConfigurableTime={column.showConfigurableTime}
                                                 showTime={column.showTime} showSeconds={column.showSeconds}/>;
        }

        if (column.filterType === 'boolean') return (options) => <Checkbox checked={options.value}
                                                                           onChange={(e) => options.filterCallback(e.checked)}/>;
        if (column.filterType === 'datetime') return (options) => <Calendar value={options.value}
                                                                            onChange={(e) => options.filterCallback(e.value)}
                                                                            dateFormat="dd/mm/yy"/>;

        // Default Input Text
        return (options) => <InputText value={options.value || ''}
                                       onChange={(e) => options.filterCallback(e.target.value)}
                                       placeholder={`Search...`}/>;
    }, []); // <--- Perhatikan penutup useCallback ini: }, []);

    const dt = useRef(null);

    const {
        op,
        visibleColumns,
        isDisabled,
        displayData,
        filters,
        setFilters,
        handleColReorder,
        handleAdd,
        toggleColumnVisibility,
        toggleAllColumns,
        headerGroup,
        paginationTemplate,
        hideSelectBecauseHideAllColumn,
        clientFirst,
        clientRows,
        onClientPage
    } = useDataTableAdd({
        dt,
        columns,
        value,
        useLazy,
        lazyState,
        totalRecords,
        onPage,
        onSort,
        onFilter,
        createNewData,
        setCreateNewData,
        onSaveNew,
        onSaveEdit,
        editMode,
        perPageAllowed,
        emptyDataModel,
        useHeaderGrouping,
        showSelection,
        getFilterElement,
        getMatchModeOptions
    });

    const renderColumnBody = useCallback(
        (col, rowData, options) => {
            if (createNewData && options.rowIndex === 0) {
                if (col.field === 'actions') {
                    return (
                        <div className="flex gap-2">
                            <Button icon="pi pi-check" style={{color: 'var(--primary-color)'}}
                                    className="p-button-rounded p-button-text p-1" onClick={onSaveNew}/>
                            <Button
                                icon="pi pi-times"
                                style={{color: 'var(--primary-color)'}}
                                className="p-button-rounded p-button-text p-1"
                                onClick={() => {
                                    setCreateNewData(false);
                                    handleCancelEditing?.();
                                }}
                            />
                        </div>
                    );
                }
                return col.newform;
            }
            return col.body ? col.body(rowData) : rowData[col.field];
        },
        [createNewData, onSaveNew, setCreateNewData, handleCancelEditing]
    );

    return (
        <>
            <div className="card">
                <DataTable
                    ref={dt}
                    value={displayData}
                    dataKey={dataKey}
                    lazy={useLazy}
                    resizableColumns
                    paginator={true}
                    paginatorTemplate={!useLazy ? paginationTemplate : null}
                    first={useLazy ? lazyState?.first : clientFirst}
                    rows={useLazy ? lazyState?.rows : clientRows}
                    onPage={useLazy ? onPage : onClientPage}
                    footer={useLazy ? <Paginator template={paginationTemplate} first={lazyState?.first} rows={lazyState?.rows} totalRecords={totalRecords} onPageChange={onPage} /> : null}
                    totalRecords={useLazy ? totalRecords : value.length}
                    loading={loading}
                    selection={selectedItems}
                    onSelectionChange={(e) => !isDisabled && showSelection && setSelectedItems(e.value)}
                    onSort={useLazy ? onSort : undefined}
                    onFilter={useLazy ? onFilter : (e) => setFilters(e.filters)}
                    filters={useLazy ? lazyState?.filters : filters}
                    sortField={useLazy ? lazyState?.sortField : undefined}
                    sortOrder={useLazy ? getSortOrder(lazyState?.sortOrder) : undefined}
                    reorderableColumns={!useHeaderGrouping}
                    onColReorder={handleColReorder}
                    header={
                        <TableHeader
                            title={title}
                            canCreate={canCreate}
                            canDelete={canDelete}
                            editMode={editMode}
                            createNewData={createNewData}
                            onDeleteSelected={onDeleteSelected}
                            handleAdd={handleAdd}
                            additionalButton={additionalButton}
                            op={op}
                            selectedItems={selectedItems}
                            showSelection={showSelection}
                        />
                    }
                    headerColumnGroup={headerGroup}
                    selectionMode={showSelection ? 'checkbox' : null}
                    scrollable
                    scrollHeight={scrollHeight}
                    size="small"
                    removableSort
                    filterDisplay="menu"
                    columnResizeMode="expand"
                >
                    {showSelection && <Column selectionMode="multiple" headerStyle={{ width: '3rem', zIndex: 4 }} style={{zIndex: 3 }} field="selection" reorderable={false} frozen={!useHeaderGrouping} />}                                   
                    {columns
                        .filter((col) => visibleColumns.find((vc) => vc.field === col.field)?.visible)
                        .map((col) => (
                            <Column
                                key={col.field}
                                field={col.field}
                                filterMatchModeOptions={getMatchModeOptions(col)}
                                filterMatchMode={col?.filterMatchMode}
                                header={useHeaderGrouping ? null : col.header}
                                maxConstraints={col.maxConstraints || 10}
                                headerStyle={
                                    useHeaderGrouping
                                        ? null
                                        : {
                                            color: 'var(--primary-color)',
                                            fontWeight: 'bold',
                                            ...(col.field === 'actions' ? { width: '8rem', textAlign: 'center', zIndex: 4 } : {})                            
                                        }
                                }
                                filter={!useHeaderGrouping && col.filter && !isDisabled}
                                filterElement={!useHeaderGrouping ? getFilterElement(col) : undefined}
                                sortable={!useHeaderGrouping && col.sortable && !isDisabled}
                                style={
                                    col.field === 'actions'
                                        ? { width: '8rem', textAlign: 'center', zIndex: 3 }
                                        : col.align
                                            ? { textAlign: col.align }
                                            : {}
                                }
                                frozen={col.field === 'actions'}
                                body={(rowData, options) => renderColumnBody(col, rowData, options)}
                                reorderable={!useHeaderGrouping && col.reorderable !== false}
                                showFilterMatchModes={col?.showFilterMatchModes !== null ? col?.showFilterMatchModes : true}
                            />
                        ))}
                </DataTable>
            </div>
            <OverlayPanel ref={op}>
                <ColumnSelector visibleColumns={visibleColumns} onToggle={toggleColumnVisibility}
                                onToggleAll={toggleAllColumns}/>
            </OverlayPanel>

            <style>
                {`
                /* --- CSS UTAMA DATATABLE (Dikembalikan ke versi yang benar) --- */
                .p-column-header-content {
                    justify-content: ${hideSelectBecauseHideAllColumn ? 'center' : 'start'};
                    padding-left: ${hideSelectBecauseHideAllColumn ? '6px' : '5px'};
                }
                th.action-header-left .p-column-header-content {
                    justify-content: flex-start !important;
                }
                .p-datatable-wrapper > table > thead > tr > th {
                    background-color: var(--surface-50) !important; 
                    font-weight: bold;
                }
                .p-datatable-wrapper > table > thead > tr > th.p-highlight {
                    background-color: #FFFBEB !important; 
                    color: var(--primary-color) !important;
                }
                .p-datatable-wrapper > table > thead {
                    position: sticky;
                    top: 0;
                    z-index: 99 !important; 
                    }    
                .p-datatable-wrapper > table > thead > tr > th.p-frozen-column {
                z-index: 100 !important;
                }
                th.p-selection-column, 
                td.p-selection-column {
                    text-align: center !important;
                    padding-left: 0.5rem !important; 
                    padding-right: 0.5rem !important;
                    width: 3rem !important;
                    min-width: 3rem !important;
                    max-width: 3rem !important;
                }

                th.p-selection-column .p-column-header-content {
                    display: flex !important;
                    justify-content: center !important;
                    padding: 0 !important;
                    width: 100%;
                }
            
                .p-datatable-loading-overlay.p-component-overlay {
                    z-index: 1000;
                    /* Hapus var(--mask-bg) agar PrimeReact menggunakan warna loading bawaan tema */
                }
                
                .opacity-50 { opacity: 0.5; }
                .cursor-not-allowed { cursor: not-allowed; }
                
                .p-paginator-bottom {
                    padding: ${useLazy ? '0px' : '0.5rem 0.5rem'};
                }
                .p-datatable-footer { padding: 0px; }
                
                .p-paginator {
                    display: flex;
                    justify-content: space-between;
                    flex-wrap: wrap;
                }
                
                .p-paginator-prev { margin-left: 0px !important; }
                .p-paginator-first { margin-left: auto; }
                
                .p-overlaypanel .p-overlaypanel-content { padding: 0rem !important; }
            
                /* --- UPDATE CSS CHIPS --- */
                /* Container Utama Chips */
                .p-chips .p-chips-multiple-container {
                    display: flex;
                    flex-wrap: wrap;       
                    align-items: center;
                    gap: 6px;              
                    padding: 6px 8px;      
                    height: auto;
                    width: 100%;
                    min-height: 38px;      
                    /* Menggunakan border standar jika diperlukan */
                    /* border-color: var(--surface-border); */ 
                }
            
                /* Reset Margin pada Chip Individual */
                .p-chips-token { margin: 0 !important; }
            
                /* Mengatur input text agar juga punya jarak yang sesuai */
                .p-chips-input-token {
                    margin: 0 !important;
                    padding: 0 !important;
                    flex: 1 1 auto; 
                }
                
                .p-chips-input-token input {
                    width: 100%;
                    min-width: 60px;
                    color: var(--text-color); /* Menggunakan warna teks standar */
                }
            
                /* --- FAKE TOUCH UI (CENTERED MODAL + TYPING ENABLED) --- */
                
                /* 1. Paksa Posisi ke Tengah & Buat Background Gelap */
                .datepicker-caption-start,
                .datepicker-caption-end {
                    position: fixed !important;
                    top: 50% !important;
                    left: 50% !important;
                    transform: translate(-50%, -50%) !important;
                    
                    /* Styling Kotak */
                    display: flex !important;
                    flex-direction: column !important;
                    overflow: hidden !important;
                    border: 1px solid var(--surface-border) !important; /* Tambahan border halus */
                    border-radius: var(--border-radius, 6px) !important; /* Menggunakan var radius */
                    z-index: 9999 !important; 
                    
                    /* Background Container Utama */
                    background-color: var(--surface-0) !important; 
                    color: var(--text-color) !important;
            
                    /* Trik Box Shadow untuk membuat Background Layar Gelap (Overlay) */
                    box-shadow: 
                        0 11px 15px -7px rgba(0,0,0,0.2), 
                        0 24px 38px 3px rgba(0,0,0,0.14), 
                        0 9px 46px 8px rgba(0,0,0,0.12),
                        0 0 0 9999px var(--mask-bg, rgba(0, 0, 0, 0.4)); /* Gunakan var mask-bg */
                    
                    /* Ukuran Desktop */
                    width: auto !important;       
                    min-width: 320px !important;
                    max-width: 450px !important;
                }
            
                /* 2. Judul Header (Start/End Date) */
                .datepicker-caption-start::before,
                .datepicker-caption-end::before {
                    display: block;
                    width: 100%;
                    padding: 1rem 0;
                    text-align: center;
                    font-weight: 700;
                    font-size: 1.15rem;
                    
                    /* Warna menggunakan Variable */
                    color: var(--primary-color); 
                    background-color: var(--surface-0); /* Ganti #ffffff */
                    border-bottom: 1px solid var(--surface-border); /* Ganti #e5e7eb */
                    
                    flex-shrink: 0;
                    content: "Select Start";
                }
            
                .datepicker-caption-end::before {
                    content: "Select End";
                }
            
                /* 3. Reset Header Bawaan PrimeReact */
                .datepicker-caption-start .p-datepicker-header,
                .datepicker-caption-end .p-datepicker-header {
                    border-top-left-radius: 0 !important;
                    border-top-right-radius: 0 !important;
                    padding-top: 0.5rem !important;
                    
                    background-color: var(--surface-0) !important; /* Ganti #ffffff */
                    color: var(--text-color) !important;
                    
                    border-top: none !important;
                }
                
                /* Memastikan tombol navigasi bulan terlihat jelas */
                .datepicker-caption-start .p-datepicker-header .p-datepicker-prev,
                .datepicker-caption-start .p-datepicker-header .p-datepicker-next,
                .datepicker-caption-end .p-datepicker-header .p-datepicker-prev,
                .datepicker-caption-end .p-datepicker-header .p-datepicker-next {
                    color: var(--text-color-secondary);
                }
            
                /* 4. Responsive Mobile */
                @media screen and (max-width: 768px) {
                    .datepicker-caption-start,
                    .datepicker-caption-end {
                        min-width: 90vw !important;
                        max-width: 95vw !important;
                    }
                }
                  
                /* 5. Tambahan Label untuk Time Picker */
                .p-datepicker .p-timepicker {
                    padding-bottom: 10px;
                    background-color: var(--surface-0); /* Pastikan background konsisten */
                }
                
                .p-datepicker .p-timepicker > div {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }
                
                /* Styling label teks (Hours/Mins/Secs) */
                .p-datepicker .p-timepicker > div::after {
                    font-size: 0.75rem;       
                    color: var(--text-color-secondary); /* Ganti #64748b */
                    margin-top: 4px;          
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                
                .p-datepicker .p-timepicker .p-hour-picker::after { content: "Hours"; }
                .p-datepicker .p-timepicker .p-minute-picker::after { content: "Mins"; }
                .p-datepicker .p-timepicker .p-second-picker::after { content: "Secs"; }
                
                .p-datepicker .p-timepicker .p-separator {
                    align-self: flex-start;
                    margin-top: 10px; 
                    color: var(--text-color-secondary); /* Warna titik dua */
                }
                
                .p-datepicker table td > span.p-highlight {
                    background-color: var(--primary-color) !important; 
                    color: var(--primary-color-text) !important; /* Ganti #ffffff agar otomatis */
                    font-weight: bold;
                    border-radius: 50%;             
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12); /* Shadow lebih netral */
                }
                
                .p-datepicker table td > span.p-highlight:hover {
                    /* Filter brightness untuk efek hover otomatis tanpa hardcode warna gelap */
                    filter: brightness(0.9); 
                    background-color: var(--primary-color) !important;
                }
                
                /* Penanda 'Hari Ini' (Today) */
                .p-datepicker table td.p-datepicker-today > span:not(.p-highlight) {
                    border: 1px solid var(--primary-color);
                    background-color: var(--surface-ground); /* Ganti #fff7ed dengan surface netral */
                    color: var(--primary-color);
                    font-weight: bold;
                }
                
                /* Ukuran default saat tidak di-hover (Kecil) */
                .p-datatable-wrapper::-webkit-scrollbar {
                    width: 6px;  /* Lebar scrollbar vertikal */
                    height: 6px; /* Tinggi scrollbar horizontal */
                    background-color: transparent;
                }

                /* Jalur scrollbar (Track) */
                .p-datatable-wrapper::-webkit-scrollbar-track {
                    background: transparent;
                }

                /* Pegangan scrollbar (Thumb) */
                .p-datatable-wrapper::-webkit-scrollbar-thumb {
                    background-color: var(--surface-300, #cbd5e1);
                    border-radius: 10px;
                }

                /* Membesar ketika area tabel di-hover */
                .p-datatable-wrapper:hover::-webkit-scrollbar {
                    width: 14px;  /* Lebar scrollbar vertikal saat hover */
                    height: 14px; /* Tinggi scrollbar horizontal saat hover */
                }

                /* Berubah warna agak gelap ketika pegangannya di-hover/diklik */
                .p-datatable-wrapper::-webkit-scrollbar-thumb:hover {
                    background-color: var(--primary-color, #94a3b8);
                }
                `}
            </style>
        </>
    );
};

DataTableAdd.propTypes = {
    title: PropTypes.string,
    value: PropTypes.array,
    loading: PropTypes.bool,
    columns: PropTypes.array.isRequired,
    selectedItems: PropTypes.array,
    setSelectedItems: PropTypes.func,
    useLazy: PropTypes.bool,
    lazyState: PropTypes.object,
    totalRecords: PropTypes.number,
    onPage: PropTypes.func,
    onSort: PropTypes.func,
    onFilter: PropTypes.func,
    createNewData: PropTypes.bool,
    setCreateNewData: PropTypes.func,
    onSaveNew: PropTypes.func,
    onSaveEdit: PropTypes.func,
    onDeleteSelected: PropTypes.func,
    handleCancelEditing: PropTypes.func,
    editMode: PropTypes.bool,
    perPageAllowed: PropTypes.array,
    emptyDataModel: PropTypes.object,
    dataKey: PropTypes.string,
    canCreate: PropTypes.bool,
    canDelete: PropTypes.bool,
    additionalButton: PropTypes.node,
    useHeaderGrouping: PropTypes.bool,
    showSelection: PropTypes.bool,
    scrollHeight: PropTypes.string
};

export default DataTableAdd;
