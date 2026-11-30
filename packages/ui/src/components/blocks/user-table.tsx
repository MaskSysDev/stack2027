import { Button } from "@stack2027/ui/components/ui/button";

/** Registro de usuário exibido na lista administrativa. */
export interface AdminUser {
  email?: string;
  id: string;
  lastSeenAt?: string;
  name?: string;
  role?: string;
  status?: "active" | "inactive" | string;
}

export interface UserTableProps {
  emptyMessage?: string;
  users?: AdminUser[];
}

const PLACEHOLDER = "—";

function formatStatus(status: AdminUser["status"]): string {
  if (status === "active") {
    return "Ativo";
  }
  if (status === "inactive") {
    return "Inativo";
  }
  return status ?? PLACEHOLDER;
}

/** Tabela de usuários com placeholders para campos ausentes e estado vazio. */
export function UserTable({ emptyMessage, users = [] }: UserTableProps) {
  if (users.length === 0) {
    return (
      <div
        className="rounded-xl border border-border/60 border-dashed p-10 text-center"
        role="status"
      >
        <p className="font-medium text-foreground">
          Nenhum usuário para exibir
        </p>
        <p className="mt-1 text-muted-foreground text-sm">
          {emptyMessage ?? "Os usuários aparecerão aqui quando houver dados."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <caption className="sr-only">Lista de usuários do sistema</caption>
        <thead className="border-border/60 border-b text-muted-foreground text-xs uppercase tracking-wide">
          <tr>
            <th className="px-3 py-2 font-medium" scope="col">
              Nome
            </th>
            <th className="px-3 py-2 font-medium" scope="col">
              E-mail
            </th>
            <th className="px-3 py-2 font-medium" scope="col">
              Perfil
            </th>
            <th className="px-3 py-2 font-medium" scope="col">
              Status
            </th>
            <th className="px-3 py-2 font-medium" scope="col">
              Último acesso
            </th>
            <th className="px-3 py-2 font-medium" scope="col">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {users.map((user) => (
            <tr key={user.id}>
              <th className="p-3 font-medium text-foreground" scope="row">
                {user.name?.trim() || PLACEHOLDER}
              </th>
              <td className="p-3 text-muted-foreground">
                {user.email?.trim() || PLACEHOLDER}
              </td>
              <td className="p-3 text-muted-foreground">
                {user.role?.trim() || PLACEHOLDER}
              </td>
              <td className="p-3 text-muted-foreground">
                {formatStatus(user.status)}
              </td>
              <td className="p-3 text-muted-foreground">
                {user.lastSeenAt?.trim() || PLACEHOLDER}
              </td>
              <td className="p-3">
                <Button
                  aria-label={`Editar ${user.name ?? "usuário"}`}
                  disabled
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  Editar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
