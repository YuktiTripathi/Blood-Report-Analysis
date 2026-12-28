// Logo, upload button and the four tabs.
// Empty elements with an id are filled by board/board.js.
export default function Header({ assets }) {
  return (
    <header className="bar">
      <div className="wrap">
        <button className="logo" id="home" aria-label="SuperShyft, back to start">
          <img src={`${assets}/img/mark-w.png`} alt="" />
        </button>
        <div id="top" style={{ marginInlineStart: "auto" }} hidden>
          <button className="btn" data-up="" style={{ minHeight: "44px", padding: "8px 22px" }}>
            Upload my report
          </button>
        </div>
        <nav id="nav" aria-label="Report" hidden />
      </div>
    </header>
  );
}
