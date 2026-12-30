import { useState } from 'react';
import { fetchWithAuth } from "../utils/fetchWithAuth";

export default function Bca_Paymentpanel({
    orderId,
    totalAmount,
    items = [],
    customerName = "Customer CVS",
    initialPaymentInfo = null,
    onPaymentCreated,
    apiBaseUrl = "http://localhost:8000/api"
}) {
    const [vaInfo, setVaInfo] = useState(() =>
        initialPaymentInfo?.account_number ? initialPaymentInfo : null
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    const activeVaInfo =
        vaInfo || (initialPaymentInfo?.account_number ? initialPaymentInfo : null);


    async function handleCreateBCAVA() {
        setError("");
        setCopied(false);
        setLoading(true);

        try {
            const response = await fetchWithAuth(`${apiBaseUrl}/orders/${orderId}/pay-bca`, {
                method: "POST",
                headers: { "Content-Type":"application/json",},
                body: JSON.stringify({
                    order_id: orderId,
                    items,
                    customer_name : customerName,
                    payment_method : "BCA",
                }),
            });

            const data = await response.json();

            if(!response.ok){
                throw new Error(data.message || "Gagal membuat virtual account BCA");
            }
            
            const paymentInfo = data.payment_info || data;
            setVaInfo(paymentInfo);
            onPaymentCreated?.(paymentInfo);
        } catch (err) {
            setError(err.message || "Terjadi kesalahan saat memproses pembayaran");
        } finally {
            setLoading(false);
        }
    }

    async function handleCopyVA() {
        if(!activeVaInfo?.account_number) return;
        try {
            await navigator.clipboard.writeText(activeVaInfo.account_number);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Gagal menyalin nomor virtual account");
        }
    }

    const displayAmount = Number(activeVaInfo?.expected_amount ?? totalAmount ?? 0).toLocaleString("id-ID");
    return (
    <div className="mt-4 space-y-3">
      {!activeVaInfo && (
      <div className="flex flex-col gap-4 bg-white p-5 rounded-2xl border border-[#e5c5a3] shadow-sm">
        <button
          type="button"
          onClick={handleCreateBCAVA}
          disabled={loading}
          className="w-full bg-[#dfb58d] hover:bg-[#cda37b] disabled:opacity-60 text-white font-bold text-lg py-3.5 rounded-xl transition-all shadow-md cursor-pointer"
        >
          {loading ? "Membuat Pembayaran BCA..." : "Bayar dengan BCA"}
        </button>
      </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {activeVaInfo && (
        <div className="rounded-xl border border-[#b59473] bg-[#faf6f0] p-4 text-sm text-[#3b2f25] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold">
              {activeVaInfo.bank_code || "BCA"} Virtual Account
            </span>
            <span
              className="rounded bg-[#eadfce] px-2 py-0.5 text-xs font-medium text-[#4a3222]"
            >Menunggu Pembayaran</span>
          </div>
            
            <div className="w-full ...">
              <div className="flex items-center justify-between rounded-lg border border-[#dcc8b2] bg-white px-3 py-2">
            <div>
              <div className="text-[11px] text-[#6e5d4f]">Nomor Virtual Account</div>
                <div className="font-mono text-base font-bold tracking-wider select-all">
                  {activeVaInfo.account_number || "-"}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyVA}
                className="rounded-md border border-[#b59473] px-2.5 py-1 text-xs font-medium hover:bg-[#f3ece2]"
                > {copied ? "Tersalin" : "Salin"}
              </button>
            </div>

            <div className="text-xs space-y-1">
              <div>
                Atas Nama: <strong>{activeVaInfo.account_name || customerName}</strong>
              </div>
              <div>
                Total Tagihan: <strong>Rp {displayAmount}</strong>
              </div>
              {activeVaInfo.expiration_date && (
                <div className="text-[#6e5d4f]">
                  Berlaku sampai:{" "}
                  {new Date(activeVaInfo.expiration_date).toLocaleString("id-ID")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
