// Everything the bot says, in English and Arabic (formal, short: one line per notice). The server picks the language on
// the dashboard (Settings → Bot language). `{name}` is filled in by t().

export type Locale = 'en' | 'ar';

const en = {
    // opening
    'open.created': '<:success:1578768618433290352> Your ticket is ready: {channel}',
    'open.limit': '<:warning:1578768681322938479> You already have {count} open ticket(s) of this kind: {channels}',
    'open.disabled': '⏸️ This kind of ticket is closed for now. Please try again later.',
    'open.gone': '<:warning:1578768681322938479> This option no longer exists. Ask an admin to update the panel.',
    'open.failed': '<:close:1578768149610758275> The ticket channel couldn’t be made. The bot needs Manage Channels and Manage Roles.',
    'open.answers': '<:editdocument:1578768170259451976> **Answers from {user}**',
    'open.formTitle': '{option}',
    // controls
    'deny': '<:close:1578768149610758275> You can’t do that in this ticket.',
    'notTicket': '<:warning:1578768681322938479> This works only inside a ticket.',
    'closed.already': '<:warning:1578768681322938479> This ticket is already closed.',
    'open.already': '<:warning:1578768681322938479> This ticket is already open.',
    'closed.notice': '<:padlock:1578768396554739732> Ticket closed by {user}.',
    'closed.reason': '<:padlock:1578768396554739732> Ticket closed by {user}. Reason: {reason}',
    'closed.title': '<:padlock:1578768396554739732> Ticket closed',
    'closed.saved': 'The transcript is saved.',
    'reopened': '<:padlockunlocked:1578768405249400882> Ticket reopened by {user}.',
    'deleting': '<:trash:1578768629367832606> This ticket will be deleted in {seconds} seconds.',
    'deleting.now': '<:trash:1578768629367832606> Deleting this ticket.',
    'open.blacklisted': '<:block:1578768141343916083> You can’t open tickets on this server.',
    'confirm.close': 'Close this ticket?',
    'confirm.delete': 'Delete this ticket? This can’t be undone.',
    'autodelete': '<:trash:1578768629367832606> This ticket will be deleted in {time}. Reopen it to keep it.',
    'sleep.ownerLast': 'The owner sent the last message: there’s nothing to wait for.',
    'sleep.started': '💤 Reminded {user}. The ticket closes in {time} if there’s no reply.',
    'sleep.closed': 'No answer',
    'confirm.yes': 'Yes',
    'cmd.off': '⏸️ This command is turned off on this server.',
    'come.sent': '<:notification:1578768393501155378> {user} was asked to come back to the ticket.',
    'come.dmClosed': '<:warning:1578768681322938479> {user} doesn’t accept direct messages.',
    'come.wait': '⏳ You can call again in {minutes} minute(s).',
    'come.off': '⏸️ The come command is turned off on this server.',
    'pick.title': 'Pick a member',
    'answer.yes': 'Yes',
    'answer.no': 'No',
    'closed.noReason': 'No reason given',
    'claimed': '<:usercheck:1578768648447721593> {user} has claimed this ticket.',
    'unclaimed': '↩️ {user} has unclaimed this ticket.',
    'claimed.other': '<:warning:1578768681322938479> This ticket is already claimed by {user}.',
    'renamed': '<:edit:1578768168598507693> Renamed to **{name}**.',
    'rename.title': 'Rename the ticket',
    'rename.label': 'New name',
    'rename.slow': '⏳ Discord allows two renames every 10 minutes. Please try again shortly.',
    'added': '<:add:1578768121748127806> {user} was added to the ticket.',
    'removed': '<:delete:1578768154690060329> {user} was removed from the ticket.',
    'pick.add': 'Pick the member to add.',
    'pick.remove': 'Pick the member to remove.',
    'pick.transfer': 'Pick the staff member who takes over.',
    'transferred': '<:replay:1578768410572099795> {from} handed this ticket to {to}.',
    'transfer.notStaff': '<:warning:1578768681322938479> {user} can’t handle this kind of ticket.',
    'member.notIn': '<:warning:1578768681322938479> {user} isn’t in this ticket.',
    'member.owner': '<:warning:1578768681322938479> The owner can’t be removed from their own ticket.',
    'transcript.saving': '<:document:1578768158175789267> Saving the transcript…',
    'transcript.ready': '<:document:1578768158175789267> Transcript of **{channel}**: {link}',
    'transcript.file': '<:document:1578768158175789267> Transcript of **{channel}** attached.',
    'close.reasonTitle': 'Close the ticket',
    'close.reasonLabel': 'Reason',
    'close.reasonHint': 'Why is it closed? (optional)',
    'error': '<:close:1578768149610758275> Something went wrong. Please try again.',
    // logs
    'log.opened': '<:message:1578768380893204541> {user} opened {channel} ({option}).',
    'log.closed': '<:padlock:1578768396554739732> {user} closed **{name}**.',
    'log.reopened': '<:padlockunlocked:1578768405249400882> {user} reopened {channel}.',
    'log.claimed': '<:usercheck:1578768648447721593> {user} claimed {channel}.',
    'log.deleted': '<:trash:1578768629367832606> {user} deleted **{name}**.',
    // DMs
    'dm.transcript': '<:document:1578768158175789267> Your ticket **{channel}** on **{server}** was closed. Here is its transcript: {link}',
    // commands
    'cmd.usage': '<:warning:1578768681322938479> Usage: `{usage}`',
} as const;

export type MessageKey = keyof typeof en;

const ar: Record<MessageKey, string> = {
    'open.created': '<:success:1578768618433290352> تم إنشاء تذكرتك: {channel}',
    'open.limit': '<:warning:1578768681322938479> لديك {count} تذكرة مفتوحة من هذا النوع: {channels}',
    'open.disabled': '⏸️ هذا النوع من التذاكر مغلق حالياً، يرجى المحاولة لاحقاً.',
    'open.gone': '<:warning:1578768681322938479> هذا الخيار لم يعد موجوداً، يرجى إبلاغ الإدارة لتحديث اللوحة.',
    'open.failed': '<:close:1578768149610758275> تعذّر إنشاء روم التذكرة، يحتاج البوت إلى صلاحيتي إدارة الرومات وإدارة الرتب.',
    'open.answers': '<:editdocument:1578768170259451976> **إجابات {user}**',
    'open.formTitle': '{option}',
    'deny': '<:close:1578768149610758275> لا تملك صلاحية تنفيذ هذا الإجراء في هذه التذكرة.',
    'notTicket': '<:warning:1578768681322938479> يعمل هذا الأمر داخل التذاكر فقط.',
    'closed.already': '<:warning:1578768681322938479> هذه التذكرة مغلقة مسبقاً.',
    'open.already': '<:warning:1578768681322938479> هذه التذكرة مفتوحة مسبقاً.',
    'closed.notice': '<:padlock:1578768396554739732> تم إغلاق التذكرة بواسطة {user}.',
    'closed.reason': '<:padlock:1578768396554739732> تم إغلاق التذكرة بواسطة {user}، السبب: {reason}',
    'closed.title': '<:padlock:1578768396554739732> تم إغلاق التذكرة',
    'closed.saved': 'تم حفظ نسخة المحادثة.',
    'reopened': '<:padlockunlocked:1578768405249400882> تمت إعادة فتح التذكرة بواسطة {user}.',
    'deleting': '<:trash:1578768629367832606> سيتم حذف هذه التذكرة خلال {seconds} ثانية.',
    'deleting.now': '<:trash:1578768629367832606> جارٍ حذف هذه التذكرة.',
    'open.blacklisted': '<:block:1578768141343916083> لا يمكنك فتح تذاكر في هذا الخادم.',
    'confirm.close': 'هل تريد إغلاق هذه التذكرة؟',
    'confirm.delete': 'هل تريد حذف هذه التذكرة؟ لا يمكن التراجع عن ذلك.',
    'autodelete': '<:trash:1578768629367832606> سيتم حذف هذه التذكرة خلال {time}، ويمكن إعادة فتحها للاحتفاظ بها.',
    'sleep.ownerLast': 'آخر رسالة من صاحب التذكرة، فلا يوجد ما يُنتظر.',
    'sleep.started': '💤 تم تذكير {user}، وستُغلق التذكرة خلال {time} إن لم يصل رد.',
    'sleep.closed': 'لا يوجد رد',
    'confirm.yes': 'نعم',
    'cmd.off': '⏸️ هذا الأمر معطّل في هذا الخادم.',
    'come.sent': '<:notification:1578768393501155378> تم إرسال طلب إلى {user} للعودة إلى التذكرة.',
    'come.dmClosed': '<:warning:1578768681322938479> لا يستقبل {user} الرسائل الخاصة.',
    'come.wait': '⏳ يمكنك الاستدعاء مرة أخرى بعد {minutes} دقيقة.',
    'come.off': '⏸️ أمر الاستدعاء معطّل في هذا الخادم.',
    'pick.title': 'اختيار عضو',
    'answer.yes': 'نعم',
    'answer.no': 'لا',
    'closed.noReason': 'لم يُذكر سبب',
    'claimed': '<:usercheck:1578768648447721593> تولّى {user} هذه التذكرة.',
    'unclaimed': '↩️ تخلّى {user} عن هذه التذكرة.',
    'claimed.other': '<:warning:1578768681322938479> هذه التذكرة يتولاها {user} حالياً.',
    'renamed': '<:edit:1578768168598507693> تم تغيير الاسم إلى **{name}**.',
    'rename.title': 'تغيير اسم التذكرة',
    'rename.label': 'الاسم الجديد',
    'rename.slow': '⏳ يسمح ديسكورد بتغييرين للاسم كل 10 دقائق، يرجى المحاولة بعد قليل.',
    'added': '<:add:1578768121748127806> تمت إضافة {user} إلى التذكرة.',
    'removed': '<:delete:1578768154690060329> تمت إزالة {user} من التذكرة.',
    'pick.add': 'اختر العضو المراد إضافته.',
    'pick.remove': 'اختر العضو المراد إزالته.',
    'pick.transfer': 'اختر الإداري الذي سيتولى التذكرة.',
    'transferred': '<:replay:1578768410572099795> حوّل {from} هذه التذكرة إلى {to}.',
    'transfer.notStaff': '<:warning:1578768681322938479> لا يملك {user} صلاحية التعامل مع هذا النوع من التذاكر.',
    'member.notIn': '<:warning:1578768681322938479> {user} ليس ضمن هذه التذكرة.',
    'member.owner': '<:warning:1578768681322938479> لا يمكن إزالة صاحب التذكرة منها.',
    'transcript.saving': '<:document:1578768158175789267> جارٍ حفظ نسخة المحادثة…',
    'transcript.ready': '<:document:1578768158175789267> نسخة محادثة **{channel}**: {link}',
    'transcript.file': '<:document:1578768158175789267> نسخة محادثة **{channel}** مرفقة.',
    'close.reasonTitle': 'إغلاق التذكرة',
    'close.reasonLabel': 'السبب',
    'close.reasonHint': 'سبب الإغلاق (اختياري)',
    'error': '<:close:1578768149610758275> حدث خطأ، يرجى المحاولة مرة أخرى.',
    'log.opened': '<:message:1578768380893204541> فتح {user} التذكرة {channel} ({option}).',
    'log.closed': '<:padlock:1578768396554739732> أغلق {user} التذكرة **{name}**.',
    'log.reopened': '<:padlockunlocked:1578768405249400882> أعاد {user} فتح التذكرة {channel}.',
    'log.claimed': '<:usercheck:1578768648447721593> تولّى {user} التذكرة {channel}.',
    'log.deleted': '<:trash:1578768629367832606> حذف {user} التذكرة **{name}**.',
    'dm.transcript': '<:document:1578768158175789267> تم إغلاق تذكرتك **{channel}** في **{server}**، وهذه نسخة المحادثة: {link}',
    'cmd.usage': '<:warning:1578768681322938479> الاستخدام: `{usage}`',
};

const LOCALES: Record<Locale, Record<MessageKey, string>> = { en, ar };

/** One message in the server's language, with `{name}` filled in. Falls back to English, never throws. */
export function t(locale: Locale, key: MessageKey, vars: Record<string, string | number> = {}): string {
    const template = LOCALES[locale]?.[key] ?? en[key] ?? key;
    return template.replace(/\{(\w+)\}/g, (m, name: string) => (vars[name] === undefined ? m : String(vars[name])));
}

/** Keys missing in Arabic (the test keeps both complete). */
export const missingArabic = (): string[] => (Object.keys(en) as MessageKey[]).filter((k) => !ar[k]);

/**
 * The commands in both languages: the name members type after the prefix, and the slash command's name. The Arabic
 * words are the ones the dashboard lists.
 */
export const COMMAND_WORDS: Record<string, { en: string; ar: string[] }> = {
    close: { en: 'close', ar: ['اغلاق', 'إغلاق', 'قفل'] },
    claim: { en: 'claim', ar: ['استلام'] },
    rename: { en: 'rename', ar: ['تسمية'] },
    add: { en: 'add', ar: ['اضافة', 'إضافة'] },
    remove: { en: 'remove', ar: ['ازالة', 'إزالة'] },
    transfer: { en: 'transfer', ar: ['تحويل'] },
    transcript: { en: 'transcript', ar: ['نسخة'] },
    reopen: { en: 'reopen', ar: ['فتح'] },
    delete: { en: 'delete', ar: ['حذف'] },
    come: { en: 'come', ar: ['تعال', 'استدعاء'] },
    sleep: { en: 'sleep', ar: ['خمول'] },
};
