import { useState, useEffect } from 'react';
import api from '../api/api.js';

import { 
  Card, Button, Table, Alert, Spinner, 
  Modal, Form 
} from 'react-bootstrap';

function ProductTypesPage() {

  // --- State (Hafıza) Tanımlamaları ---
  const [productTypes, setProductTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false); 
  const [editingData, setEditingData] = useState(null); // Düzenlenen veri ('null' ise 'Yeni Ekle')

  // Form state'i (ProductType için 'name' ve 'description' yeterli)
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState(null);


  // --- Fonksiyonlar (Veri Çekme) ---
  const fetchProductTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/product-types');
      setProductTypes(response.data);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Ürün tipleri yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductTypes();
  }, []);

  // --- Fonksiyonlar (Modal Kontrolleri) ---

  const handleShowCreateModal = () => {
    setEditingData(null); 
    setFormData({ name: '', description: '' }); // Formu boşalt
    setFormError(null);
    setShowModal(true); 
  };

  const handleShowEditModal = (productType) => {
    setEditingData(productType); 
    setFormData({ name: productType.name, description: productType.description }); // Formu doldur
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
        // --- UPDATE (GÜNCELLEME) ---
        await api.put(`/product-types/${editingData.id}`, formData);
      } else {
        // --- CREATE (YENİ EKLEME) ---
        await api.post('/product-types', formData);
      }
      fetchProductTypes();
      handleCloseModal();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Bir hata oluştu.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bu ürün tipini silmek istediğinizden emin misiniz?')) {
      try {
        await api.delete(`/product-types/${id}`);
        fetchProductTypes();
      } catch (err) {
        setError(err.response?.data?.message || 'Silme işlemi sırasında bir hata oluştu.');
      }
    }
  };

  if (loading) return <div className="text-center mt-5"><Spinner /></div>;

  return (
    <>
      <Card>
        <Card.Header as="h4" className="d-flex justify-content-between align-items-center">
          Ürün Tipi Yönetimi
          <Button variant="primary" onClick={handleShowCreateModal}>
            + Yeni Ürün Tipi Ekle
          </Button>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>#ID</th>
                <th>Ürün Adı</th>
                <th>Açıklama</th>
                <th>Ekleyen Kullanıcı</th>
                <th>Eylemler</th>
              </tr>
            </thead>
            <tbody>
              {productTypes.map((pt) => (
                <tr key={pt.id}>
                  <td>{pt.id}</td>
                  <td>{pt.name}</td>
                  <td>{pt.description}</td>
                  <td>{pt.creator?.username}</td>
                  <td>
                    <Button 
                      variant="warning" 
                      size="sm" 
                      className="me-2"
                      onClick={() => handleShowEditModal(pt)}
                    >
                      Düzenle
                    </Button>
                    <Button 
                      variant="danger" 
                      size="sm"
                      onClick={() => handleDelete(pt.id)}
                    >
                      Sil
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {productTypes.length === 0 && !loading && (
            <p className="text-center">Henüz ürün tipi eklenmemiş.</p>
          )}
        </Card.Body>
      </Card>
      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingData ? 'Ürün Tipini Düzenle' : 'Yeni Ürün Tipi Ekle'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Ürün Adı (*Zorunlu)</Form.Label>
              <Form.Control
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Açıklama</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Form.Group>

            {formError && <Alert variant="danger">{formError}</Alert>}

            <hr />
            <div className="text-end">
              <Button variant="secondary" onClick={handleCloseModal} className="me-2">
                İptal
              </Button>
              <Button variant="primary" type="submit">
                {editingData ? 'Değişiklikleri Kaydet' : 'Kaydet'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}

export default ProductTypesPage;