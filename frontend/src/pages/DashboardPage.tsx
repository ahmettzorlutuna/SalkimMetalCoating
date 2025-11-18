import { useState, useEffect } from "react";
import api from '../api/api';
import { Row, Col, Card, Spinner, Alert, ProgressBar } from "react-bootstrap";

interface DashboardStats {
  today: {
    jobs_count: number;
    received_kg: number;
    shipped_kg: number;
  };
  month: {
    jobs_count: number;
    received_kg: number;
    shipped_kg: number;
  };
  status: {
    waiting: number;
    in_progress: number;
    completed: number;
    total_stock: number;
  };
  top_customers: Array<{
    customer_id: number;
    total_quantity: number;
    job_count: number;
    Customer: {
      name: string;
    };
  }>;
}

interface DetailedStats {
  by_coating: Array<{
    coating_id: number;
    total_quantity: number;
    job_count: number;
    Coating: {
      name: string;
      unit: string;
    };
  }>;
  by_department: Array<{
    department_id: number;
    total_quantity: number;
    job_count: number;
    Department: {
      name: string;
    };
  }>;
}

function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [detailedStats, setDetailedStats] = useState<DetailedStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, detailedRes] = await Promise.all([
        api.get<DashboardStats>('/dashboard/stats'),
        api.get<DetailedStats>('/dashboard/detailed')
      ]);
      
      setStats(statsRes.data);
      setDetailedStats(detailedRes.data);
    } catch {
      setError("İstatistikler yüklenemedi. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Yükleniyor...</span>
        </Spinner>
        <p>Veriler yükleniyor...</p>
      </div>
    );
  }
  
  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (!stats) {
    return <Alert variant="warning">Veri bulunamadı.</Alert>;
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-speedometer2 me-2"></i>
          Ana Panel (Dashboard)
        </h2>
        <button className="btn btn-outline-primary btn-sm" onClick={fetchStats}>
          <i className="bi bi-arrow-clockwise me-1"></i>
          Yenile
        </button>
      </div>

      {/* BUGÜN - KPI KARTLARI */}
      <h5 className="text-muted mb-3">
        <i className="bi bi-calendar-day me-2"></i>
        Bugün
      </h5>
      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-0 bg-primary text-white">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-white-50 mb-1">GELEN İŞLER</h6>
                  <h2 className="mb-0">{stats.today.jobs_count}</h2>
                  <small className="text-white-50">adet parti</small>
                </div>
                <i className="bi bi-box-seam" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 bg-success text-white">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-white-50 mb-1">GELEN MİKTAR</h6>
                  <h2 className="mb-0">{stats.today.received_kg.toFixed(2)}</h2>
                  <small className="text-white-50">kg</small>
                </div>
                <i className="bi bi-arrow-down-circle" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0 bg-info text-white">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-white-50 mb-1">SEVK EDİLEN</h6>
                  <h2 className="mb-0">{stats.today.shipped_kg.toFixed(2)}</h2>
                  <small className="text-white-50">kg</small>
                </div>
                <i className="bi bi-truck" style={{ fontSize: '3rem', opacity: 0.3 }}></i>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* BU AY - KPI KARTLARI */}
      <h5 className="text-muted mb-3 mt-5">
        <i className="bi bi-calendar-month me-2"></i>
        Bu Ay
      </h5>
      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-primary">
            <Card.Body>
              <h6 className="text-muted">Toplam İş Sayısı</h6>
              <h3 className="text-primary mb-0">{stats.month.jobs_count} <small className="text-muted">adet</small></h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-success">
            <Card.Body>
              <h6 className="text-muted">Gelen Miktar</h6>
              <h3 className="text-success mb-0">{stats.month.received_kg.toFixed(2)} <small className="text-muted">kg</small></h3>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-info">
            <Card.Body>
              <h6 className="text-muted">Sevk Edilen</h6>
              <h3 className="text-info mb-0">{stats.month.shipped_kg.toFixed(2)} <small className="text-muted">kg</small></h3>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* DURUM BAZINDA STOK */}
      <h5 className="text-muted mb-3 mt-5">
        <i className="bi bi-pie-chart me-2"></i>
        Durum Bazlı Stok
      </h5>
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0" style={{ borderLeft: '4px solid #dc3545' }}>
            <Card.Body>
              <h6 className="text-muted">GELDI (Bekliyor)</h6>
              <h4 className="text-danger mb-0">{stats.status.waiting.toFixed(2)} kg</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0" style={{ borderLeft: '4px solid #ffc107' }}>
            <Card.Body>
              <h6 className="text-muted">KAPLAMADA</h6>
              <h4 className="text-warning mb-0">{stats.status.in_progress.toFixed(2)} kg</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0" style={{ borderLeft: '4px solid #28a745' }}>
            <Card.Body>
              <h6 className="text-muted">TAMAMLANDI</h6>
              <h4 className="text-success mb-0">{stats.status.completed.toFixed(2)} kg</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0 bg-dark text-white">
            <Card.Body>
              <h6 className="text-white-50">TOPLAM STOK</h6>
              <h4 className="mb-0">{stats.status.total_stock.toFixed(2)} kg</h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* EN ÇOK İŞ YAPILAN MÜŞTERİLER */}
      {stats.top_customers && stats.top_customers.length > 0 && (
        <>
          <h5 className="text-muted mb-3 mt-5">
            <i className="bi bi-trophy me-2"></i>
            En Çok İş Yapılan Müşteriler (Top 5)
          </h5>
          <Row>
            {stats.top_customers.map((customer, index) => (
              <Col md={4} key={customer.customer_id} className="mb-3">
                <Card className="shadow-sm">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="mb-1">
                          <span className="badge bg-primary me-2">#{index + 1}</span>
                          {customer.Customer.name}
                        </h6>
                        <div className="text-muted small">
                          <i className="bi bi-box me-1"></i>
                          {customer.job_count} iş
                        </div>
                      </div>
                      <div className="text-end">
                        <h5 className="mb-0 text-success">{Number(customer.total_quantity).toFixed(2)}</h5>
                        <small className="text-muted">kg</small>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}

      {/* KAPLAMA TÜRÜNE GÖRE DAĞILIM */}
      {detailedStats?.by_coating && detailedStats.by_coating.length > 0 && (
        <>
          <h5 className="text-muted mb-3 mt-5">
            <i className="bi bi-palette-fill me-2"></i>
            Kaplama Türüne Göre İş Dağılımı
          </h5>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              {detailedStats.by_coating.map((coating) => {
                const maxQuantity = Math.max(...detailedStats.by_coating.map(c => Number(c.total_quantity)));
                const percentage = (Number(coating.total_quantity) / maxQuantity) * 100;
                
                return (
                  <div key={coating.coating_id} className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div>
                        <strong>{coating.Coating.name}</strong>
                        <span className="text-muted ms-2">({coating.job_count} iş)</span>
                      </div>
                      <span className="text-primary fw-bold">
                        {Number(coating.total_quantity).toFixed(2)} {coating.Coating.unit}
                      </span>
                    </div>
                    <ProgressBar 
                      now={percentage} 
                      variant="primary" 
                      style={{ height: '8px' }}
                    />
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </>
      )}

      {/* BÖLÜME GÖRE DAĞILIM */}
      {detailedStats?.by_department && detailedStats.by_department.length > 0 && (
        <>
          <h5 className="text-muted mb-3 mt-5">
            <i className="bi bi-diagram-3 me-2"></i>
            Bölümlere Göre İş Dağılımı
          </h5>
          <Card className="shadow-sm mb-4">
            <Card.Body>
              {detailedStats.by_department.map((dept) => {
                const maxQuantity = Math.max(...detailedStats.by_department.map(d => Number(d.total_quantity)));
                const percentage = (Number(dept.total_quantity) / maxQuantity) * 100;
                
                return (
                  <div key={dept.department_id} className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div>
                        <strong>{dept.Department.name}</strong>
                        <span className="text-muted ms-2">({dept.job_count} iş)</span>
                      </div>
                      <span className="text-success fw-bold">
                        {Number(dept.total_quantity).toFixed(2)} kg
                      </span>
                    </div>
                    <ProgressBar 
                      now={percentage} 
                      variant="success" 
                      style={{ height: '8px' }}
                    />
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
