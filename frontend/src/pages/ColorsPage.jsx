import { useState, useEffect } from "react";
import api from "../api/api.js";

import {
  Card,
  Button,
  Table,
  Alert,
  Spinner,
  Modal,
  Form,
} from "react-bootstrap";

function ColorsPage() {
  // --- State (Hafıza) Tanımlamaları ---
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [editingData, setEditingData] = useState(null);

  const [formData, setFormData] = useState({ name: "", code: "" });
  const [formError, setFormError] = useState(null);

  // --- Fonksiyonlar (Veri Çekme) ---
  const fetchColors = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/colors");
      setColors(response.data);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Renkler yüklenirken bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColors();
  }, []);

  // --- Fonksiyonlar (Modal Kontrolleri) ---

  const handleShowCreateModal = () => {
    setEditingData(null);
    setFormData({ name: "", code: "" });
    setFormError(null);
    setShowModal(true);
  };

  const handleShowEditModal = (color) => {
    setEditingData(color);
    setFormData({ name: color.name, code: color.code });
    setFormError(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingData(null);
  };

  // --- Fonksiyonlar (CRUD İşlemleri) ---

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    try {
      if (editingData) {
        await api.put(`/colors/${editingData.id}`, formData);
      } else {
        await api.post("/colors", formData);
      }
      fetchColors();
      handleCloseModal();
    } catch (err) {
      setFormError(err.response?.data?.message || "Bir hata oluştu.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bu rengi silmek istediğinizden emin misiniz?")) {
      try {
        await api.delete(`/colors/${id}`);
        fetchColors();
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Silme işlemi sırasında bir hata oluştu."
        );
      }
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner />
      </div>
    );

  return (
    <>
      <Card>
        <Card.Header
          as="h4"
          className="d-flex justify-content-between align-items-center"
        >
          Renk Yönetimi
          <Button variant="primary" onClick={handleShowCreateModal}>
            + Yeni Renk Ekle
          </Button>
        </Card.Header>
        <Card.Body>
          {error && (
            <Alert variant="danger" onClose={() => setError(null)} dismissible>
              {error}
            </Alert>
          )}

          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>#ID</th>
                <th>Renk Adı</th>
                <th>Renk Kodu</th>
                <th>Ekleyen Kullanıcı</th>
                <th>Eylemler</th>
              </tr>
            </thead>
            <tbody>
              {colors.map((color) => (
                <tr key={color.id}>
                  <td>{color.id}</td>
                  <td>{color.name}</td>
                  <td>{color.code}</td>
                  <td>{color.creator?.username}</td>
                  <td>
                    <Button
                      variant="warning"
                      size="sm"
                      className="me-2"
                      onClick={() => handleShowEditModal(color)}
                    >
                      Düzenle
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(color.id)}
                    >
                      Sil
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {colors.length === 0 && !loading && (
            <p className="text-center">Henüz renk eklenmemiş.</p>
          )}
        </Card.Body>
      </Card>
      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingData ? "Rengi Düzenle" : "Yeni Renk Ekle"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Group className="mb-3">
                <Form.Label>Renk Adı (*Zorunlu)</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Örn: Mat Altın"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </Form.Group>
              <Form.Label>Renk Kodu (*Zorunlu)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Örn: RAL01 veya MA-01"
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                required
              />
            </Form.Group>

            {formError && <Alert variant="danger">{formError}</Alert>}

            <hr />
            <div className="text-end">
              <Button
                variant="secondary"
                onClick={handleCloseModal}
                className="me-2"
              >
                İptal
              </Button>
              <Button variant="primary" type="submit">
                {editingData ? "Değişiklikleri Kaydet" : "Kaydet"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default ColorsPage;
