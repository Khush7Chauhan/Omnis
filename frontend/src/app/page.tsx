import type { Metadata } from "next";
import LandingClient from "../components/LandingClient";

export const metadata: Metadata = {
  title: "Apna Video Call",
  description: "Connect with your loved ones through Apna Video Call.",
};

export default function LandingPage() {
  return <LandingClient />;
}
