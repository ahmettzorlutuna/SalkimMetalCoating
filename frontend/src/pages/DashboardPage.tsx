// src/pages/DashboardPage.tsx
import { People, BarChart, Bell, GearFill } from "react-bootstrap-icons";
import Sidebar from "../components/Sidebar";
import "./css/DashboardPage.css";

export default function DashboardPage() {
  const cards = [
    { title: "KART 1", icon: People, value: 3 },
    { title: "KART 2", icon: Bell, value: 1 },
    { title: "KART 3", icon: BarChart, value: "1%" },
    { title: "KART 4", icon: GearFill, value: "TEST" },
  ];

  return (
    <div className="d-flex vh-100">
      {/* ORTAK SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="main-content p-5">
        <h2>Hoşgeldin 👋</h2>

        <div className="row g-4 mt-3">
          {cards.map((card, index) => {
            const Icon = card.icon;

            return (
              <div key={index} className="col-md-6 col-xl-3">
                <div className="dashboard-card p-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5>{card.title}</h5>
                    <Icon />
                  </div>
                  <h3>{card.value}</h3>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
