import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom"; 
import Bca_Paymentpanel from "./BCA_paymentpanel";
import QRIS_paymentpanel from "./QRIS_paymentpanel";
import GOPAY_paymentpanel from "./GOPAY_paymentpanel";
import { fetchWithAuth } from "../utils/fetchWithAuth";

const payment_method = [
    { id: "bca", name: "Transfer BCA", description: "Transfer melalui rekening BCA", img: "https://i.pinimg.com/736x/ed/a9/aa/eda9aabed661a98d62c5df2df6879258.jpg" },
    { id: "qris", name: "QRIS", description: "Scan QR menggunakan e-wallet", img: "https://pojoksiar.com/wp-content/uploads/2025/08/quick-response-code-indonesia-standard-qris-logo-png_seeklogo-391791.png" }, 
    { id: "gopay", name: "Gopay", description: "Bayar instan menggunakan gopay", img: "https://images.seeklogo.com/logo-png/36/1/gopay-logo-png_seeklogo-369813.png" }
];

function isPageReload() {
    return (
        typeof window !== "undefined" &&
        window.performance?.getEntriesByType?.("navigation")?.[0]?.type === "reload"
    );
}

function detectMethodFromPaymentInfo(paymentInfo) {
    if (!paymentInfo) return null;
    if (paymentInfo.method === "GOPAY") return "gopay";
    if (paymentInfo.qr_string) return "qris";
    if (paymentInfo.account_number) return "bca";
    return null;
}

export default function BuySingle(){
    const { id, order_id } = useParams();
    const navigate = useNavigate();
    const location = useLocation(); 

    const [selected_payment, setSelected_payment] = useState(() => {
        if (isPageReload() && order_id) {
            return sessionStorage.getItem(`selected_payment_${order_id}`) || "bca";
        }
        return "bca";
    });
    const [orderData, setOrderData] = useState(null);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const isPaid = orderData?.status?.toLowerCase() === "paid";
    
    const activeOrderId = order_id || orderData?.order_id;
    const isMembership = id === "membership" || orderData?.items?.some((item) => item.item_type === "membership");

    const handleSelectPayment = (methodId) => {
        setSelected_payment(methodId);
        if (activeOrderId) {
            sessionStorage.setItem(`selected_payment_${activeOrderId}`, methodId);
        }
    };


    useEffect(() => {
        const fetch_product = async () => {
            setLoading(true);
            try {
                if(order_id){
                    const response = await fetchWithAuth(`http://localhost:8000/api/orders/${order_id}`);
                    if(response.ok){
                        const data = await response.json();
                        setOrderData(data);
                        if (isPageReload() && !sessionStorage.getItem(`selected_payment_${order_id}`)) {
                            const savedMethod = detectMethodFromPaymentInfo(data.payment_info);
                            if (savedMethod) setSelected_payment(savedMethod);
                        }
                    }
                }
                if (id && id !== "membership") {
                    const response = await fetch(`http://localhost:8000/api/products/${id}`);
                    if (response.ok) {
                        const data = await response.json();
                        setProduct(data);
                    }
                }
            } catch (error) {
                console.error("Gagal mengambil data produk", error);
            } finally {
                setLoading(false);
            }
        };
        fetch_product();
    }, [id, order_id]);


    useEffect(() => {
        const currentStatus = orderData?.status;
        if (!activeOrderId || ["Paid", "Failed", "Expired"].includes(currentStatus)) return;

        let intervalId;

        const checkStatus = async () => {
            try {
                const res = await fetchWithAuth(`http://localhost:8000/api/orders/${activeOrderId}/status`);
                if (!res.ok) return;
                const data = await res.json();

                setOrderData((prev) => (prev ? { ...prev, status: data.status } : data));
                if (["Paid", "Failed", "Expired"].includes(data.status)) {
                clearInterval(intervalId);
                }
            } catch (err) {
                console.error("Gagal cek status order:", err);
            }
        };

        checkStatus();
        intervalId = setInterval(checkStatus, 4000);

        return () => clearInterval(intervalId);
    }, [activeOrderId, orderData?.status]);
    
    if (loading) return <div className="text-black text-center mt-20 text-2xl">Memuat data...</div>;
    if (!orderData && !product) return <div className="text-black text-center mt-20 text-2xl">Produk tidak ditemukan.</div>;

    // Ambil quantity dari halaman sebelumnya
    const quantity = location.state?.quantity ?? (Number(localStorage.getItem(`qty_${id}`)) || 1);
    const price = isMembership ? 149000 : Number(product?.price) || 0;
    const totalprice = orderData ? Number(orderData.total_price) || 0 : price * quantity;


    const handlePaymentCreated = (newPaymentInfo) => {
        if (!newPaymentInfo) return;
        setOrderData((prev) =>
            prev ? { ...prev, payment_info: newPaymentInfo } : prev
        );
    };

    const renderPaymentPanel = () => {
        switch (String(selected_payment || "").toLowerCase()) {
            case "bca":
                return (
                    <Bca_Paymentpanel
                        orderId={activeOrderId}
                        totalAmount={totalprice}
                        initialPaymentInfo={
                            orderData?.payment_info?.account_number
                                ? orderData.payment_info
                                : null
                        }
                        onPaymentCreated={handlePaymentCreated}
                    />
                );

            case "qris":
                return (
                    <QRIS_paymentpanel
                        orderId={activeOrderId}
                        totalAmount={totalprice}
                        initialPaymentInfo={
                            orderData?.payment_info?.qr_string
                                ? orderData.payment_info
                                : null
                        }
                        onPaymentCreated={handlePaymentCreated}
                    />
                );

            case "gopay":
                return (
                    <GOPAY_paymentpanel
                        orderId={activeOrderId}
                        totalAmount={totalprice}
                        initialPaymentInfo={
                            orderData?.payment_info?.method === "GOPAY"
                                ? orderData.payment_info
                                : null
                        }
                        onPaymentCreated={handlePaymentCreated}
                    />
                );

            default:
                return (
                    <button
                        type="button"
                        onClick={() =>
                            alert(`Pembayaran via ${selected_payment} belum tersedia`)
                        }
                        className="w-full bg-[#dfb58d] hover:bg-[#cda37b] text-white font-bold text-lg py-4 rounded-xl transition-all shadow-lg mt-2"
                    >
                        Bayar Sekarang
                    </button>
                );
        }
    };
    return (
        <div className="relative w-full min-h-screen overflow-hidden flex items-center justify-center p-4 font-sans">
            <img className="absolute w-full h-full inset-0 z-0 object-cover" src="/background_payment.webp" alt="background"/>
            
            <div className="bg-[#fcf9f2] rounded-3xl flex flex-col z-10 w-full max-w-lg shadow-2xl overflow-hidden">
                
                {/* Header Modal */}
                <div className="bg-[#dfb58d] flex flex-row p-5 items-center justify-between">
                    <div className="flex flex-row items-center gap-4">
                        <img className="w-16 h-16 object-contain bg-white rounded-lg p-1" src="/logo.png" alt="logo"/>
                        <h2 className="text-2xl md:text-3xl font-bold font-cinzel text-white">Classic Vinyl Store</h2>
                    </div>
                    <button onClick={() => navigate("/Home")}>
                        <svg className="w-8 h-8 fill-white cursor-pointer hover:scale-110 transition-transform" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
                            <path d="M504.6 148.5C515.9 134.9 514.1 114.7 500.5 103.4C486.9 92.1 466.7 93.9 455.4 107.5L320 270L184.6 107.5C173.3 93.9 153.1 92.1 139.5 103.4C125.9 114.7 124.1 134.9 135.4 148.5L278.3 320L135.4 491.5C124.1 505.1 125.9 525.3 139.5 536.6C153.1 547.9 173.3 546.1 184.6 532.5L320 370L455.4 532.5C466.7 546.1 486.9 547.9 500.5 536.6C514.1 525.3 515.9 505.1 504.6 491.5L361.7 320L504.6 148.5z"/>
                        </svg>
                    </button>
                </div>

                <div className="p-6 md:p-8 flex flex-col gap-6">
                    
                    {/* Kotak Ringkasan + Badge Status */}
                    <div className="bg-[#fee7d1] rounded-xl text-black p-4 flex flex-col gap-1 border border-[#f0d8bc]">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="font-bold text-lg text-gray-600">{isMembership ? "Classic Vinyl Club" : "Total Pembayaran"}</h2>
                                {isMembership && <p className="text-sm text-[#9e742d]">Official Pass • 12 Months</p>}
                            </div>
                            <span
                                className={
                                    isPaid
                                        ? "rounded bg-[#5c3a21] px-2.5 py-0.5 text-xs font-semibold text-white"
                                        : "rounded bg-[#eadfce] px-2.5 py-0.5 text-xs font-medium text-[#5c3a21]"
                                }
                            >
                                {isPaid ? "Paid" : "Menunggu Pembayaran"}
                            </span>
                        </div>
                        <h1 className="font-bold text-3xl">Rp {totalprice.toLocaleString('id-ID')}</h1>
                        {order_id && <p className="text-sm text-gray-500 mt-1">Order ID : {order_id}</p>}

                        {orderData?.items?.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-[#e5c5a3] flex flex-col gap-1 text-sm text-gray-700">
                                {orderData.items.map((item, idx) => (
                                    <div key={item._id || idx} className="flex justify-between">
                                        <span>{item.product_id?.title || (item.item_type === "membership" || item.product_id === null || item.product_id === undefined ? "Classic Vinyl Club" : `Item #${idx + 1}`)} × {item.quantity}</span>
                                        <span>Rp {Number(item.total || 0).toLocaleString('id-ID')}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* AREA BAWAH: Kalau Paid tampil banner penuh, kalau belum tampil pilihan metode + panel/tombol */}
                    {isPaid ? (
                        <div className="w-full rounded-xl bg-[#5c3a21] text-white py-8 px-6 text-center font-bold text-xl tracking-wide shadow-md">
                            Paid
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-4">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">Metode Pembayaran</h1>
                                    <h3 className="text-sm text-gray-500">Pilih metode pembayaran yang ingin dilakukan</h3>
                                </div>
                                
                                <div className="flex flex-col gap-3">
                                    {payment_method.map((method) => (
                                        <label 
                                            key={method.id}
                                            className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer border-2 transition-all duration-200 ${
                                                selected_payment === method.id 
                                                ? "border-[#dfb58d] bg-[#dfb58d]/10" 
                                                : "border-gray-200 hover:border-gray-300 bg-white"
                                            }`}
                                        >
                                            <input 
                                                type="radio" 
                                                name="payment" 
                                                value={method.id}
                                                checked={selected_payment === method.id}
                                                onChange={(e) => handleSelectPayment(e.target.value)}
                                                className="w-5 h-5 accent-[#dfb58d]"
                                            />
                                            
                                            <img src={method.img} alt={method.name} className="w-16 h-10 object-contain bg-white rounded p-1 border" />
                                            
                                            <div>
                                                <p className="font-bold text-gray-900">{method.name}</p>
                                                <p className="text-sm text-gray-500">{method.description}</p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {renderPaymentPanel()}
                        </>
                    )}
                </div>
            </div>
        </div>
    );  
}
