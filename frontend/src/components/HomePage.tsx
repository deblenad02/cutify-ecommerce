/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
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

const USER_ID = "demo-user"; // replace with dynamic user id later

const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("kv_store_2aaac50d")
          .select("key, value")
          .like("key", "product:%");

        if (error) throw error;

        const productsFromSupabase = data?.map((item: any) => item.value) || [];
        setProducts(productsFromSupabase);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }
    };
    fetchProducts();
  }, []);

  const addToCart = async (product: Product) => {
    try {
      const cartKey = `cart:${USER_ID}:${product.id}`;

      // Get existing cart item
      const { data, error } = await supabase
        .from("kv_store_2aaac50d")
        .select("value")
        .eq("key", cartKey)
        .maybeSingle();

      if (error) throw error;

      let cartItem = data?.value;
      if (cartItem) {
        // Increment quantity
        cartItem.quantity += 1;
      } else {
        cartItem = { ...product, quantity: 1 };
      }

      // Upsert the cart item
      const { error: upsertError } = await supabase
        .from("kv_store_2aaac50d")
        .upsert({ key: cartKey, value: cartItem });

      if (upsertError) throw upsertError;

      alert(`${product.name} added to cart! 🛒`);
    } catch (err) {
      console.error("Failed to add to cart:", err);
      alert("Failed to add to cart. Check console for details.");
    }
  };

  return (
    <div css={css`padding: 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh;`}>
      <h1 css={css`color: ${colors.primary}; text-align: center;`}>Welcome to Cutify! 🐰</h1>
      <div css={css`display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; margin-top: 30px;`}>
        {products.map(product => (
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
