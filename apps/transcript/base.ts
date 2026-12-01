// Where the transcript page lives: <BASE>/<id>, its data at <BASE>/api/<id>. Locally /transcript; in production
// /discord/transcripts (robtic.org/discord/transcripts/<id>), set with TRANSCRIPT_BASE_PATH at build time and at start.
export const BASE = '/' + (process.env.TRANSCRIPT_BASE_PATH ?? '/transcript').replace(/^\/+|\/+$/g, '');

// A bulk delete's page (Robtic System's log): its own path next to the transcripts, the same app and viewer.
// /deleted locally, /discord/deleted in production (robtic.org/discord/deleted/<id>).
export const DELETED_BASE = BASE.replace(/[^/]+$/, 'deleted');
