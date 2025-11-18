import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert } from 'react-bootstrap';
import api from '../api/api';
import { useAuth } from '../hooks/useAuth';

interface Department {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

function DepartmentsPage() {
  const { user: currentUser } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  // Auth kontrolü
  useEffect(() => {
    if (currentUser !== undefined) {
      setAuthLoading(false);
    }
  }, [currentUser]);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<Department[]>('/departments');
      setDepartments(response.data);
      setLoading(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Bölümler yüklenirken hata oluştu.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchDepartments();
    }
  }, [authLoading, currentUser]);

  const handleShowModal = (department?: Department) => {
    if (department) {
      setEditingDepartment(department);
      setFormData({
        name: department.name,
        description: department.description || ''
      });
    } else {
      setEditingDepartment(null);
      setFormData({
        name: '',
        description: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDepartment(null);
    setError(null);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    
    try {
      if (editingDepartment) {
        await api.put(`/departments/${editingDepartment.id}`, formData);
      } else {
        await api.post('/departments', formData);
      }
      
      fetchDepartments();
      handleCloseModal();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Bir hata oluştu.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bu bölümü silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      await api.delete(`/departments/${id}`);
      fetchDepartments();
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
              <i className="bi bi-diagram-3 me-2"></i>
              Bölümler
            </h2>
            <Button variant="primary" onClick={() => handleShowModal()}>
              <i className="bi bi-plus-circle me-2"></i>
              Yeni Bölüm Ekle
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
                    <th>Bölüm Adı</th>
                    <th>Açıklama</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center">
                        Henüz bölüm kaydı yok.
                      </td>
                    </tr>
                  ) : (
                    departments.map((department) => (
                      <tr key={department.id}>
                        <td>{department.id}</td>
                        <td><strong>{department.name}</strong></td>
                        <td>{department.description || '-'}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleShowModal(department)}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Düzenle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(department.id)}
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

      {/* Modal: Bölüm Ekle/Düzenle */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingDepartment ? (
              <>
                <i className="bi bi-pencil me-2"></i>
                Bölüm Düzenle
              </>
            ) : (
              <>
                <i className="bi bi-plus-circle me-2"></i>
                Yeni Bölüm Ekle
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
              <Form.Label>Bölüm Adı *</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Örn: Muhasebe, Üretim, Kalite Kontrol"
                required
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
                placeholder="Bölüm hakkında açıklama..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              İptal
            </Button>
            <Button variant="primary" type="submit">
              {editingDepartment ? 'Güncelle' : 'Ekle'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default DepartmentsPage;
