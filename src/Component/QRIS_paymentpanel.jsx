import { react, useState} from 'react';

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
}