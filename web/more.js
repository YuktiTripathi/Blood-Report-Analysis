// Topics, icons and lifestyle questions for the visual layer. Wording is a draft for clinical review.
const I = {
 battery:'<rect class="f" x="8" y="16" width="28" height="18" rx="4"/><path d="M8 20a4 4 0 014-4h20a4 4 0 014 4v10a4 4 0 01-4 4H12a4 4 0 01-4-4zM36 22h4v6h-4M14 22v6"/>',
 stairs:'<path class="f" d="M8 40h32V14h-8v7h-8v7h-8v7H8z"/><path d="M8 40h32V14h-8v7h-8v7h-8v7H8zM10 24l10-10M20 14h-6M20 14v6"/>',
 hair:'<circle class="f" cx="24" cy="22" r="11"/><path d="M13 24c0-10 5-14 11-14s11 4 11 14M13 24c-3 6-1 10-4 15M35 24c3 6 1 10 4 15M20 24v1M28 24v1M20 30c2 2 6 2 8 0"/>',
 focus:'<circle class="f" cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="8"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6"/>',
 heart:'<path class="f" d="M24 40C10 30 7 23 7 17a9 9 0 0117-4 9 9 0 0117 4c0 6-3 13-17 23z"/><path d="M24 40C10 30 7 23 7 17a9 9 0 0117-4 9 9 0 0117 4c0 6-3 13-17 23zM11 24h7l3-6 5 11 3-5h8"/>',
 artery:'<path class="f" d="M5 14c12 8 26-4 38 2v18c-12-6-26 6-38-2z"/><path d="M5 14c12 8 26-4 38 2M5 32c12 8 26-4 38 2M14 25h6M25 24h6M34 25h3"/>',
 brain:'<path class="f" d="M24 10c-9-5-16 2-14 9-5 5-2 14 5 14 2 6 9 6 9 2z"/><path d="M24 10c-9-5-16 2-14 9-5 5-2 14 5 14 2 6 9 6 9 2zM24 10c9-5 16 2 14 9 5 5 2 14-5 14-2 6-9 6-9 2M16 22c4 0 4-4 4-4M32 22c-4 0-4-4-4-4"/>',
 liver:'<path class="f" d="M6 18c8-9 26-9 36-4-1 13-11 14-18 15-5 1-7 10-14 8-6-2-7-14-4-19z"/><path d="M6 18c8-9 26-9 36-4-1 13-11 14-18 15-5 1-7 10-14 8-6-2-7-14-4-19zM24 12v12"/>',
 sugar:'<path class="f" d="M24 7c8 10 13 16 13 22a13 13 0 01-26 0c0-6 5-12 13-22z"/><path d="M24 7c8 10 13 16 13 22a13 13 0 01-26 0c0-6 5-12 13-22zM24 23v12M18 29h12"/>',
 dip:'<path class="f" d="M6 34l10-18 8 16 7-10 11 8v10H6z"/><path d="M6 34l10-18 8 16 7-10 11 8M37 30h5v-5"/>',
 bone:'<path class="f" d="M13 29L29 13c-2-6 5-8 7-3 5 2 3 9-3 7L17 33c2 6-5 8-7 3-5-2-3-9 3-7z"/><path d="M13 29L29 13c-2-6 5-8 7-3 5 2 3 9-3 7L17 33c2 6-5 8-7 3-5-2-3-9 3-7z"/>',
 muscle:'<path class="f" d="M8 36c0-12 3-22 9-26l7 3-2 6-4 1c0 5 2 6 4 6 4-4 14-3 17 4 2 6-4 10-12 10-8 1-15 0-19-4z"/><path d="M8 36c0-12 3-22 9-26l7 3-2 6-4 1c0 5 2 6 4 6 4-4 14-3 17 4 2 6-4 10-12 10-8 1-15 0-19-4z"/>',
 bowl:'<path class="f" d="M6 24h36c0 10-7 16-18 16S6 34 6 24z"/><path d="M6 24h36c0 10-7 16-18 16S6 34 6 24zM12 24c0-6 5-8 8-6 2-5 10-5 11 0 4-1 6 3 5 6M18 40h12"/>',
 chai:'<path class="f" d="M12 18h20l-2 22H14z"/><path d="M11 12h22l-3 28H14zM12 18h20M33 17h4a4 4 0 010 12h-5M18 4c-2 2 2 3 0 5M25 4c-2 2 2 3 0 5"/>',
 oil:'<path class="f" d="M15 24h18v16H15z"/><path d="M20 6h8v7c4 2 5 5 5 9v18H15V22c0-4 1-7 5-9zM20 10h8M15 24h18M24 28c3 4 3 7 0 7s-3-3 0-7z"/>',
 nuts:'<path class="f" d="M16 12c9 2 10 16 3 22-9-1-12-15-3-22z"/><path d="M16 12c9 2 10 16 3 22-9-1-12-15-3-22zM33 16c6 6 3 17-5 20M33 16c-5 2-8 5-9 8M17 17v11"/>',
 shoe:'<path class="f" d="M6 30h36v6H6z"/><path d="M6 36V20c5 3 9 1 11-4l14 10c5 2 11 2 11 10zM6 30h36M22 20l-3 3M26 23l-3 3"/>',
 plate:'<path class="f" d="M24 11a13 13 0 010 26z"/><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="13"/><path d="M24 11v26M24 24h13"/>',
 moon:'<path class="f" d="M30 7a18 18 0 1011 25A15 15 0 0130 7z"/><path d="M30 7a18 18 0 1011 25A15 15 0 0130 7zM35 13h6l-6 7h6"/>',
 sun:'<circle class="f" cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="9"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M11 11l3 3M34 34l3 3M37 11l-3 3M14 34l-3 3"/>',
 milk:'<path class="f" d="M13 22h22v20H13z"/><path d="M18 6h12v6l5 8v22H13V20l5-8zM18 12h12M13 22h22"/>',
 weight:'<rect class="f" x="9" y="14" width="7" height="20" rx="2"/><rect class="f" x="32" y="14" width="7" height="20" rx="2"/><path d="M9 16a2 2 0 012-2h3a2 2 0 012 2v16a2 2 0 01-2 2h-3a2 2 0 01-2-2zM32 16a2 2 0 012-2h3a2 2 0 012 2v16a2 2 0 01-2 2h-3a2 2 0 01-2-2zM16 24h16M5 20v8M43 20v8"/>',
 doctor:'<circle class="f" cx="35" cy="29" r="5"/><path d="M12 7H8v10a9 9 0 0018 0V7h-4M17 26v6c0 11 18 11 18 2M35 24a5 5 0 100 10 5 5 0 000-10z"/>',
 leaf:'<path class="f" d="M9 39C5 18 20 8 41 8c0 22-10 34-28 28z"/><path d="M9 41C5 18 20 8 41 8c0 22-10 34-28 28M9 41c4-11 10-17 19-21"/>',
 egg:'<path class="f" d="M24 6c8 0 13 13 13 21a13 13 0 01-26 0C11 19 16 6 24 6z"/><path d="M24 6c8 0 13 13 13 21a13 13 0 01-26 0C11 19 16 6 24 6zM19 14c-3 4-4 8-4 11"/>',
 fish:'<path class="f" d="M6 24c8-13 22-13 29 0-7 13-21 13-29 0z"/><path d="M6 24c8-13 22-13 29 0-7 13-21 13-29 0zM35 24l8-8v16zM14 22v1M22 17c3 4 3 10 0 14"/>',
 chair:'<path class="f" d="M12 24h22v7H12z"/><path d="M12 7v24h22v-7H12M14 31v10M32 31v10"/>',
 cloud:'<path class="f" d="M14 32a9 9 0 011-18 11 11 0 0121 4 7 7 0 010 14z"/><path d="M14 32a9 9 0 011-18 11 11 0 0121 4 7 7 0 010 14zM24 34l-3 6h5l-3 5"/>',
 smile:'<circle class="f" cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="17"/><path d="M17 19v2M31 19v2M15 28c4 7 14 7 18 0"/>',
 glass:'<path class="f" d="M13 14h22l-2 9a9 9 0 01-18 0z"/><path d="M12 7h24l-3 16a9 9 0 01-18 0zM24 32v9M16 41h16M13 14h22"/>',
 smoke:'<rect class="f" x="6" y="28" width="26" height="8"/><path d="M6 28h32v8H6zM30 28v8M36 22c0-6-7-3-7-9M42 22c0-7-6-6-6-11"/>',
 family:'<circle class="f" cx="16" cy="15" r="6"/><circle class="f" cx="33" cy="17" r="5"/><path d="M16 9a6 6 0 100 12 6 6 0 000-12zM33 12a5 5 0 100 10 5 5 0 000-10zM5 40c0-10 5-14 11-14s11 4 11 14zM27 29c8-5 16 0 16 11h-9"/>',
 sweet:'<path class="f" d="M9 25h30l-4 15H13z"/><path d="M9 25h30l-4 15H13zM12 25c-3-8 5-10 8-8 2-7 13-6 13 1 5 0 6 4 4 7M24 11V6M19 25l1 15M29 25l-1 15"/>',
 none:'<circle class="f" cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="16"/><path d="M16 24l6 6 11-12"/>',
 ruler:'<path class="f" d="M6 32L32 6l10 10-26 26z"/><path d="M6 32L32 6l10 10-26 26zM13 25l4 4M19 19l5 5M25 13l4 4"/>',
 thyroid:'<path class="f" d="M24 20c-4-10-14-8-14 2s7 15 11 13c3-2 2-7 3-7s0 5 3 7c4 2 11-3 11-13s-10-12-14-2z"/><path d="M24 20c-4-10-14-8-14 2s7 15 11 13c3-2 2-7 3-7s0 5 3 7c4 2 11-3 11-13s-10-12-14-2zM24 6v14"/>',
 kidney:'<path class="f" d="M29 7c12-2 16 9 12 20s-16 16-22 13-2-11 1-15 0-16 9-18z"/><path d="M29 7c12-2 16 9 12 20s-16 16-22 13-2-11 1-15 0-16 9-18zM20 24c-6 2-10 7-11 16"/>',
 flame:'<path class="f" d="M25 5c2 9 13 12 13 24a14 14 0 01-28 0c0-6 4-8 6-13 4 2 4 4 5 6 3-5 3-10 4-17z"/><path d="M25 5c2 9 13 12 13 24a14 14 0 01-28 0c0-6 4-8 6-13 4 2 4 4 5 6 3-5 3-10 4-17z"/>',
 press:'<rect class="f" x="6" y="12" width="20" height="26" rx="4"/><path d="M10 12h12a4 4 0 014 4v18a4 4 0 01-4 4H10a4 4 0 01-4-4V16a4 4 0 014-4zM26 26h7a6 6 0 006-6v-4M12 20h8M12 26h5"/><circle cx="39" cy="12" r="4"/>',
 drop:'<path class="f" d="M24 5c9 12 14 18 14 25a14 14 0 01-28 0C10 23 15 17 24 5z"/><path d="M24 5c9 12 14 18 14 25a14 14 0 01-28 0C10 23 15 17 24 5zM17 31a7 7 0 006 7"/>'
};
const icon = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 48 48" aria-hidden="true">${I[n]}</svg>`;

// Each story: line, picture, what it can lead to over time, what helps. Draft wording for clinical review.
const T = {
 iron:{ ic:"drop", name:"Iron", why:["Too little iron in food","Tea or coffee with meals","Losing blood, such as heavy periods","Needing more, as in pregnancy"], h:"Your iron is running low", say:"Iron helps your red cells carry oxygen around your body. You have less of it than you need, so you may tire sooner.",
  risk:[["battery","Tired more often","Less oxygen for the same effort"],["stairs","Breathless on stairs","Your heart works harder"],["hair","More hair fall","Hair feels it early"],["focus","Harder to focus","Low iron can slow you down"]],
  help:[["bowl","Rajma or chana with lemon","Vitamin C helps iron get in"],["chai","Chai an hour after food","Tea with meals blocks iron"],["leaf","Palak, methi, bajra","Add one every day"],["doctor","Find out why it is low","Ask before taking iron tablets"]],
  know:"Cooking in an iron kadhai can add a little iron to your food, mostly to sour dishes like tamatar and imli.", who:"General physician", again:"3 months", tests:["Ferritin, to see your iron savings","Haemoglobin variants, to check for thalassaemia trait"], ask:"What is causing my low iron?" },
 b12:{ ic:"brain", name:"Vitamin B12", h:"Your B12 is low", say:"B12 protects your nerves and helps build red cells. It comes almost only from milk, eggs, fish and meat.",
  risk:[["muscle","Tingling hands or feet","Nerves need B12 every day"],["brain","Foggy memory","Low B12 can slow thinking"],["battery","Tired more often","Red cells form less well"],["smile","Low mood","It can have many causes"]],
  help:[["milk","Curd or milk every day","The easiest veg source"],["egg","Eggs, if you eat them","The yolk holds the B12"],["fish","Fish twice a week","Rich in B12"],["doctor","Ask about treatment","Food alone may be too slow"]],
  know:"Metformin and long-term acidity tablets can both lower B12. Tell your doctor if you take either.", who:"General physician", again:"3 months", tests:["Homocysteine or methylmalonic acid"], ask:"Do I need B12 treatment, and in what form?" },
 vitd:{ ic:"sun", name:"Vitamin D", h:"Your vitamin D is low", say:"Vitamin D lets calcium in from your food. Without enough, less of it reaches your bones.",
  risk:[["bone","Weaker bones","Less calcium gets absorbed"],["muscle","Aches and weak muscles","Often blamed on a bad chair"]],
  help:[["sun","Get some daylight","Short, regular, no burning"],["milk","Fortified milk or oil","Check the pack for +F"],["weight","Strength twice a week","Bones like the work"],["doctor","Ask about a supplement","The dose should be yours"]],
  know:"Low vitamin D is common in India, even with all our sun.", who:"General physician", again:"3 months", tests:["Calcium and phosphorus, if not done"], ask:"Do I need a supplement, how much and for how long?" },
 sugar:{ ic:"sugar", name:"Sugar", h:"Your sugar is above the line", say:"Fasting glucose is one match. HbA1c is the season average, over about three months.",
  risk:[["sugar","Type 2 diabetes","Can develop if sugar keeps rising"],["heart","Extra load on the heart","Sugar and cholesterol add up"],["kidney","Strain on kidneys and eyes","Only if high for years"]],
  help:[["shoe","Walk after meals","10 minutes makes a start"],["plate","Dal and sabzi before rice","A slower rise in sugar"],["moon","Sleep 7 to 9 hours","Short nights push sugar up"],["doctor","Repeat the test","One report is not enough"]],
  know:"Low iron can push HbA1c up, so check both together.", who:"General physician", again:"3 months", tests:["A repeat HbA1c or a glucose tolerance test"], ask:"Should I repeat this test before we decide anything?" },
 lipid:{ ic:"heart", name:"Cholesterol", h:"Your cholesterol is above range", say:"LDL drops cholesterol off along your arteries. HDL helps clear it away.",
  risk:[["artery","Narrower arteries","Builds slowly, over years"],["heart","Heart disease","More likely if it stays high"],["brain","Stroke","Same arteries, same reason"]],
  help:[["oil","Measure your oil","A spoon, not a pour"],["nuts","Roasted, not fried","Chana or nuts at 5 pm"],["shoe","150 minutes a week","Brisk walking counts"],["doctor","Ask about your heart risk","Your target is personal"]],
  know:"The dal and rajma that help iron also bring the kind of fibre that helps lower LDL.", who:"General physician", again:"3 months", tests:["Blood pressure","Lipoprotein(a), once in a lifetime"], ask:"What is my overall heart risk, and which LDL target suits me?" },
 liver:{ ic:"liver", name:"Liver and proteins", h:"Your liver results need a doctor", say:"Your liver clears bilirubin and makes albumin. Some of these results are far outside the range.",
  risk:[["sun","Yellow eyes or skin","When bilirubin builds up"],["glass","Swelling in feet or belly","When albumin is low"],["battery","Feeling unwell or tired","It can have many causes"]],
  help:[["doctor","Take this report to a doctor","Do not wait for a routine visit"],["glass","No alcohol for now","Until a doctor has looked"],["leaf","List every tablet and herb","Some can irritate the liver"]],
  know:"Bilirubin is what is left when old red cells are recycled. It is also what makes a bruise turn yellow.", who:"Doctor now", again:"As your doctor says", tests:["A repeat liver test","An ultrasound of the belly"], ask:"Why are my bilirubin and albumin so far outside the range?" },
 salts:{ ic:"kidney", name:"Salts and minerals", h:"Your salts are out of balance", say:"Sodium, chloride, calcium and phosphorus keep water, nerves and muscles steady.",
  risk:[["battery","Weakness or thirst","Sodium moves water in and out of cells"],["muscle","Cramps","Calcium helps muscles relax"],["brain","Confusion","Only when changes are large"]],
  help:[["doctor","Repeat this test soon","A doctor should see it first"],["leaf","List your medicines","Water tablets can change salts"]],
  know:"When albumin is low, total calcium looks low too. Doctors correct for that.", who:"Doctor now", again:"As your doctor says", tests:["A repeat of the salts","Parathyroid hormone, if calcium stays low"], ask:"Could dehydration or a medicine explain my sodium?" },
 thyroid:{ ic:"thyroid", name:"Thyroid", h:"One thyroid result does not fit", say:"Your thyroid sets the pace of your body. These results are read together, never alone.",
  risk:[["battery","Tired or slow","If the thyroid makes too little"],["weight","Weight changes","Either way, up or down"],["smile","Mood changes","It can have many causes"]],
  help:[["doctor","Repeat with free T4","The clearest next step"],["leaf","Mention biotin","Hair and nail tablets can disturb the test"]],
  know:"Total T4 travels on proteins. When those are low, T4 can look low too.", who:"Doctor now", again:"As your doctor says", tests:["Free T4 and TSH, repeated together"], ask:"Is my T4 really low, or are the proteins that carry it low?" },
 kidney:{ ic:"kidney", name:"Kidneys", h:"Your kidney results need a look", say:"Your kidneys clean your blood all day. Water, protein and muscle can all move these numbers.",
  risk:[["kidney","Slower cleaning","If it stays this way"],["press","Higher blood pressure","The two affect each other"]],
  help:[["glass","Drink through the day","Unless a doctor limits it"],["leaf","Avoid extra painkillers","Some strain the kidneys"],["doctor","Repeat the test","One report is not enough"]],
  know:"A heavy gym day before the test can raise creatinine for a while.", who:"General physician", again:"As your doctor says", tests:["Urine albumin to creatinine ratio"], ask:"Do I need to repeat my kidney tests?" },
 inflam:{ ic:"flame", name:"Inflammation", h:"Something has stirred your body", say:"These markers rise with infection, injury or irritation. They cannot say where.",
  risk:[["flame","Often short-lived","A cold or a sore tooth can do it"],["heart","Heart risk","Only counts if it stays raised when you are well"]],
  help:[["doctor","Look for a cause","Tell the doctor about any fever or pain"],["moon","Rest if you are unwell","Then repeat the test"]],
  know:"Above 10, hs-CRP is not used to judge heart risk. Doctors look for an infection first.", who:"General physician", again:"6 weeks", tests:["hs-CRP again, once you are well"], ask:"Could an infection explain this?" },
 urine:{ ic:"glass", name:"Urine sample", h:"Your urine sample may not have been clean", say:"Many skin cells and a little cloudiness usually point to how the sample was collected.",
  risk:[["focus","A blurry result","Skin cells can hide what matters"]],
  help:[["glass","Try a mid-stream sample","Let the first part go, then collect"],["none","Skip it during your period","Blood can mix in"],["doctor","Tell your doctor if it burns","Then do not wait"]],
  know:"Your urine test for infection signs, leucocyte esterase and nitrite, is read next to this.", who:"General physician", again:"At your next test", tests:["Urine test again, mid-stream"], ask:"Do I need to repeat the urine test?" },
 hormones:{ ic:"brain", name:"Hormones", h:"A hormone result needs a closer look", say:"Hormones change with age, sex, time of day, sleep and the menstrual cycle. One sample is one moment.",
  risk:[["focus","Often about timing","The hour or cycle day can shift it"]],
  help:[["moon","Note when the sample was taken","Time of day and cycle day both matter"],["leaf","List your medicines","Hormone pills and steroids change these"],["doctor","Ask if it should be repeated","At the right time of day"]],
  know:"Cortisol and testosterone are usually highest in the morning, so labs often ask for an early sample.", who:"General physician", again:"As your doctor says", tests:["The same hormone again, at the right time of day"], ask:"Was my hormone sample taken at the right time, and should I repeat it?" },
 food:{ ic:"bowl", name:"Nutrients", h:"Some nutrients need a look", say:"Zinc, magnesium and vitamin C come from food. Homocysteine is a clue to how well B12 and folate are doing.",
  risk:[["battery","Often no clear signs","That is why the test helps"]],
  help:[["bowl","Eat a mix of dal, nuts and seeds","They bring zinc and magnesium"],["leaf","One fresh fruit a day","Amla, guava or orange"],["doctor","Ask before any supplement","Too much can harm too"]],
  know:"Soaking or sprouting dal helps your body take in more of its zinc.", who:"General physician", again:"3 months", tests:[], ask:"Is food enough to correct this, or do I need anything else?" },
 markers:{ ic:"doctor", name:"Cancer-related markers", h:"One marker needs a doctor's view", say:"Many common, harmless things raise these markers. A raised result does not mean cancer, and a normal one does not rule it out.",
  risk:[["focus","Not an answer alone","It is read with your history and other tests"]],
  help:[["leaf","Note anything recent","An infection, a procedure or your period can matter"],["doctor","Show it to a doctor","Ask if it should be repeated"]],
  know:"Doctors mostly use these markers to follow a treatment, not to find cancer in people who feel well.", who:"General physician", again:"As your doctor says", tests:[], ask:"What could have raised this marker, and should we repeat it?" },
 other:{ ic:"focus", name:"Small flags", h:"A few small flags", say:"These rarely mean much alone. Mention them at your visit.",
  risk:[["focus","Usually nothing by itself","They are read with other results"]],
  help:[["doctor","Mention them","No need for a separate visit"]],
  know:"With around 100 tests, a few results outside range are expected, even in healthy people.", who:"General physician", again:"At your next test", tests:[], ask:"Do any of my small flags matter?" }
};
const LEAD = { iron:["ferritin","tsat","iron"], b12:["b12"], vitd:["vitd"], sugar:["hba1c","fbs"], lipid:["ldl","tg","nonhdl","hdl"], liver:["bilt","alb"], salts:["na"], thyroid:["t4","tsh"], kidney:["creat"], inflam:["hscrp","crp"], urine:["uepi"], hormones:[], food:["hcy"], markers:[], other:[] };
// Results that change how another one is read
const CONNECT = [
 { a:"iron", b:"b12", h:"Low iron and low B12 can hide each other", p:"Low iron makes red cells small. Low B12 makes them large. Together, cell size can mislead, so ask your doctor to look at both." },
 { a:"iron", b:"sugar", h:"Low iron can push HbA1c up", p:"So check iron before you worry about sugar alone." },
 { a:"sugar", b:"lipid", need:"tg", h:"Sugar and triglycerides often rise together", p:"Fewer sweets and refined carbs can help both." },
 { a:"iron", b:"lipid", h:"One bowl helps two of these", p:"Rajma or chana brings iron, and the fibre that helps lower LDL." }
];
// The plate: group, icon, then lines of [text, more or less, who it suits, stories it helps]
// The nine areas in a Bio-AI report, from SuperShyft's own Bio-AI guide. Never show a score here: only Bio-AI can give one.
const NINE = [["sugar","Type 2 diabetes"],["heart","Heart health"],["liver","Fatty liver"],["press","High blood pressure"],["drop","Unhealthy blood fats"],["ruler","Obesity"],["thyroid","Thyroid health"],["focus","Metabolic syndrome","Sugar, BP, waist and fats together"],["flame","Oxidative stress","Wear and tear on cells"]];
// Blood groups Bio-AI usually reads. The exact list each report needs must come from the MetFlux team.
const NEED = [["Sugar",["fbs","hba1c"]],["Cholesterol",["ldl","tc","tg","hdl"]],["Liver",["alt","ast"]],["Kidney",["creat","egfr"]],["Thyroid",["tsh"]]];
// One easy question for each story
const FIRSTQ = { iron:"chai", b12:"diet", vitd:"sun", sugar:"move", lipid:"junk", inflam:"subs" };
const FIRSTL = { chai:"Chai with meals", diet:"Your plate", sun:"Daylight", move:"Movement", junk:"Sweets and fried food", subs:"Smoking and alcohol", sleep:"Sleep" };

const QUIZ = [
 { id:"diet", q:"What is usually on your plate?", o:[["veg","leaf","Vegetarian"],["egg","egg","Veg and eggs"],["non","fish","Everything"]] },
 { id:"chai", q:"Chai or coffee with your meals?", o:[["no","none","Rarely"],["some","chai","Once a day"],["lots","chai","Every meal"]] },
 { id:"junk", q:"Sweets, fried or packaged food?", o:[["low","leaf","Now and then"],["mid","sweet","A few times a week"],["high","sweet","Most days"]] },
 { id:"move", q:"How much do you move in a day?", o:[["low","chair","Under 15 minutes"],["mid","shoe","15 to 30 minutes"],["high","weight","More than 30"]] },
 { id:"sit", q:"How long do you sit?", o:[["low","shoe","Under 6 hours"],["mid","chair","6 to 9 hours"],["high","chair","Over 9 hours"]] },
 { id:"sleep", q:"How much sleep, on most nights?", o:[["low","moon","Under 6 hours"],["mid","moon","6 to 7 hours"],["high","moon","Over 7 hours"]] },
 { id:"sun", q:"Do you get daylight on your skin?", o:[["low","cloud","Hardly ever"],["mid","sun","Some days"],["high","sun","Most days"]] },
 { id:"stress", q:"How has life felt lately?", o:[["low","smile","Mostly calm"],["mid","cloud","Up and down"],["high","flame","A lot"],["skip","none","Prefer not to say"]] },
 { id:"subs", q:"Do you smoke or drink?", o:[["no","none","Neither"],["drink","glass","I drink"],["smoke","smoke","I smoke"],["both","smoke","Both"],["skip","none","Prefer not to say"]] },
 { id:"fam", q:"Anything that runs in the family?", multi:1, o:[["dm","sugar","Diabetes"],["heart","heart","Heart disease"],["bp","press","High BP"],["thy","thyroid","Thyroid"],["none","none","None I know of"]] },
 { id:"body", q:"Last one. Your measurements", sliders:[["h","Height","cm",140,200,162],["w","Weight","kg",35,150,64],["wa","Waist","inches",22,55,32]] }
];
// Which habits can touch which results. Shown as a possible link, never as the cause.
const LINKS = [
 ["chai",["some","lots"],"chai","Chai with meals",["ferritin","iron","tsat"],"Tea with food can lower the iron you absorb.","Move chai an hour away from meals"],
 ["diet",["veg","egg"],"leaf","A mostly plant plate",["ferritin","tsat","b12"],"Plant iron is harder to absorb, and B12 is mostly in milk, eggs and fish.","Add lemon to dal, and curd every day"],
 ["junk",["mid","high"],"sweet","Sweets and fried food",["tg","ldl","hba1c"],"Both can push triglycerides, LDL and sugar up.","Swap one fried or sweet snack a day"],
 ["move",["low","mid"],"chair","Little movement",["hdl","tg","fbs"],"Muscles clear sugar and fat when they work.","Walk 10 minutes after lunch and dinner"],
 ["sit",["mid","high"],"chair","Long hours sitting",["fbs","tg"],"Long sitting can slow how you handle sugar.","Stand up once an hour"],
 ["sleep",["low","mid"],"moon","Short nights",["fbs"],"Less sleep can raise fasting sugar.","Bring bedtime forward by 30 minutes"],
 ["sun",["low","mid"],"cloud","Little daylight",["vitd"],"Skin needs daylight to make vitamin D.","Take one walk in daylight"],
 ["stress",["high"],"flame","A lot on your mind",["fbs"],"Stress can nudge sugar up for some people.","Take 5 slow minutes before bed"],
 ["subs",["smoke","both"],"smoke","Smoking",["hdl","ldl"],"Smoking lowers HDL and harms arteries.","Ask our doctor for help to quit"],
 ["subs",["drink","both"],"glass","Alcohol",["tg"],"Alcohol can raise triglycerides.","Keep more days alcohol free"],
 ["fam",["dm"],"family","Diabetes in the family",["hba1c","fbs"],"Family history makes these worth watching.","Tell your doctor about it"],
 ["fam",["heart"],"family","Heart disease in the family",["ldl","nonhdl"],"Your LDL target may be different.","Tell your doctor about it"]
];
const ORBIT = [["heart","Heart"],["sugar","Diabetes"],["liver","Fatty liver"],["press","Blood pressure"],["thyroid","Thyroid"],["artery","Cholesterol"]];
// Points on the figure (832 by 1949 artwork): system, x, y, side, label row
const SPOTS = [["thyroid",416,300,"r",110],["heart",478,470,"r",235],["sugar",432,665,"r",360],["kidney",528,712,"r",485],["blood",170,650,"l",175],["liver",350,590,"l",300],["vitamins",300,960,"l",550],["inflam",238,410,"l",50]];

// Short cards: what it does, what yours means, one step. dir is the direction the words are written for. Drafts, not yet approved by a doctor.
const CARD = {
 iron:{ dir:"low", w:"Helps your red cells carry oxygen around your body.", y:"You have less than you need, so you may tire sooner.", s:"Have chai an hour after food, and lemon with your dal or sabzi." },
 b12:{ dir:"low", w:"Keeps your nerves healthy and helps build red cells.", y:"Low levels can bring tingling, tiredness or a foggy mind.", s:"Have dahi, milk or eggs every day, if you eat them." },
 vitd:{ dir:"low", w:"Helps your body take in calcium for strong bones.", y:"Less calcium may be reaching your bones.", s:"Get some daylight most days, and choose fortified milk." },
 sugar:{ dir:"high", w:"Fuel for your body, carried in your blood.", y:"More sugar is staying in your blood than the lab expects.", s:"Walk for 10 minutes after lunch and dinner." },
 lipid:{ dir:"high", w:"A waxy fat your body uses to build cells.", y:"Extra can settle inside your blood vessels over time.", s:"Choose roasted over fried, and walk on most days." },
 liver:{ w:"Clears waste and makes proteins for your blood.", y:"Your liver may be under strain. There are many possible reasons.", s:"Avoid alcohol until you test again." },
 salts:{ w:"Keep water, nerves and muscles steady.", y:"The balance is off. Water, illness or medicines can do this.", s:"Repeat this test within the week." },
 thyroid:{ w:"Sets the pace of your body.", y:"This does not fit the usual range. Thyroid tests are read together, never alone.", s:"Repeat it together with free T4." },
 kidney:{ w:"Clean your blood all day.", y:"Water, protein and muscle can all move these numbers.", s:"Avoid extra painkillers until you test again." },
 inflam:{ dir:"high", w:"Rises when your body fights illness or injury.", y:"Something has stirred your body. This test cannot say where.", s:"Test again once you feel fully well." },
 urine:{ w:"Shows what your body is clearing out.", y:"The sample may have picked up skin cells. This is common.", s:"Give a mid stream sample at your next test." },
 hormones:{ w:"Messengers that guide sleep, energy and periods.", y:"They change with age, time of day and cycle, so one test is one moment.", s:"Repeat it at the same time of day." },
 food:{ w:"Come from food and keep many body jobs running.", y:"One of these is outside the lab's range.", s:"Eat a mix of dal, nuts, seeds and fruit." },
 markers:{ w:"Proteins that many common, harmless things can raise.", y:"A raised result does not mean cancer. It needs a doctor's view.", s:"Show it to a doctor." }
};
const PART = { blood:"Blood", heart:"Heart", sugar:"Sugar", liver:"Liver", kidney:"Kidneys and urine", thyroid:"Thyroid", vitamins:"Vitamins", bones:"Bones", hormones:"Hormones", inflam:"Inflammation", markers:"Cancer related markers", other:"Other tests" };

I.wave = '<rect class="f" x="7" y="7" width="34" height="34" rx="9"/><rect x="7" y="7" width="34" height="34" rx="9"/><path d="M7 27h7l5-8 6 12 5-9 3 5h8"/>';
I.hour = '<path class="f" d="M24 25l9 9v7H15v-7z"/><path d="M12 6h24M12 42h24M15 6v7c0 5 9 8 9 11s-9 6-9 11v7M33 6v7c0 5-9 8-9 11s9 6 9 11v7"/>';
I.aim = '<circle class="f" cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3"/>';
