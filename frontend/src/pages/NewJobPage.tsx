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

interface ProductType {
  id: number;
  name: string;
}

interface Color {
  id: number;
  name: string;
  code: string;
}

interface FormData {
  customer_id: string;
  product_type_id: string;
  color_id: string;
  quantity_received: string;
  location: string;
}

interface JobDetails {
  id: number;
  job_barcode: string;
  customer_id: number;
  quantity_received: number;
}

function NewJobPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [productTypes, setProductTypes] = useState<ProductType[]>([]);
  const [colors, setColors] = useState<Color[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    customer_id: '',
    product_type_id: '',
    color_id: '',
    quantity_received: '',
    location: ''
  });
  const [formError, setFormError] = useState<string | null>(null);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [newJobDetails, setNewJobDetails] = useState<JobDetails | null>(null);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [custRes, prodRes, colorRes] = await Promise.all([
          api.get<Customer[]>('/customers'),
          api.get<ProductType[]>('/product-types'),
          api.get<Color[]>('/colors')
        ]);

        setCustomers(custRes.data);
        setProductTypes(prodRes.data);
        setColors(colorRes.data);

      } catch (err: any) {
        setFormError(err.response?.data?.message || 'Form verileri yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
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
        product_type_id: '',
        color_id: '',
        quantity_received: '',
        location: ''
      });

    } catch (err: any) {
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
                        {color.name} ({color.code})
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
