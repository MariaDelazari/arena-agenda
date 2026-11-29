import { CheckboxInput } from "../../../../components/inputs";
import type { Permissao } from "../../../../constants/permissions";
import type { PermissionCatalogGroup } from "../../../../types";

interface PermissionsFieldProps {
  catalog: PermissionCatalogGroup[];
  value: Permissao[];
  onChange: (value: Permissao[]) => void;
}

export function PermissionsField({ catalog, value, onChange }: PermissionsFieldProps) {
  const all = catalog.flatMap((group) => group.permissions.map((permission) => permission.key));
  const toggle = (keys: Permissao[], checked: boolean) =>
    onChange(checked ? [...new Set([...value, ...keys])] : value.filter((permission) => !keys.includes(permission)));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between rounded-lg bg-page px-4 py-2.5">
        <span className="text-muted">
          {value.length} de {all.length} permissões selecionadas
        </span>
        <CheckboxInput label="Marcar todas" checked={value.length === all.length} onChange={(event) => toggle(all, event.target.checked)} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {catalog.map((group) => {
          const keys = group.permissions.map((permission) => permission.key);
          const selected = keys.filter((key) => value.includes(key)).length;
          return (
            <fieldset key={group.key} className={`rounded-card border p-4 ${selected ? "border-primary/30 bg-primary-soft/30" : "border-line-soft"}`}>
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-line-soft pb-2">
                <CheckboxInput
                  label={<strong>{group.name}</strong>}
                  checked={selected === keys.length}
                  ref={(input) => {
                    if (input) input.indeterminate = selected > 0 && selected < keys.length;
                  }}
                  onChange={(event) => toggle(keys, event.target.checked)}
                />
                <span className="text-xs text-muted">
                  {selected}/{keys.length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {group.permissions.map((permission) => (
                  <CheckboxInput
                    key={permission.key}
                    label={permission.name}
                    checked={value.includes(permission.key)}
                    onChange={(event) => toggle([permission.key], event.target.checked)}
                  />
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
