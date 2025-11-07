import React from "react";
import { Nav } from "react-bootstrap";
import { LinkContainer } from "react-router-bootstrap";
import { useAuth } from "../hooks/useAuth";

import {
  HouseDoorFill,
  BoxSeam,
  Truck,
  Database,
  PeopleFill,
  PersonPlusFill,
  BoxArrowRight,
} from "react-bootstrap-icons";

function SidebarComponent() {
  const { user, logout } = useAuth();
  
  return (
    <div className="sidebar">
      <h3 className="mb-4">Salkım Metal Kaplama</h3>

      <Nav className="flex-column">
        <LinkContainer to="/dashboard">
          <Nav.Link>
            <HouseDoorFill className="me-2" /> Ana Panel
          </Nav.Link>
        </LinkContainer>

        <div className="sidebar-heading">İş Yönetimi</div>
        <LinkContainer to="/jobs/new">
          <Nav.Link>
            <BoxSeam className="me-2" /> Yeni İş Girişi
          </Nav.Link>
        </LinkContainer>
        <LinkContainer to="/jobs">
          <Nav.Link>
            <BoxSeam className="me-2" /> İş Listesi
          </Nav.Link>
        </LinkContainer>

        <div className="sidebar-heading">Sevkiyat Yönetimi</div>
        <LinkContainer to="/shipments/new">
          <Nav.Link>
            <Truck className="me-2" /> Yeni Sevkiyat
          </Nav.Link>
        </LinkContainer>
        <LinkContainer to="/shipments">
          <Nav.Link>
            <Truck className="me-2" /> Sevkiyat Listesi
          </Nav.Link>
        </LinkContainer>
        {user?.role === "admin" && (
          <React.Fragment>
            <div className="sidebar-heading">Ana Veri Yönetimi</div>
            <LinkContainer to="/customers">
              <Nav.Link>
                <PeopleFill className="me-2" /> Müşteriler
              </Nav.Link>
            </LinkContainer>
            <LinkContainer to="/product-types">
              <Nav.Link>
                <Database className="me-2" /> Ürün Tipleri
              </Nav.Link>
            </LinkContainer>
            <LinkContainer to="/colors">
              <Nav.Link>
                <Database className="me-2" /> Renkler
              </Nav.Link>
            </LinkContainer>

            <div className="sidebar-heading">Sistem Yönetimi</div>
            <LinkContainer to="/users">
              <Nav.Link>
                <PersonPlusFill className="me-2" /> Kullanıcılar
              </Nav.Link>
            </LinkContainer>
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
