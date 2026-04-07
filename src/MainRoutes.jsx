import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';

const InquiresIsiNamaRoutes = React.lazy(() => import('./entities/inquires-isi-nama'));

import DemoMainRoutes from './entities/demo';
import ColorMainRoutes from './entities/color';
const DivisionRoutes = React.lazy(() => import('./entities/division'));

const MainContent = () => {
    return (
        <Routes>
            {/* menu menggunakan new form / beda url dengan landingnya menggunakan tambahan /* */}
            {/* // JANGAN HAPUS KOMEN INI (untuk generate entity) */}
            <Route path="/inquires-isi-nama/*" element={<InquiresIsiNamaRoutes />} />
            <Route path="/demo/*" element={<DemoMainRoutes />} />
            <Route path="/division/*" element={<DivisionRoutes />} />

            {/* Tidak menggunakan * karena hanya 1 url saja */}
            <Route path="/color/" element={<ColorMainRoutes />} />
        </Routes>
    );
};

const MainRoutes = () => {
    return (
        <Provider store={store}>
            <MainContent />
        </Provider>
    );
};

export default MainRoutes;
