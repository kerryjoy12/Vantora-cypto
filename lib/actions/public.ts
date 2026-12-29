"use server";

import { revalidatePath } from "next/cache";
import { addSubscriber } from "@/lib/data/admin";
import { validateEmail } from "@/lib/validation";

export interface NewsletterState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function subscribeAction(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  // Honeypot: real readers never see or fill this field.
  if (String(formData.get("website") ?? "").trim()) {
    return { status: "success", message: "You are on the list." };
  }
  const validated = validateEmail(formData.get("email"));
  if (!validated.ok) return { status: "error", message: validated.errors[0] };
  try {
    await addSubscriber(validated.data);
    revalidatePath("/admin/subscribers");
    return { status: "success", message: "Successfully subscribed! You are on the list for the next VANTORA briefing." };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Could not subscribe right now." };
  }
}
