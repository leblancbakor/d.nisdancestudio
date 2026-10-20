// Temporary shell for inner pages until each page is built (build step 4).
export function PageStub({ title, board }: { title: string; board: string }) {
  return (
    <section className="pt-header">
      <div className="flex min-h-[60svh] flex-col gap-6 px-gutter pb-24 pt-10 md:px-gutter-lg md:pt-20">
        <h1 className="t-display text-[46px] leading-[0.95] tracking-[-0.04em] md:text-[128px] md:leading-[0.9]">
          {title}
        </h1>
        <p className="t-label text-faint">In build · wireframe board: {board}</p>
      </div>
    </section>
  );
}
