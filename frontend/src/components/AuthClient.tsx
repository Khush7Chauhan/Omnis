"use client";

import { useState, type FormEvent } from "react";
import axios from "axios";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useAuth } from "../contexts/AuthContext";

type FormState = "login" | "register";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  return error instanceof Error ? error.message : "Unable to authenticate.";
}

export default function AuthClient() {
  const { handleRegister, handleLogin } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState<FormState>("login");
  const [isSnackbarOpen, setIsSnackbarOpen] = useState(false);

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    try {
      if (formState === "login") {
        await handleLogin(username, password);
        return;
      }

      const result = await handleRegister(name, username, password);
      setUsername("");
      setPassword("");
      setName("");
      setMessage(result);
      setIsSnackbarOpen(true);
      setFormState("login");
    } catch (authError: unknown) {
      setError(getErrorMessage(authError));
    }
  };

  return (
    <>
      <Grid container component="main" sx={{ minHeight: "100vh" }}>
        <Grid
          size={{ xs: 12, sm: 4, md: 7 }}
          sx={{
            backgroundColor: (theme) =>
              theme.palette.mode === "light"
                ? theme.palette.grey[50]
                : theme.palette.grey[900],
            backgroundImage: "url(https://source.unsplash.com/random?wallpapers)",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            display: { xs: "none", sm: "block" },
          }}
        />
        <Grid size={{ xs: 12, sm: 8, md: 5 }} component={Paper} elevation={6}>
          <Box
            sx={{
              alignItems: "center",
              display: "flex",
              flexDirection: "column",
              mx: 4,
              my: 8,
            }}
          >
            <Avatar sx={{ bgcolor: "secondary.main", m: 1 }}>
              <LockOutlinedIcon />
            </Avatar>

            <div>
              <Button
                onClick={() => {
                  setFormState("login");
                  setError("");
                }}
                variant={formState === "login" ? "contained" : "text"}
              >
                Sign In
              </Button>
              <Button
                onClick={() => {
                  setFormState("register");
                  setError("");
                }}
                variant={formState === "register" ? "contained" : "text"}
              >
                Sign Up
              </Button>
            </div>

            <Box
              component="form"
              noValidate
              onSubmit={handleAuth}
              sx={{ mt: 1, width: "100%" }}
            >
              {formState === "register" && (
                <TextField
                  autoFocus
                  fullWidth
                  label="Full Name"
                  margin="normal"
                  name="name"
                  onChange={(event) => setName(event.target.value)}
                  required
                  value={name}
                />
              )}
              <TextField
                autoFocus={formState === "login"}
                fullWidth
                label="Username"
                margin="normal"
                name="username"
                onChange={(event) => setUsername(event.target.value)}
                required
                value={username}
              />
              <TextField
                fullWidth
                label="Password"
                margin="normal"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />

              {error && (
                <Typography color="error" role="alert">
                  {error}
                </Typography>
              )}

              <Button
                fullWidth
                sx={{ mb: 2, mt: 3 }}
                type="submit"
                variant="contained"
              >
                {formState === "login" ? "Login" : "Register"}
              </Button>
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Snackbar
        autoHideDuration={4000}
        onClose={() => setIsSnackbarOpen(false)}
        open={isSnackbarOpen}
      >
        <Alert
          onClose={() => setIsSnackbarOpen(false)}
          severity="success"
          sx={{ width: "100%" }}
        >
          {message}
        </Alert>
      </Snackbar>
    </>
  );
}
