type LegalEnv = {
  VITE_COMPANY_NAME?: string;
  VITE_SUPPORT_EMAIL?: string;
  VITE_LEGAL_REVIEWED?: string;
};

export type LegalConfig = {
  companyName: string;
  supportEmail: string;
  // False until the owner has had the policy and terms reviewed and set VITE_LEGAL_REVIEWED=true.
  reviewed: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function createLegalConfig(env: LegalEnv = {}): LegalConfig {
  const email = env.VITE_SUPPORT_EMAIL?.trim() ?? '';
  return {
    companyName: env.VITE_COMPANY_NAME?.trim() || 'the operator of this TillTally service',
    supportEmail: EMAIL_PATTERN.test(email) ? email : 'support@example.com',
    reviewed: env.VITE_LEGAL_REVIEWED === 'true',
  };
}

// import.meta.env only exists under Vite; unit tests import this module through plain Node.
const viteEnv: Partial<ImportMetaEnv> = import.meta.env ?? {};

export const legalConfig = createLegalConfig({
  VITE_COMPANY_NAME: viteEnv.VITE_COMPANY_NAME,
  VITE_SUPPORT_EMAIL: viteEnv.VITE_SUPPORT_EMAIL,
  VITE_LEGAL_REVIEWED: viteEnv.VITE_LEGAL_REVIEWED,
});
