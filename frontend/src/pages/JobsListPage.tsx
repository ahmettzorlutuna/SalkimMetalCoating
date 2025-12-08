import { useState, useEffect, useRef } from 'react';
import { Card, Table, Form, Row, Col, Badge, Spinner, Alert } from 'react-bootstrap';
import api from '../api/api';

interface Job {
  id: number;
  job_barcode: string;
  quantity_received: number;
  unit: string;
  status: string;
  received_date: string;
  Customer?: { name: string };
  Coating?: { name: string };
  Order?: { order_number: string };
}

interface Customer { id: number; name: string; }
interface Coating { id: number; name: string; }

function JobsListPage() {

  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coatings, setCoatings] = useState<Coating[]>([]);

  // Filter States
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedCoating, setSelectedCoating] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isFirstRun = useRef(true);

  // Fetch static data (Customers, Coatings) only once
  const fetchReferenceData = async () => {
    try {
      const [custRes, coatRes] = await Promise.all([
        api.get<Customer[]>('/customers'),
        api.get<Coating[]>('/coatings')
      ]);
      setCustomers(custRes.data);
      setCoatings(coatRes.data);
    } catch (err) {
      console.error('Error fetching reference data:', err);
      // We don't block the UI for this, but could show a toast or partial error
    }
  };

  // Fetch dynamic data (Jobs) based on filters
  const fetchJobs = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedCustomer) {
        const cust = customers.find(c => c.name === selectedCustomer);
        if (cust) params.append('customerId', cust.id.toString());
      }
      if (selectedCoating) {
        const coat = coatings.find(c => c.name === selectedCoating);
        if (coat) params.append('coatingId', coat.id.toString());
      }
      if (searchTerm) params.append('search', searchTerm);

      const response = await api.get<Job[]>(`/jobs?${params.toString()}`);
      setFilteredJobs(response.data);

    } catch (err) {
      setError('Veriler yüklenirken hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Mount effect: Fetch reference data AND initial jobs
  useEffect(() => {
    fetchReferenceData();
    fetchJobs();
  }, []);

  // Update effect: Fetch jobs on filter change (debounced)
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetchJobs();
    }, 500);

    return () => clearTimeout(timer);
  }, [startDate, endDate, selectedStatus, selectedCustomer, selectedCoating, searchTerm]);

  // Cleanup ref on unmount
  useEffect(() => {
    return () => {
      isFirstRun.current = true;
    };
  }, []);

  // Removed filterJobs function

  // Summary Metrics
  const totalWeight = filteredJobs
    .filter(j => j.unit === 'kg')
    .reduce((sum, j) => sum + Number(j.quantity_received), 0);

  const totalCount = filteredJobs.length;


  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4">
        <i className="bi bi-card-list me-2"></i>
        İş Listesi (Mal Kabul)
      </h2>

      {/* Filters & Summary */}
      <Row className="mb-4">
        <Col md={8}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <Row className="g-3">
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Başlangıç Tarihi</Form.Label>
                    <Form.Control type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Bitiş Tarihi</Form.Label>
                    <Form.Control type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Müşteri</Form.Label>
                    <Form.Select
                      value={selectedCustomer}
                      onChange={(e) => setSelectedCustomer(e.target.value)}
                    >
                      <option value="">Tümü</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Kaplama</Form.Label>
                    <Form.Select
                      value={selectedCoating}
                      onChange={(e) => setSelectedCoating(e.target.value)}
                    >
                      <option value="">Tümü</option>
                      {coatings.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Durum</Form.Label>
                    <Form.Select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
                      <option value="">Tümü</option>
                      <option value="GELDI">GELDI</option>
                      <option value="YIKAMA">YIKAMA</option>
                      <option value="KAPLAMA">KAPLAMA</option>
                      <option value="KALITE_KONTROL">KALİTE KONTROL</option>
                      <option value="PAKETLEME">PAKETLEME</option>
                      <option value="SEVK_EDILDI">SEVK EDİLDİ</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={9}>
                  <Form.Group>
                    <Form.Label className="small fw-bold text-muted">Arama (Barkod / Not)</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Barkod veya not ara..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm bg-primary text-white h-100">
            <Card.Body className="d-flex flex-column justify-content-center text-center">
              <h6 className="text-white-50">TOPLAM AĞIRLIK (KG)</h6>
              <h2 className="display-6 fw-bold mb-0">{totalWeight.toFixed(2)} kg</h2>
              <div className="mt-2 border-top border-white-50 pt-2">
                <small>{totalCount} adet iş kaydı listeleniyor</small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card className="shadow-sm position-relative">
        {loading && (
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center bg-white bg-opacity-50" style={{ zIndex: 10 }}>
            <Spinner animation="border" variant="primary" />
          </div>
        )}
        <Card.Body className="p-0">
          <Table hover responsive className="mb-0 align-middle">
            <thead className="bg-light">
              <tr>
                <th className="ps-4">Barkod</th>
                <th>Tarih</th>
                <th>Müşteri</th>
                <th>Sipariş No</th>
                <th>Kaplama</th>
                <th>Miktar</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.length === 0 && !loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    Kayıt bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id}>
                    <td className="ps-4 font-monospace small">{job.job_barcode}</td>
                    <td>{new Date(job.received_date).toLocaleDateString('tr-TR')}</td>
                    <td>{job.Customer?.name}</td>
                    <td>{job.Order?.order_number || '-'}</td>
                    <td>{job.Coating?.name}</td>
                    <td className="fw-bold">{job.quantity_received} {job.unit}</td>
                    <td>
                      <Badge bg={job.status === 'GELDI' ? 'info' : 'success'}>
                        {job.status}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
}

export default JobsListPage;
