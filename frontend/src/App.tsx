import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import JobPage from "./pages/JobPage";
import CustomersPage from "./pages/CustomersPage";
import ProductsPage from "./pages/ProductsPage";
import LoginPage  from "./pages/LoginPage";

export default function App() {
  // TODO: Burayı gerçek kullanıcıdan dolduracaksın
  const isAdmin = true;

  return (
    <Router>
      <Routes>
        {/* Ana sayfayı dashboard'a yönlendir */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/jobs" element={<JobPage isAdmin={isAdmin} />} />
        <Route path="/customers" element={<CustomersPage isAdmin={isAdmin} />} />
        <Route path="/products" element={<ProductsPage isAdmin={isAdmin} />} />
      </Routes>
    </Router>
  );
}
