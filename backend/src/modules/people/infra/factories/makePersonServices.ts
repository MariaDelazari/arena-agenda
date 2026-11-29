import { FindPeopleService } from "@/modules/people/application/services/FindPeopleService";
import { SavePersonService } from "@/modules/people/application/services/SavePersonService";
import { makePersonRepository } from "./makePersonRepository";

export function makeSavePersonService() {
  return new SavePersonService(makePersonRepository());
}

export function makeFindPeopleService() {
  return new FindPeopleService(makePersonRepository());
}
