import { Badge } from "@stack2027/ui/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@stack2027/ui/components/ui/table";

export interface AuthorizationMatrixProps {
  actionLabels?: Readonly<Record<string, string>>;
  resourceLabels?: Readonly<Record<string, string>>;
  roleLabels: Readonly<Record<string, string>>;
  roles: readonly string[];
  rows: readonly {
    permissions: Readonly<Record<string, readonly string[]>>;
    resource: string;
  }[];
}

/** Matriz read-only derivada dos contratos RBAC para apresentação no AdminSys. */
export function AuthorizationMatrix({
  actionLabels = {},
  resourceLabels = {},
  rows,
  roleLabels,
  roles,
}: AuthorizationMatrixProps) {
  return (
    <section
      aria-labelledby="authorization-matrix-title"
      className="border-border/60 bg-card rounded-xl border p-4 shadow-sm"
    >
      <div className="mb-4">
        <h2 className="font-semibold" id="authorization-matrix-title">
          Matriz de permissões
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Permissões efetivas declaradas pelos contratos RBAC.
        </p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Recurso</TableHead>
            {roles.map((role) => (
              <TableHead key={role}>{roleLabels[role] ?? role}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.resource}>
              <TableCell className="font-medium">
                {resourceLabels[row.resource] ?? row.resource}
              </TableCell>
              {roles.map((role) => (
                <TableCell key={role}>
                  {(row.permissions[role]?.length ?? 0) > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {row.permissions[role]?.map((action) => (
                        <Badge key={action} variant="outline">
                          {actionLabels[action] ?? action}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    "—"
                  )}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
