import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function AllCategories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchCategories = async () => {
            setLoading(true);
            setError(false);
            try {
                const response = await fetch("http://localhost:8000/api/categories");
                if (!response.ok) {
                    throw new Error("Gagal mengambil kategori dari database");
                }
                const data = await response.json();
                setCategories(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Terdapat error saat mengambil kategori:", err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    return (
        <div className="w-full min-h-screen flex flex-col gap-8 p-8 font-cinzel text-[#a58141] bg-[#ffffff]">
            <div className="flex flex-col gap-4 w-full">
                <Link
                    to="/Home"
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-[#c89d54]/70 bg-[#fffdf9] px-4 py-1.5 text-sm font-bold uppercase tracking-wider text-[#a58141] transition-colors duration-200 hover:border-[#8B6B4A] hover:bg-[#f9ebd2] hover:text-[#2b1a10]"
                >
                    <span aria-hidden="true">&larr;</span>
                    <span>Back to Home</span>
                </Link>
                <div className="flex items-center justify-between w-full">
                    <h1 className="text-4xl font-bold uppercase tracking-wide">
                        All Categories
                    </h1>
                </div>
            </div>

            <div>
                {loading ? (
                    <p className="text-center text-2xl mt-12">Memuat kategori...</p>
                ) : error ? (
                    <p className="text-center text-2xl text-red-600 mt-12">
                        Gagal memuat kategori.
                    </p>
                ) : categories.length === 0 ? (
                    <p className="text-center text-xl mt-12 text-[#8B6B4A]">
                        Belum ada kategori tersedia.
                    </p>
                ) : (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {categories.map((category) => (
                            <li key={category._id}>
                                <Link
                                    to={`/category/${encodeURIComponent(category.name)}`}
                                    className="group flex flex-col gap-3 rounded-xl border border-gray-300 bg-white p-4 transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl hover:border-[#8B6B4A]"
                                >
                                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#f9ebd2]">
                                        {category.imageBanner ? (
                                            <img
                                                src={category.imageBanner}
                                                alt={category.name}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center text-lg font-bold uppercase tracking-widest text-[#9e742d]">
                                                {category.name}
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-center text-lg font-bold tracking-wide text-[#a58141] group-hover:text-[#8B6B4A] transition-colors truncate">
                                        {category.name}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
