import { BriefcaseBusiness } from "lucide-react";
import { PeopleListPage } from "../../../components/PeopleListPage";
import type { Employee } from "../../../types";
import { formatDate } from "../../../utils/format";
import { useFuncionarios } from "./useFuncionarios";

export function Funcionarios() {
  const { list, handleCreate, handleEdit } = useFuncionarios();

  return (
    <PeopleListPage<Employee>
      icon={BriefcaseBusiness}
      title="Funcionários"
      subtitle="Equipe da prefeitura com acesso ao sistema e seu grupo de permissão."
      createLabel="Novo funcionário"
      emptyTitle="Nenhum funcionário encontrado."
      list={list}
      person={(employee) => employee.person}
      active={(employee) => employee.active}
      onCreate={handleCreate}
      onEdit={handleEdit}
      columns={[
        { title: "Acesso", render: (employee) => employee.login?.email ?? <span className="text-muted">Sem acesso</span> },
        {
          title: "Grupo de permissão",
          render: (employee) => <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">{employee.permissionGroup.name}</span>,
        },
        { title: "Admissão", render: (employee) => (employee.hiredOn ? formatDate(employee.hiredOn) : "—"), className: "whitespace-nowrap" },
      ]}
    />
  );
}
