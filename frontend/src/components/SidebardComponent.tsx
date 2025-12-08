import React from "react";
import { Nav } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

import {
  HouseDoorFill,
  BoxSeam,
  Truck,
  Database,
  PeopleFill,
  PersonPlusFill,
  BoxArrowRight,
  Diagram3,
} from "react-bootstrap-icons";

function SidebarComponent() {
  const { user, logout } = useAuth();

  return (
    <div className="sidebar">
      <h3 className="mb-4">Salkım Metal Kaplama</h3>

      <Nav className="flex-column">
        <NavLink to="/dashboard" className="nav-link">
          <HouseDoorFill className="me-2" /> Ana Panel
        </NavLink>

        <div className="sidebar-heading">İş Yönetimi</div>
        <NavLink to="/orders" className="nav-link">
          <BoxSeam className="me-2" /> Yeni İş Girişi
        </NavLink>
        <NavLink to="/jobs" className="nav-link">
          <BoxSeam className="me-2" /> İş Listesi
        </NavLink>

        <div className="sidebar-heading">Sevkiyat Yönetimi</div>
        <NavLink to="/shipments/new" className="nav-link">
          <Truck className="me-2" /> Yeni Sevkiyat
        </NavLink>
        <NavLink to="/shipments" className="nav-link">
          <Truck className="me-2" /> Sevkiyat Listesi
        </NavLink>
        {user?.role === "admin" && (
          <React.Fragment>
            <div className="sidebar-heading">🔧 Admin Panel</div>
            <NavLink to="/customers" className="nav-link">
              <PeopleFill className="me-2" /> Müşteriler
            </NavLink>
            <NavLink to="/coatings" className="nav-link">
              <Database className="me-2" /> Kaplama Türleri
            </NavLink>
            <NavLink to="/users" className="nav-link">
              <PersonPlusFill className="me-2" /> Kullanıcılar
            </NavLink>
            <NavLink to="/departments" className="nav-link">
              <Diagram3 className="me-2" /> Bölümler
            </NavLink>
          </React.Fragment>
        )}

        <Nav.Link onClick={logout} className="mt-auto">
          <BoxArrowRight className="me-2" /> Çıkış Yap ({user?.username})
        </Nav.Link>
      </Nav>
    </div>
  );
}

export default SidebarComponent;
