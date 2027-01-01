import { useState, useEffect } from 'react';
import { fetchWithAuth } from '../utils/fetchWithAuth';

function formatCountdown(time) {
  if (time <= 0) return '00:00';
  const totalSeconds = Math.floor(time / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export default function GOPAY_paymentpanel({
  orderId,
  totalAmount,
  initialPaymentInfo,
  onPaymentCreated,
}) {
  const [gopayInfo, setGopayInfo] = useState(initialPaymentInfo || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remainingTime, setRemainingTime] = useState(0);

  const activeGopayInfo =
    gopayInfo ||
    (initialPaymentInfo?.method === 'GOPAY' ? initialPaymentInfo : null);
  const expTime = activeGopayInfo?.expiration_date
    ? new Date(activeGopayInfo.expiration_date).getTime()
    : 0;

  useEffect(() => {
    if (!expTime) return;

    const updateTimer = () => {
      setRemainingTime(Math.max(0, expTime - Date.now()));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expTime]);

  const effectiveRemainingTime = expTime ? remainingTime : 0;

  const handleCreateGoPay = async () => {
    if (!orderId) {
      setError('Order ID tidak ditemukan.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetchWithAuth(
        `http://localhost:8000/api/orders/${orderId}/pay-gopay`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal membuat pembayaran GoPay');
      }

      setGopayInfo(data.payment_info);
      onPaymentCreated?.(data.payment_info);
    } catch (err) {
      setError(
        err.message || 'Terjadi kesalahan saat membuat pembayaran GoPay'
      );
    } finally {
      setLoading(false);
    }
  };

  const isExpired =
    Boolean(activeGopayInfo?.expiration_date) && effectiveRemainingTime <= 0;
  const payUrl = activeGopayInfo?.checkout_url || activeGopayInfo?.deeplink_url;
  const hasActiveSession =
    activeGopayInfo?.method === 'GOPAY' &&
    (Boolean(activeGopayInfo?.charge_id) ||
      Boolean(payUrl) ||
      Boolean(activeGopayInfo?.expiration_date)) &&
    !isExpired;

  return (
    <div className="flex flex-col gap-4 bg-white p-5 rounded-2xl border border-[#e5c5a3] shadow-sm">
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {!hasActiveSession ? (
        <div className="flex flex-col gap-3">
          {isExpired && (
            <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
              Waktu pembayaran GoPay sebelumnya sudah habis. Buat pembayaran
              baru di bawah ini.
            </p>
          )}
          <button
            type="button"
            onClick={handleCreateGoPay}
            disabled={loading}
            className="w-full bg-[#dfb58d] hover:bg-[#cda37b] disabled:opacity-60 text-white font-bold text-lg py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
          >
            {loading ? 'Membuat Pembayaran GoPay...' : 'Bayar dengan GoPay'}
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-full flex items-center justify-between bg-[#fee7d1]/70 px-3.5 py-2 rounded-xl text-sm">
            <span className="text-gray-700 font-medium">Sisa Waktu</span>
            <span className="font-bold text-[#5c3a21]">
              {formatCountdown(effectiveRemainingTime)}
            </span>
          </div>

          <p className="text-sm text-gray-600">
            Total Tagihan:{' '}
            <strong className="text-gray-900">
              Rp{' '}
              {Number(
                activeGopayInfo?.amount ?? totalAmount ?? 0
              ).toLocaleString('id-ID')}
            </strong>
          </p>

          {payUrl ? (
            <a
              href={payUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-[#dfb58d] hover:bg-[#cda37b] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md"
            >
              Buka Pembayaran GoPay
            </a>
          ) : (
            <div className="w-full p-3 rounded-xl bg-[#fcf9f2] border border-[#e5c5a3] text-xs text-gray-600">
              Permintaan GoPay tercatat (ID:{' '}
              <span className="font-mono">
                {activeGopayInfo?.charge_id || '-'}
              </span>
              ). Link checkout tidak dikembalikan pada mode tes ini—gunakan
              simulasi webhook untuk menguji status <strong>PAID</strong>.
            </div>
          )}

          <button
            type="button"
            onClick={handleCreateGoPay}
            disabled={loading}
            className="text-xs text-[#5c3a21] underline hover:opacity-80 cursor-pointer"
          >
            {loading ? 'Memperbarui...' : 'Buat ulang link pembayaran'}
          </button>
        </div>
      )}
    </div>
  );
}
