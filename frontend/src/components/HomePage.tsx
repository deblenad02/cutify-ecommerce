/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import { motion } from "framer-motion";
import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { colors, font } from "../theme";
import { supabase } from "../supabaseClient";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  featured: boolean;
}

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Direct fetch from Supabase KV table (requires RLS policy for anonymous reads)
        const { data, error } = await supabase
          .from("kv_store_2aaac50d")
          .select("value")
          .like("key", "product:%");

        if (error) throw error;

        const productsFromSupabase = data?.map((item: any) => item.value as Product) || [];
        setProducts(productsFromSupabase);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }
    };
    fetchProducts();
  }, []);

  // Filter products based on search term (client-side)
  const filteredProducts = useMemo(() => {
    const lowerCaseSearch = searchTerm.toLowerCase();
    return products.filter(product => 
      product.name.toLowerCase().includes(lowerCaseSearch) ||
      product.category.toLowerCase().includes(lowerCaseSearch)
    );
  }, [products, searchTerm]);

  // FIX: Local Storage cart implementation
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert(`${product.name} is out of stock 😢`);
      return;
    }
    
    const storedCart = localStorage.getItem("cart");
    let cart: (Product & { quantity: number })[] = storedCart ? JSON.parse(storedCart) : [];
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    
    // Dispatch event to trigger the Layout update
    window.dispatchEvent(new Event('cartUpdated')); 
    
    alert(`${product.name} added to cart! 🛒`);
  };

  return (
    <div css={css`padding: 0px 20px 20px 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh;`}>
      <h1 css={css`color: ${colors.primary}; text-align: center; margin-bottom: 20px;`}>Welcome to Cutify! 🐰</h1>
      
      {/* SEARCH BAR */}
      <input
        type="text"
        placeholder="Search for cute items..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        css={css`
          width: 100%;
          padding: 10px;
          margin-bottom: 30px;
          border-radius: 8px;
          border: 1px solid ${colors.secondary};
          font-size: 16px;
        `}
      />

      <div css={css`display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px;`}>
        {filteredProducts.map(product => (
          <motion.div
            key={product.id}
            whileHover={{ scale: 1.05 }}
            css={css`
              background: ${colors.card};
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 4px 10px rgba(0,0,0,0.1);
            `}
          >
            <Link to={`/product/${product.id}`} css={css`text-decoration: none; color: inherit;`}>
              <img src={product.image} alt={product.name} css={css`width: 100%; height: 180px; object-fit: cover;`} />
              <div css={css`padding: 10px;`}>
                <h3 css={css`margin: 0 0 5px 0; color: ${colors.primary};`}>{product.name}</h3>
                <p css={css`margin: 0; font-size: 14px;`}>{product.category}</p>
                <p css={css`margin: 5px 0 0 0; font-weight: bold;`}>${product.price}</p>
              </div>
            </Link>
            <button
              onClick={() => addToCart(product)}
              css={css`
                width: 100%;
                background: ${colors.primary};
                color: white;
                padding: 10px 0;
                border: none;
                cursor: pointer;
                font-weight: bold;
                &:hover { opacity: 0.9; }
              `}
            >
              Add to Cart
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HomePage;