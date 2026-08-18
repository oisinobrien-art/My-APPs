import "server-only";
import { prisma } from "@/lib/db";
import { encryptToken } from "@/lib/encryption";
import { colorForSiteId } from "@/lib/colors";
import { deriveSubmissionFields } from "@/lib/sync/deriveSubmissionFields";
import { detectFormMatchSuggestions, ensureTrivialCanonicalGroups } from "@/lib/canonicalGrouping";
import { toJsonInput } from "@/lib/db/json";

/**
 * Seeds (or resets) a fixed demo account so Webflow's Marketplace review
 * team — and local developers — can exercise the OAuth-less picker/table
 * flow without a live Webflow site. Deliberately includes two
 * same-schema-different-id form pairs (the rename bug) left as PENDING
 * suggestions rather than pre-merged, so a reviewer can exercise the actual
 * confirm/reject UI, not just look at an already-fixed table.
 */
const DEMO_MARKER_EMAIL = "demo@form-vault.internal";

const CONTACT_FIELDS = {
  name: { displayName: "Name", type: "Name" },
  email: { displayName: "Email", type: "Email" },
  message: { displayName: "Message", type: "Textarea" },
};
const EMAIL_ONLY_FIELDS = { email: { displayName: "Email", type: "Email" } };

interface DemoSiteDef {
  siteId: string;
  siteName: string;
  forms: Array<{
    formId: string;
    displayName: string;
    fields: Record<string, { displayName: string; type: string }>;
  }>;
}

const DEMO_SITES: DemoSiteDef[] = [
  {
    siteId: "demo-acme",
    siteName: "Acme Studio (Demo)",
    forms: [
      { formId: "demo-form-acme-contact-1", displayName: "Contact Form", fields: CONTACT_FIELDS },
      { formId: "demo-form-acme-contact-2", displayName: "Contact Us v2", fields: CONTACT_FIELDS },
      { formId: "demo-form-acme-newsletter", displayName: "Newsletter Signup", fields: EMAIL_ONLY_FIELDS },
    ],
  },
  {
    siteId: "demo-northwind",
    siteName: "Northwind Outfitters (Demo)",
    forms: [
      {
        formId: "demo-form-northwind-request",
        displayName: "Demo Request",
        fields: { ...CONTACT_FIELDS, company: { displayName: "Company", type: "PlainText" } },
      },
      { formId: "demo-form-northwind-waitlist", displayName: "Waitlist", fields: EMAIL_ONLY_FIELDS },
    ],
  },
  {
    siteId: "demo-bright",
    siteName: "Bright Agency (Demo)",
    forms: [
      { formId: "demo-form-bright-contact", displayName: "Contact", fields: CONTACT_FIELDS },
      { formId: "demo-form-bright-getintouch", displayName: "Get In Touch (New)", fields: CONTACT_FIELDS },
      {
        formId: "demo-form-bright-careers",
        displayName: "Careers Application",
        fields: { name: CONTACT_FIELDS.name, email: CONTACT_FIELDS.email, resumeLink: { displayName: "Resume Link", type: "Link" } },
      },
    ],
  },
];

interface DemoSubmissionSeed {
  formId: string;
  siteId: string;
  date: string;
  name?: string;
  email: string;
  message?: string;
}

const DEMO_SUBMISSIONS: DemoSubmissionSeed[] = [
  { formId: "demo-form-acme-contact-1", siteId: "demo-acme", date: "2024-11-03", name: "Dana Whitfield", email: "dana.whitfield@brightmail.com", message: "Interested in a custom plan for our team." },
  { formId: "demo-form-acme-contact-1", siteId: "demo-acme", date: "2024-12-14", name: "Marcus Yee", email: "marcus.yee@outlook.com", message: "Can someone follow up about pricing?" },
  { formId: "demo-form-acme-contact-1", siteId: "demo-acme", date: "2025-01-22", name: "Priya Nair", email: "priya.nair@nairworks.io", message: "Question about API access." },
  { formId: "demo-form-acme-contact-1", siteId: "demo-acme", date: "2025-02-09", name: "Leo Fontaine", email: "leo.fontaine@gmail.com", message: "Would love a demo next week." },
  { formId: "demo-form-acme-contact-2", siteId: "demo-acme", date: "2025-06-11", name: "Renee Cho", email: "renee.cho@choventures.com", message: "Need a quote for 50 seats." },
  { formId: "demo-form-acme-contact-2", siteId: "demo-acme", date: "2025-07-25", name: "Amir Farouk", email: "amir.farouk@fastmail.com", message: "Can I get a callback tomorrow?" },
  { formId: "demo-form-acme-contact-2", siteId: "demo-acme", date: "2025-09-30", name: "Isabel Marsh", email: "isabel.marsh@marshdesign.co", message: "Curious about integration options." },
  { formId: "demo-form-acme-newsletter", siteId: "demo-acme", date: "2025-01-05", email: "olivia.park@parkstudio.com" },
  { formId: "demo-form-acme-newsletter", siteId: "demo-acme", date: "2025-10-02", email: "sofia.reyes@reyesmedia.com" },
  { formId: "demo-form-northwind-request", siteId: "demo-northwind", date: "2024-10-08", name: "Hannah Locke", email: "hannah.locke@lockeoutfitters.com", message: "Want to see the analytics dashboard." },
  { formId: "demo-form-northwind-request", siteId: "demo-northwind", date: "2025-02-21", name: "Victor Alonso", email: "victor.alonso@alonsoretail.com", message: "Evaluating for our whole team." },
  { formId: "demo-form-northwind-request", siteId: "demo-northwind", date: "2025-06-03", name: "Chloe Bennett", email: "chloe.bennett@bennettgroup.com", message: "Can we schedule for Friday?" },
  { formId: "demo-form-northwind-waitlist", siteId: "demo-northwind", date: "2025-03-29", email: "jack.sullivan@sullivanco.com" },
  { formId: "demo-form-northwind-waitlist", siteId: "demo-northwind", date: "2026-04-06", email: "felix.grant@grantstudio.com" },
  { formId: "demo-form-bright-contact", siteId: "demo-bright", date: "2024-09-15", name: "Wren Ellis", email: "wren.ellis@ellisagency.com", message: "Need help with a rebrand project." },
  { formId: "demo-form-bright-contact", siteId: "demo-bright", date: "2025-01-30", name: "Julian Voss", email: "julian.voss@vossmedia.de", message: "Question about your retainer packages." },
  { formId: "demo-form-bright-getintouch", siteId: "demo-bright", date: "2025-10-19", name: "Zara Malik", email: "zara.malik@malikstudio.com", message: "Looking for a long-term partner." },
  { formId: "demo-form-bright-getintouch", siteId: "demo-bright", date: "2026-03-02", name: "Theo Marchetti", email: "theo.marchetti@marchettico.it", message: "Can we set up a call this week?" },
  { formId: "demo-form-bright-careers", siteId: "demo-bright", date: "2025-05-14", name: "Simone Aoki", email: "simone.aoki@personalmail.com", message: "Applying for the senior designer role." },
  { formId: "demo-form-bright-careers", siteId: "demo-bright", date: "2025-12-01", name: "Bilal Rahman", email: "bilal.rahman@personalmail.com", message: "Applying for the account manager position." },
];

/** Idempotent: safe to call repeatedly (e.g. every /api/demo/login hit) without duplicating data. */
export async function seedDemoAccount(): Promise<string> {
  const user = await prisma.user.upsert({
    where: { webflowAuthorizerEmail: DEMO_MARKER_EMAIL },
    create: { webflowAuthorizerEmail: DEMO_MARKER_EMAIL, isDemo: true },
    update: {},
  });

  for (const site of DEMO_SITES) {
    const connection = await prisma.siteConnection.upsert({
      where: { userId_webflowSiteId: { userId: user.id, webflowSiteId: site.siteId } },
      create: {
        userId: user.id,
        webflowSiteId: site.siteId,
        siteName: site.siteName,
        colorHex: colorForSiteId(site.siteId),
        accessTokenEnc: encryptToken("demo-mode-no-real-token"),
        scope: "sites:read forms:read",
        syncStatus: "READY",
        lastSyncedAt: new Date(),
        lastFullSyncAt: new Date(),
      },
      update: { syncStatus: "READY" },
    });

    for (const form of site.forms) {
      await prisma.form.upsert({
        where: { id: form.formId },
        create: {
          id: form.formId,
          siteConnectionId: connection.id,
          displayName: form.displayName,
          fieldsSchema: toJsonInput(form.fields),
        },
        update: { displayName: form.displayName, fieldsSchema: toJsonInput(form.fields), isArchived: false },
      });
    }

    await ensureTrivialCanonicalGroups(connection.id);
    await detectFormMatchSuggestions(connection.id);

    const siteSubmissions = DEMO_SUBMISSIONS.filter((s) => s.siteId === site.siteId);
    for (const submission of siteSubmissions) {
      const formResponse: Record<string, unknown> = { Email: submission.email };
      if (submission.name) formResponse.Name = submission.name;
      if (submission.message) formResponse.Message = submission.message;
      const derived = deriveSubmissionFields(formResponse);

      const id = `demo-sub-${submission.formId}-${submission.date}-${submission.email}`;
      await prisma.submission.upsert({
        where: { id },
        create: {
          id,
          formId: submission.formId,
          siteConnectionId: connection.id,
          name: derived.name,
          email: derived.email,
          message: derived.message,
          dataJson: toJsonInput(formResponse),
          submittedAt: new Date(`${submission.date}T12:00:00.000Z`),
        },
        update: {},
      });
    }
  }

  return user.id;
}
