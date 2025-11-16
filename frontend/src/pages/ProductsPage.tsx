// src/pages/ProductsPage.tsx
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import "./css/JobPage.css";

type ProductsPageProps = {
  isAdmin: boolean;
};

type Product = {
  id: number;
  ad: string;
  fiyat: number;
};

export default function ProductsPage({ isAdmin }: ProductsPageProps) {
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

  const [products, setProducts] = useState<Product[]>([
    { id: 1, ad: "Ürün A", fiyat: 100 },
    { id: 2, ad: "Ürün B", fiyat: 150 },
    { id: 3, ad: "Ürün C", fiyat: 200 },
  ]);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [newProduct, setNewProduct] = useState({
    ad: "",
    fiyat: 0,
  });

  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const allSelected =
    products.length > 0 && selectedIds.length === products.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddProduct = () => {
    if (!newProduct.ad) return;

    const newId =
      products.length > 0
        ? Math.max(...products.map((p) => p.id)) + 1
        : 1;

    setProducts([...products, { id: newId, ...newProduct }]);

    setNewProduct({ ad: "", fiyat: 0 });
    setShowAddModal(false);
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setProducts(products.filter((p) => !selectedIds.includes(p.id)));
    setSelectedIds([]);
  };

  const handleOpenEditFromSelection = () => {
    if (selectedIds.length !== 1) return;
    const id = selectedIds[0];
    const product = products.find((p) => p.id === id);
    if (!product) return;
    setEditProduct({ ...product });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editProduct) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === editProduct.id ? editProduct : p))
    );
    setShowEditModal(false);
    setEditProduct(null);
  };

  const filteredProducts = products.filter((p) => {
    const term = search.toLowerCase();
    if (!term) return true;
    return p.ad.toLowerCase().includes(term);
  });

  const anyModalOpen = showAddModal || showEditModal;

  return (
    <div className="d-flex vh-100 job-page-container">
      <Sidebar />

      <div className="main-content p-5">
        {/* Üst başlık + aksiyonlar */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Ürünler</h2>

          <div className="d-flex gap-2">
            <button
              className="btn btn-primary"
              onClick={() => setShowAddModal(true)}
            >
              Ürün Ekle
            </button>
            <button
              className="btn btn-warning"
              disabled={selectedIds.length !== 1}
              onClick={handleOpenEditFromSelection}
            >
              Ürün Güncelle
            </button>
            <button
              className="btn btn-danger"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
            >
              Seçili Ürün(leri) Sil
            </button>
          </div>
        </div>

        {/* Arama */}
        <div className="mb-3" style={{ maxWidth: 320 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Ürün adı ara..."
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
                <th>Ürün Adı</th>
                <th>Fiyat (₺)</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p, index) => {
                const selected = selectedIds.includes(p.id);
                return (
                  <tr
                    key={p.id}
                    onClick={() => toggleSelectOne(p.id)}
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
                        onChange={() => toggleSelectOne(p.id)}
                      />
                    </td>
                    <td>{index + 1}</td>
                    <td>{p.ad}</td>
                    <td>{p.fiyat.toFixed(2)}</td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: 16 }}>
                    Kriterlere uygun ürün bulunamadı.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 fw-bold">
          Toplam Ürün: {products.length} | Filtrelenen:{" "}
          {filteredProducts.length}
        </div>
      </div>

      {/* OVERLAY */}
      {anyModalOpen && (
        <div
          className="popup-overlay"
          onClick={() => {
            setShowAddModal(false);
            setShowEditModal(false);
            setEditProduct(null);
          }}
        />
      )}

      {/* ÜRÜN EKLE POPUP */}
      {showAddModal && (
        <div
          className="popup-card card p-4"
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 480,
            maxWidth: "95%",
            zIndex: 1100,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Ürün Ekle</h4>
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
              <label className="form-label">Ürün Adı</label>
              <input
                type="text"
                className="form-control"
                value={newProduct.ad}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, ad: e.target.value })
                }
                placeholder="Örn: Çelik Kaplama A"
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Fiyat (₺)</label>
              <input
                type="number"
                className="form-control"
                value={newProduct.fiyat}
                min={0}
                step={0.01}
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    fiyat: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="mt-3 text-end">
              <button
                className="btn btn-secondary me-2"
                onClick={() => setShowAddModal(false)}
              >
                İptal
              </button>
              <button className="btn btn-primary" onClick={handleAddProduct}>
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ÜRÜN DÜZENLE POPUP */}
      {showEditModal && editProduct && (
        <div
          className="popup-card card p-4"
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 480,
            maxWidth: "95%",
            zIndex: 1200,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Ürün Güncelle</h4>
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
                setEditProduct(null);
              }}
            >
              ✕
            </button>
          </div>

          <div>
            <div className="mb-3">
              <label className="form-label">Ürün Adı</label>
              <input
                type="text"
                className="form-control"
                value={editProduct.ad}
                onChange={(e) =>
                  setEditProduct({ ...editProduct, ad: e.target.value })
                }
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Fiyat (₺)</label>
              <input
                type="number"
                className="form-control"
                value={editProduct.fiyat}
                min={0}
                step={0.01}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    fiyat: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="mt-3 text-end">
              <button
                className="btn btn-secondary me-2"
                onClick={() => {
                  setShowEditModal(false);
                  setEditProduct(null);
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
