import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import AuthPage from "./components/AuthPage";

import HomePage from "./components/HomePage";
import ProductPage from "./components/ProductPage";
import CartPage from "./components/CartPage";

const App: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
    </Layout>
  );
};

export default App;
