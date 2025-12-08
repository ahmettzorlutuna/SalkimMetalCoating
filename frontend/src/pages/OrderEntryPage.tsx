import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Card, Form, Button, Alert,
    Spinner, Row, Col, Modal, Table, Badge, Container
} from 'react-bootstrap';
import api from '../api/api';

// Interfaces
interface Customer { id: number; name: string; }
interface Coating { id: number; name: string; unit: 'kg' | 'adet' | 'lt' | 'm'; unit_price: number; }
interface Department { id: number; name: string; }

interface Job {
    id: number;
    job_barcode: string;
    coating_id: number;
    quantity_received: number;
    unit: string;
    notes: string | null;
    Coating?: { name: string };
    created_at?: string;
}

interface OrderDetails {
    id: number;
    order_number: string;
    order_name: string | null;
    customer_id: number;
    status: string;
    notes: string | null;
    jobs?: Job[];
}

interface FormData {
    coating_id: string;
    quantity_received: string;
    notes: string;
}

function OrderEntryPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEditMode = !!id;

    // Global Data
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [coatings, setCoatings] = useState<Coating[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);

    // Order State
    const [order, setOrder] = useState<OrderDetails | null>(null);
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
    const [orderName, setOrderName] = useState('');
    const [orderNote, setOrderNote] = useState('');

    // Job Form State
    const [formData, setFormData] = useState<FormData>({
        coating_id: '',
        quantity_received: '',
        notes: ''
    });
    const [selectedCoating, setSelectedCoating] = useState<Coating | null>(null);
    const [editingJobId, setEditingJobId] = useState<number | null>(null); // Added for edit mode

    // UI State
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);

    // Modal State
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [lastCreatedJob, setLastCreatedJob] = useState<Job | null>(null);

    useEffect(() => {
        fetchInitialData();
    }, [id]);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [custRes, coatRes, deptRes] = await Promise.all([
                api.get<Customer[]>('/customers'),
                api.get<Coating[]>('/coatings'),
                api.get<Department[]>('/departments')
            ]);

            setCustomers(custRes.data);
            setCoatings(coatRes.data);
            setDepartments(deptRes.data);

            if (isEditMode) {
                const orderRes = await api.get<OrderDetails>(`/orders/${id}`);
                setOrder(orderRes.data);
                setSelectedCustomerId(orderRes.data.customer_id.toString());
                setOrderName(orderRes.data.order_name || '');
                setOrderNote(orderRes.data.notes || '');
            }
        } catch (err) {
            setError('Veriler yüklenirken hata oluştu.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleJobChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'coating_id') {
            const coating = coatings.find(c => c.id === parseInt(value));
            setSelectedCoating(coating || null);
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEditJob = (job: Job) => {
        setEditingJobId(job.id);
        setFormData({
            coating_id: job.coating_id.toString(),
            quantity_received: job.quantity_received.toString(),
            notes: job.notes || ''
        });
        const coating = coatings.find(c => c.id === job.coating_id);
        setSelectedCoating(coating || null);
    };

    const handleCancelEdit = () => {
        setEditingJobId(null);
        setFormData({
            coating_id: '',
            quantity_received: '',
            notes: ''
        });
        setSelectedCoating(null);
    };

    const handleDeleteJob = async (jobId: number) => {
        if (window.confirm('Bu işi silmek istediğinize emin misiniz?')) {
            try {
                await api.delete(`/jobs/${jobId}`);
                // Refresh order
                if (order) {
                    const updatedOrderRes = await api.get<OrderDetails>(`/orders/${order.id}`);
                    setOrder(updatedOrderRes.data);
                }
            } catch (err: any) {
                alert(err.response?.data?.message || 'Silme işlemi başarısız.');
            }
        }
    };

    const handleAddAndPrint = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setSubmitting(true);

        try {
            let currentOrderId = order?.id;

            // 1. Create Order if not exists
            if (!currentOrderId) {
                if (!selectedCustomerId) {
                    setFormError('Lütfen önce müşteri seçiniz.');
                    setSubmitting(false);
                    return;
                }

                // Prepare Payload
                // If departments exist, use the first one, otherwise don't send it (let backend use user's dept)
                const orderPayload: any = {
                    customer_id: parseInt(selectedCustomerId),
                    order_name: orderName,
                    notes: orderNote,
                    status: 'YENİ'
                };

                if (departments.length > 0) {
                    orderPayload.department_id = departments[0].id;
                }

                console.log('Creating Order with payload:', orderPayload);

                const orderRes = await api.post('/orders', orderPayload);

                currentOrderId = orderRes.data.id;
                setOrder(orderRes.data);
                window.history.replaceState(null, '', `/orders/${currentOrderId}`);
            }

            if (editingJobId) {
                // UPDATE EXISTING JOB
                const jobPayload: any = {
                    coating_id: parseInt(formData.coating_id),
                    quantity_received: parseFloat(formData.quantity_received),
                    notes: formData.notes
                };
                await api.put(`/jobs/${editingJobId}`, jobPayload);
                setEditingJobId(null); // Exit edit mode
            } else {
                // CREATE NEW JOB
                const jobPayload: any = {
                    ...formData,
                    order_id: currentOrderId,
                    customer_id: parseInt(selectedCustomerId),
                    quantity_received: parseFloat(formData.quantity_received)
                };

                if (departments.length > 0) {
                    jobPayload.department_id = departments[0].id;
                }

                console.log('Creating Job with payload:', jobPayload);

                const jobRes = await api.post<Job>('/jobs', jobPayload);
                setLastCreatedJob(jobRes.data);
                setShowSuccessModal(true);
            }

            // Refresh order details
            const updatedOrderRes = await api.get<OrderDetails>(`/orders/${currentOrderId}`);
            setOrder(updatedOrderRes.data);

            // Reset Form
            setFormData({
                coating_id: '',
                quantity_received: '',
                notes: ''
            });
            setSelectedCoating(null);

        } catch (err: any) {
            console.error('Error in handleAddAndPrint:', err);
            const msg = err.response?.data?.message || err.message || 'İşlem sırasında bir hata oluştu.';
            setFormError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-center mt-5"><Spinner animation="border" /></div>;
    if (error) return <Alert variant="danger">{error}</Alert>;

    return (
        <Container fluid className="py-4">
            {/* HEADER / NAVIGATION */}
            <Row className="mb-3 align-items-center">
                <Col xs="auto">
                    <Button variant="outline-secondary" onClick={() => navigate('/orders')}>
                        <i className="bi bi-arrow-left me-2"></i>
                        Listeye Dön
                    </Button>
                </Col>
                <Col>
                    <h4 className="mb-0 text-muted">
                        {isEditMode || order ? `Sipariş: ${order?.order_number}` : 'Yeni Sipariş Girişi'}
                    </h4>
                </Col>
            </Row>

            <Row>
                {/* LEFT COLUMN: ORDER INFO & JOB ENTRY */}
                <Col lg={5}>
                    {/* 1. ORDER INFO SECTION */}
                    <Card className="shadow-sm mb-4 border-primary">
                        <Card.Header className="bg-primary text-white py-2">
                            <h6 className="mb-0"><i className="bi bi-info-circle me-2"></i>Sipariş Bilgileri</h6>
                        </Card.Header>
                        <Card.Body className="p-3 bg-light">
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold small text-uppercase text-muted">Müşteri</Form.Label>
                                <Form.Select
                                    value={selectedCustomerId}
                                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                                    disabled={!!order} // Lock after creation
                                    className={!!order ? 'bg-white' : ''}
                                >
                                    <option value="">Müşteri Seçiniz...</option>
                                    {customers.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold small text-uppercase text-muted">Sipariş Adı / Referans</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={orderName}
                                    onChange={(e) => setOrderName(e.target.value)}
                                    placeholder="Örn: Ocak Ayı Sevkiyatı"
                                    disabled={!!order} // Lock after creation (edit via update button)
                                    className={!!order ? 'bg-white' : ''}
                                />
                            </Form.Group>

                            {!order && (
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-bold small text-uppercase text-muted">Sipariş Notu</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={1}
                                        value={orderNote}
                                        onChange={(e) => setOrderNote(e.target.value)}
                                        placeholder="Notlar..."
                                    />
                                </Form.Group>
                            )}

                            {order && (
                                <div className="d-flex justify-content-end">
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="text-decoration-none p-0"
                                        onClick={async () => {
                                            const newName = prompt("Yeni Sipariş Adı:", orderName);
                                            if (newName !== null) {
                                                try {
                                                    await api.put(`/orders/${order.id}`, { order_name: newName });
                                                    setOrderName(newName);
                                                    // Refresh
                                                    const res = await api.get(`/orders/${order.id}`);
                                                    setOrder(res.data);
                                                } catch (e) { alert('Güncelleme hatası'); }
                                            }
                                        }}
                                    >
                                        <i className="bi bi-pencil me-1"></i> Düzenle
                                    </Button>
                                </div>
                            )}
                        </Card.Body>
                    </Card>

                    {/* 2. JOB ENTRY SECTION */}
                    <Card className={`shadow-sm mb-4 ${editingJobId ? 'border-warning' : ''}`}>
                        <Card.Header className={`${editingJobId ? 'bg-warning text-dark' : 'bg-success text-white'} py-2`}>
                            <h6 className="mb-0">
                                <i className={`bi ${editingJobId ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                                {editingJobId ? 'İş Düzenle' : 'İş / Çuval Ekle'}
                            </h6>
                        </Card.Header>
                        <Card.Body className="p-4">
                            <Form onSubmit={handleAddAndPrint}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-bold">Kaplama Türü</Form.Label>
                                    <Form.Select
                                        name="coating_id"
                                        value={formData.coating_id}
                                        onChange={handleJobChange}
                                        required
                                        size="lg"
                                    >
                                        <option value="">Seçiniz...</option>
                                        {coatings.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </Form.Select>
                                </Form.Group>

                                <Row>
                                    <Col md={8}>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="fw-bold">Miktar</Form.Label>
                                            <Form.Control
                                                type="number"
                                                step="0.001"
                                                name="quantity_received"
                                                value={formData.quantity_received}
                                                onChange={handleJobChange}
                                                required
                                                size="lg"
                                                placeholder="0.000"
                                                className="text-end fw-bold"
                                            />
                                        </Form.Group>
                                    </Col>
                                    <Col md={4}>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Birim</Form.Label>
                                            <Form.Control
                                                readOnly
                                                value={selectedCoating?.unit || '-'}
                                                className="bg-light text-center"
                                                size="lg"
                                            />
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <Form.Group className="mb-4">
                                    <Form.Label>Çuval Notu</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={1}
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleJobChange}
                                        placeholder="Bu çuval için not..."
                                    />
                                </Form.Group>

                                {formError && <Alert variant="danger">{formError}</Alert>}

                                <div className="d-flex gap-2">
                                    {editingJobId && (
                                        <Button
                                            variant="secondary"
                                            size="lg"
                                            className="w-50 py-3"
                                            onClick={handleCancelEdit}
                                            disabled={submitting}
                                        >
                                            İptal
                                        </Button>
                                    )}
                                    <Button
                                        variant={editingJobId ? "warning" : "success"}
                                        type="submit"
                                        size="lg"
                                        className={`${editingJobId ? 'w-50' : 'w-100'} py-3 fw-bold`}
                                        disabled={submitting}
                                    >
                                        {submitting ? <Spinner size="sm" /> : (
                                            <>
                                                <i className={`bi ${editingJobId ? 'bi-check-lg' : 'bi-printer'} me-2`}></i>
                                                {editingJobId ? 'Güncelle' : 'Ekle ve Yazdır'}
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>

                {/* RIGHT COLUMN: LIST */}
                <Col lg={7}>
                    <Card className="shadow-sm h-100">
                        <Card.Header className="bg-light py-3 d-flex justify-content-between align-items-center">
                            <h5 className="mb-0">
                                <i className="bi bi-list-ul me-2"></i>
                                Sipariş İçeriği
                            </h5>
                            {order && <Badge bg="info">{order.status}</Badge>}
                        </Card.Header>
                        <Card.Body className="p-0" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                            <Table hover responsive className="mb-0 align-middle table-striped">
                                <thead className="bg-light sticky-top">
                                    <tr>
                                        <th className="ps-4">Barkod</th>
                                        <th>Kaplama</th>
                                        <th className="text-end">Miktar</th>
                                        <th>Not</th>
                                        <th className="text-end">İşlem</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {!order?.jobs || order.jobs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-5 text-muted">
                                                <i className="bi bi-box-seam display-4 d-block mb-3 opacity-50"></i>
                                                Henüz iş eklenmedi. Sol taraftan ekleyebilirsiniz.
                                            </td>
                                        </tr>
                                    ) : (
                                        // Reverse list to show newest first
                                        [...order.jobs].reverse().map((job) => (
                                            <tr key={job.id} className={editingJobId === job.id ? 'table-warning' : ''}>
                                                <td className="ps-4 font-monospace fw-bold text-primary">{job.job_barcode}</td>
                                                <td>{job.Coating?.name}</td>
                                                <td className="text-end fw-bold">{job.quantity_received} {job.unit}</td>
                                                <td className="small text-muted">{job.notes || '-'}</td>
                                                <td className="text-end" style={{ minWidth: '180px' }}>
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        className="me-2"
                                                        onClick={() => handleEditJob(job)}
                                                        disabled={!!editingJobId}
                                                    >
                                                        <i className="bi bi-pencil me-1"></i> Düzenle
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => handleDeleteJob(job.id)}
                                                        disabled={!!editingJobId}
                                                    >
                                                        <i className="bi bi-trash me-1"></i> Sil
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>
                        </Card.Body>
                        <Card.Footer className="p-3 bg-white border-top">
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h5 className="mb-0">
                                        Toplam: <span className="text-primary fw-bold">
                                            {order?.jobs?.reduce((sum, j) => sum + Number(j.quantity_received), 0).toFixed(2)} kg
                                        </span>
                                    </h5>
                                    <small className="text-muted">{order?.jobs?.length || 0} parça</small>
                                </div>
                                <Button variant="primary" size="lg" onClick={() => navigate('/orders')}>
                                    <i className="bi bi-check-circle-fill me-2"></i>
                                    Siparişi Tamamla
                                </Button>
                            </div>
                        </Card.Footer>
                    </Card>
                </Col>
            </Row>

            {/* BARCODE MODAL */}
            <Modal show={showSuccessModal} onHide={() => setShowSuccessModal(false)} centered>
                <Modal.Header closeButton className="bg-success text-white">
                    <Modal.Title>İş Eklendi</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center p-4">
                    <div className="mb-3">
                        <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '3rem' }}></i>
                    </div>
                    <h4>Barkod Oluşturuldu</h4>
                    <div className="my-4 p-3 bg-warning bg-opacity-10 border border-warning rounded">
                        <h2 className="font-monospace mb-0">{lastCreatedJob?.job_barcode}</h2>
                    </div>
                    <p className="text-muted">Lütfen barkodu yazdırıp ürüne yapıştırın.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowSuccessModal(false)}>Kapat</Button>
                    <Button variant="primary" onClick={() => window.print()}>
                        <i className="bi bi-printer me-2"></i>
                        Yazdır
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}

export default OrderEntryPage;
