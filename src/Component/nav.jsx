import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation} from "react-router-dom";
import { fetchWithAuth } from "../utils/fetchWithAuth";
export default function Nav(){
  const [user, setUser] = useState(() => {
    const stored_user = localStorage.getItem("user");
    return stored_user ? JSON.parse(stored_user) : null;
  });
  const [orderCount, setOrderCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const stored_user = localStorage.getItem("user");
      if (stored_user) {
        setUser(JSON.parse(stored_user));
        return;
      }

      const token = localStorage.getItem("access_token");
      if (!token) {
        setUser(null);
        return;
      }

      try {
        const res = await fetch("http://localhost:8000/api/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      } catch (err) {
        console.error("Gagal mengambil profil user:", err);
      }
    };

    loadUser();
  }, [location.pathname]);

  useEffect(() => {
    const fetchOrderCount = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) {
        setOrderCount(0);
        return;
      }

      try {
        const res = await fetchWithAuth("http://localhost:8000/api/orders/unread-count");
        if (!res.ok) return;
        const data = await res.json();
        setOrderCount(Number(data.count) || 0);
      } catch (err) {
        console.error("Gagal mengambil jumlah order baru:", err);
      }
    };

    fetchOrderCount();
  }, [location.pathname]);

  const handle_logout = async () => {
    const refresh_token = localStorage.getItem("refresh_token");

    try {
      if (refresh_token) {
        await fetch("http://localhost:8000/api/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token }),
        });
      }
    } catch (err) {
      console.error("Gagal logout di server:", err);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");

      navigate("/Login");
      window.location.reload();
    }
  };

  const firstname = user ? user.name.split(" ")[0] : "";

  return (
    <nav className="w-full flex justify-between items-center px-4 py-3 bg-[#ffffe6] border-b border-[#CBA052]/20 text-[#F5F1E1] font-cinzel select-none">
      <a href = "/home" className="flex flex-col justify-center items-center gap-1 cursor-pointer">
        <img className = "w-12 h-12 object-cover border-2 border-[#a58141] rounded-full" src="/logo.png" alt="logo"/>
        <span className="text-[#a58141] font-bold">Classic Vinyl Store</span>
      </a>
      <ol className="flex flex-row items-center space-x-46 text-xl">
        <li className="text-[#a58141] font-bold cursor-pointer">Product</li>
        <li className="text-[#a58141] font-bold cursor-pointer">About</li>
        <li className="relative text-[#a58141] font-bold cursor-pointer">
          <Link to="/orders" className="relative inline-flex items-center">
            <span>Order</span>
            {orderCount > 0 && (
              <span className="absolute -top-2 -right-5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#5c3a21] px-1.5 text-[11px] font-sans font-bold text-white shadow-sm">
                {orderCount > 99 ? "99+" : orderCount}
              </span>
            )}
          </Link>
        </li>
      </ol>
      <div 
        className="relative"
        onMouseEnter={() => setIsDropdownOpen(true)}
        onMouseLeave={() => setIsDropdownOpen(false)}
        >
          {user ? (
            <>
              <button 
                type="button"
                className="flex items-center gap-2 font-bold text-[#a58141] text-lg cursor-pointer hover:opacity-80 transition py-2">
                  <span>Hi, {firstname}!</span>
                  <svg
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 top-full pt-1 w-44 z-50">
                    <div className="rounded-lg bg-[#ffffe6] border border-[#a58141]/30 shadow-lg py-2 font-sans">
                      <Link
                        to="/profile"
                        onClick={() => setIsDropdownOpen(false)}
                        className="block px-4 py-2 text-sm font-medium text-[#5c3a21] hover:bg-[#a58141]/15 transition"
                      >
                        Profile
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setIsDropdownOpen(false)}
                        className="block px-4 py-2 text-sm font-medium text-[#5c3a21] hover:bg-[#a58141]/15 transition"
                      >
                        Setting
                      </Link>
                      <div className="my-1 border-t border-[#a58141]/20" />
                      <button
                        type="button"
                        onClick={handle_logout}
                        className="w-full text-left px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 transition cursor-pointer"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
            </>
          ) : (
              <Link 
                  to="/Login"
                  className="border-2 border-[#a58141] text-[#a58141] px-8 py-2 rounded-full font-bold hover:bg-[#a58141] hover:text-white transition"
              >
                  LOGIN
              </Link>
          )}
      </div>
    </nav>
  );
}

