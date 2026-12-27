import AuthGuard from "../../components/AuthGuard";
import HomeClient from "../../components/HomeClient";

export default function HomePage() {
  return (
    <AuthGuard>
      <HomeClient />
    </AuthGuard>
  );
}
