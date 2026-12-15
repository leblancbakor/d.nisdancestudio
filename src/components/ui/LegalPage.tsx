import { PageHeader } from "./PageHeader";
import { shortDate } from "@/lib/format";
import { getI18n } from "@/i18n/server";
import { Rich } from "@/components/ui/Rich";

type Props = {
  title: string;
  script?: string;
  intro?: string;
  updated?: string;
  sections: { key: string; title: string; body: string }[];
};

export async function LegalPage({ title, script, intro, updated, sections }: Props) {
  const { lang, tr } = await getI18n();
  return (
    <>
      <PageHeader title={title} script={script} />
      <div className="flex max-w-[760px] flex-col gap-10 px-gutter pb-24 md:px-gutter-lg md:pb-[120px]">
        {intro ? <p className="text-[15px] leading-[1.6] text-muted md:text-base"><Rich text={intro} /></p> : null}
        {sections.map((s) => (
          <section key={s.key} className="flex flex-col gap-3 border-t border-hairline pt-6">
            <h2 className="t-display text-xl tracking-[-0.01em] md:text-2xl">{s.title}</h2>
            <div className="flex flex-col gap-3 text-[15px] leading-[1.6] text-muted md:text-base">
              {s.body.split(/\n{2,}/).map((p, i) => (
                <p key={i}><Rich text={p} /></p>
              ))}
            </div>
          </section>
        ))}
        {updated ? <p className="text-xs tracking-[0.12em] text-white/60">{tr.legal.updated(shortDate(`${updated}T12:00:00Z`, lang))}</p> : null}
      </div>
    </>
  );
}
