"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import HistoryIcon from "@mui/icons-material/Restore";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useAuth } from "../contexts/AuthContext";
import Link from "./Link";

export default function HomeClient() {
  const router = useRouter();
  const { addToUserHistory, logout } = useAuth();
  const [meetingCode, setMeetingCode] = useState("");

  const handleJoinVideoCall = async () => {
    await addToUserHistory(meetingCode);
    router.push(`/${meetingCode}`);
  };

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Box
        component="nav"
        sx={{
          alignItems: "center",
          display: "flex",
          justifyContent: "space-between",
          px: 2.5,
          py: 2,
        }}
      >
        <Typography component="h2" variant="h5">
          Apna Video Call
        </Typography>

        <Box sx={{ alignItems: "center", display: "flex", gap: 1 }}>
          <Link
            aria-label="Meeting history"
            href="/history"
            style={{
              alignItems: "center",
              color: "inherit",
              display: "inline-flex",
              textDecoration: "none",
            }}
          >
            <HistoryIcon
              aria-hidden="true"
              sx={{
                borderRadius: "50%",
                mr: 0.5,
                p: 0.75,
                "&:hover": { bgcolor: "action.hover" },
              }}
            />
            <Typography component="span">History</Typography>
          </Link>
          <Button onClick={logout}>Logout</Button>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          alignItems: "center",
          display: "flex",
          flexWrap: "wrap",
          gap: { xs: 4, md: "10vw" },
          justifyContent: "center",
          minHeight: "80vh",
          px: 2.5,
          py: 4,
        }}
      >
        <Box sx={{ flex: "1 1 320px", maxWidth: 620 }}>
          <Typography component="h1" sx={{ mb: 3 }} variant="h4">
            Providing Quality Video Call Just Like Quality Education
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
            <TextField
              id="meeting-code"
              label="Meeting Code"
              onChange={(event) => setMeetingCode(event.target.value)}
              variant="outlined"
            />
            <Button onClick={handleJoinVideoCall} variant="contained">
              Join
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            height: { xs: 240, md: 390 },
            position: "relative",
            width: { xs: "min(80vw, 390px)", md: "30vw" },
          }}
        >
          <Image
            alt="Apna Video Call"
            fill
            priority
            sizes="(max-width: 900px) 80vw, 30vw"
            src="/logo3.png"
            style={{ objectFit: "contain" }}
          />
        </Box>
      </Box>
    </Box>
  );
}
