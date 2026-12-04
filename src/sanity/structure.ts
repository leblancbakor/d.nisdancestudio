import { CogIcon } from "@sanity/icons/Cog";
import { DocumentsIcon } from "@sanity/icons/Documents";
import type { StructureResolver } from "sanity/structure";

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title));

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
      S.divider(),
      S.documentTypeListItem("danceClass").title("Classes"),
      S.documentTypeListItem("scheduleSlot").title("Schedule"),
      S.documentTypeListItem("pricePlan").title("Prices"),
      S.documentTypeListItem("event").title("Events"),
      S.documentTypeListItem("person").title("People"),
    ]);
