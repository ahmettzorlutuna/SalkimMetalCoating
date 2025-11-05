import { Routes, Route } from "react-router-dom";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRouteComponent.jsx";

import Layout from "./components/LayoutComponent.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import Dashboard from "./pages/DashboardPage.jsx";
// Users Pages
import NewJobPage from './pages/NewJobPage';
import JobsListPage from './pages/JobsListPage';
import NewShipmentPage from './pages/NewShipmentPage';
import ShipmentsListPage from './pages/ShipmentsListPage';
// Admin Sayfaları
import CustomersPage from './pages/CustomersPage';
import ProductTypesPage from './pages/ProductTypesPage';
import ColorsPage from './pages/ColorsPage';
import UsersPage from './pages/UsersPage';


function App() {
return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs/new" element={<NewJobPage />} />
          <Route path="/jobs" element={<JobsListPage />} />
          <Route path="/shipments/new" element={<NewShipmentPage />} />
          <Route path="/shipments" element={<ShipmentsListPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/product-types" element={<ProductTypesPage />} />
          <Route path="/colors" element={<ColorsPage />} />
          <Route path="/users" element={<UsersPage />} />
        </Route>
      </Route>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LoginPage />} />
      </Route>
      
    </Routes>
  );
}

export default App;