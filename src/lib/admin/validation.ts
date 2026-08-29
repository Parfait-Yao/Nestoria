import { z } from "zod";

import {
  CONVERSATION_KIND,
  DOCUMENT_TYPES,
  MOBILE_MONEY_PROVIDERS,
  PROPERTY_STATUS,
  PROPERTY_TYPES,
  REMINDER_CHANNELS,
  TICKET_CATEGORIES,
  TICKET_PRIORITY,
  TICKET_STATUS,
  TRANSACTION_TYPES,
} from "@/lib/admin/constants";

export const propertySchema = z.object({
  title: z.string().trim().min(3, "Titre trop court."),
  type: z.enum(PROPERTY_TYPES),
  transactionType: z.enum(TRANSACTION_TYPES),
  city: z.string().trim().min(2),
  neighborhood: z.string().trim().min(2),
  address: z.string().trim().min(3),
  price: z.number().int().positive(),
  rooms: z.number().int().min(0),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  surface: z.number().int().positive(),
  furnished: z.boolean(),
  description: z.string().trim().min(10, "Description trop courte."),
  amenities: z.array(z.string().trim().min(1)),
  status: z.enum(PROPERTY_STATUS),
  lat: z.number().optional(),
  lng: z.number().optional(),
});
export type PropertyInput = z.infer<typeof propertySchema>;

export const propertyDescriptionRequestSchema = z.object({
  keywords: z.string().trim().min(3, "Ajoutez quelques mots-clés."),
  type: z.enum(PROPERTY_TYPES),
  transactionType: z.enum(TRANSACTION_TYPES),
  city: z.string().trim().min(2),
  neighborhood: z.string().trim().min(2),
  price: z.number().int().positive(),
  rooms: z.number().int().min(0),
  surface: z.number().int().positive(),
});

export const locataireSchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().min(6),
  email: z.union([z.literal(""), z.string().trim().email()]).optional(),
});
export type LocataireInput = z.infer<typeof locataireSchema>;

export const leaseSchema = z.object({
  locataireId: z.string().min(1),
  propertyId: z.string().min(1),
  rentAmount: z.number().int().positive(),
  dueDay: z.number().int().min(1).max(28),
  startDate: z.string().min(1),
  endDate: z.union([z.literal(""), z.string()]).optional(),
});
export type LeaseInput = z.infer<typeof leaseSchema>;

export const documentUploadSchema = z.object({
  locataireId: z.string().min(1),
  name: z.string().trim().min(2),
  type: z.enum(DOCUMENT_TYPES),
});

export const paymentMarkPaidSchema = z.object({
  paymentId: z.string().min(1),
  method: z.string().trim().min(2),
});

export const reminderSchema = z.object({
  paymentId: z.string().min(1),
  channel: z.enum(REMINDER_CHANNELS),
});

export const ticketSchema = z.object({
  propertyId: z.string().min(1),
  locataireId: z.union([z.literal(""), z.string()]).optional(),
  category: z.enum(TICKET_CATEGORIES),
  title: z.string().trim().min(3),
  description: z.string().trim().min(10),
});
export type TicketInput = z.infer<typeof ticketSchema>;

export const ticketUpdateSchema = z.object({
  ticketId: z.string().min(1),
  status: z.enum(TICKET_STATUS).optional(),
  priority: z.enum(TICKET_PRIORITY).optional(),
});

export const conversationSchema = z.object({
  participantName: z.string().trim().min(2),
  participantContact: z.string().trim().optional(),
  kind: z.enum(CONVERSATION_KIND),
});

export const messageSchema = z.object({
  conversationId: z.string().min(1),
  body: z.string().trim().min(1),
});

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8, "8 caractères minimum."),
  role: z.enum(["owner", "agent", "comptable"]),
});
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;

export const teamMemberUpdateSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["owner", "agent", "comptable"]).optional(),
  active: z.boolean().optional(),
});

export const agencySettingsSchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().optional(),
  city: z.string().trim().optional(),
  address: z.string().trim().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

export const paymentMethodSchema = z.object({
  provider: z.enum(MOBILE_MONEY_PROVIDERS),
  label: z.string().trim().min(2),
  number: z.string().trim().min(6),
});

export const adviceMessageSchema = z.object({
  conversationId: z.union([z.literal(""), z.string()]).optional(),
  message: z.string().trim().min(1, "Écrivez votre question."),
});

export const scheduledDraftRequestSchema = z.object({
  instruction: z.string().trim().min(3, "Décrivez le message à générer."),
  recipientNameHint: z.string().trim().optional(),
});

const scheduledWhatsappRecipientSchema = z.object({
  locataireId: z.union([z.literal(""), z.string()]).optional(),
  name: z.string().trim().min(2),
  phone: z.string().trim().min(6),
});

export const scheduledWhatsappSchema = z.object({
  message: z.string().trim().min(5, "Message trop court."),
  scheduledFor: z.string().min(1, "Choisissez une date d'envoi."),
  recipients: z.array(scheduledWhatsappRecipientSchema).min(1, "Ajoutez au moins un destinataire."),
});
export type ScheduledWhatsappInput = z.infer<typeof scheduledWhatsappSchema>;
