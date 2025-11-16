import { useState, useEffect } from "react";
import Barcode from "react-barcode";
import { Plus } from "react-bootstrap-icons";
import Sidebar from "../components/Sidebar";
import "./css/JobPage.css";

type Job = {
  id: number;
  musteri: string;
  barkod: string;
  urun: string;
  tur: string;
  isiAlan: string;
  olusturmaTarihi: string;
  kilogram: number;
};

type JobPageProps = {
  isAdmin: boolean;
};

const formatDate = (dateString: string) => {
  const [year, month, day] = dateString.split("-");
  return `${day}.${month}.${year}`;
};

export default function JobPage({ isAdmin }: JobPageProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [barcode, setBarcode] = useState("");
  const [showAddJob, setShowAddJob] = useState(false);
  const [newJob, setNewJob] = useState({ musteri: "", tur: "", kilogram: 0 });
  const [addedJobInfo, setAddedJobInfo] = useState<Job | null>(null);

  // Filtre state’leri — DOĞRU YER BURASI!
  const [filterMusteri, setFilterMusteri] = useState("");
  const [filterTur, setFilterTur] = useState("");
  const [filterIsiAlan, setFilterIsiAlan] = useState("");

  useEffect(() => {
    setJobs([
      { id: 1, musteri: "Ahmet", barkod: "100000000001", urun: "Ürün A", tur: "Çelik Kaplama A", isiAlan: "Ali", olusturmaTarihi: "2025-11-14", kilogram: 12 },
      { id: 2, musteri: "Mehmet", barkod: "100000000002", urun: "Ürün B", tur: "Çelik Kaplama B", isiAlan: "Veli", olusturmaTarihi: "2025-11-14", kilogram: 8 },
      { id: 3, musteri: "Ayşe", barkod: "100000000003", urun: "Ürün C", tur: "Çelik Kaplama C", isiAlan: "Can", olusturmaTarihi: "2025-11-13", kilogram: 15 },
      { id: 4, musteri: "Fatma", barkod: "100000000004", urun: "Ürün D", tur: "Çelik Kaplama A", isiAlan: "Deniz", olusturmaTarihi: "2025-11-12", kilogram: 5 },
      { id: 5, musteri: "Ali", barkod: "100000000005", urun: "Ürün E", tur: "Çelik Kaplama B", isiAlan: "Ayhan", olusturmaTarihi: "2025-11-11", kilogram: 7 },
      { id: 6, musteri: "Veli", barkod: "100000000006", urun: "Ürün F", tur: "Çelik Kaplama C", isiAlan: "Burak", olusturmaTarihi: "2025-11-10", kilogram: 9 },
      { id: 7, musteri: "Can", barkod: "100000000007", urun: "Ürün G", tur: "Çelik Kaplama A", isiAlan: "Cem", olusturmaTarihi: "2025-11-09", kilogram: 11 },
      { id: 8, musteri: "Cem", barkod: "100000000008", urun: "Ürün H", tur: "Çelik Kaplama B", isiAlan: "Ece", olusturmaTarihi: "2025-11-08", kilogram: 6 },
      { id: 9, musteri: "Ece", barkod: "100000000009", urun: "Ürün I", tur: "Çelik Kaplama C", isiAlan: "Furkan", olusturmaTarihi: "2025-11-07", kilogram: 10 },
      { id: 10, musteri: "Furkan", barkod: "100000000010", urun: "Ürün J", tur: "Çelik Kaplama A", isiAlan: "Gamze", olusturmaTarihi: "2025-11-06", kilogram: 13 },
    ]);
  }, []);

  const completeJob = (jobId: number) => {
    setJobs(jobs.filter((j) => j.id !== jobId));
    setSelectedJob(null);
  };

  const deleteJob = (jobId: number) => {
    if (!isAdmin) return;
    setJobs(jobs.filter((j) => j.id !== jobId));
    setSelectedJob(null);
  };

  const generateEAN13 = (id: number) => {
    return (100000000000 + id).toString();
  };

  const addJob = () => {
    const newId = Math.max(...jobs.map((j) => j.id)) + 1;

    const job = {
      ...newJob,
      id: newId,
      barkod: generateEAN13(newId),
      urun: `Ürün ${String.fromCharCode(64 + newId)}`,
      isiAlan: "",
      olusturmaTarihi: new Date().toISOString().slice(0, 10),
    } as Job;

    setJobs([...jobs, job]);
    setAddedJobInfo(job);
    setNewJob({ musteri: "", tur: "", kilogram: 0 });
    setShowAddJob(false);
  };

  // ---------------------- FİLTRELER ----------------------
  const filteredJobs = jobs.filter((j) =>
    (barcode === "" || j.barkod.includes(barcode)) &&
    (filterMusteri === "" || j.musteri === filterMusteri) &&
    (filterTur === "" || j.tur === filterTur) &&
    (filterIsiAlan === "" || j.isiAlan === filterIsiAlan)
  );

  return (
    <div className="d-flex vh-100 job-page-container">
      <Sidebar />

      <div className="main-content p-5">

        {/* ÜST BAŞLIK */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2>İş Girişi</h2>
          <button className="btn btn-primary btn-lg d-flex align-items-center" onClick={() => setShowAddJob(true)}>
            <Plus className="me-1" /> İş Ekle
          </button>
        </div>

        {/* Barkod Arama */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="Barkod giriniz..."
            className="form-control form-control-lg barcode-input"   // ← buraya barcode-input eklendi
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const foundJob = jobs.find((j) => j.barkod === barcode);
                if (foundJob) {
                  setSelectedJob(foundJob);  // popup aç
                  setBarcode("");            // input temizle
                } else {
                  alert("Bu barkodla eşleşen iş bulunamadı!");
                }
              }
            }}
          />
        </div>


        {/* ---------- FİLTRE PANELİ ---------- */}
        <div className="filter-container mb-4">

          <div className="filter-group">
            <label className="form-label fw-semibold">Müşteri</label>
            <select
              className="form-select"
              value={filterMusteri}
              onChange={(e) => setFilterMusteri(e.target.value)}
            >
              <option value="">Hepsi</option>
              {[...new Set(jobs.map((j) => j.musteri))].map((m, i) => (
                <option key={i} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="form-label fw-semibold">Kaplama</label>
            <select
              className="form-select"
              value={filterTur}
              onChange={(e) => setFilterTur(e.target.value)}
            >
              <option value="">Hepsi</option>
              {[...new Set(jobs.map((j) => j.tur))].map((t, i) => (
                <option key={i} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="form-label fw-semibold">İşi Alan</label>
            <select
              className="form-select"
              value={filterIsiAlan}
              onChange={(e) => setFilterIsiAlan(e.target.value)}
            >
              <option value="">Hepsi</option>
              {[...new Set(jobs.map((j) => j.isiAlan))].map((p, i) => (
                <option key={i} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Temizle butonu */}
          <button
            className="btn btn-secondary clear-btn"
            onClick={() => {
              setFilterMusteri("");
              setFilterTur("");
              setFilterIsiAlan("");
            }}
          >
            Temizle
          </button>

        </div>


        {/* ---------------- T A B L O ---------------- */}
        <table className="job-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Müşteri</th>
              <th>Barkod</th>
              <th>Kaplama</th>
              <th>İşi Alan</th>
              <th>Oluşturma Tarihi</th>
            </tr>
          </thead>

          <tbody>
            {filteredJobs.map((job, index) => (
              <tr key={job.id} className="job-row" onClick={() => setSelectedJob(job)}>
                <td>{index + 1}</td>
                <td>{job.musteri}</td>
                <td>{job.barkod}</td>
                <td>{job.tur}</td>
                <td>{job.isiAlan}</td>
                <td>{formatDate(job.olusturmaTarihi)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Aktif iş sayısı */}
        <div className="mt-3 fw-bold fs-5">
          Aktif İş Sayısı: {filteredJobs.length}
        </div>

        {/* --------------------------------------------------------------
            POPUP - Arkadaki siyah overlay
        -------------------------------------------------------------- */}
        {(selectedJob || showAddJob) && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0,0,0,0.4)",
              zIndex: 999,
            }}
            onClick={() => {
              setSelectedJob(null);
              setShowAddJob(false);
            }}
          />
        )}

        {/* --------------------------------------------------------------
            İ Ş   D E T A Y    P O P U P
        -------------------------------------------------------------- */}
        {selectedJob && (
          <div
            className="popup-card card p-4"
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 450,
              borderRadius: 16,
              backgroundColor: "var(--card-bg)",
              color: "var(--text)",
              zIndex: 1000,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* X BUTTON */}
            <button
              onClick={() => setSelectedJob(null)}
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                background: "none",
                border: "none",
                fontSize: "1.6rem",
                color: "var(--text)",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <h4 className="mb-3">İş Detayı</h4>

            <div id="barcode-to-print" className="print-label" style={{ margin: "1rem auto" }}>
              <Barcode value={selectedJob.barkod} format="EAN13" width={2} height={80} />
            </div>

            <div className="job-detail-info mt-3">
              <div className="job-detail-row"><span className="job-detail-label">Müşteri</span><span className="job-detail-value">{selectedJob.musteri}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Barkod</span><span className="job-detail-value">{selectedJob.barkod}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Ürün</span><span className="job-detail-value">{selectedJob.urun}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Kaplama</span><span className="job-detail-value">{selectedJob.tur}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">İşi Alan</span><span className="job-detail-value">{selectedJob.isiAlan}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Oluşturma Tarihi</span><span className="job-detail-value">{formatDate(selectedJob.olusturmaTarihi)}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Kilogram</span><span className="job-detail-value">{selectedJob.kilogram} kg</span></div>
            </div>

            <div className="d-flex justify-content-center gap-3 mt-3">
              <button className="btn btn-success btn-lg" onClick={() => completeJob(selectedJob.id)}>
                İşi Tamamla
              </button>

              {isAdmin && (
                <button className="btn btn-danger btn-lg" onClick={() => deleteJob(selectedJob.id)}>
                  İşi Sil
                </button>
              )}
            </div>

            <div className="d-flex justify-content-center gap-3 mt-3">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  const printContents = document.getElementById("barcode-to-print")?.innerHTML;
                  const originalContents = document.body.innerHTML;

                  if (printContents) {
                    document.body.innerHTML = printContents;
                    window.print();
                    document.body.innerHTML = originalContents;
                    window.location.reload();
                  }
                }}
              >
                Barkodu Yazdır
              </button>
            </div>

          </div>
        )}

        {/* --------------------------------------------------------------
            Y E N İ   İ Ş   E K L E  P O P U P
        -------------------------------------------------------------- */}
        {showAddJob && (
          <div
            className="popup-card card p-4"
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 400,
              borderRadius: 16,
              backgroundColor: "var(--card-bg)",
              color: "var(--text)",
              zIndex: 1000,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Yeni İş Ekle</h4>

            <div className="mb-3">
              <label className="form-label">Müşteri</label>
              <select
                className="form-select"
                value={newJob.musteri}
                onChange={(e) => setNewJob({ ...newJob, musteri: e.target.value })}
              >
                <option value="">Seçiniz...</option>
                {[...new Set(jobs.map((j) => j.musteri))].map((m, i) => (
                  <option key={i} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Kaplama</label>
              <select
                className="form-select"
                value={newJob.tur}
                onChange={(e) => setNewJob({ ...newJob, tur: e.target.value })}
              >
                <option value="">Seçiniz...</option>
                <option value="Çelik Kaplama A">Çelik Kaplama A</option>
                <option value="Çelik Kaplama B">Çelik Kaplama B</option>
                <option value="Çelik Kaplama C">Çelik Kaplama C</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Kilogram</label>
              <input
                type="number"
                className="form-control"
                value={newJob.kilogram}
                onChange={(e) => setNewJob({ ...newJob, kilogram: Number(e.target.value) })}
              />
            </div>

            <div className="d-flex justify-content-between mt-3">
              <button className="btn btn-secondary" onClick={() => setShowAddJob(false)}>İptal</button>
              <button className="btn btn-primary" onClick={addJob}>Kaydet</button>
            </div>
          </div>
        )}

        {/* --------------------------------------------------------------
            Y E N İ   İ Ş   B İ L D İ R İ M   P O P U P
        -------------------------------------------------------------- */}
        {addedJobInfo && (
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 420,
              padding: "25px",
              borderRadius: "14px",
              backgroundColor: "var(--card-bg)",
              color: "var(--text)",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
              zIndex: 2000,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ textAlign: "center", marginBottom: "15px" }}>🎉 Yeni İş Eklendi</h3>

            <div
              id="print-added-job-barcode"
              style={{
                background: "white",
                padding: "15px",
                borderRadius: "8px",
                textAlign: "center",
                color: "black",
              }}
            >
              <Barcode value={addedJobInfo.barkod} format="EAN13" width={2} height={90} />
            </div>

            <div style={{ marginTop: "20px" }}>
              <div className="job-detail-row"><span className="job-detail-label">Barkod</span><span className="job-detail-value">{addedJobInfo.barkod}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Müşteri</span><span className="job-detail-value">{addedJobInfo.musteri}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Kaplama</span><span className="job-detail-value">{addedJobInfo.tur}</span></div>
              <div className="job-detail-row"><span className="job-detail-label">Kilogram</span><span className="job-detail-value">{addedJobInfo.kilogram} kg</span></div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                className="btn btn-primary w-50"
                onClick={() => {
                  const printContents = document.getElementById("print-added-job-barcode")?.innerHTML;
                  const originalContents = document.body.innerHTML;

                  if (printContents) {
                    document.body.innerHTML = printContents;
                    window.print();
                    document.body.innerHTML = originalContents;
                    window.location.reload();
                  }
                }}
              >
                Yazdır
              </button>

              <button className="btn btn-danger w-50" onClick={() => setAddedJobInfo(null)}>
                Kapat
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
