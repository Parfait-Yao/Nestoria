import {
  Home,
  Building2,
  LandPlot,
  Building,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  MessageCircle,
  Send,
  Bell,
  BellRing,
  Wrench,
  FileText,
  FileCheck,
  Download,
  Heart,
  Search,
  SlidersHorizontal,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  Sparkles,
  Receipt,
  Wallet,
  CreditCard,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

/** Types de biens */
export const propertyTypeIcons: Record<"maison" | "appartement" | "terrain" | "bureau", LucideIcon> = {
  maison: Home,
  appartement: Building2,
  terrain: LandPlot,
  bureau: Building,
};

/** Statuts de paiement (loyers, factures, abonnements agence) */
export const paymentStatusIcons: Record<"paye" | "en_attente" | "en_retard" | "echoue", LucideIcon> = {
  paye: CheckCircle2,
  en_attente: Clock,
  en_retard: AlertTriangle,
  echoue: XCircle,
};

/** Messagerie & notifications */
export const communicationIcons = {
  message: MessageCircle,
  envoyer: Send,
  notification: Bell,
  notificationActive: BellRing,
};

/** Tickets de maintenance */
export const maintenanceIcons = {
  ticket: Wrench,
  urgent: AlertTriangle,
  resolu: CheckCircle2,
};

/** Documents */
export const documentIcons = {
  document: FileText,
  documentValide: FileCheck,
  telecharger: Download,
};

/** Recherche & fiche bien (visiteur) */
export const propertyDetailIcons = {
  favori: Heart,
  rechercher: Search,
  filtres: SlidersHorizontal,
  localisation: MapPin,
  chambres: BedDouble,
  salleDeBain: Bath,
  surface: Ruler,
  assistantIA: Sparkles,
};

/** Paiement (carte + Mobile Money) */
export const paymentMethodIcons = {
  recu: Receipt,
  portefeuille: Wallet,
  carte: CreditCard,
  mobileMoney: Smartphone,
};
