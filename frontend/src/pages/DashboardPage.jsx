import { useState, useEffect } from "react";
import api from '../api/api.js';
import { Row, Col, Card, Spinner } from "react-bootstrap";

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        setError("İstatistikler yüklenemedi. Lütfen tekrar deneyin.");
        console.error(err); // Hatanın detayını konsola yaz
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    fetchStats();
  }, []); // Boş bağımlılık dizisi -> sadece ilk render'da çalışır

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
