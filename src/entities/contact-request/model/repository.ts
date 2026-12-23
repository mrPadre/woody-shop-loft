import { prisma } from "@/shared/lib/db";
import type {
  ContactRequest,
  ContactRequestInput,
  ContactRequestStatus,
} from "./types";

export type { ContactRequestInput };

export async function createContactRequest(input: ContactRequestInput): Promise<void> {
  await prisma.contactRequest.create({
    data: {
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim() || null,
      message: input.message.trim(),
      product: input.product?.trim() || null,
      status: "new",
    },
  });
}

export async function listContactRequests(): Promise<ContactRequest[]> {
  const rows = await prisma.contactRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    phone: r.phone,
    email: r.email,
    message: r.message,
    product: r.product,
    status: (r.status as ContactRequestStatus) || "new",
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function setContactRequestStatus(
  id: string,
  status: ContactRequestStatus,
): Promise<void> {
  await prisma.contactRequest.update({ where: { id }, data: { status } });
}
