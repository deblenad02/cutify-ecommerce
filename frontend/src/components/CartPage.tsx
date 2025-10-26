// src/components/CartPage.tsx
/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { colors, font } from "../theme";
import { supabase } from "../supabaseClient";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

const USER_ID = "demo-user"; // replace with real user ID later

const CartPage: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const CART_PREFIX = `cart:${USER_ID}:`;

  // Fetch cart items from Supabase
  const fetchCart = async () => {
    try {
      const { data, error } = await supabase
        .from("kv_store_2aaac50d")
        .select("key, value")
        .like("key", CART_PREFIX);

      if (error) throw error;

      const cartItems = data?.map((item: any) => item.value) || [];
      setCart(cartItems);
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Update cart in Supabase
  const updateCartItem = async (item: CartItem) => {
    try {
      const cartKey = `${CART_PREFIX}${item.id}`;
      if (item.quantity <= 0) {
        // Remove from Supabase if quantity is 0
        const { error } = await supabase
          .from("kv_store_2aaac50d")
          .delete()
          .eq("key", cartKey);
        if (error) throw error;
      } else {
        // Upsert item
        const { error } = await supabase
          .from("kv_store_2aaac50d")
          .upsert({ key: cartKey, value: item });
        if (error) throw error;
      }
      fetchCart(); // refresh cart
    } catch (err) {
      console.error("Failed to update cart:", err);
    }
  };

  const increment = (id: string) => {
    const updatedItem = cart.find(item => item.id === id);
    if (updatedItem) {
      updatedItem.quantity += 1;
      updateCartItem(updatedItem);
    }
  };

  const decrement = (id: string) => {
    const updatedItem = cart.find(item => item.id === id);
    if (updatedItem) {
      updatedItem.quantity -= 1;
      updateCartItem(updatedItem);
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div css={css`padding: 20px; font-family: ${font};`}>
        <h1 css={css`color: ${colors.primary};`}>Your cart is empty 😢</h1>
        <Link to="/" css={css`color: ${colors.primary}; text-decoration: none;`}>Go back to shopping</Link>
      </div>
    );
  }

  return (
    <div css={css`padding: 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh;`}>
      <h1 css={css`color: ${colors.primary}; margin-bottom: 20px;`}>Your Cart 🛒</h1>
      <div css={css`display: flex; flex-direction: column; gap: 15px;`}>
        {cart.map(item => (
          <div key={item.id} css={css`display: flex; align-items: center; gap: 15px; border: 1px solid #eee; border-radius: 10px; padding: 10px; background: ${colors.card};`}>
            <img src={item.image} alt={item.name} css={css`width: 80px; height: 80px; object-fit: cover; border-radius: 8px;`} />
            <div css={css`flex: 1;`}>
              <h3 css={css`margin: 0 0 5px 0; color: ${colors.primary};`}>{item.name}</h3>
              <p css={css`margin: 0 0 5px 0;`}>${item.price} x {item.quantity} = ${(item.price * item.quantity).toFixed(2)}</p>
              <div>
                <button onClick={() => decrement(item.id)} css={css`margin-right: 5px; padding: 5px 10px; border-radius: 5px; border: none; cursor: pointer; background: #ddd;`}>-</button>
                <button onClick={() => increment(item.id)} css={css`padding: 5px 10px; border-radius: 5px; border: none; cursor: pointer; background: #ddd;`}>+</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <h2 css={css`margin-top: 20px; color: ${colors.primary};`}>Total: ${total.toFixed(2)}</h2>
    </div>
  );
};

export default CartPage;
