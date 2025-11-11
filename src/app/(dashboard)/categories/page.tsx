"use client";
import React, { useState } from "react";
import {
  Box,
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Snackbar,
  ListItemAvatar,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Category = { id: number; name: string; image: string };

export default function CategoriesPage() {
  const qc = useQueryClient();
  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState<Partial<Category>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [snack, setSnack] = useState({ open: false, message: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
  });

  const handleSave = async () => {
    try {
      if (editing.id) {
        await api.put(`/categories/${editing.id}`, {
          name: editing.name,
          image: editing.image,
        });
        setSnack({ open: true, message: "Updated category" });
      } else {
        await api.post("/categories", {
          name: editing.name,
          image: editing.image,
        });
        setSnack({ open: true, message: "Created category" });
      }
      qc.invalidateQueries({ queryKey: ["categories"] });
      setOpenDialog(false);
    } catch {
      setSnack({ open: true, message: "Save failed" });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/categories/${deleteId}`);
      qc.invalidateQueries({ queryKey: ["categories"] });
      setSnack({ open: true, message: "Deleted category" });
    } catch {
      setSnack({ open: true, message: "Delete failed" });
    } finally {
      setConfirmOpen(false);
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h4">Categories</Typography>
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          onClick={() => {
            setEditing({});
            setOpenDialog(true);
          }}
        >
          Add Category
        </Button>
      </Box>

      <List>
        {categories.map((c) => (
          <ListItem
            key={c.id}
            secondaryAction={
              <>
                <IconButton
                  onClick={() => {
                    setEditing(c);
                    setOpenDialog(true);
                  }}
                >
                  <EditIcon />
                </IconButton>
                <IconButton
                  color="error"
                  onClick={() => {
                    setDeleteId(c.id);
                    setConfirmOpen(true);
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </>
            }
          >
            <ListItemAvatar>
              <img
                src={c.image}
                alt={c.name}
                width={60}
                height={40}
                style={{ borderRadius: 6, objectFit: "cover", marginRight: 12 }}
                onClick={() => setImagePreview(c.image)}
              />
            </ListItemAvatar>
            <ListItemText primary={c.name} secondary={c.image} />
          </ListItem>
        ))}
      </List>

      {/* Create/Edit dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>
          {editing.id ? "Edit Category" : "Create Category"}
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, mt: 1 }}>
          <TextField
            label="Name"
            value={editing.name ?? ""}
            onChange={(e) =>
              setEditing((s) => ({ ...s, name: e.target.value }))
            }
          />
          <TextField
            label="Image URL"
            value={editing.image ?? ""}
            onChange={(e) =>
              setEditing((s) => ({ ...s, image: e.target.value }))
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editing.id ? "Save" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Delete"
        content="Are you sure you want to delete this category?"
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />

      <Dialog
        open={!!imagePreview}
        onClose={() => setImagePreview(null)}
        maxWidth="sm"
        fullWidth
        BackdropProps={{
          style: { backgroundColor: "rgba(0,0,0,0.7)" },
        }}
      >
        <DialogTitle>Product Image</DialogTitle>
        <DialogContent sx={{ textAlign: "center" }}>
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Product"
              style={{
                width: "100%",
                maxHeight: 400,
                objectFit: "contain",
                borderRadius: 8,
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ open: false, message: "" })}
        message={snack.message}
      />
    </Box>
  );
}
