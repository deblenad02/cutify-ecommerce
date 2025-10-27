/** @jsxImportSource @emotion/react */
import React, { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { css } from "@emotion/react";
import { Link, useLocation } from "react-router-dom";
import { colors, font } from "../theme";

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [showCartButton, setShowCartButton] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Function to save cart to local storage and update Layout
  const updateCartCount = () => {
    const storedCart = localStorage.getItem("cart");
    const cart = storedCart ? JSON.parse(storedCart) : [];
    // Use flatMap if your cart item objects contain a quantity property
    const totalCount = cart.reduce((sum: number, item: any) => sum + item.quantity, 0);
    setCartCount(totalCount);
  };

  useEffect(() => {
    // Show cart button on all pages except cart page
    setShowCartButton(location.pathname !== "/cart");

    // Initial load and listen for custom event dispatch from product pages
    updateCartCount();
    window.addEventListener('cartUpdated', updateCartCount);

    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
    }

  }, [location.pathname]);

  return (
    <div css={css`
      font-family: ${font};
      background: ${colors.background};
      min-height: 100vh;
    `}>
      <header css={css`
        background: ${colors.primary};
        color: white;
        padding: 15px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      `}>
        <Link to="/" css={css`
          color: white;
          text-decoration: none;
          font-weight: bold;
          font-size: 1.5rem;
        `}>
          Cutify 🐰
        </Link>

        {showCartButton && (
          <Link to="/cart" css={css`
            background: white;
            color: ${colors.primary};
            padding: 8px 15px;
            border-radius: 8px;
            font-weight: bold;
            text-decoration: none;
            display: flex;
            align-items: center;
            &:hover { opacity: 0.9; }
          `}>
            🛒 Cart ({cartCount})
          </Link>
        )}
      </header>

      <main css={css`padding: 20px;`}>
        {children}
      </main>
    </div>
  );
};

export default Layout;