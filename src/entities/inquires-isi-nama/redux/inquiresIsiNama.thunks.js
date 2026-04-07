import { createAsyncThunk } from '@reduxjs/toolkit';
import { inquiresIsiNamaApi } from '../api/dummyApi';

export const getData = createAsyncThunk('inquiresIsiNama/getData', async (params, { rejectWithValue }) => {
    try { return await inquiresIsiNamaApi.getAll(params); } catch (e) { return rejectWithValue(e.message); }
});
export const addData = createAsyncThunk('inquiresIsiNama/create', async (data, { rejectWithValue }) => {
    try { return await inquiresIsiNamaApi.create(data); } catch (e) { return rejectWithValue(e.message); }
});
export const updateData = createAsyncThunk('inquiresIsiNama/update', async ({ id, data }, { rejectWithValue }) => {
    try { return await inquiresIsiNamaApi.update(id, data); } catch (e) { return rejectWithValue(e.message); }
});
export const deleteData = createAsyncThunk('inquiresIsiNama/delete', async (ids, { rejectWithValue }) => {
    try { return await inquiresIsiNamaApi.delete(ids); } catch (e) { return rejectWithValue(e.message); }
});
