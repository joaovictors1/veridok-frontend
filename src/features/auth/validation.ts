export const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

export function validateDocument(value: string): string | undefined {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "Informe seu CPF ou CNPJ.";
  if (digits.length !== 11 && digits.length !== 14) return "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos).";
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "Informe um telefone com WhatsApp.";
  if (digits.length < 10 || digits.length > 11) return "Informe o telefone com DDD, por exemplo (79) 99999-9999.";
  return undefined;
}

const MIN_PASSWORD = 8;

export const PASSWORD_HINT = `Mínimo de ${MIN_PASSWORD} caracteres, com letras e números.`;

export function validatePassword(value: string): string | undefined {
  if (value.length < MIN_PASSWORD) return `Use ao menos ${MIN_PASSWORD} caracteres.`;
  if (!/\p{L}/u.test(value) || !/\d/.test(value)) return "Use letras e números.";
  return undefined;
}
