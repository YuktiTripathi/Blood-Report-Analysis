// BloodBoard: body map, cards, thali and action plan.
// Empty elements with an id are filled by board/board.js.
export default function Overview() {
  return (
    <main id="v-overview" className="view" hidden>
      <section className="dk" id="s-top">
        <div className="wrap">
          <div className="dash">
            <div>
              <div style={{ display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
                <div className="sw2" id="sw" role="group" aria-label="Choose a report" />
              </div>
              <p className="soft sm" id="who" style={{ marginTop: "12px" }} />
              <h1 id="dh1" style={{ marginTop: "6px", fontSize: "clamp(28px,2.9vw,40px)" }} />
              <div className="go1" id="go1" />
              <div className="big3 b3" id="counts" style={{ marginTop: "20px" }} />
              <div className="chips" id="good" style={{ marginTop: "18px" }} />
              <p id="unote" className="xnote" hidden />
              <p id="nnote" className="xnote" hidden />
              <p id="xnote" className="xnote" hidden />
            </div>
            <svg className="stage" id="stage" role="group" />
          </div>
        </div>
      </section>
      <section id="first" hidden />
      <section className="wrap band" id="s-parts">
        <h2 id="pth" />
        <p className="soft" id="ptp" style={{ marginTop: "8px", fontSize: "18px" }} />
        <div className="tabs pt" id="tabs" role="group" aria-label="Body parts" />
        <div id="cards" aria-live="polite" />
        <div id="okp" />
      </section>
      <section className="dk" id="s-plate">
        <div className="wrap band">
          <div id="plock" hidden />
          <div id="pbody">
            <div className="fbar" style={{ margin: "0" }}>
              <h2 id="pth2" />
              <div className="seg" id="diet" role="group" aria-label="What you eat" />
            </div>
            <div className="ned" id="ned" />
            <div className="pw">
              <div>
                <div id="thali" />
                <p className="soft sm" id="gring" style={{ marginTop: "18px", textAlign: "center" }} hidden>
                  Bowls with a gold ring help your results the most
                </p>
              </div>
              <div id="food" aria-live="polite" />
            </div>
            <div className="les" id="les" />
            <p className="soft sm" style={{ marginTop: "24px" }}>
              {"Skip anything you are allergic to or were told to avoid. "}
              <span id="pgn">Pregnant or on medicines?</span>
              {" Ask your doctor first."}
            </p>
          </div>
        </div>
      </section>
      <section className="wrap band" id="s-next">
        <div className="nh">
          <div>
            <h2 id="nxh">Your Immediate Action Plan</h2>
            <p className="soft" id="nxp" style={{ marginTop: "6px", fontSize: "18px" }} />
          </div>
          <p className="pg" id="npg" aria-live="polite" />
        </div>
        <div className="dn" id="dn" />
        <p className="soft" id="ltr" style={{ marginTop: "18px", fontSize: "17px" }} />
        <div className="docl" id="docl" hidden />
        <div className="kp">
          <a className="btn alt" id="pdf" download hidden>
            Download my summary
          </a>
          <button className="btn alt" id="forget" hidden>
            Delete my report
          </button>
        </div>
        <p id="copied" role="status" className="sm" />
      </section>
      <section className="dk" id="s-half">
        <div className="wrap band" id="hcta" />
      </section>
    </main>
  );
}
