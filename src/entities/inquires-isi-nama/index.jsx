import React, { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
const LandingInquiresIsiNama = lazy(() => import('./pages/LandingInquiresIsiNama'));
const InquiresIsiNamaRoutes = () => (
  <Routes>
    <Route path="/" element={<LandingInquiresIsiNama />} />
  </Routes>
);
export default InquiresIsiNamaRoutes;
