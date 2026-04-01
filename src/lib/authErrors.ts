import { Language } from '@/i18n/translations';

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
};

export const translateAuthError = (message: string, language: Language): string => {
  // Exact match
  if (errorTranslations[message]) {
    return errorTranslations[message][language];
  }
  // Partial match (some errors include dynamic content)
  for (const [key, translations] of Object.entries(errorTranslations)) {
    if (message.includes(key)) {
      return translations[language];
    }
  }
  return message;
};
