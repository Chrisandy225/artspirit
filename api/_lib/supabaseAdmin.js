// Client Supabase côté serveur — utilise la clé SERVICE_ROLE, jamais exposée au navigateur.
// Ce client contourne les policies RLS : c'est donc CE fichier (et lui seul) qui décide
// ce qui remonte au frontend. Ne jamais importer ceci depuis du code src/ (frontend).

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.warn(
    "SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquante — les routes de réservation échoueront tant que ces variables ne sont pas définies (voir .env.example)."
  );
}

export const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
