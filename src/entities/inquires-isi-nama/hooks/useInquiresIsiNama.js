import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useRevoAppContext } from '@revoapp/revoapp';
import { addData, deleteData, getData, updateData } from '../redux/inquiresIsiNama.thunks';
import { setLazyState, resetLazyState } from '../redux/inquiresIsiNama.reducer';
import { multipleDeleteMessage } from '../../../shared/services/multipleDeleteMessage';

const defaultValues = {
    tes: ''
};

export const useInquiresIsiNama = () => {
    const dispatch = useDispatch();
    const { showRevoAppToast, showRevoConfirmDialog } = useRevoAppContext();
    const { items, loading, totalRecords, lazyState } = useSelector((state) => state.inquiresIsiNama);

    const [selectedItems, setSelectedItems] = useState([]);
    const [createNewData, setCreateNewData] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editingRow, setEditingRow] = useState(null);

    const { control, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues });

    const loadData = useCallback(() => { dispatch(getData(lazyState)); }, [dispatch, lazyState]);

    useEffect(() => { dispatch(resetLazyState()); }, [dispatch]);
    useEffect(() => { loadData(); }, [lazyState, loadData]);

    const resetFormAndState = () => {
        reset(defaultValues);
        setCreateNewData(false); setEditMode(false); setEditingRow(null);
    };

    const onSaveSubmit = async (formData) => {
        const action = editMode ? updateData({ id: editingRow.id, data: { ...editingRow, ...formData } }) : addData(formData);
        try {
            await dispatch(action).unwrap();
            showRevoAppToast('success', 'Success', `Data has been successfully ${editMode ? 'updated' : 'created'}.`);
            resetFormAndState();
            loadData();
        } catch (error) {
            showRevoAppToast('error', 'Error', error || 'Failed to save data.');
        }
    };

    const handleDelete = async (ids) => {
        try {
            await dispatch(deleteData(ids)).unwrap();
            showRevoAppToast('success', 'Success', 'Selected data has been deleted.');
            setSelectedItems([]);
            loadData();
        } catch (error) {
            showRevoAppToast('error', 'Error', error || 'Failed to delete data.');
        }
    };

    const handleStartNew = (isNew) => {
        setCreateNewData(isNew); setEditMode(false); setEditingRow(null);
        reset(defaultValues);
        if (isNew && lazyState.first !== 0) {
            dispatch(setLazyState({ ...lazyState, first: 0, page: 1 }));
        }
    };

    const handleStartEditing = (rowData) => {
        setEditMode(true); setEditingRow(rowData); setCreateNewData(false);
        reset(rowData);
    };

    const handleCancelEditing = () => { resetFormAndState(); };

    const handleDeleteOneRow = (data) => {
        showRevoConfirmDialog(
            'Confirm Deletion',
            `Are you sure you want to delete "${data.tes}"?`,
            () => handleDelete([data.id])
        );
    };

    const handleDeleteBulkRows = () => {
        showRevoConfirmDialog(
            'Confirm Bulk Deletion',
            multipleDeleteMessage(selectedItems, 'tes', 'Inquires Isi Nama'),
            () => handleDelete(selectedItems.map(item => item.id))
        );
    };

    const onPage = (e) => dispatch(setLazyState({ ...lazyState, first: e.first, rows: e.rows, page: e.page }));
    const onSort = (e) => dispatch(setLazyState({ ...lazyState, sortField: e.sortField, sortOrder: e.sortOrder === 1 ? 'asc' : 'desc' }));
    const onFilter = (e) => dispatch(setLazyState({ ...lazyState, first: 0, page: 1, filters: e.filters }));

    return {
        items, loading, totalRecords, lazyState, selectedItems, createNewData, editMode, editingRow,
        control, errors, handleSubmit,
        setSelectedItems, handleStartNew, onSaveSubmit, handleCancelEditing, handleDeleteBulkRows,
        handleStartEditing, handleDeleteOneRow, onPage, onSort, onFilter
    };
};
