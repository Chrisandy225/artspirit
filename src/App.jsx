import { useEffect, useState } from "react";
import Header from "./components/layout/Header/Header";
import Footer from "./components/layout/Footer/Footer";
import Loader from "./components/ui/Loader";
import AppRouter from "./router/AppRouter";

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Durée minimale pour laisser l'animation du logo se jouer, même sur un chargement rapide.
    const timer = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Loader visible={loading} />
      <Header />
      <AppRouter />
      <Footer />
    </div>
  );
}
