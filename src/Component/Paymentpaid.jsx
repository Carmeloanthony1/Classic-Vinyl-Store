import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function PaymentPaid({ orderData, onClose }){
    const { orderId } = useParams();  
    const navigate = useNavigate();
    const [order, setOrder] = useState(orderData);
    
    useEffect(() => {
        if(!orderData && orderId) {
            axios.get('http://localhost:8000/api/orders/${orderId}')
            .then((res) => setOrder(res.data))
            .catch((err) => console.error("Gagal ambil data order:", err));
        }
    }, [orderData, orderId]);

    if (!order) return <div className="p-8 text-center">Memuat detail pesanan...</div>;
    const formatRupiah = (num) = "Rp " + Number(num || 0).toLocaleString("id-ID");
    
    const handleClose = () => {
        if (onClose) return onClose();
        
        navigate("/"); // arahkan ke beranda / riwayat order
    };

    
    return (
    <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-xl bg-white">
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
            {formatRupiah(order.total_amount)}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            Order ID : {order.external_id || order.order_id}
          </p>

          <hr className="my-3 border-[#ead4b8]" />

          <div className="space-y-1.5">
            {(order.items || []).map((item, idx) => (
              <div
                key={item._id || idx}
                className="flex items-center justify-between text-sm text-gray-800"
              >
                <span>
                  {item.title || item.name} × {item.quantity || 1}
                </span>
                <span>{formatRupiah(item.price * (item.quantity || 1))}</span>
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
  );
}