import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import api from '../api/api'; 
import { 
  Card, Form, Button, Alert, 
  Spinner, Row, Col, Modal
} from 'react-bootstrap';

interface Customer {
  id: number;
  name: string;
}

interface Coating {
  id: number;
  name: string;
  unit: 'kg' | 'adet' | 'lt' | 'm';
  unit_price: number;
}

interface Department {
  id: number;
  name: string;
}

interface FormData {
  customer_id: string;
  coating_id: string;
  quantity_received: string;
  notes: string;
}

interface JobDetails {
  id: number;
  job_barcode: string;
  customer_id: number;
  coating_id: number;
  department_id: number;
  quantity_received: number;
  unit: string;
  location: string;
  Customer?: { name: string };
  Coating?: { name: string };
  Department?: { name: string };
}

function NewJobPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coatings, setCoatings] = useState<Coating[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedCoating, setSelectedCoating] = useState<Coating | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    customer_id: '',
    coating_id: '',
    quantity_received: '',
    notes: ''
  });
  const [formError, setFormError] = useState<string | null>(null);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [newJobDetails, setNewJobDetails] = useState<JobDetails | null>(null);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [custRes, coatRes, deptRes] = await Promise.all([
          api.get<Customer[]>('/customers'),
          api.get<Coating[]>('/coatings'),
          api.get<Department[]>('/departments')
        ]);

        setCustomers(custRes.data);
        setCoatings(coatRes.data);
        setDepartments(deptRes.data);

      } catch (err: unknown) {
        const error = err as { response?: { data?: { message?: string } } };
        setFormError(error.response?.data?.message || 'Form verileri yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    // Coating seçildiğinde coating objesini sakla (birim için)
    if (name === 'coating_id') {
      const coating = coatings.find(c => c.id === parseInt(value));
      setSelectedCoating(coating || null);
    }
    
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    try {
      const response = await api.post<JobDetails>('/jobs', formData);

      setNewJobDetails(response.data);
      setShowSuccessModal(true);
      setFormData({
        customer_id: '',
        coating_id: '',
        quantity_received: '',
        notes: ''
      });
      setSelectedCoating(null);

    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setFormError(error.response?.data?.message || 'Bir hata oluştu.');
    }
  };

  if (loading) {
    return <div className="text-center mt-5"><Spinner /> <p>Form hazırlanıyor...</p></div>;
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <>
      <div className="container-fluid py-4">
        <div className="row justify-content-center">
          <div className="col-lg-8 col-xl-6">
            <Card className="shadow-sm">
              <Card.Header className="bg-primary text-white">
                <h4 className="mb-0">
                  <i className="bi bi-box-seam me-2"></i>
                  Yeni İş Girişi (Mal Kabul)
                </h4>
              </Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleSubmit}>
                  {/* Müşteri Seçimi */}
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-bold">
                      <i className="bi bi-building me-2"></i>
                      Müşteri İsmi *
                    </Form.Label>
                    <Form.Select
                      name="customer_id"
                      value={formData.customer_id}
                      onChange={handleChange}
                      required
                      size="lg"
                    >
                      <option value="">Müşteri seçiniz...</option>
                      {customers.map((cust) => (
                        <option key={cust.id} value={cust.id}>{cust.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  {/* Kaplama Seçimi */}
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-bold">
                      <i className="bi bi-palette me-2"></i>
                      Kaplama Türü *
                    </Form.Label>
                    <Form.Select
                      name="coating_id"
                      value={formData.coating_id}
                      onChange={handleChange}
                      required
                      size="lg"
                    >
                      <option value="">Kaplama türü seçiniz...</option>
                      {coatings.map((coating) => (
                        <option key={coating.id} value={coating.id}>
                          {coating.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>

                  <Row>
                    {/* Birim (Otomatik) */}
                    <Col md={4}>
                      <Form.Group className="mb-4">
                        <Form.Label className="fw-bold">
                          <i className="bi bi-rulers me-2"></i>
                          Birim
                        </Form.Label>
                        <Form.Control
                          type="text"
                          value={selectedCoating?.unit || '-'}
                          readOnly
                          size="lg"
                          className="bg-light text-center fw-bold text-primary"
                        />
                        <Form.Text className="text-muted">
                          ⚙️ Otomatik (kaplama türünden)
                        </Form.Text>
                      </Form.Group>
                    </Col>

                    {/* Miktar */}
                    <Col md={8}>
                      <Form.Group className="mb-4">
                        <Form.Label className="fw-bold">
                          <i className="bi bi-speedometer2 me-2"></i>
                          Miktar (Tartıdan Gelen) *
                        </Form.Label>
                        <Form.Control
                          type="number"
                          step="0.001"
                          name="quantity_received"
                          value={formData.quantity_received}
                          onChange={handleChange}
                          required
                          min="0.001"
                          size="lg"
                          placeholder="Örn: 125.500"
                          className="text-end fw-bold"
                          autoFocus
                        />
                        <Form.Text className="text-muted">
                          ⚖️ Tartıdan gelen değeri giriniz (ondalıklı olabilir)
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>

                  {/* Bölüm Bilgisi (Bilgilendirme) */}
                  {departments.length > 0 && (
                    <Alert variant="info" className="mb-4">
                      <i className="bi bi-info-circle me-2"></i>
                      <strong>Bölüm:</strong> Kendi bölümünüze otomatik atanacak
                      {departments.length > 0 && (
                        <span className="ms-2">
                          (Mevcut bölümler: {departments.map(d => d.name).join(', ')})
                        </span>
                      )}
                    </Alert>
                  )}

                  {/* Notlar */}
                  <Form.Group className="mb-4">
                    <Form.Label className="fw-bold">
                      <i className="bi bi-pencil-square me-2"></i>
                      Notlar
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="notes"
                      placeholder="Bu çuval/parti için özel notlar yazabilirsiniz (isteğe bağlı)"
                      value={formData.notes}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  {formError && (
                    <Alert variant="danger" className="mb-3">
                      <i className="bi bi-exclamation-triangle me-2"></i>
                      {formError}
                    </Alert>
                  )}

                  <div className="d-grid gap-2">
                    <Button variant="success" type="submit" size="lg" className="fw-bold">
                      <i className="bi bi-check-circle me-2"></i>
                      Kaydet ve Barkod Oluştur
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
      <Modal 
        show={showSuccessModal} 
        onHide={() => setShowSuccessModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton className="bg-success text-white">
          <Modal.Title>
            <i className="bi bi-check-circle-fill me-2"></i>
            İş Kaydı Başarılı!
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-4">
          <Alert variant="success" className="mb-4">
            ✅ Yeni iş partisi başarıyla sisteme kaydedildi.
          </Alert>
          
          <div className="mb-4">
            <h5 className="text-muted mb-3">📦 İş Detayları:</h5>
            <div className="bg-light p-3 rounded mb-3">
              <Row>
                <Col md={6} className="text-start mb-2">
                  <strong>👤 Müşteri:</strong>
                </Col>
                <Col md={6} className="text-end mb-2">
                  {newJobDetails?.Customer?.name || 'Yükleniyor...'}
                </Col>
                <Col md={6} className="text-start mb-2">
                  <strong>🎨 Kaplama:</strong>
                </Col>
                <Col md={6} className="text-end mb-2">
                  {newJobDetails?.Coating?.name || 'Yükleniyor...'}
                </Col>
                <Col md={6} className="text-start mb-2">
                  <strong>⚖️ Miktar:</strong>
                </Col>
                <Col md={6} className="text-end mb-2">
                  <span className="badge bg-primary fs-6">
                    {newJobDetails?.quantity_received} {newJobDetails?.unit}
                  </span>
                </Col>
                <Col md={6} className="text-start mb-2">
                  <strong>📍 Lokasyon:</strong>
                </Col>
                <Col md={6} className="text-end mb-2">
                  {newJobDetails?.location || '-'}
                </Col>
              </Row>
            </div>
          </div>

          <h4 className="mb-3">
            <i className="bi bi-upc-scan me-2"></i>
            Lütfen Bu Barkodu Partiye Yapıştırın:
          </h4>
          
          <div className="my-4 p-4 bg-warning bg-opacity-10 border border-warning border-3 rounded">
            <h1 className="display-4 fw-bold text-dark font-monospace">
              {newJobDetails?.job_barcode}
            </h1>
          </div>

          <p className="text-muted small">
            💡 Bu barkodu çuval/kasa üzerine etiketleyerek ilerleyen süreçlerde kullanabilirsiniz.
          </p>
          
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSuccessModal(false)}>
            Kapat
          </Button>
          <Button 
            variant="primary" 
            onClick={() => {
              setShowSuccessModal(false);
              // Yeni iş girişi için formu temizle
              setFormData({
                customer_id: '',
                coating_id: '',
                quantity_received: '',
                notes: ''
              });
            }}
          >
            <i className="bi bi-plus-circle me-2"></i>
            Yeni İş Girişi Yap
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default NewJobPage;
