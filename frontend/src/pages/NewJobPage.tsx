import { useState, useRef, useEffect } from "react";
import {
  Button,
  Card,
  Table,
  Badge,
  Modal,
  Form,
  Row,
  Col,
  ProgressBar,
} from "react-bootstrap";
import Select from "react-select";
import JsBarcode from "jsbarcode";

/* ============================================================
   TYPES
============================================================ */

interface Cuval {
  id: number;
  kg: number;
  barcode: string;
  status: "bekliyor" | "bitti";
}

interface Job {
  id: number;
  order_name: string;
  customer: string;
  coating: string;
  unit: string;
  total: number;
  completed: number;
  status: "devam" | "tamamlandı";
  cuvallar: Cuval[];
}

interface NewJobForm {
  order_name: string;
  customer: string;
  coating: string;
  unit: string;
}

type OptionType = { label: string; value: string };

/* ============================================================
   BARCODE GENERATOR
============================================================ */

const generateBarcodeNumber = (): string => {
  return Math.floor(Math.random() * 999999999999)
    .toString()
    .padStart(12, "0");
};

/* ============================================================
   SMALL BARCODE CELL (TABLE DISPLAY)
============================================================ */

function BarcodeCell({ value }: { value: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current) {
      JsBarcode(svgRef.current, value, {
        format: "CODE128",
        width: 1.4,
        height: 40,
        displayValue: false,
        margin: 0,
      });
      svgRef.current.setAttribute("width", "120");
      svgRef.current.setAttribute("height", "40");
    }
  }, [value]);

  return <svg ref={svgRef} />;
}

/* ============================================================
   PRINT MODAL (GERÇEK BARKOD GÖRSELİ + OTOMATİK YAZDIRMA)
============================================================ */

interface BarcodePrintModalProps {
  show: boolean;
  barcode: string | null;
  onClose: () => void;
}

function BarcodePrintModal({ show, barcode, onClose }: BarcodePrintModalProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (show && barcode && svgRef.current) {
      JsBarcode(svgRef.current, barcode, {
        format: "CODE128",
        width: 2,
        height: 80,
        displayValue: true,
        margin: 10,
      });

      const t = setTimeout(() => {
        window.print();
        onClose();
      }, 400);

      return () => clearTimeout(t);
    }
  }, [show, barcode, onClose]);

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Barkod Yazdır</Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center">
        <p className="mb-3">
          Etiketi yazdırmak için açılan yazdır penceresini kullanın.
        </p>
        <div className="d-flex justify-content-center">
          <svg ref={svgRef} />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Kapat
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

/* ============================================================
   MAIN PAGE COMPONENT
============================================================ */

function NewJobPage() {
  /* ---------------- MAIN STATES ---------------- */
  const [jobs, setJobs] = useState<Job[]>([]);
  const [finishedJobs, setFinishedJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  /* ---------------- UI STATES ---------------- */
  const [showAddJobModal, setShowAddJobModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showBarcodeScanModal, setShowBarcodeScanModal] = useState(false);

  /* ---------------- BARCODE PRINT STATE ---------------- */
  const [barcodeToPrint, setBarcodeToPrint] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  /* ---------------- BARCODE INPUT ---------------- */
  const [barcodeInput, setBarcodeInput] = useState("");

  /* ---------------- FORM ---------------- */
  const [newJob, setNewJob] = useState<NewJobForm>({
    order_name: "",
    customer: "",
    coating: "",
    unit: "",
  });

  const [cuvalList, setCuvalList] = useState<Cuval[]>([]);
  const [cuvalKg, setCuvalKg] = useState("");

  /* ---------------- FILTER ---------------- */
  const [search, setSearch] = useState("");

  const customerOptions: OptionType[] = [
    { label: "Atilla Metal", value: "Atilla Metal" },
    { label: "Demirci AŞ", value: "Demirci AŞ" },
    { label: "Kaya Makina", value: "Kaya Makina" },
  ];

  const coatingOptions: OptionType[] = [
    { label: "Nikel Kaplama", value: "Nikel Kaplama" },
    { label: "Krom Kaplama", value: "Krom Kaplama" },
    { label: "Çinko Kaplama", value: "Çinko Kaplama" },
  ];

  /* ============================================================
      PARTİ EKLE (HER PARTİDEN SONRA BARKOD YAZDIR)
  ============================================================ */
  const addCuval = () => {
    if (!Number(cuvalKg) || Number(cuvalKg) <= 0) return;

    const newCuval: Cuval = {
      id: Date.now(),
      kg: Number(cuvalKg),
      barcode: generateBarcodeNumber(),
      status: "bekliyor",
    };

    setCuvalList((prev) => [...prev, newCuval]);
    setCuvalKg("");

    // 👉 HER PARTİ EKLENDİKTEN HEMEN SONRA BARKOD YAZDIR
    setBarcodeToPrint(newCuval.barcode);
    setShowPrintModal(true);
  };

  /* ============================================================
      YENİ İŞİ KAYDET (YAZDIRMA YOK, SADECE KAYIT)
  ============================================================ */
  const saveJob = () => {
    if (!newJob.order_name || !newJob.customer || !newJob.coating) {
      alert("Lütfen gerekli alanları doldurun.");
      return;
    }

    if (cuvalList.length === 0) {
      alert("En az 1 parti eklemelisiniz.");
      return;
    }

    const totalKg = cuvalList.reduce((sum, x) => sum + x.kg, 0);

    const job: Job = {
      id: Date.now(),
      ...newJob,
      cuvallar: cuvalList,
      total: totalKg,
      completed: 0,
      status: "devam",
    };

    setJobs((p) => [...p, job]);
    setCuvalList([]);
    setNewJob({ order_name: "", customer: "", coating: "", unit: "" });
    setShowAddJobModal(false);
  };

  /* ============================================================
      BARKOD İLE ÇIKIŞ (GLOBAL)
  ============================================================ */
  const completeCuvalWithBarcode = () => {
    if (!barcodeInput.trim()) return;

    let foundJob: Job | null = null;
    let foundCuval: Cuval | null = null;

    for (const job of jobs) {
      const cuv = job.cuvallar.find((c) => c.barcode === barcodeInput.trim());
      if (cuv) {
        foundJob = job;
        foundCuval = cuv;
        break;
      }
    }

    if (!foundJob || !foundCuval) {
      alert("❌ Bu barkod herhangi bir aktif partiye ait değil!");
      return;
    }

    if (foundCuval.status === "bitti") {
      alert("⚠ Bu parti zaten tamamlanmış!");
      return;
    }

    foundCuval.status = "bitti";
    foundJob.completed += foundCuval.kg;

    if (foundJob.completed >= foundJob.total) {
      foundJob.status = "tamamlandı";
      setFinishedJobs((prev) => [...prev, foundJob]);
      setJobs((prev) => prev.filter((j) => j.id !== foundJob!.id));
      setBarcodeInput("");
      setShowBarcodeScanModal(false);
      return;
    }

    setJobs((prev) =>
      prev.map((j) => (j.id === foundJob!.id ? foundJob! : j))
    );

    setBarcodeInput("");
    setShowBarcodeScanModal(false);
  };

  /* ============================================================
      FILTERED JOBS (TABLO FİLTRESİ)
  ============================================================ */
  const filteredJobs = jobs.filter((job) => {
    const s = search.toLowerCase();
    return (
      job.order_name.toLowerCase().includes(s) ||
      job.customer.toLowerCase().includes(s) ||
      job.coating.toLowerCase().includes(s)
    );
  });

  /* ============================================================
      UI RETURN
  ============================================================ */

  return (
    <div className="container-fluid py-4">
      {/* ÜST MENÜ (Yeni iş modalı açıkken gizle) */}
      {!showAddJobModal && (
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold">📦 Aktif İşler</h2>

          <div className="d-flex gap-3">
            <Button
              variant="dark"
              size="lg"
              onClick={() => setShowBarcodeScanModal(true)}
            >
              <i className="bi bi-upc-scan me-2"></i>
              İş Çıkışı (Barkod)
            </Button>

            <Button
              variant="primary"
              size="lg"
              onClick={() => setShowAddJobModal(true)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Yeni İş Ekle
            </Button>
          </div>
        </div>
      )}

      {/* ARAMA / FİLTRE */}
      <div className="mb-3">
        <Form.Control
          placeholder="🔍 İş, müşteri veya kaplama ara..."
          className="p-3 fw-bold"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ------------------------------------------------------ */}
      {/* AKTİF İŞLER TABLOSU */}
      {/* ------------------------------------------------------ */}

      <Card className="shadow-sm mb-5">
        <Card.Body>
          <Table bordered hover responsive style={{ fontSize: "1.1rem" }}>
            <thead className="table-dark">
              <tr>
                <th>Sipariş</th>
                <th>Müşteri</th>
                <th>Kaplama</th>
                <th>Durum</th>
                <th>İlerleme</th>
              </tr>
            </thead>

            <tbody>
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-muted">
                    Sonuç bulunamadı...
                  </td>
                </tr>
              )}

              {filteredJobs.map((job) => {
                const percent = Math.round(
                  (job.completed / job.total) * 100
                );
                const statusLabel =
                  job.status === "devam" ? "Devam" : "Tamamlandı";

                return (
                  <tr
                    key={job.id}
                    onClick={() => {
                      setSelectedJob(job);
                      setShowDetailModal(true);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <td className="fw-bold">{job.order_name}</td>
                    <td>{job.customer}</td>
                    <td>{job.coating}</td>

                    <td>
                      <Badge
                        bg={job.status === "devam" ? "warning" : "success"}
                        className="px-3 py-2"
                      >
                        {statusLabel}
                      </Badge>
                    </td>

                    <td style={{ minWidth: "140px" }}>
                      <div className="bg-light rounded p-2 shadow-sm">
                        <ProgressBar
                          now={percent}
                          striped={percent < 100}
                          animated={percent < 100}
                          style={{ height: "20px", borderRadius: "8px" }}
                          variant={
                            percent < 40
                              ? "danger"
                              : percent < 70
                              ? "warning"
                              : percent < 100
                              ? "info"
                              : "success"
                          }
                          label={`${percent}%`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* ------------------------------------------------------ */}
      {/* YENİ İŞ EKLEME MODAL */}
      {/* ------------------------------------------------------ */}

      <Modal
        show={showAddJobModal}
        onHide={() => setShowAddJobModal(false)}
        centered
        size="lg"
        backdrop="static"
      >
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Yeni İş Ekle</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            {/* Sipariş Adı */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Sipariş Adı *</Form.Label>
              <Form.Control
                value={newJob.order_name}
                onChange={(e) =>
                  setNewJob({ ...newJob, order_name: e.target.value })
                }
              />
            </Form.Group>

            {/* Müşteri */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Müşteri *</Form.Label>

              <Select<OptionType, false>
                className="text-dark"
                options={customerOptions}
                value={
                  newJob.customer
                    ? customerOptions.find(
                        (opt) => opt.value === newJob.customer
                      ) || null
                    : null
                }
                onChange={(option) =>
                  setNewJob({
                    ...newJob,
                    customer: option ? option.value : "",
                  })
                }
                placeholder="Müşteri seçiniz..."
                isSearchable
              />
            </Form.Group>

            {/* Kaplama + Birim */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Kaplama *</Form.Label>

                  <Select<OptionType, false>
                    className="text-dark"
                    options={coatingOptions}
                    value={
                      newJob.coating
                        ? coatingOptions.find(
                            (opt) => opt.value === newJob.coating
                          ) || null
                        : null
                    }
                    onChange={(option) =>
                      setNewJob({
                        ...newJob,
                        coating: option ? option.value : "",
                        unit: "kg",
                      })
                    }
                    placeholder="Kaplama seçiniz..."
                    isSearchable
                  />
                </Form.Group>
              </Col>

              <Col md={3}>
                <Form.Label className="fw-bold">Birim</Form.Label>
                <Form.Control value={newJob.unit} readOnly />
              </Col>
            </Row>

            <hr />

            {/* PARTİ EKLEME */}
            <h5 className="fw-bold mb-3">📦 Parti Ekle</h5>

            <div className="d-flex gap-2 mb-3">
              <Form.Control
                type="number"
                placeholder="Parti KG"
                value={cuvalKg}
                onChange={(e) => setCuvalKg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCuval();
                  }
                }}
              />
              <Button onClick={addCuval}>Ekle</Button>
            </div>

            {/* Parti Listesi */}
            <Table bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>KG</th>
                  <th>Barkod</th>
                </tr>
              </thead>

              <tbody>
                {cuvalList.map((c, i) => (
                  <tr key={c.id}>
                    <td>{i + 1}</td>
                    <td>{c.kg}</td>
                    <td className="font-monospace fw-bold">{c.barcode}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAddJobModal(false)}
          >
            Kapat
          </Button>

          <Button variant="success" onClick={saveJob}>
            Kaydet
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ------------------------------------------------------ */}
      {/* İŞ DETAY MODALİ */}
      {/* ------------------------------------------------------ */}

      <Modal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>İş Detayı</Modal.Title>
        </Modal.Header>

        {selectedJob && (
          <Modal.Body>
            <h4 className="fw-bold">{selectedJob.order_name}</h4>

            <p className="mb-2">
              <strong>Müşteri:</strong> {selectedJob.customer} <br />
              <strong>Kaplama:</strong> {selectedJob.coating}
            </p>

            {/* Progress Bar */}
            <div className="bg-light p-3 rounded shadow-sm mb-4">
              <ProgressBar
                now={Math.round(
                  (selectedJob.completed / selectedJob.total) * 100
                )}
                striped={selectedJob.completed < selectedJob.total}
                animated={selectedJob.completed < selectedJob.total}
                variant={
                  selectedJob.completed < selectedJob.total / 2
                    ? "danger"
                    : selectedJob.completed < selectedJob.total
                    ? "info"
                    : "success"
                }
                style={{ height: "28px" }}
                label={`${Math.round(
                  (selectedJob.completed / selectedJob.total) * 100
                )}%  (${selectedJob.completed}/${selectedJob.total} kg)`}
              />
            </div>

            {/* Parti Listesi */}
            <h5 className="fw-bold">Partiler</h5>

            <Table bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>KG</th>
                  <th>Durum</th>
                  <th>Barkod No</th>
                  <th>Barkod</th>
                  <th>Yazdır</th>
                </tr>
              </thead>

              <tbody>
                {selectedJob.cuvallar.map((c, i) => {
                  const cuvStatusLabel =
                    c.status === "bitti" ? "Tamamlandı" : "Devam";

                  return (
                    <tr key={c.id}>
                      <td>{i + 1}</td>
                      <td>{c.kg}</td>
                      <td>
                        <Badge
                          bg={c.status === "bitti" ? "success" : "warning"}
                          className="px-3 py-2"
                        >
                          {cuvStatusLabel}
                        </Badge>
                      </td>
                      <td className="font-monospace fw-bold">{c.barcode}</td>
                      <td style={{ width: 140 }}>
                        <div className="d-flex justify-content-center">
                          <BarcodeCell value={c.barcode} />
                        </div>
                      </td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => {
                            setBarcodeToPrint(c.barcode);
                            setShowPrintModal(true);
                          }}
                        >
                          Yazdır
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </Modal.Body>
        )}
      </Modal>

      {/* ------------------------------------------------------ */}
      {/* BARKOD OKUTMA MODALI (İŞ ÇIKIŞ) */}
      {/* ------------------------------------------------------ */}

      <Modal
        show={showBarcodeScanModal}
        onHide={() => setShowBarcodeScanModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>İş Çıkışı - Barkod Okut</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">
              Barkodu okutun veya manuel yazın:
            </Form.Label>

            <Form.Control
              autoFocus
              className="text-center fs-4 fw-bold"
              placeholder="Barkod giriniz..."
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  completeCuvalWithBarcode();
                }
              }}
            />
          </Form.Group>

          <p className="text-muted small">
            Barkod okutulduğunda sistem otomatik ilgili partiyi bulur ve
            tamamlar. İş tamamen bittiğinde “Biten İşler”e taşınır.
          </p>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowBarcodeScanModal(false)}
          >
            Kapat
          </Button>

          <Button variant="success" onClick={completeCuvalWithBarcode}>
            Onayla
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ------------------------------------------------------ */}
      {/* BİTEN İŞLER */}
      {/* ------------------------------------------------------ */}

      {finishedJobs.length > 0 && (
        <Card className="shadow-sm border-success mt-5">
          <Card.Header className="bg-success text-white">
            <h4 className="mb-0">✔ Biten İşler</h4>
          </Card.Header>

          <Card.Body>
            <Table bordered hover responsive>
              <thead>
                <tr>
                  <th>Sipariş</th>
                  <th>Müşteri</th>
                  <th>Toplam KG</th>
                  <th>Durum</th>
                </tr>
              </thead>

              <tbody>
                {finishedJobs.map((job) => (
                  <tr key={job.id}>
                    <td className="fw-bold">{job.order_name}</td>
                    <td>{job.customer}</td>
                    <td>{job.total}</td>
                    <td>
                      <Badge bg="success" className="px-3 py-2">
                        Tamamlandı
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* ------------------------------------------------------ */}
      {/* BARKOD YAZDIRMA MODALI */}
      {/* ------------------------------------------------------ */}
      <BarcodePrintModal
        show={showPrintModal}
        barcode={barcodeToPrint}
        onClose={() => {
          setShowPrintModal(false);
          setBarcodeToPrint(null);
        }}
      />
    </div>
  );
}

export default NewJobPage;
