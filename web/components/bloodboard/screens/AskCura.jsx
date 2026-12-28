// Ask CURA.
// Empty elements with an id are filled by board/board.js.
export default function AskCura() {
  return (
    <main id="v-ask" className="view" hidden>
      <div className="wrap askg">
        <aside className="rail">
          <span id="orbm" />
          <h1>{"Hi, I'm CURA"}</h1>
          <p className="lead">Ask me about your blood report, in your own words</p>
          <p className="fourq" id="left" aria-live="polite" />
        </aside>
        <div>
          <div className="urgent" id="curg" hidden />
          <div id="hello">
            <h2>What would you like to know?</h2>
            <div className="cubig" id="big3" />
            <div className="sug" id="sug" />
          </div>
          <div className="log" id="log" aria-live="polite" />
          <div className="ask">
            <form id="form">
              <input id="msg" autoComplete="off" maxLength={300} placeholder="Ask CURA anything" aria-label="Your question for CURA" />
              <button className="btn">Ask</button>
            </form>
            <p className="soft sm">Answers come from your checked results and our medical library. CURA is not connected yet</p>
          </div>
        </div>
      </div>
    </main>
  );
}
