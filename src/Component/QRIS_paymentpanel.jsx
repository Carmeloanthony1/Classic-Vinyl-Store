import { react, useEffect, useState} from 'react';

export default function QRIS_paymentpanel({
    orderId, totalAmount, items = [], customerName = "Customer CVS",
    apiBaseUrl = "http://localhost:8000/api"
}) {
  const [qrisInfo, setQrisInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [remainingSec, setRemainingSec] = useState(null);

  async function handleCreateQris() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${apiBaseUrl}/orders/${orderId}/pay-qris`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: orderId,
          customer_name: customerName,
          payment_method: "QRIS",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gagal membuat QRIS");
      }
      setQrisInfo(data.payment_info || data);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat membuat QRIS");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const expired = qrisInfo?.expiration_date || qrisInfo?.expires_at;
    if(!expired) return;

    const updateTimer = () => {
        const diff = Math.max(0, Math.floor((new Date(exp).getTime() - Date.now()) / 1000));
        setRemainingSec(diff);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [qrisInfo]);

  const formatTime = (sec) => {
    if (sec === null) return "00:00";
    const minute = String(Math.floor(sec/60)).padStart(2, "0");
    const second = String(sec % 60).padStart(2, "0");
    return `${minute}:${second}`;
  };

  const amount = Number(qrisInfo?.expected_amount ?? totalAmount ?? 0).toLocaleString("id-ID");

  return (
    <div className="mt-4 space-y-3">
      {!qrisInfo && (
        <button
          type="button"
          onClick={handleCreateQris}
          disabled={loading}
          className="w-full rounded-lg bg-[#8c6a4a] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#75573b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Membuat QRIS..." : "Bayar Sekarang (QRIS)"}
        </button>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {qrisInfo && (
        <div className="rounded-xl border border-[#b59473] bg-[#faf6f0] p-4 text-sm text-[#3b2f25] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold">QRIS</span>
            <span className="rounded bg-[#eadfce] px-2.5 py-0.5 text-xs font-medium text-[#4a3222]">
              Sisa waktu: {formatTime(remainingSec)}
            </span>
          </div>

          {remainingSec === 0 ? (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 space-y-2">
              <div>Waktu pembayaran QRIS telah habis.</div>
              <button
                type="button"
                onClick={handleCreateQris}
                className="rounded-md bg-[#8c6a4a] px-3 py-1.5 font-medium text-white hover:bg-[#75573b]"
              >
                Buat Ulang QRIS
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-[#dcc8b2] bg-white p-4">
              {qrisInfo.qr_image_url ? (
                <img
                  src={qrisInfo.qr_image_url}
                  alt="QR Code Pembayaran"
                  className="h-48 w-48 object-contain"
                />
              ) : (
                <div className="text-xs text-[#6e5d4f]">
                  QR String: <span className="font-mono break-all">{qrisInfo.qr_string || "-"}</span>
                </div>
              )}
              <div className="text-xs text-[#6e5d4f]">
                Total Tagihan: <strong className="text-[#3b2f25]">Rp {amount}</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}