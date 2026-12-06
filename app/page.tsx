import TaskBoard from "@/components/TaskBoard";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="hero">
        <div className="wrap">
          <p className="brand">Pulse</p>
          <h1>Turn a goal into a checklist you can finish.</h1>
          <p className="lead">
            Type what you want to get done. Ask the AI for steps, add the ones you like, and tick them off.
          </p>
        </div>
      </header>
      <main id="main" className="wrap">
        <TaskBoard />
      </main>
      <footer className="wrap foot">
        <p>Built with Next.js. Your tasks stay in your browser.</p>
      </footer>
    </>
  );
}
