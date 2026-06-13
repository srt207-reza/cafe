export default function Loading() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-10">
      {/* Decorative background gradients matching the theme */}
      {/* <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_top,rgba(245,200,92,0.18),transparent_60%)]" />
        <div className="absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
      </div> */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl items-center justify-center">
        <div className="glass glow-gold-sm w-full rounded-[2.25rem] p-6 text-center shadow-[0_30px_120px_rgba(0,0,0,0.45)] md:p-8">
          <div className="flex flex-col items-center justify-center gap-6">
            {/* Simple bouncing balls loader */}
            <div className="loading-wrapper">
              <div className="loading-circle"></div>
              <div className="loading-circle"></div>
              <div className="loading-circle"></div>
              <div className="loading-shadow"></div>
              <div className="loading-shadow"></div>
              <div className="loading-shadow"></div>
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl font-black tracking-tight text-white md:text-4xl">
                در حال بارگذاری…
              </h1>
              <p className="mx-auto max-w-md text-sm leading-7 text-white/55 md:text-base">
                لطفاً چند لحظه صبر کنید تا محتوا آماده شود.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
