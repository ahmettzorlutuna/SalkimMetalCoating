import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert, Badge } from 'react-bootstrap';
import api from '../api/api';
import { useAuth } from '../hooks/useAuth';

interface Coating {
  id: number;
  name: string;
  unit: 'kg' | 'adet' | 'lt' | 'm';
  unit_price: number;
  description: string | null;
}

function CoatingsPage() {
  const { user: currentUser } = useAuth();
  const [coatings, setCoatings] = useState<Coating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingCoating, setEditingCoating] = useState<Coating | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    unit: 'kg',
    unit_price: '',
    description: ''
  });

  // Auth kontrolü
  useEffect(() => {
    if (currentUser !== undefined) {
      setAuthLoading(false);
    }
  }, [currentUser]);

  const fetchCoatings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<Coating[]>('/coatings');
      setCoatings(response.data);
      setLoading(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Kaplamalar yüklenirken hata oluştu.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchCoatings();
    }
  }, [authLoading, currentUser]);

  const handleShowModal = (coating?: Coating) => {
    if (coating) {
      setEditingCoating(coating);
      setFormData({
        name: coating.name,
        unit: coating.unit,
        unit_price: coating.unit_price.toString(),
        description: coating.description || ''
      });
    } else {
      setEditingCoating(null);
      setFormData({
        name: '',
        unit: 'kg',
        unit_price: '',
        description: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCoating(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    try {
      if (editingCoating) {
        await api.put(`/coatings/${editingCoating.id}`, formData);
      } else {
        await api.post('/coatings', formData);
      }
      
      fetchCoatings();
      handleCloseModal();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Bir hata oluştu.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bu kaplamayı silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      await api.delete(`/coatings/${id}`);
      fetchCoatings();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Silme işlemi başarısız.');
    }
  };

  const getUnitBadge = (unit: string) => {
    const variants: Record<string, string> = {
      'kg': 'primary',
      'adet': 'success',
      'lt': 'info',
      'm': 'warning'
    };
    return <Badge bg={variants[unit] || 'secondary'}>{unit}</Badge>;
  };

  // Auth veya data yükleniyor
  if (authLoading || loading) {
    return <div className="text-center mt-5">Yükleniyor...</div>;
  }

  // currentUser yoksa (çıkış yapmış)
  if (!currentUser) {
    return <div className="text-center mt-5">Yükleniyor...</div>;
  }

  // Admin kontrolü
  if (currentUser.role !== 'admin') {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <Alert.Heading>Yetkisiz Erişim</Alert.Heading>
          <p>Bu sayfaya erişim yetkiniz bulunmamaktadır. Sadece admin kullanıcıları bu sayfayı görüntüleyebilir.</p>
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h2>
              <i className="bi bi-palette-fill me-2"></i>
              Kaplama Türleri
            </h2>
            <Button variant="primary" onClick={() => handleShowModal()}>
              <i className="bi bi-plus-circle me-2"></i>
              Yeni Kaplama Ekle
            </Button>
          </div>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <Row>
        <Col>
          <Card>
            <Card.Body>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Kaplama Adı</th>
                    <th>Birim</th>
                    <th>Birim Fiyat</th>
                    <th>Açıklama</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {coatings.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center">
                        Henüz kaplama türü eklenmemiş.
                      </td>
                    </tr>
                  ) : (
                    coatings.map((coating) => (
                      <tr key={coating.id}>
                        <td>{coating.id}</td>
                        <td><strong>{coating.name}</strong></td>
                        <td>{getUnitBadge(coating.unit)}</td>
                        <td>{Number(coating.unit_price).toFixed(2)} ₺</td>
                        <td>{coating.description || '-'}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleShowModal(coating)}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Düzenle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(coating.id)}
                          >
                            <i className="bi bi-trash me-1"></i>
                            Sil
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal: Kaplama Ekle/Düzenle */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCoating ? (
              <>
                <i className="bi bi-pencil me-2"></i>
                Kaplama Düzenle
              </>
            ) : (
              <>
                <i className="bi bi-plus-circle me-2"></i>
                Yeni Kaplama Ekle
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Kaplama Adı *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Örn: Bakır Kalay, Mirollay Pirinç"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Birim *</Form.Label>
              <Form.Select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                required
              >
                <option value="kg">kg (Kilogram)</option>
                <option value="adet">Adet</option>
                <option value="lt">lt (Litre)</option>
                <option value="m">m (Metre)</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Birim Fiyat (₺)</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                name="unit_price"
                value={formData.unit_price}
                onChange={handleChange}
                placeholder="0.00"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Açıklama</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Opsiyonel açıklama..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              İptal
            </Button>
            <Button variant="primary" type="submit">
              {editingCoating ? 'Güncelle' : 'Ekle'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default CoatingsPage;
