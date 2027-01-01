import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { fetchWithAuth } from '../utils/fetchWithAuth';

export default function QRIS_paymentpanel({
  orderId,
  totalAmount,
  initialPaymentInfo = null,
  onPaymentCreated,
  apiBaseUrl = 'http://localhost:8000/api',
}) {
  const [qrisInfo, setQrisInfo] = useState(() =>
    initialPaymentInfo?.qr_string ? initialPaymentInfo : null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remainingSec, setRemainingSec] = useState(null);

  const activeQrisInfo =
    qrisInfo || (initialPaymentInfo?.qr_string ? initialPaymentInfo : null);
  const expDate = activeQrisInfo?.expiration_date;

  useEffect(() => {
    if (!expDate) return;

    const updateTimer = () => {
      const targetTime = new Date(expDate).getTime();
      const diffTime_sec = Math.max(
        0,
        Math.floor((targetTime - Date.now()) / 1000)
      );
      setRemainingSec(diffTime_sec);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expDate]);

  async function handleCreateQris() {
    setError('');
    setLoading(true);
    try {
      const res = await fetchWithAuth(
        `${apiBaseUrl}/orders/${orderId}/pay-qris`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: orderId,
            payment_method: 'QRIS',
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal membuat QRIS');
      }
      const paymentInfo = data.payment_info || data;
      setQrisInfo(paymentInfo);
      onPaymentCreated?.(paymentInfo);
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat membuat QRIS');
    } finally {
      setLoading(false);
    }
  }

  const effectiveRemainingSec = expDate ? remainingSec : 0;

  const formatTime = (sec) => {
    if (sec === null) return '00:00';
    const minute = String(Math.floor(sec / 60)).padStart(2, '0');
    const second = String(sec % 60).padStart(2, '0');
    return `${minute}:${second}`;
  };

  const amount = Number(
    activeQrisInfo?.expected_amount ?? totalAmount ?? 0
  ).toLocaleString('id-ID');

  return (
    <div className="mt-4 space-y-3">
      {!activeQrisInfo && (
        <div className="flex flex-col gap-4 bg-white p-5 rounded-2xl border border-[#e5c5a3] shadow-sm">
          <button
            type="button"
            onClick={handleCreateQris}
            disabled={loading}
            className="w-full bg-[#dfb58d] hover:bg-[#cda37b] disabled:opacity-60 text-white font-bold text-lg py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
          >
            {loading ? 'Membuat Pembayaran via QRIS...' : 'Bayar dengan QRIS'}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {activeQrisInfo && (
        <div className="rounded-xl border border-[#b59473] bg-[#faf6f0] p-4 text-sm text-[#3b2f25] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold">QRIS</span>
            <span className="rounded bg-[#eadfce] px-2.5 py-0.5 text-xs font-medium text-[#4a3222]">
              Sisa waktu: {formatTime(effectiveRemainingSec)}
            </span>
          </div>

          {effectiveRemainingSec === 0 ? (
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
              {activeQrisInfo.qr_string ? (
                <div className="rounded-lg border border-[#eadfce] bg-white p-2">
                  <QRCodeSVG value={activeQrisInfo.qr_string} size={192} />
                </div>
              ) : (
                <div className="text-xs text-[#6e5d4f]">
                  QR String tidak tersedia.
                </div>
              )}
              <div className="text-xs text-[#6e5d4f]">
                Total Tagihan:{' '}
                <strong className="text-[#3b2f25]">Rp {amount}</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
