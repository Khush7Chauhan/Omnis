import type { Metadata } from "next";
import AuthClient from "../../components/AuthClient";

export const metadata: Metadata = {
  title: "Sign in | Apna Video Call",
  description: "Sign in or create an Apna Video Call account.",
};

export default function AuthPage() {
  return <AuthClient />;
}
