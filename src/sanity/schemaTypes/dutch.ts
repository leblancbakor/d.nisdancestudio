/**
 * Dutch copies of pages and Site settings ("homePage-nl"): the site only takes
 * their text; links, photos and settings come from the English document. So
 * on a Dutch copy, required fields may stay empty (empty = English text) and
 * link targets are hidden.
 */
export const isDutchCopy = (id?: string) => (id ?? "").replace(/^drafts\./, "").endsWith("-nl");

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- works for every Rule type
type Ctx = { document?: { _id?: string } } & Record<string, any>;

/** Required on English documents only. */
export const requiredInEnglish = <R extends { custom: (fn: (v: unknown, ctx: Ctx) => true | string) => R }>(r: R): R =>
  r.custom((v, ctx) => (isDutchCopy(ctx.document?._id) || (v !== undefined && v !== null && v !== "") ? true : "Required"));

/** Hide a field on Dutch copies (it's taken from the English document). */
export const hiddenInDutch = ({ document }: { document?: { _id?: string } }) => isDutchCopy(document?._id);
