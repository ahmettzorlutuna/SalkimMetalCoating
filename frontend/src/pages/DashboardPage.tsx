import { useState, useEffect } from "react";
import api from '../api/api';
import { Row, Col, Card, Spinner, Alert } from "react-bootstrap";

interface Stats {
  jobsGelen: number;
  jobsKaplamada: number;
  jobsTamamlandi: number;
  sevkedilenBugun: number;
}

function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get<Stats>('/dashboard/stats');
      setStats(response.data);
    } catch (err) {
      setError("İstatistikler yüklenemedi. Lütfen tekrar deneyin.");
      console.error(err);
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
    <div>
      <h2 className="mb-4">Ana Panel (Dashboard)</h2>
      <Row>
        <Col md={3}>
          <Card bg="primary" text="white" className="mb-3">
            <Card.Body>
              <Card.Title>📥 YENİ GELEN İŞLER</Card.Title>
              <Card.Text style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
                {stats.jobsGelen}
              </Card.Text>
              <Card.Subtitle>Parti (Kaplama Bekliyor)</Card.Subtitle>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card bg="warning" text="dark" className="mb-3">
            <Card.Body>
              <Card.Title>⚙️ AKTİF KAPLAMADA</Card.Title>
              <Card.Text style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
                {stats.jobsKaplamada}
              </Card.Text>
              <Card.Subtitle>Parti (İşlemde)</Card.Subtitle>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card bg="success" text="white" className="mb-3">
            <Card.Body>
              <Card.Title>✅ SEVK BEKLEYENLER</Card.Title>
              <Card.Text style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
                {stats.jobsTamamlandi}
              </Card.Text>
              <Card.Subtitle>Parti (Paketlenecek)</Card.Subtitle>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card bg="info" text="white" className="mb-3">
            <Card.Body>
              <Card.Title>🚚 BUGÜN SEVK EDİLEN</Card.Title>
              <Card.Text style={{ fontSize: "2.5rem", fontWeight: "bold" }}>
                {stats.sevkedilenBugun}
              </Card.Text>
              <Card.Subtitle>Parti (Tamamlandı)</Card.Subtitle>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default DashboardPage;
