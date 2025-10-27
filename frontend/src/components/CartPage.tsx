/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { colors, font } from "../theme";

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

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Function to save cart to local storage and update Layout
  const saveCart = (newCart: CartItem[]) => {
    localStorage.setItem("cart", JSON.stringify(newCart));
    setCartItems(newCart);
    window.dispatchEvent(new Event('cartUpdated')); 
  }
  
  useEffect(() => {
    // Load cart on component mount
    const storedCart = localStorage.getItem("cart");
    setCartItems(storedCart ? JSON.parse(storedCart) : []);
  }, []);

  const updateQuantity = (productId: string, delta: number) => {
    const newCart = cartItems.map(item => {
      if (item.id === productId) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    });
    saveCart(newCart);
  };

  const removeItem = (productId: string) => {
    const newCart = cartItems.filter(item => item.id !== productId);
    saveCart(newCart);
  };

  const total = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cartItems]);
  
  const handleCheckout = () => {
    alert("Checkout functionality is pending! Total: $" + total.toFixed(2));
    // Here you would typically integrate with a payment processor
  }

  return (
    <div css={css`padding: 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh;`}>
      <h1 css={css`color: ${colors.primary}; margin-bottom: 20px; text-align: center;`}>Your Cutify Cart 🛍️</h1>

      {cartItems.length === 0 ? (
        <div css={css`text-align: center; padding: 50px; border: 2px dashed ${colors.secondary}; border-radius: 10px;`}>
          <p css={css`font-size: 1.2rem;`}>Your cart is empty! Go find some cute stuff.</p>
          <Link to="/" css={css`color: ${colors.primary}; text-decoration: none; font-weight: bold;`}>
            Browse Products
          </Link>
        </div>
      ) : (
        <div css={css`display: flex; gap: 30px; flex-wrap: wrap;`}>
          
          {/* Cart Items List */}
          <div css={css`flex: 3; min-width: 300px;`}>
            {cartItems.map(item => (
              <div key={item.id} css={css`display: flex; gap: 20px; background: ${colors.card}; padding: 15px; margin-bottom: 10px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);`}>
                <img src={item.image} alt={item.name} css={css`width: 80px; height: 80px; object-fit: cover; border-radius: 6px;`} />
                <div css={css`flex: 1;`}>
                  <Link to={`/product/${item.id}`} css={css`font-weight: bold; color: ${colors.primary}; text-decoration: none;`}>{item.name}</Link>
                  <p css={css`margin: 5px 0 10px 0;`}>${item.price.toFixed(2)}</p>
                  
                  {/* Quantity controls */}
                  <div css={css`display: flex; align-items: center;`}>
                    <button onClick={() => updateQuantity(item.id, -1)} css={css`padding: 5px 10px; background: ${colors.secondary}; border: none; border-radius: 5px 0 0 5px; cursor: pointer;`}>-</button>
                    <span css={css`padding: 5px 10px; border: 1px solid ${colors.secondary}; background: white;`}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} css={css`padding: 5px 10px; background: ${colors.secondary}; border: none; border-radius: 0 5px 5px 0; cursor: pointer;`}>+</button>
                    <button onClick={() => removeItem(item.id)} css={css`margin-left: 20px; background: none; border: none; color: red; cursor: pointer; font-size: 1rem;`}>Remove</button>
                  </div>
                </div>
                <div css={css`font-weight: bold;`}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
          
          {/* Summary / Checkout */}
          <div css={css`flex: 1; min-width: 250px; background: ${colors.card}; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); align-self: flex-start;`}>
            <h3 css={css`margin-top: 0; color: ${colors.primary};`}>Order Summary</h3>
            <div css={css`display: flex; justify-content: space-between; margin-bottom: 15px;`}>
              <p>Subtotal ({cartItems.length} items):</p>
              <p>${total.toFixed(2)}</p>
            </div>
            
            <button 
              onClick={handleCheckout} 
              css={css`width: 100%; background: ${colors.primary}; color: white; padding: 12px; border: none; border-radius: 8px; font-size: 1.1rem; cursor: pointer; &:hover { opacity: 0.9; }`}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;