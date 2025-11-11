"use client";
import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  MenuItem,
  Snackbar,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Category = { id: number; name: string };

export default function NewProductPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [images, setImages] = useState("");
  const [snack, setSnack] = useState({ open: false, message: "" });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
  });

  const handleCreate = async () => {
    try {
      await api.post("/products", {
        title,
        price: Number(price),
        description,
        categoryId: Number(categoryId),
        images: [images || "https://placehold.co/600x400"],
      });
      setSnack({ open: true, message: "Product created successfully!" });
      router.push("/products");
    } catch {
      setSnack({ open: true, message: "Creation failed" });
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2 }}>
        Create Product
      </Typography>
      <Box component="form" sx={{ display: "grid", gap: 2, maxWidth: 600 }}>
        <TextField
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <TextField
          label="Price"
          type="number"
          value={price}
          onChange={(e) =>
            setPrice(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
        <TextField
          label="Description"
          multiline
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <TextField
          select
          label="Category"
          value={categoryId}
          onChange={(e) => setCategoryId(Number(e.target.value))}
        >
          <MenuItem value="">Select</MenuItem>
          {categories.map((c) => (
            <MenuItem key={c.id} value={c.id}>
              {c.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Image URL"
          value={images}
          onChange={(e) => setImages(e.target.value)}
        />
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button variant="contained" onClick={handleCreate}>
            Create
          </Button>
          <Button onClick={() => router.push("/products")}>Cancel</Button>
        </Box>
      </Box>
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ open: false, message: "" })}
        message={snack.message}
      />
    </Box>
  );
}
