export type Role = "owner" | "agent" | "comptable";

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Propriétaire d'agence",
  agent: "Agent",
  comptable: "Comptable",
};

export type Capability =
  | "dashboard:read"
  | "biens:read"
  | "biens:write"
  | "locataires:read"
  | "locataires:write"
  | "paiements:read"
  | "paiements:write"
  | "messagerie:read"
  | "messagerie:write"
  | "tickets:read"
  | "tickets:write"
  | "agents:manage"
  | "parametres:manage"
  | "agent-ia:read"
  | "agent-ia:write";

const MATRIX: Record<Role, Set<Capability>> = {
  owner: new Set<Capability>([
    "dashboard:read",
    "biens:read",
    "biens:write",
    "locataires:read",
    "locataires:write",
    "paiements:read",
    "paiements:write",
    "messagerie:read",
    "messagerie:write",
    "tickets:read",
    "tickets:write",
    "agents:manage",
    "parametres:manage",
    "agent-ia:read",
    "agent-ia:write",
  ]),
  agent: new Set<Capability>([
    "dashboard:read",
    "biens:read",
    "biens:write",
    "locataires:read",
    "locataires:write",
    "paiements:read",
    "messagerie:read",
    "messagerie:write",
    "tickets:read",
    "tickets:write",
    "agent-ia:read",
    "agent-ia:write",
  ]),
  comptable: new Set<Capability>([
    "dashboard:read",
    "biens:read",
    "locataires:read",
    "paiements:read",
    "paiements:write",
    "messagerie:read",
    "tickets:read",
  ]),
};

export function can(role: Role, capability: Capability): boolean {
  return MATRIX[role]?.has(capability) ?? false;
}

export function capabilitiesFor(role: Role): Capability[] {
  return Array.from(MATRIX[role] ?? []);
}
