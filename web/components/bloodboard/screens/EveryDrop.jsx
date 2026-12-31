// Every result, with search and the moving drops.
// Empty elements with an id are filled by board/board.js.
export default function EveryDrop() {
  return (
    <main id="v-explore" className="view" hidden>
      <section className="dk" id="s-play">
        <div className="wrap" style={{ paddingBlock: "50px 56px" }}>
          <div className="fbar" style={{ margin: "0" }}>
            <div>
              <h2 id="plh">Grab a drop. See what follows.</h2>
              <p className="soft" style={{ marginTop: "8px", fontSize: "17px" }}>
                Each drop is one of your results. Drag it, throw it, or tap it.
              </p>
              <p style={{ marginTop: "10px", fontSize: "17px", fontWeight: "600", display: "flex", alignItems: "center", gap: "10px" }}>
                <i aria-hidden="true" style={{ flex: "none", width: "16px", height: "16px", borderRadius: "50%", background: "#7fcfc7" }} />
                The small green ones are in range
              </p>
            </div>
            <div className="seg" id="pmode" role="group" aria-label="Arrange the drops">
              <button data-pm="flow" aria-pressed="true">
                Flowing
              </button>
              <button data-pm="body" aria-pressed="false">
                By body part
              </button>
            </div>
          </div>
          <canvas id="flow" role="img" aria-label="Your results as moving drops. The same results are listed below." />
          <div className="pcap" id="pcap" aria-live="polite" />
        </div>
      </section>
      <section className="wrap band" id="s-results">
        <h2>Every result, in one place</h2>
        <p className="soft" style={{ marginTop: "8px" }}>
          Tap a part of the body, or tap any result.
        </p>
        <div className="rings" id="rings" />
        <div className="fbar">
          <div className="seg" id="filters" role="group" aria-label="Filter" />
          <input id="q" type="search" placeholder="Find a test" aria-label="Find a test" />
        </div>
        <div id="list" />
        <div id="s-extra" hidden>
          <div id="extra" />
        </div>
      </section>
    </main>
  );
}
