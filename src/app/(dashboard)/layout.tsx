"use client";
import React, { useEffect, useState } from "react";
import { Box, AppBar, Toolbar, Typography, Avatar, IconButton, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Divider } from "@mui/material";
import InventoryIcon from "@mui/icons-material/Inventory";
import CategoryIcon from "@mui/icons-material/Category";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAuthenticated, clearAuth } from "../../lib/auth";
import { api } from "../../lib/api";

const drawerWidth = 240;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<{ name?: string; avatar?: string } | null>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }
    // fetch profile
    (async () => {
      try {
        const res = await api.get("/auth/profile");
        setProfile({ name: res.data.name || res.data.email, avatar: res.data.avatar || "" });
      } catch (e) {
        // If profile fails (invalid token), redirect to login
        clearAuth();
        router.push("/login");
      }
    })();
  }, [router]);

  const handleLogout = () => {
    clearAuth();
    router.push("/login");
  };

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <MenuIcon />
            <Typography variant="h6">Admin Panel</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography>{profile?.name ?? ""}</Typography>
            <Avatar src={profile?.avatar} alt={profile?.name} />
            <IconButton color="inherit" onClick={handleLogout}><LogoutIcon /></IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer variant="permanent" sx={{ width: drawerWidth, "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" } }}>
        <Toolbar />
        <Divider />
        <List>
          <ListItemButton component={Link} href="/products">
            <ListItemIcon><InventoryIcon /></ListItemIcon>
            <ListItemText primary="Products" />
          </ListItemButton>
          <ListItemButton component={Link} href="/categories">
            <ListItemIcon><CategoryIcon /></ListItemIcon>
            <ListItemText primary="Categories" />
          </ListItemButton>
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
