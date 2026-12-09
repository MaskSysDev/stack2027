import type { AdminUser } from "@stack2027/ui/components/blocks/user-table";

/** Usuários fictícios para demonstrar a tabela e os placeholders. */
export const mockUsers: AdminUser[] = [
  {
    email: "ana.souza@exemplo.com",
    id: "1",
    lastSeenAt: "Hoje, 09:42",
    name: "Ana Souza",
    role: "superadmin",
    status: "active",
  },
  {
    email: "bruno.lima@exemplo.com",
    id: "2",
    lastSeenAt: "Hoje, 08:15",
    name: "Bruno Lima",
    role: "admin",
    status: "active",
  },
  {
    email: "carla.dias@exemplo.com",
    id: "3",
    lastSeenAt: "Ontem, 17:30",
    name: "Carla Dias",
    role: "user",
    status: "inactive",
  },
  {
    id: "4",
    role: "user",
  },
];
