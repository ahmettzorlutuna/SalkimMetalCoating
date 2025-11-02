import { Routes, Route } from "react-router-dom";

import LoginPage from "./pages/LoginPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";

import { Container } from "react-bootstrap";

function App(){
    return (
        <Container className="mt-4">
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/" element={<LoginPage />} />
            </Routes>
        </Container>
    )
}

export default App