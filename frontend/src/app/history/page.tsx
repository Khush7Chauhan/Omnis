import AuthGuard from "../../components/AuthGuard";
import HistoryClient from "../../components/HistoryClient";

export default function HistoryPage() {
  return (
    <AuthGuard>
      <HistoryClient />
    </AuthGuard>
  );
}
