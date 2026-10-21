import { AppRoutes } from "./routes/AppRoutes.jsx";
import { useFoodShareApp } from "./hooks/useFoodShareApp.js";

export default function App() {
  const app = useFoodShareApp();
  return <AppRoutes {...app} />;
}
