import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert } from 'react-bootstrap';
import api from '../api/api';
import { useAuth } from '../hooks/useAuth';

interface Customer {
  id: number;
  name: string;
  phone: string | null;
  address: string | null;
  description: string | null;
  created_at: string;
}

function CustomersPage() {
  const { user: currentUser } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    description: ''
  });

  // Auth kontrolü
  useEffect(() => {
    if (currentUser !== undefined) {
      setAuthLoading(false);
    }
  }, [currentUser]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<Customer[]>('/customers');
      setCustomers(response.data);
      setLoading(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Müşteriler yüklenirken hata oluştu.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchCustomers();
    }
  }, [authLoading, currentUser]);

  const handleShowModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        phone: customer.phone || '',
        address: customer.address || '',
        description: customer.description || ''
      });
    } else {
      setEditingCustomer(null);
      setFormData({
        name: '',
        phone: '',
        address: '',
        description: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCustomer(null);
    setError(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    
    try {
      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, formData);
      } else {
        await api.post('/customers', formData);
      }
      
      fetchCustomers();
      handleCloseModal();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Bir hata oluştu.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      await api.delete(`/customers/${id}`);
      fetchCustomers();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Silme işlemi başarısız.');
    }
  };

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
              <i className="bi bi-building me-2"></i>
              Müşteriler
            </h2>
            <Button variant="primary" onClick={() => handleShowModal()}>
              <i className="bi bi-plus-circle me-2"></i>
              Yeni Müşteri Ekle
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
                    <th>Müşteri Adı</th>
                    <th>Telefon</th>
                    <th>Adres</th>
                    <th>Açıklama</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center">
                        Henüz müşteri kaydı yok.
                      </td>
                    </tr>
                  ) : (
                    customers.map((customer) => (
                      <tr key={customer.id}>
                        <td>{customer.id}</td>
                        <td><strong>{customer.name}</strong></td>
                        <td>{customer.phone || '-'}</td>
                        <td>{customer.address || '-'}</td>
                        <td>{customer.description || '-'}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleShowModal(customer)}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Düzenle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(customer.id)}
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

      {/* Modal: Müşteri Ekle/Düzenle */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingCustomer ? (
              <>
                <i className="bi bi-pencil me-2"></i>
                Müşteri Düzenle
              </>
            ) : (
              <>
                <i className="bi bi-plus-circle me-2"></i>
                Yeni Müşteri Ekle
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && (
              <Alert variant="danger" className="mb-3">
                {error}
              </Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Müşteri Adı *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Örn: ABC Otomotiv"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Telefon</Form.Label>
              <Form.Control
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Örn: 0212 555 0001"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Adres</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Müşteri adresi"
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
              {editingCustomer ? 'Güncelle' : 'Ekle'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default CustomersPage;
