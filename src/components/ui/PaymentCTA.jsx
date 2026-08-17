import { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import clsx from "clsx";

/**
 * Bloc de paiement réutilisable : redirige vers CinetPay Collect (Wave mis en
 * avant côté UI). Le paiement n'est plus déclaratif — c'est le webhook serveur
 * (api/cinetpay/webhook.js) qui revérifie et confirme après paiement réel,
 * pas un clic "j'ai payé" côté client.
 */
export default function PaymentCTA({ packName, amount, formattedAmount, contact = {}, className }) {
  const [status, setStatus] = useState("idle"); // idle | redirecting | error

  const handlePay = async () => {
    setStatus("redirecting");
    try {
      const res = await fetch("/api/cinetpay/init-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packName,
          amount,
          fullName: contact.fullName || "Client site web",
          email: contact.email || "",
          phone: contact.phone || "",
          returnPath: "/creer-pack?paiement=retour",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.paymentUrl) throw new Error(data.error || "init failed");
      window.location.href = data.paymentUrl;
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className={clsx("space-y-3", className)}>
      <button
        type="button"
        onClick={handlePay}
        disabled={status === "redirecting"}
        className="w-full flex items-center justify-center gap-2 bg-paper text-ink py-3 text-sm font-medium hover:bg-brand-red hover:text-white transition-colors duration-300 ease-default disabled:opacity-60"
      >
        {status === "redirecting" ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Préparation du paiement...
          </>
        ) : (
          <>
            <CreditCard size={16} /> Payer avec Wave
          </>
        )}
      </button>

      {status === "error" && (
        <p className="text-xs text-brand-red text-center">
          Une erreur est survenue lors de la préparation du paiement. Réessayez, ou
          contactez-nous directement.
        </p>
      )}

      <p className="text-[11px] text-grey-500 text-center leading-relaxed">
        Vous serez redirigé vers une page de paiement sécurisée (Wave via CinetPay),
        puis automatiquement ramené ici une fois le paiement vérifié — {formattedAmount || `${amount} F CFA`}.
      </p>
    </div>
  );
}
