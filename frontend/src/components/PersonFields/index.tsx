import { useFormContext } from "react-hook-form";
import type { PersonPayload } from "../../types";
import { SelectInput, TextAreaInput, TextInput } from "../inputs";

const kindOptions = [
  { value: "FISICA", label: "Pessoa física" },
  { value: "JURIDICA", label: "Pessoa jurídica" },
];

export function PersonFields({ emailRequired = false }: { emailRequired?: boolean }) {
  const { register, watch, formState } = useFormContext<{ person: PersonPayload }>();
  const errors = formState.errors.person;
  const juridica = watch("person.kind") === "JURIDICA";

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
        <SelectInput label="Tipo" options={kindOptions} {...register("person.kind")} />
        <TextInput
          label={juridica ? "CNPJ" : "CPF"}
          optional
          inputMode="numeric"
          placeholder={juridica ? "00.000.000/0000-00" : "000.000.000-00"}
          error={errors?.document?.message}
          {...register("person.document")}
        />
      </div>
      <div className={`grid gap-4 ${juridica ? "sm:grid-cols-2" : ""}`}>
        <TextInput
          label={juridica ? "Razão social" : "Nome completo"}
          error={errors?.name?.message}
          {...register("person.name", { required: "Informe o nome.", minLength: { value: 2, message: "Use ao menos 2 caracteres." } })}
        />
        {juridica && <TextInput label="Nome fantasia" optional {...register("person.tradeName")} />}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Email"
          optional={!emailRequired}
          type="email"
          error={errors?.email?.message}
          {...register("person.email", emailRequired ? { required: "Informe o email." } : {})}
        />
        <TextInput label="Telefone" optional placeholder="(44) 99999-0000" {...register("person.phone")} />
      </div>
      <TextAreaInput label="Observações" optional rows={3} maxLength={2000} {...register("person.notes")} />
    </>
  );
}

export const emptyPerson = (): PersonPayload => ({ kind: "FISICA", name: "", tradeName: "", document: "", email: "", phone: "", notes: "" });

export const toPersonPayload = (person: { kind: PersonPayload["kind"]; name: string; tradeName: string; document: string | null; email: string; phone: string; notes: string }): PersonPayload => ({
  kind: person.kind,
  name: person.name,
  tradeName: person.tradeName,
  document: person.document ?? "",
  email: person.email,
  phone: person.phone,
  notes: person.notes,
});
