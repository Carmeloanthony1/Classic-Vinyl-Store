import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function PaymentPaid({ orderData, onClose }) {
  const { orderId, order_id } = useParams();
  const activeOrderId = orderId || order_id;
  const navigate = useNavigate();
  const [order, setOrder] = useState(orderData || null);

  useEffect(() => {
    if (!orderData && activeOrderId) {
      axios
        .get(`http://localhost:8000/api/orders/${activeOrderId}`)
        .then((res) => {
          console.log("Data order:", res.data); // cek status asli dari backend
          setOrder(res.data);
        })
        .catch((err) => console.error("Gagal ambil data order:", err));
    }
  }, [orderData, activeOrderId]);

  if (!order) {
    return <div className="p-8 text-center">Memuat detail pesanan...</div>;
  }

  const formatRupiah = (num) =>
    "Rp " + Number(num || 0).toLocaleString("id-ID");

  const handleClose = () => {
    if (onClose) return onClose();
    navigate(isMembership ? "/orders" : "/Home", { replace: true });
  };

  const isPaid = order.status?.toLowerCase() === "paid";
  const isMembership = order.items?.some((item) => item.item_type === "membership");

  // Jika order BELUM paid, jangan tampilkan halaman Paid!
  if (!isPaid) {
    const firstItem = order.items?.[0];
    const firstProduct = firstItem?.product_id;
    const productId = firstProduct?._id || firstProduct;
    const targetOrderId = order.order_id || activeOrderId;

    return (
      <div className="relative w-full min-h-screen overflow-hidden flex items-center justify-center p-4 font-sans">
        <img
          className="absolute w-full h-full inset-0 z-0 object-cover"
          src="/background_payment.webp"
          alt="background"
        />
        <div className="relative z-10 w-full max-w-md rounded-2xl overflow-hidden shadow-xl bg-white p-6 text-center space-y-4">
          <span className="inline-block text-xs font-semibold px-3 py-1 rounded bg-[#eadfce] text-[#5c3a21]">
            Menunggu Pembayaran
          </span>
          <h2 className="text-xl font-bold text-gray-900">
            Pesanan Belum Dibayar
          </h2>
          <p className="text-sm text-gray-600">
            Order ID <strong>{targetOrderId}</strong> belum terkonfirmasi lunas.
          </p>
          <button
            onClick={() =>
              isMembership || productId
                ? navigate(
                    `/Payment/${isMembership ? "membership" : productId}/${targetOrderId}`,
                    { replace: true }
                  )
                : navigate("/Home", { replace: true })
            }
            className="w-full py-3 rounded-xl bg-[#5c3d2e] text-white font-semibold hover:bg-[#4a3125] transition"
          >
            Lanjutkan Pembayaran
          </button>
        </div>
      </div>
    );
  }

  // Jika order SUDAH paid, tampilkan halaman Paid
  return (
    <div className="relative w-full min-h-screen overflow-hidden flex items-center justify-center p-4 font-sans">
      <img
        className="absolute w-full h-full inset-0 z-0 object-cover"
        src="/background_payment.webp"
        alt="background"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl overflow-hidden shadow-xl bg-white">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#d9b38c] text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#b08968] font-bold">
              CVS
            </div>
            <span className="font-serif tracking-wider text-lg">
              CLASSIC VINYL STORE
            </span>
          </div>
          <button onClick={handleClose} className="text-xl leading-none">
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-[#fdf3e7] p-4 border border-[#f0dfc8]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 font-medium">
                Total Pembayaran
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#5c3d2e] text-white">
                Paid
              </span>
            </div>

            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatRupiah(order.total_price)}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              Order ID : {order.order_id || order.external_id || activeOrderId}
            </p>

            <hr className="my-3 border-[#ead4b8]" />

            <div className="space-y-1.5">
              {(order.items || []).map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="flex items-center justify-between text-sm text-gray-800"
                >
                  <span>
                    {item.item_type === "membership"
                      ? `${item.title || "Classic Vinyl Club"} (${item.subtitle || "Official Pass • 12 Months"})`
                      : item.product_id?.title || `Item #${idx + 1}`} ×{" "}
                    {item.quantity || 1}
                  </span>
                  <span>{formatRupiah(item.total)}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleClose}
            className="w-full py-3.5 rounded-xl bg-[#5c3d2e] text-white font-semibold hover:bg-[#4a3125] transition"
          >
            Paid
          </button>
        </div>
      </div>
    </div>
  );
}
