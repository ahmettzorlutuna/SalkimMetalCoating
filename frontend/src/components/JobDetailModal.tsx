import "./JobDetailModal.css";

export default function JobDetailModal({ job, onClose }: any) {
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  return (
    <div className="job-modal-backdrop">
      <div className="job-modal">
        <h4>İş Detayı</h4>
        <p><strong>Müşteri:</strong> {job.musteri}</p>
        <p><strong>Barkod:</strong> {job.barkod}</p>
        <p><strong>Ürün:</strong> {job.urun}</p>
        <p><strong>İşi Alan:</strong> {job.alan}</p>
        <p><strong>Oluşturma Tarihi:</strong> {job.tarih}</p>

        <div className="modal-buttons">
          <button className="complete-btn">İş Tamamlandı</button>

          {isAdmin && (
            <button className="delete-btn">İşi Sil</button>
          )}
        </div>

        <button className="close-btn" onClick={onClose}>Kapat</button>
      </div>
    </div>
  );
}
