import { Languages, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { DeletedMessagesDoc } from '@robo/shared';
import { Copyright, ImageViewerProvider, LOGO_DATA_URI, SafeImage, TranscriptMessages, useLocale } from '@robo/transcript';
import { asTranscriptDoc } from './deleted-doc';
import './deleted.css';

// robtic.org/discord/deleted/<id>: what one bulk delete removed (Robtic System's log). Same bar and message list as a
// transcript; never public (the dashboard's API lets only the server's administrators in), so no share and no export.

type Result =
    | { status: 'ok'; doc: DeletedMessagesDoc }
    | { status: 'not_found' }
    | { status: 'sign_in'; loginUrl: string | null }
    | { status: 'forbidden' }
    | { status: 'error' };

/** robtic-discord: GET /discord/api/system/deleted/:id (administrators of the server only). */
const API = '/discord/api/system/deleted/';

async function load(id: string): Promise<Result> {
    if (!id) return { status: 'not_found' };
    try {
        const res = await fetch(`${API}${encodeURIComponent(id)}`, { credentials: 'same-origin', headers: { accept: 'application/json', 'x-robtic-return': location.href } });
        if (res.status === 404) return { status: 'not_found' };
        if (res.status === 401) return { status: 'sign_in', loginUrl: ((await res.json().catch(() => null)) as { loginUrl?: string } | null)?.loginUrl ?? null };
        if (res.status === 403) return { status: 'forbidden' };
        if (!res.ok) return { status: 'error' };
        const body = (await res.json()) as { doc?: DeletedMessagesDoc };
        return body.doc ? { status: 'ok', doc: body.doc } : { status: 'not_found' };
    } catch {
        return { status: 'error' };
    }
}

function Gate({ title, text, action }: { title: string; text: string; action?: { href: string; label: string } }) {
    return (
        <div className="state state-gate">
            <img className="gate-logo" src={LOGO_DATA_URI} alt="" />
            <h1>{title}</h1>
            <p>{text}</p>
            {action ? <a className="gate-button" href={action.href}>{action.label}</a> : null}
        </div>
    );
}

export function DeletedPage({ id }: { id: string }) {
    const { tr, locale, toggle } = useLocale();
    const [result, setResult] = useState<Result | null>(null);
    const ar = locale === 'ar';

    useEffect(() => {
        let alive = true;
        void load(id).then((r) => alive && setResult(r));
        return () => { alive = false; };
    }, [id]);

    const doc = result?.status === 'ok' ? result.doc : null;
    const transcript = useMemo(() => (doc ? asTranscriptDoc(doc) : null), [doc]);

    // Messages read left to right (Arabic text keeps its own direction inside each line), as on transcripts.
    useEffect(() => {
        const html = document.documentElement;
        const previous = html.dir;
        html.dir = 'ltr';
        return () => { html.dir = previous; };
    }, [locale]);

    useEffect(() => {
        if (doc) document.title = ar ? `رسائل محذوفة · #${doc.channel.name ?? ''}` : `Deleted messages · #${doc.channel.name ?? ''}`;
    }, [doc, ar]);

    if (!result) return <div className="state">{tr('web.transcript.loading')}</div>;
    if (result.status === 'not_found') {
        return <Gate title={ar ? 'الصفحة غير موجودة' : 'Page not found'} text={ar ? 'الرابط غير صحيح، أو انتهت مدة حفظ هذه الرسائل (90 يوم).' : 'The link is wrong, or these messages are no longer kept (90 days).'} />;
    }
    if (result.status === 'sign_in') {
        return (
            <Gate title={ar ? 'سجّل الدخول لعرض الرسائل المحذوفة' : 'Sign in to see the deleted messages'}
                text={ar ? 'يفتح هذه الصفحة مسؤولو السيرفر فقط. سجّل الدخول بحساب Robtic المرتبط بـ Discord.' : 'Only the server’s administrators can open this page. Sign in with your Robtic account (Discord linked).'}
                action={result.loginUrl ? { href: result.loginUrl, label: ar ? 'تسجيل الدخول' : 'Sign in' } : undefined} />
        );
    }
    if (result.status === 'forbidden') {
        return <Gate title={ar ? 'لا يمكنك فتح هذه الصفحة' : 'You can’t open this page'} text={ar ? 'يفتحها مسؤولو السيرفر فقط.' : 'Only the server’s administrators can open it.'} />;
    }
    if (!doc || !transcript) return <div className="state state-error">{tr('web.transcript.error')}</div>;

    const when = doc.at ? new Date(doc.at).toLocaleString(ar ? 'ar' : 'en', { dateStyle: 'medium', timeStyle: 'short' }) : null;
    const parts = [
        ar ? 'رسائل محذوفة' : 'Deleted messages',
        doc.by ? (ar ? `بواسطة ${doc.by.name}` : `by ${doc.by.name}`) : null,
        when,
        ar ? `${doc.count} رسالة` : `${doc.count} ${doc.count === 1 ? 'message' : 'messages'}`,
        doc.missing > 0 ? (ar ? `${doc.missing} غير محفوظة` : `${doc.missing} not saved`) : null,
    ].filter(Boolean);
    const topic = parts.join(' · ');

    return (
        <ImageViewerProvider>
            <div className="transcript-shell" dir="ltr">
                <header className="transcript-bar deleted-bar">
                    <div className="transcript-bar-title" title={doc.guild.name ?? undefined}>
                        <SafeImage className="bar-guild-icon" src={doc.guild.iconUrl} alt={doc.guild.name ?? ''} fallback={LOGO_DATA_URI} />
                        <h1>#{doc.channel.name ?? '—'}</h1>
                        <span className="bar-divider" aria-hidden />
                        <span className="bar-topic" title={topic} dir="auto"><Trash2 size={14} aria-hidden style={{ verticalAlign: '-2px', marginInlineEnd: 6 }} />{topic}</span>
                    </div>
                    <div className="transcript-bar-actions">
                        <button type="button" className="icon-button" onClick={toggle} title={tr('web.nav.language')} aria-label={tr('web.nav.language')}>
                            <Languages size={20} />
                        </button>
                    </div>
                </header>

                <p className="deleted-sub" dir="auto">{topic}</p>
                <main className="transcript-main">
                    {doc.missing > 0 && (
                        <p className="state deleted-note" dir="auto">
                            {ar
                                ? `${doc.missing} من الرسائل لم تكن محفوظة (أقدم من 3 أيام، أو أُرسلت والبوت متوقف).`
                                : `${doc.missing} of the messages weren’t saved (older than 3 days, or sent while the bot was down).`}
                        </p>
                    )}
                    <TranscriptMessages doc={transcript} />
                </main>
                <Copyright fixed />
            </div>
        </ImageViewerProvider>
    );
}
