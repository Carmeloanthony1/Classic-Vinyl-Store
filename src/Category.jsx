import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import Search from "./Component/searchbar";
export default function Category(){
    const { category } = useParams();
    const [product_categories, setProduct_categories] = useState([]);
    const [loading, setLoading] = useState(true);    
    const [error, setError] = useState(false);
    const [search_params] = useSearchParams();

    
    useEffect(() => {
        const fetch_product = async () => {
            setLoading(true);
            setError(false);
            const raw_search = search_params.get("search");
            const value = (!raw_search || raw_search === "null") ? "" : raw_search;
            try {
                const response = await fetch(`http://localhost:8000/api/products?category=${category}&search=${value}`); //? itu maksudnya di lakukan ngga
                if(!response.ok){
                    throw new Error("Terdapat masalah saat melakukan fetch data");
                }
                const data = await response.json();
                setProduct_categories(data);
            } catch (error){
                setError(true);
                console.error("Terdapat error saat ingin melakukan fetch", error);
            } finally {
                setLoading(false);
            }
        };
        fetch_product();
    }, [category, search_params]);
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
                <div className="grid grid-cols-3 items-center w-full">
                    <h1 className="text-4xl justify-self-start">Category : {category}</h1>
                    <div className="flex justify-self-center w-full">
                        <Search/>
                    </div>
                </div>
            </div>
            <div>
            {loading ? (
                <p className="text-center text-2xl mt-12">Memuat produk...</p>
            ) : error ? (
                <p className="text-center text-2xl text-red-600 mt-12">Gagal memuat produk.</p>
            ) : (
            <ul className="grid grid-cols-4">{product_categories.map((product) => (
                <li key={product._id} className="flex justify-center items-center margin-0 mb-24 gap-3 flex-col">
                    <Link to = {`/product/${product._id}`}>
                        <div className="border border-gray-300 p-4 rounded-xl hover:scale-105 hover:shadow-2xl hover:border-[#8B6B4A] duration-300">
                            <img className = "w-80 h-80" src={product.cover} alt={product.title}/>
                        </div>
                    </Link>
                </li>
            ))}
            </ul>
            )}
            </div>

        </div> 
    );
}