// Logo, upload button and the four tabs.
// Empty elements with an id are filled by board/board.js.
export default function Header({ assets }) {
  return (
    <header className="bar">
      <div className="wrap">
        <button className="logo" id="home" aria-label="The BloodBoard by SuperShyft, back to start">
          <img src={`${assets}/img/mark-w.png`} alt="" />
          <span>BloodBoard</span>
        </button>
        <div id="top" hidden>
          <a className="wd1" href="#try-number">
            Try a number
          </a>
          <a className="wd1" href="#what-you-get">
            What you get
          </a>
          <button data-sample="0">See a sample</button>
        </div>
        <nav id="nav" aria-label="Report" hidden />
      </div>
    </header>
  );
}
