export type ContactRequestStatus = "new" | "in_progress" | "done";

export type ContactRequest = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  message: string;
  product?: string | null;
  status: ContactRequestStatus;
  createdAt: string;
};

export type ContactRequestInput = {
  name: string;
  phone: string;
  email?: string;
  message: string;
  product?: string;
};
