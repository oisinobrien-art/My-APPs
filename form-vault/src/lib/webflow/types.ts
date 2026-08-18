/**
 * Webflow Data API v2 response shapes, as documented at the time this was
 * written. IMPORTANT: this environment had no network access to
 * developers.webflow.com while building Form Vault (the egress proxy
 * blocked it), so none of this could be verified against the live docs the
 * task asked us to confirm against. Before relying on this in production:
 *  - Re-check GET /v2/sites, GET /v2/sites/{site_id}/forms response shapes.
 *  - Re-check whether GET /beta/sites/{site_id}/form_submissions is still
 *    at that path/still beta, or has moved to a stable /v2 path.
 *  - Re-check the OAuth scope names (`sites:read`, `forms:read`) are still
 *    current.
 * src/lib/webflow/client.ts isolates all of this behind a small function
 * surface so a path/shape change is a one-file fix.
 */

export interface WebflowSite {
  id: string;
  workspaceId?: string;
  displayName: string;
  shortName?: string;
  previewUrl?: string;
  createdOn?: string;
  lastUpdated?: string;
}

export interface WebflowSitesResponse {
  sites: WebflowSite[];
}

export interface WebflowFormField {
  displayName?: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}

export interface WebflowForm {
  id: string;
  siteId: string;
  displayName: string;
  fields?: Record<string, WebflowFormField>;
  createdOn?: string;
  lastUpdated?: string;
}

export interface WebflowFormsResponse {
  forms: WebflowForm[];
  pagination?: WebflowPagination;
}

export interface WebflowPagination {
  limit: number;
  offset: number;
  total: number;
}

export interface WebflowFormSubmission {
  id: string;
  displayName?: string; // form display name at time of submission
  formId: string;
  siteId: string;
  dateSubmitted: string;
  formResponse: Record<string, unknown>;
}

export interface WebflowFormSubmissionsResponse {
  formSubmissions: WebflowFormSubmission[];
  pagination?: WebflowPagination;
}

export interface WebflowTokenResponse {
  access_token: string;
  token_type: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
}

/** Best-effort shape for GET /v2/token/introspect — see the caveat in session.ts. */
export interface WebflowTokenIntrospection {
  scope?: string;
  authorization?: {
    authorizedTo?: { siteIds?: string[] };
    authorizedUser?: { id?: string; email?: string };
  };
}
