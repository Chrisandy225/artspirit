import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import PageWrapper from "../components/layout/PageWrapper/PageWrapper";
import ScrollToTop from "./ScrollToTop";
import Home from "../pages/Home/Home";
import Studio from "../pages/Studio/Studio";
import Prestations from "../pages/Prestations/Prestations";
import Galerie from "../pages/Galerie/Galerie";
import Tarifs from "../pages/Tarifs/Tarifs";
import CreerPack from "../pages/CreerPack/CreerPack";
import Contact from "../pages/Contact/Contact";
import Reserver from "../pages/Reserver/Reserver";
import GererRdv from "../pages/GererRdv/GererRdv";
import NotFound from "../pages/NotFound/NotFound";

export default function AppRouter() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageWrapper>
              <Home />
            </PageWrapper>
          }
        />
        <Route
          path="/studio"
          element={
            <PageWrapper>
              <Studio />
            </PageWrapper>
          }
        />
        <Route
          path="/prestations"
          element={
            <PageWrapper>
              <Prestations />
            </PageWrapper>
          }
        />
        <Route
          path="/galerie"
          element={
            <PageWrapper>
              <Galerie />
            </PageWrapper>
          }
        />
        <Route
          path="/tarifs"
          element={
            <PageWrapper>
              <Tarifs />
            </PageWrapper>
          }
        />
        <Route
          path="/creer-pack"
          element={
            <PageWrapper>
              <CreerPack />
            </PageWrapper>
          }
        />
        <Route
          path="/contact"
          element={
            <PageWrapper>
              <Contact />
            </PageWrapper>
          }
        />
        <Route
          path="/reserver"
          element={
            <PageWrapper>
              <Reserver />
            </PageWrapper>
          }
        />
        <Route
          path="/rdv/:token"
          element={
            <PageWrapper>
              <GererRdv />
            </PageWrapper>
          }
        />
        <Route
          path="*"
          element={
            <PageWrapper>
              <NotFound />
            </PageWrapper>
          }
        />
        </Routes>
      </AnimatePresence>
    </>
  );
}
