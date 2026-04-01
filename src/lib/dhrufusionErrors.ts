import { FunctionsHttpError } from '@supabase/supabase-js';

export interface DhruFusionErrorInfo {
  message: string;
  ipIssue: boolean;
}

const isIpRelatedMessage = (message: string) => {
  const normalized = message.toLowerCase();
  return normalized.includes('authentication failed') || normalized.includes('not authorized') || normalized.includes('server\'s ip');
};

export const parseDhruFusionError = async (error: unknown): Promise<DhruFusionErrorInfo> => {
  if (error instanceof FunctionsHttpError) {
    try {
      const payload = await error.context.json();
      const message = typeof payload?.error === 'string' ? payload.error : error.message;
      return {
        message,
        ipIssue: Boolean(payload?.ip_issue) || isIpRelatedMessage(message),
      };
    } catch {
      return {
        message: error.message,
        ipIssue: isIpRelatedMessage(error.message),
      };
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      ipIssue: isIpRelatedMessage(error.message),
    };
  }

  return {
    message: 'Unknown DhruFusion error',
    ipIssue: false,
  };
};
