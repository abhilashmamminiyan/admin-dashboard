"use client";
import React, { useState } from "react";
import {
  Box,
  Button,
  Typography,
  IconButton,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
} from "@mui/x-data-grid";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/ConfirmDialog";
import { api } from "@/lib/api";

type Category = { id: number; name: string; image: string };
type Product = {
  id: number;
  title: string;
  price: number;
  images: string[];
  category: Category | null;
};

export default function ProductsPage() {
  const router = useRouter();
  const qc = useQueryClient();

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [snack, setSnack] = useState({ open: false, message: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data = [], isLoading } = useQuery<Product[]>({
    queryKey: ["products", paginationModel.page, paginationModel.pageSize],
    queryFn: async () => {
      const offset = paginationModel.page * paginationModel.pageSize;
      const limit = paginationModel.pageSize;
      const res = await api.get(`/products?offset=${offset}&limit=${limit}`);
      return res.data as Product[];
    },
  });

  console.log("Products data:", data);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/products/${deleteId}`);
      setSnack({ open: true, message: "Deleted successfully" });
      qc.invalidateQueries({ queryKey: ["products"] });
    } catch {
      setSnack({ open: true, message: "Delete failed" });
    } finally {
      setConfirmOpen(false);
      setDeleteId(null);
    }
  };

  const columns = [
    { field: "id", headerName: "ID", width: 80 },
    {
      field: "image",
      headerName: "Image",
      width: 80,
      sortable: false,
      renderCell: (params: GridRenderCellParams<Product>) => {
        let imageUrl = "/no-image.png";

        if (Array.isArray(params.row.images) && params.row.images.length > 0) {
          const first = params.row.images[0];
          // Some Platzi product images are invalid (undefined or data:image)
          if (first && first.startsWith("http")) {
            imageUrl = first;
          }
        }

        // Only use category image if product images are empty or broken
        if (imageUrl === "/no-image.png" && params.row.category?.image) {
          imageUrl = params.row.category.image;
        }
        return (
          <img
            src={imageUrl}
            alt={params.row.title}
            style={{
              width: 40,
              height: 40,
              borderRadius: 6,
              objectFit: "cover",
              cursor: "pointer",
            }}
            onClick={() => setImagePreview(imageUrl)}
          />
        );
      },
    },
    { field: "title", headerName: "Title", flex: 1 },
    { field: "price", headerName: "Price", width: 120 },
    {
      field: "category",
      headerName: "Category",
      width: 180,
      valueGetter: (params: GridRenderCellParams<Product>) =>
        params.row?.category?.name ?? "-",
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 140,
      sortable: false,
      renderCell: (params: GridRenderCellParams<Product>) => (
        <>
          <IconButton
            onClick={() => router.push(`/products/${params.row.id}/edit`)}
          >
            <EditIcon />
          </IconButton>
          <IconButton
            color="error"
            onClick={() => {
              setDeleteId(params.row.id);
              setConfirmOpen(true);
            }}
          >
            <DeleteIcon />
          </IconButton>
        </>
      ),
    },
  ] as GridColDef<Product>[];
  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h4">Products</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => router.push("/products/new")}
        >
          Add Product
        </Button>
      </Box>

      <DataGrid
        rows={data}
        columns={columns}
        loading={isLoading}
        paginationMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[5, 10, 20]}
        getRowId={(row) => row.id}
        autoHeight
        rowCount={data?.length ?? 0}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Delete"
        content="Are you sure you want to delete this product?"
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />

      {/* ✅ Image Preview Modal */}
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
