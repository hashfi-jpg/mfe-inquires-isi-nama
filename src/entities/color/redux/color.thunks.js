import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../../api/axiosInstance';
import { revoQueryParams } from '@revoapp/revoapp';

export const getData = createAsyncThunk('color/fetchColors', async (params, { rejectWithValue }) => {
    try {
        const queryParams = revoQueryParams(params);

        const response = await axiosInstance.get(`msf_master_product/Color?${queryParams.toString()}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching colors:', error);
        return rejectWithValue(error.response?.data || 'Failed to fetch data');
    }
});

export const deleteSelectedData = createAsyncThunk('color/deleteColor', async (data, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.delete('msf_master_product/Color', { data });
        return response.data;
    } catch (error) {
        console.error('Error deleting colors:', error);
        return rejectWithValue(error.response?.data);
    }
});

export const addData = createAsyncThunk('color/addColor', async (data, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.post('msf_master_product/Color', data);
        return response.data;
    } catch (error) {
        console.error('Error adding color:', error);
        return rejectWithValue(error.response?.data);
    }
});

export const updateData = createAsyncThunk('color/updateColor', async ({ id, data }, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.put(`msf_master_product/Color/${id}`, data);
        return response.data;
    } catch (error) {
        console.error('Error updating color:', error);
        return rejectWithValue(error.response);
    }
});

export const getAllData = createAsyncThunk('color/getAllData', async (_, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.get('msf_master_product/Color/GetAll');
        return response.data;
    } catch (error) {
        console.error('Error fetching all colors:', error);
        return rejectWithValue(error.response?.data || 'Failed to fetch all data');
    }
});

export const uploadDataBE = createAsyncThunk('color/uploadDataBE', async (data, { rejectWithValue }) => {
    try {
        const response = await axiosInstance.post('msf_master_product/Color/Upload', data);
        return response.data;
    } catch (error) {
        return rejectWithValue(error.response);
    }
});