import { Routes, Route } from "react-router-dom";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRouteComponent";

import Layout from "./components/LayoutComponent";

import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/DashboardPage";
import OrdersListPage from './pages/OrdersListPage';
import OrderEntryPage from './pages/OrderEntryPage';
import JobsListPage from './pages/JobsListPage';
import NewShipmentPage from './pages/NewShipmentPage';
import ShipmentsListPage from './pages/ShipmentsListPage';
import CustomersPage from './pages/CustomersPage';
import CoatingsPage from './pages/CoatingsPage';
import UsersPage from './pages/UsersPage';
import DepartmentsPage from './pages/DepartmentsPage';

function App() {
  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs/new" element={<OrdersListPage />} />
          <Route path="/orders" element={<OrdersListPage />} />
          <Route path="/orders/new" element={<OrderEntryPage />} />
          <Route path="/orders/:id" element={<OrderEntryPage />} />
          <Route path="/jobs" element={<JobsListPage />} />
          <Route path="/shipments/new" element={<NewShipmentPage />} />
          <Route path="/shipments" element={<ShipmentsListPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/coatings" element={<CoatingsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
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
