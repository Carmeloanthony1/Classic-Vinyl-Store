import { react, useState} from 'react';

export default function Bca_Paymentpanel({
    orderId, totalAmount, items = [], customerName = "Customer CVS",
    apiBaseUrl = "http://localhost:8000/api"
}) {
    const [vaInfo, setVaInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);
    const [orderStatus, setOrderStatus] = useState("Pending");
    const isPaid = orderStatus?.toLowerCase() === "paid";


    async function handleCreateBCAVA() {
        setError("");
        setCopied(false);
        setLoading(true);

        try {
            const response = await fetch(`${apiBaseUrl}/orders/${orderId}/pay-bca`, {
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
            
            setVaInfo(data.payment_info || data);
        } catch (err) {
            setError(err.message || "Terjadi kesalahan saat memproses pembayaran");
        } finally {
            setLoading(false);
        }
    }

    async function handleCopyVA() {
        if(!vaInfo?.account_number) return;
        try {
            await navigator.clipboard.writeText(vaInfo.account_number);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError("Gagal menyalin nomor virtual account");
        }
    }

    const displayAmount = Number(vaInfo?.expected_amount ?? totalAmount ?? 0).toLocaleString("id-ID");
    return (
    <div className="mt-4 space-y-3">
      {!vaInfo && (
        <button
          type="button"
          onClick={handleCreateBCAVA}
          disabled={loading}
          className="w-full rounded-lg bg-[#8c6a4a] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#75573b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Membuat Nomor VA BCA..." : "Bayar Sekarang (BCA VA)"}
        </button>
      )}

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      {vaInfo && (
        <div className="rounded-xl border border-[#b59473] bg-[#faf6f0] p-4 text-sm text-[#3b2f25] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold">
              {vaInfo.bank_code || "BCA"} Virtual Account
            </span>
            <span
              className={
                isPaid
                  ? "rounded bg-[#4a3222] px-2.5 py-0.5 text-xs font-semibold text-white"
                  : "rounded bg-[#eadfce] px-2 py-0.5 text-xs font-medium text-[#4a3222]"
              }
            >
              {isPaid ? "Paid" : "Menunggu Pembayaran"}
            </span>
          </div>
          
          {isPaid ? (
            <div className="flex w-full items-center justify-center rounded-xl bg-[#4a3222] px-6 py-8 text-white shadow-sm">
              <span className="text-lg font-semibold tracking-wide">Paid</span>
            </div>
          ) : (
            <div className="w-full ...">
              <div className="flex items-center justify-between rounded-lg border border-[#dcc8b2] bg-white px-3 py-2">
            <div>
              <div className="text-[11px] text-[#6e5d4f]">Nomor Virtual Account</div>
                <div className="font-mono text-base font-bold tracking-wider select-all">
                  {vaInfo.account_number || "-"}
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
                Atas Nama: <strong>{vaInfo.account_name || customerName}</strong>
              </div>
              <div>
                Total Tagihan: <strong>Rp {displayAmount}</strong>
              </div>
              {vaInfo.expiration_date && (
                <div className="text-[#6e5d4f]">
                  Berlaku sampai:{" "}
                  {new Date(vaInfo.expiration_date).toLocaleString("id-ID")}
                </div>
              )}
            </div>
          </div>
          )}
          
        </div>
      )}
    </div>
  );
}