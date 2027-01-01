import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchWithAuth } from '../utils/fetchWithAuth';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem('access_token'))
  );
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    const fetchAndMarkSeen = async () => {
      try {
        // 1. Tandai semua order sudah dilihat (abaikan jika endpoint 404)
        await fetchWithAuth('http://localhost:8000/api/orders/mark-seen', {
          method: 'GET',
        }).catch(() => {});

        // 2. Ambil daftar order user (otomatis refresh token jika 401)
        const res = await fetchWithAuth('http://localhost:8000/api/orders');
        const data = await res.json();

        if (res.ok) {
          const orderList = Array.isArray(data)
            ? data
            : data.orders || data.data || [];
          setOrders(orderList);
        }
      } catch (err) {
        console.error('Gagal memuat order:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAndMarkSeen();
  }, []);

  const handleDelete = async (orderId) => {
    if (!window.confirm(`Hapus order #${orderId}?`)) return;

    setDeletingId(orderId);
    try {
      const res = await fetchWithAuth(
        `http://localhost:8000/api/orders/${orderId}`,
        {
          method: 'DELETE',
        }
      );
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.order_id !== orderId));
      } else {
        alert('Gagal menghapus order');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan server');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatRupiah = (num) => {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  };

  const getStatusBadge = (status) => {
    const s = String(status || 'Pending').toLowerCase();
    if (s === 'paid') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Paid
        </span>
      );
    }
    if (s === 'expired' || s === 'failed') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
        <span className="h-2 w-2 rounded-full bg-amber-500" />
        Pending
      </span>
    );
  };

  // Kelompokkan orders berdasarkan tanggal
  const groupedOrders = orders.reduce((groups, order) => {
    const dateKey = formatDate(order.created);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(order);
    return groups;
  }, {});

  return (
    <div className="min-h-screen w-full bg-[#faf8f0] px-6 py-8 md:px-12">
      <div className="mx-auto max-w-4xl">
        {/* Back Button */}
        <Link
          to="/Home"
          className="mb-4 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#8a6d3b] transition hover:text-[#5c3a21]"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span>Back</span>
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#5c3a21]">My Orders</h1>
            <p className="mt-1 text-sm text-[#8a6d3b]">
              Manage your order history and keep track of your vinyl purchases.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#a58141]/15 px-4 py-2 text-sm font-semibold text-[#5c3a21]">
            <svg
              className="h-4 w-4 text-[#a58141]"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M16 6V4a4 4 0 00-8 0v2H4v14a2 2 0 002 2h12a2 2 0 002-2V6h-4zm-6-2a2 2 0 114 0v2h-4V4z" />
            </svg>
            <span>{orders.length} Orders</span>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center text-[#a58141] shadow-sm border border-[#a58141]/15">
            Memuat pesanan kamu...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm border border-[#a58141]/15">
            <p className="text-lg font-semibold text-[#5c3a21]">
              Belum ada pesanan
            </p>
            <p className="mt-1 text-sm text-[#8a6d3b]">
              Yuk jelajahi koleksi vinyl terbaik kami!
            </p>
            <Link
              to="/Home"
              className="mt-5 inline-block rounded-full bg-[#5c3a21] px-6 py-2.5 text-sm font-semibold text-[#ffffe6] hover:bg-[#4a2e1a] transition"
            >
              Belanja Sekarang
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {Object.entries(groupedOrders).map(([date, dateOrders]) => (
              <div
                key={date}
                className="overflow-hidden rounded-2xl border border-[#a58141]/20 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Top Row: Tanggal (muncul sekali per hari) */}
                <div className="flex items-center justify-between border-b border-[#a58141]/10 bg-[#fffff5] px-5 py-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#5c3a21]">
                    <svg
                      className="h-4 w-4 text-[#a58141]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>{date}</span>
                  </div>
                  <span className="rounded-md bg-[#a58141]/10 px-2.5 py-1 text-xs font-semibold text-[#5c3a21]">
                    {dateOrders.length} Orders
                  </span>
                </div>

                {/* Daftar Order pada tanggal tersebut */}
                <div className="divide-y divide-[#a58141]/10">
                  {dateOrders.map((order) => {
                    const firstItem = order.items?.[0];
                    const product = firstItem?.product_id;
                    const isMembership = firstItem?.item_type === 'membership';
                    const extraCount = (order.items?.length || 0) - 1;

                    return (
                      <div
                        key={order.order_id}
                        className="flex items-center justify-between gap-4 px-5 py-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {isMembership ? (
                            <div className="h-16 w-16 rounded-lg border border-[#c89d54] bg-[#f9ebd2] flex items-center justify-center text-center text-[10px] font-cinzel font-bold text-[#2b1a10] flex-shrink-0">
                              CVC
                              <br />
                              PASS
                            </div>
                          ) : (
                            <img
                              src={product?.cover || '/Vinylgacor.png'}
                              alt={product?.title || 'Vinyl'}
                              className="h-16 w-16 rounded-lg object-cover border border-[#a58141]/20 flex-shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h3 className="truncate text-base font-bold text-[#5c3a21]">
                              {isMembership
                                ? firstItem.title || 'Classic Vinyl Club'
                                : product?.title || 'Vinyl Product'}
                              {extraCount > 0 && (
                                <span className="ml-2 text-xs font-normal text-[#8a6d3b]">
                                  +{extraCount} item lainnya
                                </span>
                              )}
                            </h3>
                            <p className="text-xs text-[#8a6d3b] mt-0.5">
                              {isMembership
                                ? firstItem.subtitle ||
                                  'Official Pass • 12 Months'
                                : product?.artist || 'Classic Vinyl Store'}{' '}
                              • Qty: {firstItem?.quantity || 1} •{' '}
                              <span className="font-semibold text-[#5c3a21]">
                                {formatRupiah(order.total_price)}
                              </span>
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2.5">
                              {getStatusBadge(order.status)}
                              <span className="rounded-md bg-[#a58141]/10 px-2 py-0.5 text-[11px] font-semibold text-[#5c3a21]">
                                #{order.order_id}
                              </span>
                              {order.status === 'Pending' &&
                                (isMembership || product?._id) && (
                                  <Link
                                    to={`/Payment/${isMembership ? 'membership' : product._id}/${order.order_id}`}
                                    className="text-xs font-semibold text-[#a58141] hover:underline"
                                  >
                                    Bayar Sekarang →
                                  </Link>
                                )}
                            </div>
                          </div>
                        </div>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleDelete(order.order_id)}
                          disabled={deletingId === order.order_id}
                          title="Delete Order"
                          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[#a58141]/20 text-[#8a6d3b] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
                        >
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.8}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {orders.length > 0 && (
          <p className="mt-6 text-center text-xs text-[#8a6d3b]">
            Showing your latest orders
          </p>
        )}
      </div>
    </div>
  );
}
