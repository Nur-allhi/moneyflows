/** User-facing "What's New" notes, newest first. Plain, simple English. */

export interface WhatsNewEntry {
  version: string;
  items: string[];
}

export const WHATS_NEW: WhatsNewEntry[] = [
  {
    version: '2.11.0',
    items: [
      'Downloading a ledger PDF now asks which dates to include: All time, This month, Last 3 months, This year, or your own From and To dates.',
      'Only the matching rows go into the PDF, and any search or filter on the ledger still applies. Opening and closing balances are recalculated for the dates you picked, so a part-year statement still adds up.',
      'The saved file name includes the dates it covers, so several exports of the same ledger no longer look identical.',
      'The period chooser’s buttons now sit in the middle of its window with a little space below them.',
    ],
  },
  {
    version: '2.10.1',
    items: [
      'The transaction form now behaves like a proper dialog: Escape closes it, and Enter activates the button you are on.',
      'Buttons and fields have clearer names, and ledger rows can be opened with the keyboard.',
      'Phone buttons have larger tap areas, animations follow your device’s reduced-motion setting, and text is easier to read in dark mode.',
      'The search box is now in the middle of the header on large screens.',
    ],
  },
  {
    version: '2.10.0',
    items: [
      'You can now do a small calculation right inside an amount field. Type = first, then something like 5+4+1, and the answer appears under the field after a short pause.',
      'Keep typing to change the calculation, or leave the field to use the answer as the amount. It works for transactions, loans, accounts, other ledgers and setup.',
      'If a calculation cannot be finished, you now see a friendly hint instead of a wrong amount being saved.',
    ],
  },
  {
    version: '2.9.0',
    items: [
      'You can now download a PDF of any tag ledger. It follows the search and sort order you are looking at, and works on your phone too.',
      'The PDF shows each transaction’s date, type, description, account, member, debit and credit, plus the tag’s totals and date range.',
      'Fixed the Member column in tag ledgers: it now shows the person who owns the account used in that transaction.',
    ],
  },
  {
    version: '2.8.0',
    items: [
      'Tagged transactions now show their tags in the transaction details and right in the Description column of every ledger, on your phone too.',
      'Tap a tag to see every transaction with that tag across all members.',
      'Tag pills now leave a small gap after the description instead of sticking to the words.',
    ],
  },
  {
    version: '2.7.0',
    items: [
      'The "Open in Ledger" button now jumps to the exact transaction you were looking at.',
      'If that transaction is older, the ledger opens further down, scrolls to it and briefly highlights the row so it is easy to spot. Works on phones too.',
    ],
  },
  {
    version: '2.6.0',
    items: [
      'The bell at the top of the app now warns you when a backup needs attention — no folder chosen, permission lost, or no restore points yet.',
      'Open the bell to see what is wrong and jump straight to Backup settings to fix it. Cloud sync keeps its own separate icon.',
      'Fixed a layout issue where the button in that notification card sat too close to the edge.',
    ],
  },
  {
    version: '2.5.0',
    items: [
      'Group ledgers now tell you which account every entry belongs to, and show both sides when money moves between two accounts in the same group.',
      'Long account names show in full when you hover or press them, and the PDF statement puts the account under the description where it is easy to read.',
    ],
  },
  {
    version: '2.4.4',
    items: [
      'The Database Error screen now follows your light or dark theme and shows backup times in your chosen language.',
      'Behind the scenes: documentation was brought up to date, dashboard code was cleaned up, and an unreliable calendar test was fixed.',
    ],
  },
  {
    version: '2.4.3',
    items: [
      'The tag ledger now matches the other ledgers — open Transactions → Tags → any tag and it uses the same wide, easy-to-read layout, with money split into paid out and received columns. Wider windows also show whose transaction each row is.',
    ],
  },
  {
    version: '2.4.2',
    items: [
      'Behind the scenes: the automated test suite that checks each release is working again, so future updates get verified more thoroughly before they reach you. Nothing visible has changed in the app.',
    ],
  },
  {
    version: '2.4.1',
    items: [
      'Ledger pages are wider on desktop — the open ledger, group ledger and member report now share the same width, so descriptions get room instead of sitting in a narrow strip with empty space on both sides.',
    ],
  },
  {
    version: '2.4.0',
    items: [
      'Date picker form fields now have proper padding, background and border height in Add Entry and other forms.',
      'Other Ledgers entry picker now sorts ledgers by owner and shows visual dividers between each group.',
      'Other Ledgers "Choose ledger" picker now uses the app\'s standard modal design with header and close button.',
    ],
  },
  {
    version: '2.3.2',
    items: [
      'Date fields in the form now match the rest of the app — proper padding, background and border height in Add Entry and other date pickers.',
    ],
  },
  {
    version: '2.3.1',
    items: [
      'The date picker\'s month and year menus now match the rest of the app — a clean trigger chip with a frosted menu anchored underneath.',
      'Report filters → Custom: the date-range calendar now opens when you tap a date field or its calendar icon (was stuck, so From/To could only be typed).',
    ],
  },
  {
    version: '2.3.0',
    items: [
      'New: when a newer version of MoneyFlows has been delivered to this device, a small notice appears offering one-tap Refresh. No update surprises mid-form — refresh only when you tap it.',
    ],
  },
  {
    version: '2.2.0',
    items: [
      'A transaction can now post into a manual register at the same time — flip "Also post to Other Ledger" while recording it.',
      'Register rows synced with a real transaction wear a ↔ badge that jumps straight back to the original.',
      'Editing or deleting a shared transaction now asks whether the linked register row should follow along, stay as-is, or be cut loose.',
      'Any register row can be linked to a past transaction from its own edit panel (and unlinked again).',
      'Registers gained Linked / Standalone filters, and searching a register now also finds rows by the linked transaction.',
    ],
  },
  {
    version: '2.1.0',
    items: [
      'New: the Tags page card grid can now be sorted — most used (as before), name A-Z, or Z-A — using the same pill control as the per-tag ledger.',
    ],
  },
  {
    version: '2.0.1',
    items: [
      'Small polish fix: the Tags page search box keeps its proper rounded shape at rest and expands on hover — same as on every other ledger page.',
    ],
  },
  {
    version: '2.0.0',
    items: [
      'Welcome to MoneyFlows 2.0 — the new app generation: a polished phone experience and fully-audited money math.',
      'Your data, settings and backups stay exactly as they were — nothing to do on your side.',
      'The app now works properly on phones: every screen has a working title, icon buttons are easy to tap, and a first-time guide renders cleanly.',
      'Zero amounts no longer flash red — money is only red when you actually owe it.',
      'Emoji are out everywhere — all status and row icons are now crisp app glyphs.',
      'Ledger forms no longer nag you with size limits; limits only appear if you type too much.',
    ],
  },
  {
    version: '1.18.1',
    items: [
      'The group ledger\'s Expense tab now shows lending on desktop the same way it does on your phone.',
      'A loan with nothing left to pay no longer shows up as active in the Loans list.',
    ],
  },
  {
    version: '1.18.0',
    items: [
      'The four dashboard cards now compare each figure with where it stood at the end of last month, so a bill paid from a bank no longer changes the Cash in Hand trend.',
      'Editing a loan repayment now moves the loans it paid — and you can no longer edit it above what is still owed.',
      'Changes you make to a loan are saved straight away, so they no longer disappear after a reload.',
      'The Recycle Bin shows truthful totals and labels every item, including deleted ledgers.',
      'Member ledgers, group PDF exports and member reports show the right figures: repayments no longer appear as money out, exports include every row, and a report closes where you ask it to.',
      'Settings → Backup & Storage has a new Data Integrity check that reports problems and never changes your data.',
    ],
  },
  {
    version: '1.17.3',
    items: [
      'Sign in again from the header cloud button when your Google session expires, without opening Settings.',
      'Starting balances you type during setup now stay after a reload.',
      'Google sign-in and sync no longer hang when the popup is closed — they time out with a clear message.',
      'Google sessions now extend while you use the app, so sync keeps working through a long session.',
      'Identical phone and cloud copies no longer show a conflict warning.',
    ],
  },
  {
    version: '1.17.2',
    items: [
      'Sharper app icons across phones, browsers and install prompts.',
    ],
  },
  {
    version: '1.17.1',
    items: [
      'Privacy and terms pages now list the correct support contact.',
    ],
  },
  {
    version: '1.17.0',
    items: [
      'Back up to Google Drive: sign in once and your data syncs across your devices automatically.',
      'The header cloud button syncs with one tap and always shows whether everything is backed up.',
      'Settings is reorganized into five cards, and privacy and terms pages live under About.',
    ],
  },
  {
    version: '1.16.1',
    items: [
      'Recent transactions can show longer descriptions without crowding the date and amount.',
    ],
  },
  {
    version: '1.16.0',
    items: [
      'Text can now be larger — Small, Medium and Large all grew, and a new XL size joins Settings → Appearance.',
      'Ledgers are easier to read: roomier columns, centered titles and amounts, and clearer small labels.',
      'Light mode text and numbers now stand out better against the light background.',
    ],
  },
  {
    version: '1.15.0',
    items: [
      'Recent Transactions starts at your chosen limit, with a Load more button for the rest.',
      'You can now hide Metric Cards, Month Summary and Quick Actions from Settings → Dashboard.',
      'Dashboard panels now fit their own content instead of stretching tall.',
    ],
  },
  {
    version: '1.14.2',
    items: [
      'Transaction lists now show names on the left with counts and balances neatly on the right.',
      'The account you pick now shows its current balance right in the form.',
    ],
  },
  {
    version: '1.14.1',
    items: [
      'Fixed member picker rows where the account count and balance looked tiny and stuck to the name.',
    ],
  },
  {
    version: '1.14.0',
    items: [
      'Ledgers now show newest transactions first, with Newest / Oldest buttons in the filter card.',
      'Ledger dates are wider and simpler — just the date, like 03-10-2026.',
    ],
  },
  {
    version: '1.13.1',
    items: [
      'Filter cards in ledgers now stay open while you pick, and close with Escape or a tap outside.',
      'Fixed transaction popup buttons sitting off-center in their circles.',
    ],
  },
  {
    version: '1.13.0',
    items: [
      'Loan ledgers now look and work like account ledgers — same header, same buttons, same filter card.',
    ],
  },
  {
    version: '1.12.0',
    items: [
      'Settings is tidier now — sections collapse, and backup & storage live together with the newest first.',
      'Groups can be renamed from the group details, and sorted: newest, name, highest balance or most accounts.',
    ],
  },
  {
    version: '1.11.0',
    items: [
      'Every button now reacts when you tap it, and the header icons play little animations.',
      'Text size option in Settings → Appearance — Small, Medium or Large, applied everywhere instantly.',
      'The sidebar now folds away to icons (hover to peek), with fresh icons for Members, Groups and Loans.',
    ],
  },
  {
    version: '1.10.0',
    items: [
      'The loading screen now shows the app version at the bottom.',
    ],
  },
  {
    version: '1.9.0',
    items: [
      'Light mode is here — tap the sun/moon button in the header, or pick System, Light or Dark in Settings → Appearance.',
      'Make it yours: 6 accent colors and 8 backgrounds (4 dark, 4 light) in Settings → Appearance.',
      'Fresh new look for text — clearer headings and easier-to-read amounts, now working fully offline.',
    ],
  },
  {
    version: '1.8.0',
    items: [
      'New Report button on member profiles — full member report with a summary cover plus one table per account.',
      'Includes loan ledgers grouped by person and owned Other Ledgers, with period presets and an account picker.',
      'Export the report to PDF, CSV or Print — balances stay correct even when filtered.',
    ],
  },
  {
    version: '1.7.0',
    items: [
      'The top search bar now searches everything — transactions, accounts, members, loans, groups, tags and other ledgers — from any page.',
      'Start typing to see grouped results, then tap one to jump straight to it.',
      'Each ledger still has its own search that looks only inside that ledger.',
    ],
  },
  {
    version: '1.6.0',
    items: [
      'Loan ledgers now break down what you owe per lender — tap Owed to to see each bank or person separately.',
      'Repaying? Choose which lender you are paying off, and separately pick where the money goes.',
      'Loan headers show the account’s available balance, and the pencil button renames the ledger.',
    ],
  },
  {
    version: '1.5.0',
    items: [
      'New setup wizard for first-time users — 5 friendly steps to add your family, your accounts, and see how Dashboard, Ledger, Loans, Groups, Other Ledgers and Tags work.',
      'You can start empty or load a sample family to explore — and replay the tour anytime from Settings → About.',
      'Other Ledgers now has proper delete — ledgers and entries use the same confirmation modal as the rest of the app and go to Recycle Bin.',
      'Ledger groups now look cleaner with better spacing and a thin line separating each owner’s section.',
    ],
  },
  {
    version: '1.4.0',
    items: [
      'New Other Ledgers section — create your own ledgers by name, starting date, and owner (family member or other person).',
      'Each ledger shows Date, Description, Debit, Credit and running Balance — add rows from the global + picker or the per-ledger + button, search, and export to PDF.',
      'Ledgers are grouped by owner so you can see at a glance who owns what and the total per owner.',
      'Ledger pages now match your account ledger — same header with search, PDF and filters, and the same mobile view.',
      'Loan page now uses the same avatar colors and is grouped into Internal and External sections you can sort Alphabetically, by Last transaction, or Last repayment.',
    ],
  },
  {
    version: '1.3.0',
    items: [
      'Settings is now a full page with sub-navigation — General, Dashboard, Activity, Backup, Storage and About.',
      'Dashboard sections can be shown or hidden from Settings → Dashboard — hidden panels free space for the rest.',
      'New Activity log in Settings shows your last actions, 10 per page.',
      'New Logs backdoor in Settings → About — Detailed logs toggle, Export and Clear, paginated 10 per page.',
      'Dashboard now shows only its two main actions — New Transaction and Quick Loan — header gear goes to Settings.',
    ],
  },
  {
    version: '1.2.0',
    items: [
      'Search got smarter: the dashboard now finds across all your transactions — description, amount, account and tags — and highlights what you typed.',
      'Each ledger (member, group, loan, tag) has its own search that stays inside that ledger, also highlighted.',
      'Opening animation and the sidebar now share one MoneyFlows logo — same gradient, single identity.',
      'Recent Transactions no longer shows two dates — mobile badge stays, desktop shows one full date.',
      'Layout is more compact so every section gets more room on screen.',
    ],
  },
  {
    version: '1.1.0',
    items: [
      'You can now edit any account — rename it or change its type from the pencil button on the account card.',
      'You can also delete accounts. Deleted accounts go to the Recycle Bin and can be restored for 30 days.',
      'Old transactions of a deleted account stay safe in every ledger, marked as a deleted account.',
      'Fixed: new account balance now shows up right away after saving.',
    ],
  },
  {
    version: '1.0.0',
    items: [
      'Your data now lives in a safer place inside your browser — saving is faster and more reliable.',
      'Backups got smarter: restore points clean themselves up when storage gets tight.',
      'If the app ever has trouble starting, you will see clear buttons to restore or start fresh.',
      'Times now show in a friendly AM/PM format.',
      'You can see the app version and these update notes anytime from Settings.',
    ],
  },
];

/** Notes to show for the given app version; falls back to the latest entry. */
export function whatsNewFor(currentVersion: string): WhatsNewEntry | null {
  return WHATS_NEW.find((e) => e.version === currentVersion) ?? WHATS_NEW[0] ?? null;
}
