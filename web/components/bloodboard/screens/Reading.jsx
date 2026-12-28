// Shown while a report is being read. Also asks about numbers we could not read.
// Empty elements with an id are filled by board/board.js.
export default function Reading() {
  return (
    <main id="v-process" className="view dk" hidden>
      <canvas id="pour" aria-hidden="true" />
      <div className="wrap split band">
        <div>
          <h2 id="ptitle">Reading the sample report</h2>
          <ol className="stages" id="stages" />
          <p className="soft sm" style={{ marginTop: "10px" }}>
            Slowed down so you can follow. The checks are real.
          </p>
        </div>
        <div id="confirm" className="confirm" hidden aria-live="polite" />
      </div>
    </main>
  );
}
