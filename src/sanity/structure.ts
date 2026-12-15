import { CogIcon } from "@sanity/icons/Cog";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { TranslateIcon } from "@sanity/icons/Translate";
import type { StructureResolver } from "sanity/structure";

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title));

/**
 * Dutch copy of a page or Site settings ("homePage-nl"). Only its text is
 * used on /nl; photos, links and settings come from the English document,
 * and empty fields show the English text.
 */
const dutch = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem()
    .title(title)
    .id(`${type}-nl`)
    .child(S.document().schemaType(type).documentId(`${type}-nl`).title(`${title} (Nederlands)`));

const PAGES: [string, string][] = [
  ["homePage", "Home"],
  ["aboutPage", "About"],
  ["classesPage", "Classes"],
  ["pricesPage", "Prices"],
  ["agendaPage", "Agenda"],
  ["communityPage", "Community"],
  ["contactPage", "Contact"],
  ["bookUsPage", "Book us"],
  ["privacyPage", "Privacy"],
  ["termsPage", "Terms"],
];

// Desk layout for Dinan: settings and pages first, then the lists.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("D.NIS Dance Studio")
    .items([
      singleton(S, "siteSettings", "Site settings").icon(CogIcon),
      S.listItem()
        .title("Pages")
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title("Pages")
            .items([
              singleton(S, "homePage", "Home"),
              singleton(S, "aboutPage", "About"),
              singleton(S, "classesPage", "Classes"),
              singleton(S, "pricesPage", "Prices"),
              singleton(S, "agendaPage", "Agenda"),
              singleton(S, "communityPage", "Community"),
              singleton(S, "contactPage", "Contact"),
              singleton(S, "bookUsPage", "Book us"),
              S.divider(),
              singleton(S, "privacyPage", "Privacy"),
              singleton(S, "termsPage", "Terms"),
            ]),
        ),
      S.listItem()
        .title("Nederlands (Dutch site)")
        .icon(TranslateIcon)
        .child(
          S.list()
            .title("Nederlands: only the text is used; empty fields show the English text")
            .items([dutch(S, "siteSettings", "Site settings"), S.divider(), ...PAGES.map(([type, title]) => dutch(S, type, title))]),
        ),
      S.divider(),
      S.documentTypeListItem("danceClass").title("Classes"),
      S.documentTypeListItem("scheduleSlot").title("Schedule"),
      S.documentTypeListItem("pricePlan").title("Prices"),
      S.documentTypeListItem("event").title("Events"),
      S.documentTypeListItem("person").title("People"),
    ]);
