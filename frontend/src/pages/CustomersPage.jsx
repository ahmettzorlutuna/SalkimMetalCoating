// src/pages/CustomersPage.jsx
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

function CustomersPage() {
  // --- State (Hafıza) Tanımlamaları ---
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- YENİ Modal State'leri ---
  // Modal (açılır pencere) görünüyor mu? (Başlangıç: hayır)
  const [showModal, setShowModal] = useState(false);

  // "Düzenlenmekte" olan müşteri objesi.
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Form verilerini tutan state (hem Yeni hem Düzenleme için)
  const [formData, setFormData] = useState({ name: "", contact_info: "" });
  const [formError, setFormError] = useState(null);

  // --- Fonksiyonlar (Veri Çekme) ---
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/customers");

      setCustomers(response.data);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Müşteriler yüklenirken bir hata oluştu."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // --- Fonksiyonlar (Modal Kontrolleri) ---
  const handleShowCreateModal = () => {
    setEditingCustomer(null);
    setFormData({ name: "", contact_info: "" });
    setFormError(null);
    setShowModal(true);
  };

  // Tablodaki "Düzenle" butonuna basılınca
  const handleShowEditModal = (customer) => {
    setEditingCustomer(customer);
    setFormData({ name: customer.name, contact_info: customer.contact_info });
    setFormError(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCustomer(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    try {
      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, formData);
      } else {
        await api.post("/customers", formData);
      }

      fetchCustomers();
      handleCloseModal();
    } catch (err) {
      setFormError(err.response?.data?.message || "Bir hata oluştu.");
    }
  };
  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Bu müşteriyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
      )
    ) {
      try {
        // 'DELETE /api/customers/:id'
        await api.delete(`/customers/${id}`);
        fetchCustomers(); // Listeyi yenile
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
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <>
      {" "}
      <Card>
        <Card.Header
          as="h4"
          className="d-flex justify-content-between align-items-center"
        >
          Müşteri Yönetimi
          <Button variant="primary" onClick={handleShowCreateModal}>
            + Yeni Müşteri Ekle
          </Button>
        </Card.Header>
        <Card.Body>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>#ID</th>
                <th>Müşteri Adı</th>
                <th>İletişim Bilgisi</th>
                <th>Ekleyen Kullanıcı</th>
                <th>Eylemler</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => (
                <tr key={cust.id}>
                  <td>{cust.id}</td>
                  <td>{cust.name}</td>
                  <td>{cust.contact_info}</td>
                  <td>{cust.creator?.username}</td>
                  <td>
                    <Button
                      variant="warning"
                      size="sm"
                      className="me-2"
                      onClick={() => handleShowEditModal(cust)}
                    >
                      Düzenle
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(cust.id)}
                    >
                      Sil
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {customers.length === 0 && (
            <p className="text-center">Henüz müşteri eklenmemiş.</p>
          )}
        </Card.Body>
      </Card>
      {/* --- EKLE / DÜZENLE MODAL'I (AÇILIR PENCERE) --- */}
      {/* Bu component, 'showModal' true olana kadar görünmez */}
      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCustomer ? "Müşteriyi Düzenle" : "Yeni Müşteri Ekle"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Müşteri Adı (*Zorunlu)</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>İletişim/Adres Bilgisi</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.contact_info}
                onChange={(e) =>
                  setFormData({ ...formData, contact_info: e.target.value })
                }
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
                {editingCustomer ? "Değişiklikleri Kaydet" : "Müşteriyi Kaydet"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default CustomersPage;
