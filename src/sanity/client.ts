import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, isSanityConfigured } from "./env";

// The dataset is public, so anything people send through the site's forms is
// stored under a "private." ID: Sanity only returns IDs containing a dot to
// authenticated requests.
export function privateId() {
  return `private.${crypto.randomUUID()}`;
}

// null until NEXT_PUBLIC_SANITY_PROJECT_ID is set -- callers should check
// isSanityConfigured (or a falsy client) and fall back to local data.
//
// Server-side only. It reads with the token so that a nomination keeps its
// private ID (and its contact details stay hidden) after it's published.
// Queries must therefore filter portraits to status == "published".
export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: process.env.NODE_ENV === "production",
      token: process.env.SANITY_API_TOKEN,
      perspective: "published", // never show Studio drafts
    })
  : null;

// Separate client for server-side writes (Add a Story submissions).
// Requires SANITY_API_TOKEN with "Editor" or "Create" permissions --
// never expose this token to the browser.
export function getWriteClient() {
  const token = process.env.SANITY_API_TOKEN;
  if (!isSanityConfigured || !token) return null;
  return createClient({
    projectId,
    dataset,
    apiVersion,
    token,
    useCdn: false,
  });
}
