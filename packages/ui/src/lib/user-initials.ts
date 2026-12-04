/** Iniciais do nome para o fallback do avatar (até 2 caracteres). */
export function getUserInitials(name: string) {
  return name
    .split(" ")
    .filter((part) => part.length > 0)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
