import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Modal, Alert, Badge } from 'react-bootstrap';
import api from '../api/api';
import { useAuth } from '../hooks/useAuth';

interface User {
  id: number;
  username: string;
  role: 'admin' | 'user';
  department_id: number | null;
  created_at: string;
  department?: {
    id: number;
    name: string;
  };
}

interface Department {
  id: number;
  name: string;
}

function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'user',
    department_id: ''
  });

  // Auth kontrolü
  useEffect(() => {
    if (currentUser !== undefined) {
      setAuthLoading(false);
    }
  }, [currentUser]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, deptsRes] = await Promise.all([
        api.get<User[]>('/users'),
        api.get<Department[]>('/departments')
      ]);
      setUsers(usersRes.data);
      setDepartments(deptsRes.data);
      setLoading(false);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Veriler yüklenirken hata oluştu.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && currentUser) {
      fetchData();
    }
  }, [authLoading, currentUser]);

  const handleShowModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        password: '', // Şifre düzenleme isteğe bağlı
        role: user.role,
        department_id: user.department_id?.toString() || ''
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: '',
        password: '',
        role: 'user',
        department_id: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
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
      const submitData = {
        username: formData.username,
        password: formData.password || undefined, // Boşsa gönderme
        role: formData.role,
        department_id: formData.department_id ? parseInt(formData.department_id) : null
      };

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, submitData);
      } else {
        if (!formData.password) {
          setError('Yeni kullanıcı için şifre zorunludur.');
          return;
        }
        await api.post('/users', submitData);
      }
      
      fetchData();
      handleCloseModal();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Bir hata oluştu.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) {
      return;
    }

    try {
      await api.delete(`/users/${id}`);
      fetchData();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Silme işlemi başarısız.');
    }
  };

  const getRoleBadge = (role: string) => {
    return role === 'admin' 
      ? <Badge bg="danger">Admin</Badge> 
      : <Badge bg="primary">User</Badge>;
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
              <i className="bi bi-people-fill me-2"></i>
              Kullanıcı Yönetimi
            </h2>
            <Button variant="primary" onClick={() => handleShowModal()}>
              <i className="bi bi-person-plus me-2"></i>
              Yeni Kullanıcı Ekle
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
                    <th>Kullanıcı Adı</th>
                    <th>Rol</th>
                    <th>Bölüm</th>
                    <th>Oluşturma Tarihi</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center">
                        Henüz kullanıcı kaydı yok.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>
                          <strong>{user.username}</strong>
                          {user.id === currentUser?.id && (
                            <Badge bg="info" className="ms-2">Siz</Badge>
                          )}
                        </td>
                        <td>{getRoleBadge(user.role)}</td>
                        <td>{user.department?.name || '-'}</td>
                        <td>{new Date(user.created_at).toLocaleDateString('tr-TR')}</td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => handleShowModal(user)}
                          >
                            <i className="bi bi-pencil me-1"></i>
                            Düzenle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(user.id)}
                            disabled={user.id === currentUser?.id}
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

      {/* Modal: Kullanıcı Ekle/Düzenle */}
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingUser ? (
              <>
                <i className="bi bi-pencil me-2"></i>
                Kullanıcı Düzenle
              </>
            ) : (
              <>
                <i className="bi bi-person-plus me-2"></i>
                Yeni Kullanıcı Ekle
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
              <Form.Label>Kullanıcı Adı *</Form.Label>
              <Form.Control
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Kullanıcı adı giriniz"
                required
                autoComplete="off"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Şifre {editingUser ? '(Değiştirmek için doldurun)' : '*'}
              </Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={editingUser ? 'Değiştirmek için yeni şifre' : 'En az 6 karakter'}
                required={!editingUser}
                minLength={6}
                autoComplete="new-password"
              />
              <Form.Text className="text-muted">
                En az 6 karakter uzunluğunda olmalıdır.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Rol *</Form.Label>
              <Form.Select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option value="user">User (Normal Kullanıcı)</option>
                <option value="admin">Admin (Yönetici)</option>
              </Form.Select>
              <Form.Text className="text-muted">
                Admin kullanıcıları tüm yönetim işlemlerini yapabilir.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Bölüm</Form.Label>
              <Form.Select
                name="department_id"
                value={formData.department_id}
                onChange={handleChange}
              >
                <option value="">Bölüm seçiniz (opsiyonel)</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Kullanıcının çalıştığı bölümü seçiniz.
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              İptal
            </Button>
            <Button variant="primary" type="submit">
              {editingUser ? 'Güncelle' : 'Oluştur'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}

export default UsersPage;

