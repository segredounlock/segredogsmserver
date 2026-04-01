import { FunctionsHttpError } from '@supabase/supabase-js';

export interface DhruFusionErrorInfo {
  message: string;
  ipIssue: boolean;
  suggestedIp?: string;
}

const isIpRelatedMessage = (message: string) => {
  const normalized = message.toLowerCase();
  return normalized.includes('authentication failed') || normalized.includes('not authorized') || normalized.includes('server\'s ip');
};

const extractSuggestedIp = (message: string) => {
  const bracketMatch = message.match(/\[([^\]]+)\]/);
  if (bracketMatch?.[1]) return bracketMatch[1].trim();

  const inlineMatch = message.match(/ip\s*(?:address)?\s*[:=]?\s*([a-f0-9:.]+)/i);
  return inlineMatch?.[1]?.trim();
};

const buildErrorInfo = (message: string, ipIssue = false): DhruFusionErrorInfo => ({
  message,
  ipIssue: ipIssue || isIpRelatedMessage(message),
  suggestedIp: extractSuggestedIp(message),
});

export const parseDhruFusionError = async (error: unknown): Promise<DhruFusionErrorInfo> => {
  if (error instanceof FunctionsHttpError) {
    try {
      const payload = await error.context.json();
      const message = typeof payload?.error === 'string' ? payload.error : error.message;
      return buildErrorInfo(message, Boolean(payload?.ip_issue));
    } catch {
      return buildErrorInfo(error.message);
    }
  }

  if (error instanceof Error) {
    return buildErrorInfo(error.message);
  }

  return buildErrorInfo('Unknown DhruFusion error');
};
