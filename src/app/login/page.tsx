// app/login/page.tsx
"use client";
import React, { useState } from "react";
import { Box, Button, Container, TextField, Typography, Alert } from "@mui/material";
import { api } from "../../lib/api";
import { saveAuth } from "../../lib/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("john@mail.com");
  const [password, setPassword] = useState("changeme");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const data = res.data;
      // save access & refresh
      saveAuth({ access_token: data.access_token, refresh_token: data.refresh_token });
      router.push("/products");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 12 }}>
      <Typography variant="h5" align="center" gutterBottom>Admin Login</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <TextField label="Email" fullWidth margin="normal" value={email} onChange={(e) => setEmail(e.target.value)} />
      <TextField label="Password" fullWidth margin="normal" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <Box sx={{ mt: 2 }}>
        <Button variant="contained" fullWidth onClick={handleLogin} disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </Box>
    </Container>
  );
}
