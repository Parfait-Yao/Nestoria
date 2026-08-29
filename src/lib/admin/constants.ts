export const PROPERTY_TYPES = ["appartement", "maison", "terrain", "bureau"] as const;
export const TRANSACTION_TYPES = ["location", "vente"] as const;
export const PROPERTY_STATUS = ["actif", "inactif", "loue"] as const;

export const TICKET_CATEGORIES = ["plomberie", "electricite", "autre"] as const;
export const TICKET_STATUS = ["nouveau", "en_cours", "resolu"] as const;
export const TICKET_PRIORITY = ["basse", "moyenne", "haute"] as const;

export const PAYMENT_STATUS = ["attendu", "paye", "retard"] as const;
export const REMINDER_CHANNELS = ["email", "sms", "whatsapp"] as const;
export const DOCUMENT_TYPES = ["bail", "piece_identite", "autre"] as const;
export const MOBILE_MONEY_PROVIDERS = ["orange_money", "mtn_momo", "moov_money", "wave"] as const;
export const CONVERSATION_KIND = ["locataire", "visiteur"] as const;
export const LEASE_STATUS = ["actif", "termine"] as const;
export const SCHEDULED_MESSAGE_STATUS = ["en_attente", "envoye", "echec", "annule"] as const;

export const LABELS = {
  propertyType: {
    appartement: "Appartement",
    maison: "Maison",
    terrain: "Terrain",
    bureau: "Bureau",
  },
  transactionType: {
    location: "Location",
    vente: "Vente",
  },
  propertyStatus: {
    actif: "Actif",
    inactif: "Inactif",
    loue: "Loué",
  },
  ticketCategory: {
    plomberie: "Plomberie",
    electricite: "Électricité",
    autre: "Autre",
  },
  ticketStatus: {
    nouveau: "Nouveau",
    en_cours: "En cours",
    resolu: "Résolu",
  },
  ticketPriority: {
    basse: "Basse",
    moyenne: "Moyenne",
    haute: "Haute",
  },
  paymentStatus: {
    attendu: "Attendu",
    paye: "Payé",
    retard: "Retard",
  },
  reminderChannel: {
    email: "Email",
    sms: "SMS",
    whatsapp: "WhatsApp",
  },
  documentType: {
    bail: "Bail",
    piece_identite: "Pièce d'identité",
    autre: "Autre",
  },
  mobileMoneyProvider: {
    orange_money: "Orange Money",
    mtn_momo: "MTN MoMo",
    moov_money: "Moov Money",
    wave: "Wave",
  },
  scheduledMessageStatus: {
    en_attente: "En attente",
    envoye: "Envoyé",
    echec: "Échec",
    annule: "Annulé",
  },
} as const;
