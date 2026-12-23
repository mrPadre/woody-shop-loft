export type {
  ContactRequest,
  ContactRequestInput,
  ContactRequestStatus,
} from "./model/types";

export {
  createContactRequest,
  listContactRequests,
  setContactRequestStatus,
} from "./model/repository";
