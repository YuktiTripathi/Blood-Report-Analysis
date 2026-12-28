// The Bio-AI questionnaire and measurements, beside the living body.
// Empty elements with an id are filled by board/board.js.
export default function Questions() {
  return (
    <main id="v-lifestyle" className="view dk" hidden>
      <div className="wrap quiz">
        <div>
          <div className="prog" id="prog" />
          <h1 id="qq" tabIndex="-1" style={{ marginTop: "26px", outline: "none", color: "#ffe2b5" }} />
          <div id="qo" />
          <div className="acts" id="qn" />
        </div>
        <aside className="qside">
          <div className="qfig" id="qfig" aria-hidden="true">
            <canvas id="qbody" width="880" height="1300" />
          </div>
          <b id="qpc" />
          <p id="qs" />
          <p id="qcap" />
          <p id="qnote">A picture of the idea, not your result</p>
          <span hidden>
            <button id="qplay" />
          </span>
        </aside>
      </div>
    </main>
  );
}
