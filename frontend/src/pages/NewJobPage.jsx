import { useState, useEffect } from 'react';
import api from '../api/api.js'; 
import { 
  Card, Form, Button, Alert, 
  Spinner, Row, Col, Modal
} from 'react-bootstrap';

function NewJobPage() {
  // 1. Formun içini dolduracak Ana Veri Listeleri
  const [customers, setCustomers] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [colors, setColors] = useState([]);
  
  // 2. Sayfanın Yüklenme Durumu
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 3. Formun Kendi Verisi (Kullanıcının seçtikleri)
  const [formData, setFormData] = useState({
    customer_id: '',
    product_type_id: '',
    color_id: '',
    quantity_received: '',
    location: ''
  });
  const [formError, setFormError] = useState(null);

  // 4. Başarı Modal'ı State'leri
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [newJobDetails, setNewJobDetails] = useState(null);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [custRes, prodRes, colorRes] = await Promise.all([
          api.get('/customers'),
          api.get('/product-types'),
          api.get('/colors')
        ]);

        setCustomers(custRes.data);
        setProductTypes(prodRes.data);
        setColors(colorRes.data);

      } catch (err) {
        setFormError(err.response?.data?.message || 'Form verileri yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 3. "Kaydet ve Etiket Oluştur" butonuna basılınca
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    try {
      const response = await api.post('/jobs', formData);

      // --- BAŞARI (Senin "Akış" İsteğin) ---
      // 1. Gelen cevabı (işin detayları ve barkodu) state'e kaydet
      setNewJobDetails(response.data);
      // 2. Başarı Modal'ını göster
      setShowSuccessModal(true);
      // 3. Formu temizle (yeni bir giriş için)
      setFormData({
        customer_id: '',
        product_type_id: '',
        color_id: '',
        quantity_received: '',
        location: ''
      });

    } catch (err) {
      setFormError(err.response?.data?.message || 'Bir hata oluştu.');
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
      <Card>
        <Card.Header as="h4">Yeni İş Girişi (Mal Kabul)</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Müşteri (*)</Form.Label>
                  <Form.Select
                    name="customer_id"
                    value={formData.customer_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Lütfen bir müşteri seçin...</option>
                    {customers.map((cust) => (
                      <option key={cust.id} value={cust.id}>{cust.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Ürün Tipi (*)</Form.Label>
                  <Form.Select
                    name="product_type_id"
                    value={formData.product_type_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Lütfen bir ürün tipi seçin...</option>
                    {productTypes.map((pt) => (
                      <option key={pt.id} value={pt.id}>{pt.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Renk (*)</Form.Label>
                  <Form.Select
                    name="color_id"
                    value={formData.color_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Lütfen bir renk seçin...</option>
                    {colors.map((color) => (
                      <option key={color.id} value={color.id}>
                        {color.name} ({color.color_code})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Gelen Adet (*)</Form.Label>
                  <Form.Control
                    type="number"
                    name="quantity_received"
                    value={formData.quantity_received}
                    onChange={handleChange}
                    required
                    min="1"
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>Konum (*)</Form.Label>
                  <Form.Control
                    type="text"
                    name="location"
                    placeholder="Örn: Raf A1"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <hr />
            
            {formError && <Alert variant="danger">{formError}</Alert>}

            <div className="text-end">
              <Button variant="primary" type="submit" size="lg">
                Kaydet ve Etiket Oluştur
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
      <Modal 
        show={showSuccessModal} 
        onHide={() => setShowSuccessModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>İşlem Başarılı!</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <Alert variant="success">Yeni iş partisi başarıyla kaydedildi.</Alert>
          
          <h4>Lütfen Bu Barkodu Partiye (Çuvala/Kasaya) Yapıştırın:</h4>
          
          {/* TODO (Faz 2): Buraya 'react-barcode' ile görsel barkod gelecek. */}
          
          {/* Şimdilik Sadece Metin (Faz 1) */}
          <h1 className="my-4 p-3 bg-light border rounded">
            {newJobDetails?.job_barcode}
          </h1>
          <p>
            <strong>Müşteri:</strong> {newJobDetails?.customer_id}
            <br />
            <strong>Adet:</strong> {newJobDetails?.quantity_received}
          </p>
          
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={() => setShowSuccessModal(false)}>
            Kapat
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default NewJobPage;