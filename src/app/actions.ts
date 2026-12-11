"use server";

export interface NewsletterState {
  ok: boolean;
  message: string;
}

export async function subscribeNewsletter(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const email = String(formData.get("email") ?? "").trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Please enter a valid email address." };
  }

  // TODO: send the address to your email list (Mailchimp, Klaviyo, Shopify customers, etc.).
  // Until then, sign-ups are logged to the Vercel function logs.
  console.log("Newsletter sign-up", { email });

  return { ok: true, message: "Thank you. You’re on the list." };
}
