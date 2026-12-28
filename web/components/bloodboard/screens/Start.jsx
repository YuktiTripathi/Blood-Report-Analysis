// The first page: upload a report, and what a person gets.
// Empty elements with an id are filled by board/board.js.
export default function Start({ assets }) {
  return (
    <main id="v-start" className="view">
      <section className="top dk">
        <div className="wrap">
          <h1>Your blood notices things before you do</h1>
          <p className="lead soft">Turn your lab numbers into a clearer picture of your health</p>
          <div className="fan">
            <div className="upc">
              <p>Start with your report</p>
              <label className="drop" id="drop">
                <input type="file" id="file" accept="application/pdf,image/png,image/jpeg" />
                <img className="ic rl" src={`${assets}/img/obj-report.webp`} alt="" width="216" height="216" />
                <b>Drop your report here</b>
                <span className="soft" style={{ color: "#4c6462" }}>
                  The PDF your lab sent, or a clear photo
                </span>
                <span className="btn">Upload my report</span>
              </label>
            </div>
            <div className="pcs">
              <div className="pc b">
                <h3>Every result, checked</h3>
                <div className="dots" id="dots" />
                <p className="sm" style={{ marginTop: "14px" }}>
                  <b id="dotn" />
                </p>
              </div>
              <div className="pc a">
                <h3>What is off, and how far</h3>
                <div className="ln">
                  <span>
                    {"Haemoglobin "}
                    <em>10.5, low</em>
                  </span>
                  <i style={{ "--e": "52%", "--p": "30%" }} />
                </div>
                <div className="ln">
                  <span>
                    {"Vitamin B12 "}
                    <em>under 148, low</em>
                  </span>
                  <i style={{ "--e": "36%", "--p": "22%" }} />
                </div>
                <div className="ln">
                  <span>
                    {"LDL cholesterol "}
                    <em>124, high</em>
                  </span>
                  <i style={{ "--p": "78%", background: "linear-gradient(90deg,#8fd3cd 63%,#f3b9c2 63%)" }} />
                </div>
              </div>
              <div className="pc c">
                <h3>A thali for your results</h3>
                <div className="pl2" id="pl2" />
                <p className="sm" style={{ marginTop: "14px" }}>
                  Picked for low iron, low B12 and high LDL
                </p>
              </div>
              <div className="pc d">
                <h3>A plan with real goals</h3>
                <ol id="nx" />
              </div>
            </div>
          </div>
          <div className="trys">
            <span className="soft" style={{ alignSelf: "center" }}>
              No report with you? See a sample
            </span>
            <button data-sample="0">Low iron report</button>
            <button data-sample="1">Urgent report</button>
          </div>
        </div>
      </section>
      <section className="wrap band">
        <div className="try">
          <div>
            <h2>
              {"What does haemoglobin "}
              <span id="hq">10.5</span>
              {" even mean?"}
            </h2>
            <p style={{ fontSize: "19px", marginTop: "14px", maxWidth: "38ch" }}>
              Your lab gives you a number and a range. We tell you what it means for your day
            </p>
            <div className="slip">
              <p>Your lab says</p>
              <div>
                <b>HAEMOGLOBIN</b>
                <span>
                  <b id="sv">10.5</b> <b id="sf">L</b>
                </span>
                <span>12.0 to 15.0</span>
                <span>g/dL</span>
              </div>
            </div>
          </div>
          <div id="demo">
            <p style={{ fontWeight: "600" }}>The BloodBoard says</p>
            <strong id="dmv" />
            <div className="ba">
              <input type="range" id="dm" min="9" max="15" step="0.1" defaultValue="10.5" aria-label="Drag to change haemoglobin" />
            </div>
            <p className="drg">Drag the dot to try another number</p>
            <dl id="dms" aria-live="polite" />
          </div>
        </div>
        <p className="soft sm" style={{ marginTop: "18px" }}>
          Example for an adult woman. Ranges differ by lab, so we always use the one printed on your report
        </p>
      </section>
      <section className="wrap" style={{ paddingBottom: "60px" }}>
        <h2>One page, instead of forty</h2>
        <div className="gets">
          <div>
            <img src={`${assets}/img/figure.webp`} alt="" />
            <h3>
              Meet The BloodBoard
              <br />
              Every result, on one page you can touch
            </h3>
          </div>
          <div className="path">
            <ol>
              <li>
                <img className="ic rl" src={`${assets}/img/real-heart.webp`} alt="" width="216" height="216" />
                <div>
                  <h3>What it can lead to, and what helps</h3>
                  <div className="chips">
                    <span className="chip">Tired more often</span>
                    <span className="chip">Breathless on stairs</span>
                  </div>
                </div>
              </li>
              <li>
                <img className="ic rl" src={`${assets}/img/food-rajma.webp`} alt="" width="216" height="216" />
                <div>
                  <h3>A thali built from your results</h3>
                  <div className="chips">
                    <span className="chip">Palak with lemon</span>
                    <span className="chip">Rajma</span>
                    <span className="chip">Bajra roti</span>
                  </div>
                </div>
              </li>
              <li>
                <img className="ic rl" src={`${assets}/img/obj-vial.webp`} alt="" width="216" height="216" />
                <div>
                  <h3>What to ask, and when to test again</h3>
                  <div className="chips">
                    <span className="chip">Ferritin test</span>
                    <span className="chip">Again in 3 months</span>
                  </div>
                </div>
              </li>
              <li>
                <img className="ic rl" src={`${assets}/img/obj-dumbbell.webp`} alt="" width="216" height="216" />
                <div>
                  <h3>Add your lifestyle and get your Bio-AI</h3>
                  <div className="chips">
                    <span className="chip">Food</span>
                    <span className="chip">Movement</span>
                    <span className="chip">Sleep</span>
                    <span className="chip">Stress</span>
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </div>
        <p className="soft sm" style={{ marginTop: "18px" }}>
          Examples from our low iron report. Yours will come from your own results
        </p>
      </section>
      <section className="dk last">
        <div className="wrap">
          <h2 style={{ fontSize: "clamp(30px,4.4vw,54px)" }}>Have a report? Let it talk</h2>
          <div className="acts" style={{ justifyContent: "center" }}>
            <button className="btn" data-up="">
              Upload my report
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
