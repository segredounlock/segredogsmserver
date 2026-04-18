import { Language } from '@/shared/i18n/translations';

const errorTranslations: Record<string, Record<Language, string>> = {
  'Invalid login credentials': {
    en: 'Invalid email or password.',
    'pt-BR': 'Email ou senha inválidos.',
  },
  'Email not confirmed': {
    en: 'Please confirm your email before signing in.',
    'pt-BR': 'Por favor, confirme seu email antes de entrar.',
  },
  'User already registered': {
    en: 'This email is already registered.',
    'pt-BR': 'Este email já está cadastrado.',
  },
  'Signup requires a valid password': {
    en: 'Please enter a valid password.',
    'pt-BR': 'Por favor, insira uma senha válida.',
  },
  'Password should be at least 6 characters': {
    en: 'Password must be at least 6 characters.',
    'pt-BR': 'A senha deve ter pelo menos 6 caracteres.',
  },
  'For security purposes, you can only request this after': {
    en: 'Too many attempts. Please try again later.',
    'pt-BR': 'Muitas tentativas. Tente novamente mais tarde.',
  },
  'Email rate limit exceeded': {
    en: 'Too many emails sent. Please wait a few minutes.',
    'pt-BR': 'Limite de emails excedido. Aguarde alguns minutos.',
  },
  'Unable to validate email address': {
    en: 'Invalid email address.',
    'pt-BR': 'Endereço de email inválido.',
  },
  'New password should be different from the old password': {
    en: 'New password must be different from the current one.',
    'pt-BR': 'A nova senha deve ser diferente da atual.',
  },
  'Auth session missing': {
    en: 'Session expired. Please sign in again.',
    'pt-BR': 'Sessão expirada. Faça login novamente.',
  },
  'User not found': {
    en: 'No account found with this email.',
    'pt-BR': 'Nenhuma conta encontrada com este email.',
  },
  'Password is too weak': {
    en: 'Password is too weak. Use a stronger password.',
    'pt-BR': 'Senha muito fraca. Use uma senha mais forte.',
  },
  'over_email_send_rate_limit': {
    en: 'Too many emails. Please wait before trying again.',
    'pt-BR': 'Muitos emails enviados. Aguarde antes de tentar novamente.',
  },
};

export const translateAuthError = (message: string, language: Language): string => {
  if (errorTranslations[message]) {
    return errorTranslations[message][language];
  }
  for (const [key, translations] of Object.entries(errorTranslations)) {
    if (message.toLowerCase().includes(key.toLowerCase())) {
      return translations[language];
    }
  }
  return message;
};
