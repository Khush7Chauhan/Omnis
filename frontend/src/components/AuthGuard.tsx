"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isActive = true;

    const checkAuth = async () => {
      await Promise.resolve();
      if (!isActive) return;

      const hasToken = Boolean(window.localStorage.getItem("token"));
      if (!hasToken) {
        router.replace("/auth");
      }

      setIsAuthenticated(hasToken);
      setIsChecking(false);
    };

    void checkAuth();

    return () => {
      isActive = false;
    };
  }, [router]);

  if (isChecking) {
    return (
      <Box
        sx={{
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return isAuthenticated ? children : null;
}
