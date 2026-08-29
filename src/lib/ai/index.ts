import Anthropic from "@anthropic-ai/sdk";

/**
 * Wraps the two AI-assisted admin features (listing description, ticket
 * priority) behind a deterministic heuristic fallback. Without
 * ANTHROPIC_API_KEY set, both functions still return a usable result — the
 * app never hard-depends on the API being configured. Model is read from
 * ANTHROPIC_MODEL so it can be swapped without a code change; unset defaults
 * to claude-opus-5.
 */
const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5";

function getClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  return new Anthropic();
}

function firstText(content: Anthropic.ContentBlock[]): string | undefined {
  const block = content.find((b) => b.type === "text");
  return block && "text" in block ? block.text.trim() : undefined;
}

// ---- Description de bien -------------------------------------------------

export interface PropertyDescriptionInput {
  keywords: string;
  type: string;
  transactionType: string;
  city: string;
  neighborhood: string;
  price: number;
  rooms: number;
  surface: number;
}

function heuristicDescription(input: PropertyDescriptionInput): string {
  const action = input.transactionType === "vente" ? "à vendre" : "à louer";
  const kw = input.keywords
    .split(/[,;\n]+/)
    .map((k) => k.trim())
    .filter(Boolean)
    .join(", ");
  return (
    `${input.type[0].toUpperCase()}${input.type.slice(1)} ${action} à ${input.neighborhood}, ${input.city}. ` +
    `${input.rooms} pièces sur ${input.surface} m². ` +
    (kw ? `Points forts : ${kw}. ` : "") +
    `Contactez l'agence pour une visite.`
  );
}

export async function generatePropertyDescription(input: PropertyDescriptionInput): Promise<string> {
  const client = getClient();
  if (!client) return heuristicDescription(input);

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      output_config: { effort: "low" },
      system:
        "Tu rédiges des descriptions d'annonces immobilières en français pour la Côte d'Ivoire. " +
        "3 à 5 phrases, ton professionnel et engageant, texte brut sans markdown ni emoji, sans mention du prix.",
      messages: [
        {
          role: "user",
          content:
            `Rédige une description à partir de ces mots-clés fournis par l'agent : "${input.keywords}".\n\n` +
            `Type: ${input.type} (${input.transactionType})\n` +
            `Ville: ${input.city}, ${input.neighborhood}\n` +
            `Pièces: ${input.rooms}\n` +
            `Surface: ${input.surface} m²`,
        },
      ],
    });
    return firstText(response.content) || heuristicDescription(input);
  } catch {
    return heuristicDescription(input);
  }
}

// ---- Priorité de ticket ---------------------------------------------------

export type TicketPriority = "basse" | "moyenne" | "haute";
const PRIORITIES: TicketPriority[] = ["basse", "moyenne", "haute"];

const URGENT_WORDS = ["fuite", "incendie", "électrocut", "court-circuit", "inond", "effondr", "gaz", "sécurité", "étincelle"];
const MEDIUM_WORDS = ["panne", "casse", "fissure", "infiltration", "chauffe-eau", "odeur"];

function heuristicPriority(input: { category: string; title: string; description: string }): TicketPriority {
  const text = `${input.category} ${input.title} ${input.description}`.toLowerCase();
  if (URGENT_WORDS.some((w) => text.includes(w))) return "haute";
  if (MEDIUM_WORDS.some((w) => text.includes(w))) return "moyenne";
  return "basse";
}

export async function suggestTicketPriority(input: {
  category: string;
  title: string;
  description: string;
}): Promise<TicketPriority> {
  const client = getClient();
  if (!client) return heuristicPriority(input);

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 10,
      output_config: { effort: "low" },
      system:
        "Tu classes la priorité d'un ticket de maintenance immobilière. " +
        "Réponds strictement par un seul mot parmi : basse, moyenne, haute. " +
        "haute = urgence ou risque pour la sécurité (fuite d'eau, électricité dangereuse, panne totale). " +
        "moyenne = gênant mais pas urgent. basse = cosmétique ou mineur.",
      messages: [
        {
          role: "user",
          content: `Catégorie: ${input.category}\nTitre: ${input.title}\nDescription: ${input.description}`,
        },
      ],
    });
    const text = firstText(response.content)?.toLowerCase();
    return PRIORITIES.find((p) => text?.includes(p)) ?? heuristicPriority(input);
  } catch {
    return heuristicPriority(input);
  }
}

// ---- Agent IA — messages aux locataires ----------------------------------

export interface OutreachMessageInput {
  instruction: string;
  recipientName: string;
  propertyTitle?: string;
  agencyName: string;
}

function heuristicOutreachMessage(input: OutreachMessageInput): string {
  return (
    `Bonjour ${input.recipientName},\n\n${input.instruction}\n\nCordialement,\nL'équipe ${input.agencyName}` +
    (input.propertyTitle ? ` — ${input.propertyTitle}` : "")
  );
}

export async function generateOutreachMessage(input: OutreachMessageInput): Promise<string> {
  const client = getClient();
  if (!client) return heuristicOutreachMessage(input);

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 400,
      output_config: { effort: "low" },
      system:
        "Tu rédiges, au nom d'une agence immobilière ivoirienne, un message court et personnalisé pour un " +
        "locataire, à partir d'une instruction donnée par l'agent. Français, ton courtois et professionnel, " +
        "3 à 6 phrases, commence par une formule de politesse avec le prénom du destinataire, texte brut sans " +
        "markdown, signe avec le nom de l'agence.",
      messages: [
        {
          role: "user",
          content:
            `Instruction de l'agent : "${input.instruction}"\n\n` +
            `Destinataire : ${input.recipientName}\n` +
            (input.propertyTitle ? `Bien concerné : ${input.propertyTitle}\n` : "") +
            `Agence : ${input.agencyName}`,
        },
      ],
    });
    return firstText(response.content) || heuristicOutreachMessage(input);
  } catch {
    return heuristicOutreachMessage(input);
  }
}

// ---- Agent IA — conseils (chat multi-tour) ---------------------------------

export interface AdviceContext {
  latePaymentsCount: number;
  openTicketsCount: number;
  activeLeasesCount: number;
  occupancyRate: number;
  rentCollectedThisMonth: number;
  rentExpectedThisMonth: number;
}

export interface AdviceChatMessage {
  role: "user" | "assistant";
  content: string;
}

function heuristicAdvice(messages: AdviceChatMessage[], context: AdviceContext): string {
  const last = [...messages].reverse().find((m) => m.role === "user")?.content.toLowerCase() ?? "";

  if (/retard|impay|loyer/.test(last)) {
    return (
      `Vous avez actuellement ${context.latePaymentsCount} paiement(s) en retard. ` +
      `Envoyez une relance courtoise dès le premier jour de retard, proposez un échéancier si besoin, ` +
      `et documentez chaque échange en cas de contentieux. Une relance régulière (WhatsApp ou SMS) réduit ` +
      `nettement les délais de recouvrement.`
    );
  }
  if (/ticket|panne|maintenance|répar/.test(last)) {
    return (
      `${context.openTicketsCount} ticket(s) sont actuellement ouverts. Priorisez toujours les urgences ` +
      `de sécurité (fuite, électricité, incendie) avant les demandes de confort. Un suivi sous 48h, même ` +
      `pour dire "pris en charge", améliore fortement la satisfaction des locataires.`
    );
  }
  if (/bail|contrat|renouvel/.test(last)) {
    return (
      `Vous gérez ${context.activeLeasesCount} bail(aux) actif(s). Anticipez les renouvellements 60 jours ` +
      `avant l'échéance : proposez le renouvellement, ajustez le loyer si le marché le justifie, et ` +
      `préparez un état des lieux si le locataire ne renouvelle pas.`
    );
  }
  return (
    `Aperçu de votre agence : ${context.latePaymentsCount} paiement(s) en retard, ${context.openTicketsCount} ticket(s) ` +
    `ouvert(s), ${context.activeLeasesCount} bail(aux) actif(s), taux d'occupation de ${context.occupancyRate}%. ` +
    `Posez-moi une question précise (relances, tickets, renouvellements) pour un conseil ciblé.`
  );
}

export async function getAdvice(messages: AdviceChatMessage[], context: AdviceContext): Promise<string> {
  const client = getClient();
  if (!client) return heuristicAdvice(messages, context);

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 600,
      output_config: { effort: "low" },
      system:
        "Tu es un conseiller en gestion locative pour une agence immobilière ivoirienne. Tu réponds en " +
        "français, de façon concise (3 à 8 phrases ou une courte liste), avec un ton professionnel et " +
        "pragmatique, texte brut sans markdown.\n\n" +
        "Données actuelles de l'agence :\n" +
        `- Paiements en retard : ${context.latePaymentsCount}\n` +
        `- Tickets ouverts : ${context.openTicketsCount}\n` +
        `- Baux actifs : ${context.activeLeasesCount}\n` +
        `- Taux d'occupation : ${context.occupancyRate}%\n` +
        `- Loyers encaissés ce mois : ${context.rentCollectedThisMonth} FCFA sur ${context.rentExpectedThisMonth} FCFA attendus\n\n` +
        "Appuie-toi sur ces chiffres quand c'est pertinent pour donner un conseil concret et actionnable.",
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });
    return firstText(response.content) || heuristicAdvice(messages, context);
  } catch {
    return heuristicAdvice(messages, context);
  }
}
