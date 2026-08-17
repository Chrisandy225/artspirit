import { useState } from "react";
import { MessageCircle, Phone, MapPin, Mail, Clock, Lightbulb, RefreshCw } from "lucide-react";
import Reveal from "../../components/ui/Reveal";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { CONTACT_INFO, PHONE_DISPLAY, PHONE_TEL } from "../../data/contact";
import { buildContactMessage, buildWhatsAppLink, openWhatsApp } from "../../lib/whatsapp";

const PROJECT_TYPES = [
  "Shooting Studio",
  "Photographie Streetwear",
  "Événementiel",
  "Autre",
];

const PROJECT_STATUSES = ["Nouveau projet", "Projet en cours"];

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  projectType: "",
  projectStatus: "",
  budget: "",
  timeline: "",
  description: "",
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Nom requis";
    if (!form.email.trim()) next.email = "Email requis";
    if (!form.projectType) next.projectType = "Sélectionnez un type";
    if (!form.projectStatus) next.projectStatus = "Sélectionnez un statut";
    if (!form.description.trim()) next.description = "Décrivez votre projet";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const message = buildContactMessage(form);
    openWhatsApp(message);
  };

  return (
    <>
      <section className="py-20 md:py-24 text-center">
        <div className="container-app">
          <Reveal>
            <Badge className="mb-4">CONTACT</Badge>
            <h1 className="text-h1 max-w-2xl mx-auto">
              Parlez-nous de
              <span className="block text-brand-red">votre projet</span>
            </h1>
            <p className="mt-4 text-grey-300 max-w-xl mx-auto">
              Que vous ayez un projet à réaliser ou que vous souhaitiez notre intervention sur un
              projet en cours, nous sommes là pour vous aider à le concrétiser.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-app pb-section">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <Reveal>
            <div className="rounded-card border border-surface-border bg-surface-card p-7 h-full">
              <div className="w-12 h-12 rounded-2xl bg-brand-redSoft flex items-center justify-center text-brand-red mb-4">
                <Lightbulb size={22} strokeWidth={1.75} />
              </div>
              <h3 className="font-display text-xl text-paper mb-2">Nouveau projet</h3>
              <p className="text-sm text-grey-400 leading-relaxed">
                Vous avez une idée de shooting ? Partagez votre vision et nous vous aiderons à la
                réaliser.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="rounded-card border border-surface-border bg-surface-card p-7 h-full">
              <div className="w-12 h-12 rounded-2xl bg-brand-redSoft flex items-center justify-center text-brand-red mb-4">
                <RefreshCw size={22} strokeWidth={1.75} />
              </div>
              <h3 className="font-display text-xl text-paper mb-2">Projet en cours</h3>
              <p className="text-sm text-grey-400 leading-relaxed">
                Besoin d'intervention sur un projet existant ? Nous pouvons vous accompagner à
                tout moment.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8">
          <Reveal>
            <form
              onSubmit={handleSubmit}
              className="rounded-card border border-surface-border bg-surface-card p-7 md:p-10 space-y-6"
            >
              <div>
                <label className="block text-sm font-medium text-paper mb-2">
                  Nom complet <span className="text-brand-red">*</span>
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={handleChange("fullName")}
                  placeholder="Votre nom"
                  className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                />
                {errors.fullName && (
                  <p className="text-xs text-brand-red mt-1">{errors.fullName}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-paper mb-2">
                    Email <span className="text-brand-red">*</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={handleChange("email")}
                    placeholder="votre@email.com"
                    className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                  />
                  {errors.email && <p className="text-xs text-brand-red mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-paper mb-2">Téléphone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={handleChange("phone")}
                    placeholder="+225 07 08 95 01 33"
                    className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-paper mb-2">
                    Type de projet <span className="text-brand-red">*</span>
                  </label>
                  <select
                    value={form.projectType}
                    onChange={handleChange("projectType")}
                    className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                  >
                    <option value="">Sélectionner un type</option>
                    {PROJECT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  {errors.projectType && (
                    <p className="text-xs text-brand-red mt-1">{errors.projectType}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-paper mb-2">
                    Statut du projet <span className="text-brand-red">*</span>
                  </label>
                  <select
                    value={form.projectStatus}
                    onChange={handleChange("projectStatus")}
                    className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                  >
                    <option value="">Sélectionner un statut</option>
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.projectStatus && (
                    <p className="text-xs text-brand-red mt-1">{errors.projectStatus}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-paper mb-2">
                    Budget estimé
                  </label>
                  <input
                    type="text"
                    value={form.budget}
                    onChange={handleChange("budget")}
                    placeholder="Ex: 100 000 - 200 000 FCFA"
                    className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-paper mb-2">
                    Délai souhaité
                  </label>
                  <input
                    type="text"
                    value={form.timeline}
                    onChange={handleChange("timeline")}
                    placeholder="Ex: Dans 2 semaines"
                    className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-paper mb-2">
                  Description du projet <span className="text-brand-red">*</span>
                </label>
                <textarea
                  rows={5}
                  value={form.description}
                  onChange={handleChange("description")}
                  placeholder="Décrivez votre projet en détail : objectifs, ambiance souhaitée, livrables attendus, etc."
                  className="w-full rounded-xl bg-ink border border-surface-border px-4 py-3 text-sm text-paper placeholder:text-grey-600 focus:outline-none focus:border-brand-red transition-colors duration-300 ease-default resize-none"
                />
                {errors.description && (
                  <p className="text-xs text-brand-red mt-1">{errors.description}</p>
                )}
              </div>

              <Button type="submit" icon={MessageCircle} className="w-full" size="lg">
                Envoyer sur WhatsApp
              </Button>
              <p className="text-xs text-grey-600 text-center">
                En envoyant, WhatsApp s'ouvre avec votre message pré-rempli — il ne vous reste
                qu'à confirmer l'envoi.
              </p>
            </form>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-6">
              <div className="rounded-card border border-surface-border bg-surface-card p-7">
                <h3 className="font-display text-xl text-paper mb-5">Contact rapide</h3>
                <div className="space-y-4">
                  <a
                    href={buildWhatsAppLink("Bonjour Art Spirit, j'aimerais discuter d'un projet.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-grey-300 hover:text-brand-red transition-colors duration-300 ease-default"
                  >
                    <MessageCircle size={18} className="text-brand-red shrink-0" />
                    Discuter sur WhatsApp
                  </a>
                  <a
                    href={`tel:${PHONE_TEL}`}
                    className="flex items-center gap-3 text-sm text-grey-300 hover:text-brand-red transition-colors duration-300 ease-default"
                  >
                    <Phone size={18} className="text-brand-red shrink-0" />
                    {PHONE_DISPLAY}
                  </a>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="flex items-center gap-3 text-sm text-grey-300 hover:text-brand-red transition-colors duration-300 ease-default"
                  >
                    <Mail size={18} className="text-brand-red shrink-0" />
                    {CONTACT_INFO.email}
                  </a>
                  <div className="flex items-start gap-3 text-sm text-grey-300">
                    <MapPin size={18} className="text-brand-red shrink-0 mt-0.5" />
                    {CONTACT_INFO.address}
                  </div>
                </div>
              </div>

              <div className="rounded-card border border-surface-border bg-surface-card p-7">
                <h3 className="font-display text-xl text-paper mb-5 flex items-center gap-2">
                  <Clock size={20} className="text-brand-red" />
                  Horaires
                </h3>
                <div className="space-y-3">
                  {CONTACT_INFO.hours.map((h) => (
                    <div key={h.day} className="flex justify-between text-sm">
                      <span className="text-grey-400">{h.day}</span>
                      <span className="text-paper">{h.hours}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
