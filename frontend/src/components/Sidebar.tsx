// src/components/Sidebar.tsx
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import {
  HouseDoor,
  BoxArrowRight,
  MoonStars,
  Sun,
  Briefcase,
  People,
  BoxSeam,
  ChevronDoubleLeft,
  ChevronDoubleRight,
  Gear
} from "react-bootstrap-icons";
import { useTheme } from "../context/ThemeContext";
import "../pages/css/Global.css";

type SidebarProps = {
  onLogout?: () => void;
};

type MenuItem = {
  label: string;
  icon: typeof HouseDoor;
  path: string;
};

export default function Sidebar({ onLogout }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  // ------------------- KAPALI / AÇIK DURUMU (PERSIST) -------------------
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebarCollapsed", String(next));
      return next;
    });
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("isLoggedIn");
      navigate("/");
    }
  };

  const menu: MenuItem[] = [
    { label: "Dashboard", icon: HouseDoor, path: "/dashboard" },
    { label: "İş Girişi", icon: Briefcase, path: "/jobs" },
    { label: "Müşteriler", icon: People, path: "/customers" },
    { label: "Ürünler", icon: BoxSeam, path: "/products" },
    { label: "Ayarlar", icon: Gear, path: "/settings" },
  ];

  return (
    <aside className={`sidebar-container ${collapsed ? "collapsed" : ""}`}>
      {/* HEADER */}
      <div className="sidebar-header">
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={toggleCollapsed}
        >
          {collapsed ? (
            <ChevronDoubleRight size={20} />
          ) : (
            <ChevronDoubleLeft size={20} />
          )}
        </button>

        {/* KAPALIYKEN LOGO GÖRÜNMEZ */}
        {!collapsed && (
          <img
            src={logo}
            alt="Logo"
            className="sidebar-logo"
            style={{ filter: theme === "light" ? "invert(1)" : "invert(0)" }}
          />
        )}
      </div>

      {/* MENU */}
      <ul className="sidebar-nav">
        {menu.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;

          return (
            <li key={item.path}>
              <button
                type="button"
                className={`sidebar-item ${active ? "active" : ""}`}
                onClick={() => navigate(item.path)} // sidebar state değişmiyor
              >
                <Icon className="sidebar-icon" />
                <span className="sidebar-label">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* FOOTER */}
      <div className="sidebar-footer">
        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-item sidebar-logout"
        >
          <BoxArrowRight className="sidebar-icon" />
          <span className="sidebar-label">Çıkış Yap</span>
        </button>

        <button
          type="button"
          className="theme-btn"
          onClick={toggleTheme}
          style={{ color: theme === "dark" ? "#fff" : "#1c1c1c" }}
        >
          {theme === "dark" ? <Sun /> : <MoonStars />}
        </button>
      </div>
    </aside>
  );
}
