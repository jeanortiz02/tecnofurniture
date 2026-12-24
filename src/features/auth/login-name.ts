/* Permite entrar con un nombre corto: «admin» equivale a admin@tecnofurniture.local. */
export const LOCAL_DOMAIN = "tecnofurniture.local";
export const DEFAULT_USER = "admin";

export const toEmail = (login: string) => {
  const value = login.trim().toLowerCase();
  return value.includes("@") ? value : `${value}@${LOCAL_DOMAIN}`;
};
