import { Home } from "lucide-react";
import Button from "../../components/ui/Button";

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center text-center py-24">
      <div className="container-app">
        <p className="font-display text-8xl text-brand-red mb-4">404</p>
        <h1 className="text-h2 mb-4">Cette page n'existe pas</h1>
        <p className="text-grey-400 mb-8 max-w-md mx-auto">
          La page que vous cherchez a peut-être été déplacée ou n'existe plus.
        </p>
        <Button to="/" icon={Home}>
          Retour à l'accueil
        </Button>
      </div>
    </section>
  );
}
