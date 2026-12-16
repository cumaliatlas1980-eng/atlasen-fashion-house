export type IntegrationKey = "database" | "klaviyo" | "hubspot" | "posthog" | "payments" | "shipping" | "storage" | "creative";

type IntegrationDefinition = { name: string; purpose: string; requiredEnv: string[]; featureFlag?: string };

const definitions: Record<IntegrationKey, IntegrationDefinition> = {
  database: { name: "Neon PostgreSQL", purpose: "Catalogue, customers, inventory and orders", requiredEnv: ["DATABASE_URL"] },
  klaviyo: { name: "Klaviyo", purpose: "Consent-based email and lifecycle messaging", requiredEnv: ["KLAVIYO_PRIVATE_API_KEY"], featureFlag: "FEATURE_KLAVIYO" },
  hubspot: { name: "HubSpot", purpose: "Wholesale, partnerships and customer operations", requiredEnv: ["HUBSPOT_PRIVATE_APP_TOKEN"], featureFlag: "FEATURE_HUBSPOT" },
  posthog: { name: "PostHog", purpose: "Privacy-conscious product analytics", requiredEnv: ["NEXT_PUBLIC_POSTHOG_KEY", "NEXT_PUBLIC_POSTHOG_HOST"], featureFlag: "FEATURE_POSTHOG" },
  payments: { name: "Payment provider", purpose: "Secure payment authorization and webhook processing", requiredEnv: ["PAYMENT_SECRET_KEY", "PAYMENT_WEBHOOK_SECRET"], featureFlag: "FEATURE_CHECKOUT" },
  shipping: { name: "Shipping provider", purpose: "Shipment creation, tracking and fulfilment", requiredEnv: ["SHIPPING_API_KEY"], featureFlag: "FEATURE_CHECKOUT" },
  storage: { name: "Object storage", purpose: "Product photography and approved creative assets", requiredEnv: ["STORAGE_ENDPOINT", "STORAGE_ACCESS_KEY_ID", "STORAGE_SECRET_ACCESS_KEY", "STORAGE_BUCKET"] },
  creative: { name: "Creative workflow", purpose: "Approved AI-generated campaign and product assets", requiredEnv: ["CREATIVE_WORKFLOW_WEBHOOK_URL", "CREATIVE_WORKFLOW_WEBHOOK_SECRET"], featureFlag: "FEATURE_AI_CREATIVE_STUDIO" }
};

export function getIntegrationStatus() {
  return Object.entries(definitions).map(([key, definition]) => {
    const configured = definition.requiredEnv.every((name) => Boolean(process.env[name]));
    const enabled = definition.featureFlag ? process.env[definition.featureFlag] === "true" : configured;
    return { key: key as IntegrationKey, name: definition.name, purpose: definition.purpose, configured, enabled: configured && enabled };
  });
}
