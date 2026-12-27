"use client";

import { useEffect, useState } from "react";
import HomeIcon from "@mui/icons-material/Home";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import Typography from "@mui/material/Typography";
import { useAuth } from "../contexts/AuthContext";
import type { Meeting } from "../types/api";
import Link from "./Link";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

export default function HistoryClient() {
  const { getHistoryOfUser } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSnackbarOpen, setIsSnackbarOpen] = useState(false);

  useEffect(() => {
    let isActive = true;

    const fetchHistory = async () => {
      try {
        const history = await getHistoryOfUser();
        if (isActive) {
          setMeetings(history);
        }
      } catch (error: unknown) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load meeting history.",
          );
          setIsSnackbarOpen(true);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchHistory();

    return () => {
      isActive = false;
    };
  }, [getHistoryOfUser]);

  return (
    <Box component="main" sx={{ minHeight: "100vh", p: 3 }}>
      <Box sx={{ alignItems: "center", display: "flex", gap: 1, mb: 3 }}>
        <Link
          aria-label="Back to home"
          href="/home"
          style={{
            color: "inherit",
            display: "inline-flex",
            textDecoration: "none",
          }}
        >
          <HomeIcon
            aria-hidden="true"
            sx={{
              borderRadius: "50%",
              p: 1,
              "&:hover": { bgcolor: "action.hover" },
            }}
          />
        </Link>
        <Typography component="h1" variant="h5">
          Meeting History
        </Typography>
      </Box>

      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress aria-label="Loading meeting history" />
        </Box>
      ) : meetings.length > 0 ? (
        <Box sx={{ display: "grid", gap: 2, maxWidth: 720 }}>
          {meetings.map((meeting) => (
            <Card key={meeting._id} variant="outlined">
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Code: {meeting.meetingCode}
                </Typography>
                <Typography color="text.secondary">
                  Date: {formatDate(meeting.date)}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : !errorMessage ? (
        <Typography color="text.secondary">
          No meetings in your history yet.
        </Typography>
      ) : null}

      <Snackbar
        autoHideDuration={6000}
        onClose={() => setIsSnackbarOpen(false)}
        open={isSnackbarOpen}
      >
        <Alert
          onClose={() => setIsSnackbarOpen(false)}
          severity="error"
          sx={{ width: "100%" }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
