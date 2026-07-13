import { DashboardPage } from "./pages/DashboardPage";
import { SettingsPage } from "./pages/SettingsPage";

export default function App() {
  if (window.location.pathname.startsWith("/settings")) {
    return <SettingsPage />;
  }

  return <DashboardPage />;
}
