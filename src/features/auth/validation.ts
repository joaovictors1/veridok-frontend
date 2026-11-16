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

export const MIN_PASSWORD = 8;
