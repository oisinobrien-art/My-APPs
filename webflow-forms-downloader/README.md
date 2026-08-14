# Webflow Forms Downloader

A small Chrome extension (Manifest V3) that downloads all form submissions for a
Webflow site, given an API key and Site ID.

## Setup

1. Go to `chrome://extensions`, enable **Developer mode**, click **Load unpacked**,
   and select this `webflow-forms-downloader` folder.
2. Get a Webflow API token: Site settings → Apps & integrations → API access →
   generate a token with the `forms:read` scope (or a Site API token from a
   [Webflow App](https://developers.webflow.com/) with that scope).
3. Get your Site ID: Site settings → General → Site ID (or via the
   [Sites API](https://developers.webflow.com/data/reference/sites/list)).

## Use

1. Click the extension icon.
2. Paste in your API key and Site ID.
3. Optionally check "Remember these on this device" to save them in
   `chrome.storage.local` for next time.
4. Choose CSV (one file per form) or JSON (single combined file).
5. Click **Fetch & Download Forms**.

Files are saved to your normal Chrome downloads folder.

## Notes

- Talks directly to `https://api.webflow.com/v2`; your API key never leaves
  your browser except to call Webflow's API.
- Handles pagination automatically (100 records per page) across both the
  forms list and each form's submissions.
- CSV columns are the union of all field names seen across a form's
  submissions, plus `id` and `dateSubmitted`.
