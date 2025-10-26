// src/components/ProductPage.tsx
/** @jsxImportSource @emotion/react */
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { css } from "@emotion/react";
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

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

const USER_ID = "demo-user"; // replace with real user ID later
const CART_PREFIX = `cart:${USER_ID}:`;

const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data, error } = await supabase
          .from("kv_store_2aaac50d")
          .select("key, value")
          .like("key", "product:%");

        if (error) throw error;

        const found = data?.map((item: any) => item.value).find((p: Product) => p.id === id);
        setProduct(found || null);
      } catch (err) {
        console.error("Failed to fetch product:", err);
      }
    };
    fetchProduct();
  }, [id]);

  const addToCart = async () => {
    if (!product) return;

    const cartKey = `${CART_PREFIX}${product.id}`;

    try {
      // Check if product already in cart
      const { data, error } = await supabase
        .from("kv_store_2aaac50d")
        .select("value")
        .eq("key", cartKey)
        .maybeSingle();

      if (error) throw error;

      let cartItem: CartItem;
      if (data) {
        cartItem = data.value;
        cartItem.quantity += 1;
      } else {
        cartItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image
        };
      }

      // Upsert into Supabase
      const { error: upsertError } = await supabase
        .from("kv_store_2aaac50d")
        .upsert({ key: cartKey, value: cartItem });

      if (upsertError) throw upsertError;

      alert(`${product.name} added to cart! 🛒`);
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  if (!product) {
    return <div css={css`padding: 20px; font-family: ${font};`}>Loading...</div>;
  }

  return (
    <div css={css`padding: 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh;`}>
      <Link to="/" css={css`text-decoration: none; color: ${colors.primary};`}>← Back to Home</Link>
      <div css={css`display: flex; gap: 20px; margin-top: 20px; flex-wrap: wrap;`}>
        <img src={product.image} alt={product.name} css={css`width: 300px; height: 300px; object-fit: cover; border-radius: 12px;`} />
        <div css={css`flex: 1;`}>
          <h1 css={css`color: ${colors.primary}; margin: 0 0 10px 0;`}>{product.name}</h1>
          <p css={css`margin: 0 0 5px 0; font-weight: bold;`}>${product.price}</p>
          <p css={css`margin: 0 0 10px 0; font-style: italic; color: #555;`}>{product.category}</p>
          <p css={css`margin: 0 0 20px 0;`}>{product.description}</p>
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
