/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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

interface CartItem extends Product {
  quantity: number;
}

const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data, error } = await supabase
          .from("kv_store_2aaac50d")
          .select("value")
          .eq("key", `product:${id}`)
          .maybeSingle();

        if (error) throw error;
        setProduct(data?.value || null);
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // FIX: Using component state and Local Storage for cart
  const addToCart = () => {
    // Check if product data is loaded before proceeding
    if (!product) {
      alert("Product details not loaded. Please wait or refresh.");
      return;
    }
    
    if (product.stock <= 0) {
      alert(`${product.name} is out of stock 😢`);
      return;
    }
    
    const storedCart = localStorage.getItem("cart");
    let cart: CartItem[] = storedCart ? JSON.parse(storedCart) : [];
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 }); 
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated')); 
    
    alert(`${product.name} added to cart! 🛒`);
  };

  if (loading) return <p css={css`padding: 20px; font-family: ${font};`}>Loading product...</p>;
  if (!product) return <p css={css`padding: 20px; font-family: ${font}; color: red;`}>Product not found.</p>;

  return (
    <div css={css`padding: 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh;`}>
      <Link to="/" css={css`color: ${colors.primary}; text-decoration: none;`}>← Back to Home</Link>
      <div css={css`display: flex; flex-wrap: wrap; gap: 20px; margin-top: 20px;`}>
        <img src={product.image} alt={product.name} css={css`width: 300px; height: 300px; object-fit: cover; border-radius: 12px;`} />
        <div css={css`flex: 1;`}>
          <h1 css={css`color: ${colors.primary}; margin: 0 0 10px 0;`}>{product.name}</h1>
          <p css={css`margin: 0 0 5px 0; font-weight: bold;`}>${product.price}</p>
          <p css={css`margin: 0 0 10px 0; font-style: italic; color: #555;`}>{product.category}</p>
          <p css={css`margin: 0 0 20px 0;`}>{product.description}</p>
          {product.stock <= 0 && <p css={css`color: red; font-weight: bold;`}>Out of Stock</p>}
          <button
            onClick={addToCart} 
            css={css`
              background: ${colors.primary};
              color: white;
              padding: 10px 20px;
              border: none;
              border-radius: 8px;
              cursor: pointer;
              font-weight: bold;
              &:hover { opacity: 0.9; }
            `}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;