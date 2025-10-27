/** @jsxImportSource @emotion/react */
import { css } from "@emotion/react";
import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import { colors, font } from "../theme";

const AuthPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningUp, setIsSigningUp] = useState(false);

  const handleSubmit = async () => {
    if (isSigningUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) alert(error.message);
      else alert("Check your email to confirm signup!");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
      else alert("Logged in successfully!");
    }
  };

  return (
    <div css={css`padding: 20px; font-family: ${font}; background: ${colors.background}; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center;`}>
      <h1 css={css`color: ${colors.primary}; margin-bottom: 20px;`}>{isSigningUp ? "Sign Up" : "Login"}</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        css={css`margin-bottom: 10px; padding: 8px; border-radius: 5px; border: 1px solid #ccc; width: 250px;`}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        css={css`margin-bottom: 10px; padding: 8px; border-radius: 5px; border: 1px solid #ccc; width: 250px;`}
      />
      <button
        onClick={handleSubmit}
        css={css`background: ${colors.primary}; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;`}
      >
        {isSigningUp ? "Sign Up" : "Login"}
      </button>
      <p css={css`margin-top: 10px; cursor: pointer; color: ${colors.primary};`} onClick={() => setIsSigningUp(!isSigningUp)}>
        {isSigningUp ? "Already have an account? Login" : "Don't have an account? Sign Up"}
      </p>
    </div>
  );
};

export default AuthPage;