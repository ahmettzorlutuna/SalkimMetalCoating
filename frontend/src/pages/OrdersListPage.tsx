import { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

interface Order {
    id: number;
    order_number: string;
    order_name: string | null;
    status: 'YENİ' | 'DEVAM_EDİYOR' | 'TAMAMLANDI' | 'SEVK_EDİLDİ';
    created_at: string;
    Customer?: {
        name: string;
    };
}

function OrdersListPage() {
    const [orders, setOrders] = useState<Order[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get<Order[]>('/orders');
            setOrders(response.data);
        } catch (err) {
            setError('Siparişler yüklenirken bir hata oluştu.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Bu siparişi silmek istediğinize emin misiniz?')) {
            try {
                await api.delete(`/orders/${id}`);
                setOrders(orders.filter(o => o.id !== id));
            } catch (err: any) {
                alert(err.response?.data?.message || 'Silme işlemi başarısız.');
            }
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'YENİ': return 'primary';
            case 'DEVAM_EDİYOR': return 'warning';
            case 'TAMAMLANDI': return 'success';
            case 'SEVK_EDİLDİ': return 'info';
            default: return 'secondary';
        }
    };


    if (error) return <Alert variant="danger">{error}</Alert>;

    return (
        <div className="container-fluid py-4">
            <Row className="mb-4 align-items-center">
                <Col>
                    <h2 className="mb-0">
                        <i className="bi bi-list-check me-2"></i>
                        İş Girişi (Siparişler)
                    </h2>
                    <p className="text-muted">Yeni iş girişi yapmak için önce sipariş oluşturun veya mevcut siparişi seçin.</p>
                </Col>
                <Col xs="auto">
                    <Button variant="primary" size="lg" onClick={() => navigate('/orders/new')}>
                        <i className="bi bi-plus-lg me-2"></i>
                        Yeni Sipariş Oluştur
                    </Button>
                </Col>
            </Row>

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
                                <th className="ps-4">Sipariş No</th>
                                <th>Müşteri</th>
                                <th>Sipariş Adı / Not</th>
                                <th>Durum</th>
                                <th>Tarih</th>
                                <th className="text-end pe-4">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 && !loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-5 text-muted">
                                        <i className="bi bi-inbox fs-1 d-block mb-3"></i>
                                        Henüz hiç sipariş bulunmuyor.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="ps-4 fw-bold font-monospace">{order.order_number}</td>
                                        <td>{order.Customer?.name || '-'}</td>
                                        <td>{order.order_name || '-'}</td>
                                        <td>
                                            <Badge bg={getStatusBadge(order.status)} className="px-3 py-2">
                                                {order.status}
                                            </Badge>
                                        </td>
                                        <td>{new Date(order.created_at).toLocaleDateString('tr-TR')}</td>
                                        <td className="text-end pe-4">
                                            <Button
                                                variant="outline-primary"
                                                size="sm"
                                                className="me-2"
                                                onClick={() => navigate(`/orders/${order.id}`)}
                                            >
                                                <i className="bi bi-pencil me-1"></i>
                                                Düzenle / İş Ekle
                                            </Button>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() => handleDelete(order.id)}
                                            >
                                                <i className="bi bi-trash"></i>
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
        </div>
    );
}

export default OrdersListPage;
