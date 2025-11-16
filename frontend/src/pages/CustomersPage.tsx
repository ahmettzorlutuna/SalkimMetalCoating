// src/pages/CustomersPage.tsx
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import "./css/JobPage.css"; // Zaten var, JobPage ile aynı UI

type CustomersPageProps = {
  isAdmin: boolean;
};

type Customer = {
  id: number;
  ad: string;
  firma: string;
  telefon: string;
  email: string;
  aciklama?: string;
  iletisimBilgisi?: string;
};

export default function CustomersPage({ isAdmin }: CustomersPageProps) {
  if (!isAdmin) {
    return (
      <div className="d-flex vh-100 job-page-container">
        <Sidebar />
        <div className="main-content p-5 d-flex align-items-center">
          <h2>Bu sayfaya erişim yetkiniz yok.</h2>
        </div>
      </div>
    );
  }

  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: 1,
      ad: "Ahmet Yılmaz",
      firma: "Yılmaz Metal",
      telefon: "0532 111 22 33",
      email: "ahmet@yilmazmetal.com",
      aciklama: "Uzun süreli müşteri",
      iletisimBilgisi: "Genelde telefonla ulaşılır.",
    },
    {
      id: 2,
      ad: "Mehmet Kara",
      firma: "Kara Otomotiv",
      telefon: "0533 444 55 66",
      email: "mehmet@karaoto.com",
      aciklama: "Aylık düzenli iş verir.",
      iletisimBilgisi: "E-posta tercih ediyor.",
    },
    {
      id: 3,
      ad: "Ayşe Demir",
      firma: "Demir Aksesuar",
      telefon: "0535 777 88 99",
      email: "ayse@demiraksesuar.com",
      aciklama: "Yeni müşteri",
      iletisimBilgisi: "Önce WhatsApp, sonra telefon.",
    },
  ]);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [newCustomer, setNewCustomer] = useState({
    ad: "",
    firma: "",
    telefon: "",
    email: "",
    aciklama: "",
    iletisimBilgisi: "",
  });

  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);

  const allSelected =
    customers.length > 0 && selectedIds.length === customers.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(customers.map((c) => c.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddCustomer = () => {
    if (!newCustomer.ad || !newCustomer.firma) return;

    const newId =
      customers.length > 0
        ? Math.max(...customers.map((c) => c.id)) + 1
        : 1;

    setCustomers([...customers, { id: newId, ...newCustomer }]);

    setNewCustomer({
      ad: "",
      firma: "",
      telefon: "",
      email: "",
      aciklama: "",
      iletisimBilgisi: "",
    });
    setShowAddModal(false);
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setCustomers(customers.filter((c) => !selectedIds.includes(c.id)));
    setSelectedIds([]);
  };

  const handleOpenEditFromSelection = () => {
    if (selectedIds.length !== 1) return;
    const id = selectedIds[0];
    const customer = customers.find((c) => c.id === id);
    if (!customer) return;
    setEditCustomer({ ...customer });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editCustomer) return;

    setCustomers((prev) =>
      prev.map((c) => (c.id === editCustomer.id ? editCustomer : c))
    );
    setShowEditModal(false);
    setEditCustomer(null);
  };

  const filteredCustomers = customers.filter((c) => {
    const term = search.toLowerCase();
    if (!term) return true;
    return (
      c.ad.toLowerCase().includes(term) ||
      c.firma.toLowerCase().includes(term) ||
      c.telefon.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term)
    );
  });

  const anyModalOpen = showAddModal || showEditModal;

  return (
    <div className="d-flex vh-100 job-page-container">
      <Sidebar />

      <div className="main-content p-5">
        {/* Üst başlık + aksiyon butonları */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Müşteriler</h2>

          <div className="d-flex gap-2">
            <button
              className="btn btn-primary"
              onClick={() => setShowAddModal(true)}
            >
              Müşteri Ekle
            </button>
            <button
              className="btn btn-warning"
              disabled={selectedIds.length !== 1}
              onClick={handleOpenEditFromSelection}
            >
              Müşteri Güncelle
            </button>
            <button
              className="btn btn-danger"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
            >
              Seçili Müşteri(leri) Sil
            </button>
          </div>
        </div>

        {/* Arama */}
        <div className="mb-3" style={{ maxWidth: 420 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Müşteri adı, firma, telefon veya e-posta ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Tablo */}
        <div style={{ maxHeight: "70vh", overflowY: "auto" }}>
          <table className="job-table mb-0">
            <thead>
              <tr>
                <th style={{ width: 40 }}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>#</th>
                <th>Ad Soyad</th>
                <th>Firma</th>
                <th>Telefon</th>
                <th>E-posta</th>
                <th>Açıklama</th>
                <th>İletişim Bilgisi</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((c, index) => {
                const selected = selectedIds.includes(c.id);
                return (
                  <tr
                    key={c.id}
                    onClick={() => toggleSelectOne(c.id)}
                    style={{
                      cursor: "pointer",
                      backgroundColor: selected
                        ? "rgba(80,160,255,0.15)"
                        : "transparent",
                    }}
                  >
                    <td onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSelectOne(c.id)}
                      />
                    </td>
                    <td>{index + 1}</td>
                    <td>{c.ad}</td>
                    <td>{c.firma}</td>
                    <td>{c.telefon}</td>
                    <td>{c.email}</td>
                    <td>{c.aciklama || "-"}</td>
                    <td>{c.iletisimBilgisi || "-"}</td>
                  </tr>
                );
              })}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: 16 }}>
                    Kriterlere uygun müşteri bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 fw-bold">
          Toplam Müşteri: {customers.length} | Filtrelenen:{" "}
          {filteredCustomers.length}
        </div>
      </div>

      {/* OVERLAY */}
      {anyModalOpen && (
        <div
          className="popup-overlay"
          onClick={() => {
            setShowAddModal(false);
            setShowEditModal(false);
            setEditCustomer(null);
          }}
        />
      )}

      {/* MÜŞTERİ EKLE POPUP */}
      {showAddModal && (
        <div
          className="popup-card card p-4"
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 520,
            maxWidth: "95%",
            zIndex: 1100,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Müşteri Ekle</h4>
            <button
              style={{
                background: "none",
                border: "none",
                fontSize: "1.6rem",
                color: "#ff4d4d",
                cursor: "pointer",
              }}
              onClick={() => setShowAddModal(false)}
            >
              ✕
            </button>
          </div>

          <div>
            <div className="mb-3">
              <label className="form-label">Ad Soyad</label>
              <input
                type="text"
                className="form-control border border-dark"
                value={newCustomer.ad}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, ad: e.target.value })
                }
                placeholder="Örn: Ahmet Yılmaz"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Firma</label>
              <input
                type="text"
                className="form-control border border-dark"
                value={newCustomer.firma}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, firma: e.target.value })
                }
                placeholder="Örn: Yılmaz Metal"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Telefon</label>
              <input
                type="tel"
                className="form-control border border-dark"
                value={newCustomer.telefon}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, telefon: e.target.value })
                }
                placeholder="Örn: 0532 000 00 00"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">E-posta</label>
              <input
                type="email"
                className="form-control border border-dark"
                value={newCustomer.email}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, email: e.target.value })
                }
                placeholder="Örn: mail@firma.com"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Açıklama</label>
              <textarea
                className="form-control border border-dark"
                rows={2}
                value={newCustomer.aciklama}
                onChange={(e) =>
                  setNewCustomer({ ...newCustomer, aciklama: e.target.value })
                }
                placeholder="Örn : Nakit ödemeyi tercih ediyor."
              />
            </div>

            <div className="mb-3">
              <label className="form-label">İletişim Bilgisi</label>
              <textarea
                className="form-control border border-dark"
                rows={2}
                value={newCustomer.iletisimBilgisi}
                onChange={(e) =>
                  setNewCustomer({
                    ...newCustomer,
                    iletisimBilgisi: e.target.value,
                  })
                }
                placeholder="Örn: İkitelli / İstanbul"
              />
            </div>

            <div className="mt-3 text-end">
              <button
                className="btn btn-secondary me-2"
                onClick={() => setShowAddModal(false)}
              >
                İptal
              </button>
              <button className="btn btn-primary" onClick={handleAddCustomer}>
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MÜŞTERİ DÜZENLE POPUP */}
      {showEditModal && editCustomer && (
        <div
          className="popup-card card p-4"
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 520,
            maxWidth: "95%",
            zIndex: 1200,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Müşteri Güncelle</h4>
            <button
              style={{
                background: "none",
                border: "none",
                fontSize: "1.6rem",
                color: "#ff4d4d",
                cursor: "pointer",
              }}
              onClick={() => {
                setShowEditModal(false);
                setEditCustomer(null);
              }}
            >
              ✕
            </button>
          </div>

          <div>
            <div className="mb-3">
              <label className="form-label">Ad Soyad</label>
              <input
                type="text"
                className="form-control"
                value={editCustomer.ad}
                onChange={(e) =>
                  setEditCustomer({ ...editCustomer, ad: e.target.value })
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Firma</label>
              <input
                type="text"
                className="form-control"
                value={editCustomer.firma}
                onChange={(e) =>
                  setEditCustomer({ ...editCustomer, firma: e.target.value })
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Telefon</label>
              <input
                type="tel"
                className="form-control"
                value={editCustomer.telefon}
                onChange={(e) =>
                  setEditCustomer({
                    ...editCustomer,
                    telefon: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">E-posta</label>
              <input
                type="email"
                className="form-control"
                value={editCustomer.email}
                onChange={(e) =>
                  setEditCustomer({
                    ...editCustomer,
                    email: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Açıklama</label>
              <textarea
                className="form-control"
                rows={2}
                value={editCustomer.aciklama || ""}
                onChange={(e) =>
                  setEditCustomer({
                    ...editCustomer,
                    aciklama: e.target.value,
                  })
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">İletişim Bilgisi</label>
              <textarea
                className="form-control"
                rows={2}
                value={editCustomer.iletisimBilgisi || ""}
                onChange={(e) =>
                  setEditCustomer({
                    ...editCustomer,
                    iletisimBilgisi: e.target.value,
                  })
                }
              />
            </div>

            <div className="mt-3 text-end">
              <button
                className="btn btn-secondary me-2"
                onClick={() => {
                  setShowEditModal(false);
                  setEditCustomer(null);
                }}
              >
                İptal
              </button>
              <button className="btn btn-primary" onClick={handleSaveEdit}>
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
