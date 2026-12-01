import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LocaleProvider } from '@robo/transcript';
import '@robo/transcript/styles.css';
import { TranscriptPage } from './TranscriptPage';
import { DeletedPage } from './DeletedPage';

// One page: <base>/:id (base: /transcript locally, /discord/transcripts in production). No router needed.
// A bulk delete's page lives at …/deleted/<id> (its own path, the same app).
const deleted = /\/deleted\/([A-Za-z0-9_]+)\/?$/.exec(location.pathname)?.[1] ?? null;
const id = /\/([A-Za-z0-9_]+)\/?$/.exec(location.pathname.slice((import.meta.env?.BASE_URL ?? "/").length - 1))?.[1] ?? '';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <LocaleProvider>
            {deleted ? <DeletedPage id={deleted} /> : <TranscriptPage id={id} />}
        </LocaleProvider>
    </StrictMode>,
);
