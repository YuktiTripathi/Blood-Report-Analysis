// A full explainer for each abnormal result. Draft wording, written in plain words against public health sources. A doctor must approve it before launch.
// w what it is, l picture in words, say how to say it, v moving picture, src MedlinePlus page, low/high: f what you may notice, n if it stays, y common reasons, d own actions
export const ANAE = [
  ["battery", "Tired easily", "Your body gets less oxygen for the same work"],
  ["stairs", "Short of breath", "Climbing stairs feels harder than before"],
  ["cloud", "Dizzy or headachy", "Your brain feels the drop in oxygen too"],
];
export const ANW = "Your heart may have to beat faster to make up for it. In pregnancy it matters even more.";
export const FAT = [
  ["smile", "Usually nothing at all", "You cannot feel it. That is why the test matters"],
  ["artery", "Slow build-up", "Fat can settle in artery walls over many years"],
];
export const DRC = [["doctor", "Mention it at your visit", "It is read together with your other results. Alone, it rarely needs action."]];
export const DD = {
  hb: {
    say: "hee mo glow bin",
    w: "The red protein inside your blood cells. It picks up oxygen in your lungs and carries it to every part of your body.",
    l: "Think of delivery vans. Haemoglobin is the space in the van, and oxygen is the parcel.",
    v: "van",
    src: "hemoglobin-test",
    low: {
      f: ANAE,
      n: ANW,
      y: [
        "Not enough iron",
        "Low B12 or folate",
        "Heavy periods or other blood loss",
        "Pregnancy",
        "An inherited trait such as thalassaemia",
      ],
    },
    high: {
      f: [
        ["cloud", "Headache or dizziness", "Blood can become thicker"],
        ["smile", "Often nothing", "Many people feel fine"],
      ],
      n: "Very thick blood can flow less easily, so a doctor should find the reason.",
      y: ["Not drinking enough water", "Smoking", "Living at high altitude", "Lung or bone marrow conditions"],
      d: [
        ["glass", "Drink water through the day", "Then repeat the test, because dehydration alone can raise it."],
        ["smoke", "Cut down on smoking", "Smoke takes up space meant for oxygen, so the body makes more haemoglobin."],
        ["doctor", "See a doctor", "Ask what is causing it, above all if it is high twice."],
      ],
    },
  },
  hct: {
    say: "hee mat o krit",
    w: "How much of your blood is made of red cells. The rest is mostly liquid.",
    l: "Like asking how much of the dal is lentils, and how much is water.",
    v: "count",
    src: "hematocrit-test",
    low: {
      f: ANAE,
      n: "It almost always moves together with haemoglobin, so read the two as one. " + ANW,
      y: ["Low iron, B12 or folate", "Blood loss", "Pregnancy"],
    },
    high: {
      f: [["cloud", "Headache or dizziness", "Blood can become thicker"]],
      n: "It often returns to normal once you are well hydrated.",
      y: ["Not drinking enough water", "Smoking", "High altitude"],
      d: [
        ["glass", "Drink water, then retest", "Dehydration is a common reason."],
        ["doctor", "See a doctor", "Ask about the cause if it stays high."],
      ],
    },
  },
  rbc: {
    w: "The number of red blood cells in your blood. These are the cells that carry oxygen.",
    l: "If haemoglobin is the space in each van, this is how many vans you have.",
    v: "count",
    src: "red-blood-cell-rbc-indices",
    low: {
      f: ANAE,
      n: "Fewer cells means less oxygen can travel. " + ANW,
      y: ["Low iron, B12 or folate", "Blood loss", "Kidney conditions"],
    },
    high: {
      f: [["smile", "Often nothing", "Many people feel fine"]],
      n: "With small cells, a high count can be a clue to thalassaemia trait.",
      y: ["Dehydration", "Smoking", "An inherited trait such as thalassaemia"],
      d: [["doctor", "Ask about the cause", "Your doctor will compare it with your cell size."]],
    },
  },
  mcv: {
    w: "The average size of your red blood cells. The lab calls it MCV.",
    l: "Like checking whether the vans are full size or mini.",
    v: "size",
    src: "mcv-mean-corpuscular-volume",
    low: {
      f: ANAE,
      n: "Small cells are a clue, not a disease. They most often point to low iron.",
      y: ["Low iron, the most common reason", "Thalassaemia, which runs in families"],
    },
    high: {
      f: ANAE,
      n: "Large cells are a clue. They often point to low B12 or folate.",
      y: ["Low vitamin B12", "Low folate", "Alcohol", "Liver conditions"],
      d: [
        ["doctor", "Check B12 and folate", "Ask for both if they are not in this report."],
        ["glass", "Look at your alcohol", "Regular drinking can make cells larger."],
      ],
    },
  },
  mch: {
    w: "How much haemoglobin sits inside each red cell. The lab calls it MCH.",
    l: "How many parcels are packed into one van.",
    v: "pale",
    src: "red-blood-cell-rbc-indices",
    low: {
      f: ANAE,
      n: "Cells with little haemoglobin look pale. It usually travels with small cell size.",
      y: ["Low iron", "Thalassaemia, which runs in families"],
    },
    high: {
      f: [["smile", "Often nothing", "It follows cell size"]],
      n: "It is usually high because the cells are large.",
      y: ["Low vitamin B12", "Low folate"],
      d: DRC,
    },
  },
  mchc: {
    w: "How tightly haemoglobin is packed inside your red cells. The lab calls it MCHC.",
    l: "Whether the van is packed full or half empty.",
    v: "pale",
    src: "red-blood-cell-rbc-indices",
    low: { f: ANAE, n: "It is a clue that iron may be low.", y: ["Low iron", "Thalassaemia"] },
    high: {
      f: [["smile", "Often nothing", "It can be a sample issue"]],
      n: "Your doctor may simply repeat it.",
      y: ["How the sample was handled", "Some inherited conditions"],
      d: DRC,
    },
  },
  rdw: {
    w: "How different your red cells are from each other in size. The lab calls it RDW.",
    l: "A parking lot with both mini vans and big trucks, instead of one size.",
    v: "mix",
    src: "rdw-red-cell-distribution-width",
    high: {
      f: [["smile", "Nothing you can feel", "It is a clue for your doctor"]],
      n: "With low haemoglobin, it helps your doctor tell one kind of anaemia from another.",
      y: ["Low iron", "Low B12 or folate", "More than one of these together"],
    },
    low: {
      f: [["smile", "Nothing", "A low value is not a worry"]],
      n: "It simply means your cells are all alike.",
      y: ["Normal for you"],
      d: DRC,
    },
  },
  iron: {
    w: "The iron travelling in your blood on the day of the test. Your body uses it to make haemoglobin.",
    l: "Cash in your pocket today. It changes from hour to hour.",
    v: "van",
    src: "iron-tests",
    low: {
      f: ANAE,
      n: "Without enough iron, your body makes smaller, paler red cells. " + ANW,
      y: ["Not enough iron in food", "Chai or coffee with meals", "Heavy periods", "Slow bleeding in the stomach or gut"],
    },
    high: {
      f: [
        ["battery", "Tiredness", "It can build up quietly"],
        ["weight", "Joint pain", "Often in the hands or knees"],
      ],
      n: "Too much iron can harm the liver, so the cause should be found.",
      y: ["Iron tablets taken before the test", "An inherited condition", "Liver conditions"],
      d: [
        ["none", "Do not start or continue iron on your own", "Ask your doctor first."],
        ["doctor", "See a doctor", "Ask if the test should be repeated in the morning, without tablets."],
      ],
    },
  },
  uibc: {
    w: "The iron carriers in your blood that are travelling empty. The lab calls it UIBC.",
    l: "Empty vans on the road, looking for iron to pick up.",
    v: "empty",
    src: "iron-tests",
    high: { f: ANAE, n: "When iron is low, your body sends out more empty carriers to look for it.", y: ["Low iron", "Pregnancy"] },
    low: {
      f: [["smile", "Nothing you can feel", "It is read with iron"]],
      n: "It can mean most carriers are already full, or that you have few carriers.",
      y: ["High iron", "Low protein in blood"],
      d: DRC,
    },
  },
  tibc: {
    w: "All the iron carriers in your blood, full and empty together. The lab calls it TIBC.",
    l: "The size of the whole van fleet.",
    v: "empty",
    src: "iron-tests",
    high: { f: ANAE, n: "A bigger fleet usually means your body is looking for iron.", y: ["Low iron", "Pregnancy"] },
    low: {
      f: [["smile", "Nothing by itself", "It is a clue for your doctor"]],
      n: "The liver makes these carriers. When it makes less protein, the fleet gets smaller.",
      y: ["Liver conditions", "Long-lasting inflammation", "Low protein in blood"],
    },
  },
  tsat: {
    w: "Out of every 100 iron carriers in your blood, how many are carrying iron.",
    l: "How many vans on the road are loaded, and how many drive around empty.",
    v: "van",
    src: "iron-tests",
    low: {
      f: ANAE,
      n: "Most carriers are empty, so your body is short of iron for making red cells. " + ANW,
      y: ["Not enough iron in food", "Chai or coffee with meals", "Heavy periods", "Slow bleeding in the stomach or gut"],
    },
    high: {
      f: [["battery", "Tiredness", "It can have many causes"]],
      n: "It can mean extra iron, or simply fewer carriers. The other results show which.",
      y: ["Fewer carriers, when protein is low", "Iron tablets", "An inherited condition"],
    },
  },
  ferritin: {
    say: "ferry tin",
    w: "Your stored iron. Your body saves it for later.",
    l: "Your iron savings account. It empties before anything else looks wrong.",
    v: "van",
    src: "ferritin-blood-test",
    low: {
      f: [
        ["battery", "Tired easily", "Even before haemoglobin drops"],
        ["hair", "More hair fall", "It can be an early sign"],
        ["focus", "Hard to focus", "Your brain needs iron too"],
      ],
      n: "Once the savings run out, haemoglobin falls next.",
      y: ["Not enough iron in food", "Heavy periods", "Pregnancy", "Slow bleeding in the stomach or gut"],
    },
    high: {
      f: [["smile", "Often nothing", "It rises with many things"]],
      n: "It also rises with infection or a fatty liver, so high does not always mean too much iron.",
      y: ["Infection or inflammation", "Fatty liver", "Alcohol", "Iron tablets"],
      d: [
        ["none", "Do not take iron on your own", "Ask your doctor first."],
        ["doctor", "Ask what is raising it", "CRP and liver tests help to tell."],
      ],
    },
  },
  b12: {
    w: "A vitamin that protects your nerves and helps make red blood cells. Your body cannot make it, so it has to come from food.",
    l: "The plastic cover on an electric wire. Without it, signals leak.",
    v: "nerve",
    src: "vitamin-b-test",
    low: {
      f: [
        ["muscle", "Pins and needles", "Tingling or numb hands and feet"],
        ["brain", "Forgetful or foggy", "Nerve signals slow down"],
        ["battery", "Tired and weak", "Red cells form less well"],
        ["smile", "Low or irritable mood", "It can have many causes"],
      ],
      n: "Some nerve damage may not reverse if B12 stays low for long. This is one to act on early.",
      y: [
        "A mostly vegetarian or vegan diet",
        "Metformin, or acidity tablets for a long time",
        "The stomach not absorbing it",
        "Age above 60",
      ],
    },
    high: {
      f: [["smile", "Usually nothing", "Often from supplements"]],
      n: "Tell your doctor if you do not take any supplement.",
      y: ["B12 tablets or injections", "Fortified drinks"],
      d: DRC,
    },
  },
  fol: {
    w: "Vitamin B9. It helps your body make new cells, above all red blood cells.",
    l: "The workers who build the vans.",
    v: "count",
    src: null,
    low: {
      f: ANAE,
      n: "It is very important before and during pregnancy.",
      y: ["Few green vegetables or pulses", "Alcohol", "Some medicines"],
      d: [
        ["leaf", "Greens and pulses daily", "Palak, chana and moong are good sources. Do not overcook the greens."],
        ["doctor", "Check B12 as well", "Treating folate alone can hide low B12."],
      ],
    },
  },
  vitd: {
    w: "A vitamin your skin makes from sunlight. It helps your gut take in calcium.",
    l: "The key that lets calcium into your body.",
    src: "vitamin-d-test",
    low: {
      f: [
        ["bone", "Aching bones or back", "Bones get less calcium"],
        ["muscle", "Weak or sore muscles", "Often felt on stairs"],
        ["smile", "Often nothing", "Many people do not notice"],
      ],
      n: "Over years, bones can become thinner and break more easily.",
      y: ["Little time in the sun", "Covered or darker skin", "Few fortified foods", "Kidney or gut conditions"],
    },
    high: {
      f: [["glass", "Thirst or constipation", "From too much calcium"]],
      n: "Very high levels can harm the kidneys.",
      y: ["Too many high-dose sachets or injections"],
      d: [
        ["none", "Stop extra vitamin D", "Until your doctor has seen this."],
        ["doctor", "See a doctor soon", "Ask for calcium and kidney tests."],
      ],
    },
  },
  fbs: {
    w: "The sugar in your blood after a night without food.",
    l: "A photo taken on one morning.",
    v: "sugar",
    src: "blood-glucose-test",
    high: {
      f: [
        ["smile", "Often nothing at first", "It can rise quietly for years"],
        ["glass", "Thirst, passing more urine", "When it goes much higher"],
      ],
      n: "If it stays high, it can become diabetes and strain the heart, eyes, kidneys and nerves.",
      y: ["Less movement", "Extra weight around the waist", "Family history", "Poor sleep, stress or illness"],
    },
    low: {
      f: [["cloud", "Shaky, sweaty, dizzy", "Eat something sweet straight away"]],
      n: "If it happens often, a doctor should find the reason.",
      y: ["Diabetes medicines", "A long fast"],
      d: [
        ["sweet", "Have sugar now if you feel shaky", "Then eat a proper meal."],
        ["doctor", "Tell your doctor", "Above all if you take diabetes medicine."],
      ],
    },
  },
  hba1c: {
    w: "Your average blood sugar over the last two to three months.",
    l: "The season average, not one match.",
    v: "sugar",
    src: "hemoglobin-a1c-hba1c-test",
    high: {
      f: [
        ["smile", "Often nothing at first", "It can rise quietly for years"],
        ["battery", "Tired or thirsty", "When it goes much higher"],
      ],
      n: "If it stays high, it can become diabetes and strain the heart, eyes, kidneys and nerves.",
      y: ["Less movement", "Extra weight around the waist", "Family history", "Low iron, which can push the number up"],
    },
    low: {
      f: [["smile", "Often nothing", "It is rarely a problem"]],
      n: "Blood loss or some blood conditions can make it look low.",
      y: ["Recent blood loss", "Some inherited blood conditions"],
      d: DRC,
    },
  },
  ldl: {
    w: "A carrier that takes cholesterol from your liver to the rest of your body.",
    l: "Delivery bikes. Too many, and they drop parcels along the artery walls.",
    v: "pipe",
    src: "cholesterol-levels",
    high: {
      f: FAT,
      n: "Over many years, narrower arteries raise the risk of a heart attack or stroke.",
      y: ["Fried food, ghee, butter and bakery items", "Family history", "Less movement", "Extra weight", "An underactive thyroid"],
    },
  },
  nonhdl: {
    w: "All the cholesterol that can settle in arteries, added up. It is your total cholesterol minus the good kind.",
    l: "Every bike that can drop a parcel, not only LDL.",
    v: "pipe",
    src: "cholesterol-levels",
    high: {
      f: FAT,
      n: "Doctors like this number because it leaves nothing out.",
      y: ["Saturated fat and sugar", "Family history", "Less movement", "Extra weight"],
    },
  },
  tc: {
    w: "All the cholesterol in your blood, good and bad together. Your body needs some to build cells and hormones.",
    l: "The total traffic on the road. It does not say who is driving well.",
    v: "pipe",
    src: "cholesterol-levels",
    high: {
      f: FAT,
      n: "A high total can come from good HDL too. Look at LDL to know if it matters.",
      y: ["Saturated fat in food", "Family history", "A high HDL, which is good"],
    },
    low: {
      f: [["smile", "Usually nothing", "Rarely a concern"]],
      n: "Mention it if you are losing weight without trying.",
      y: ["Your natural level", "Poor nutrition", "An overactive thyroid"],
      d: DRC,
    },
  },
  hdl: {
    w: "A carrier that picks up extra cholesterol and takes it back to the liver.",
    l: "The clean-up crew.",
    v: "pipe",
    src: "cholesterol-levels",
    low: {
      f: FAT,
      n: "With fewer cleaners, cholesterol stays in the arteries for longer.",
      y: ["Little physical activity", "Smoking", "Extra weight", "High triglycerides"],
    },
  },
  tg: {
    say: "try gliss er ides",
    w: "The fat your body makes from extra calories, mostly sugar, refined carbs and alcohol.",
    l: "Extra food, packed as fat for later.",
    v: "pipe",
    src: "triglycerides-test",
    high: {
      f: FAT,
      n: "It adds to heart risk. Extremely high levels can hurt the pancreas.",
      y: ["Sweets, soft drinks and maida", "Alcohol", "Extra weight", "High blood sugar", "Not fasting before the test"],
    },
  },
  bilt: {
    say: "billy roo bin",
    w: "A yellow substance left behind when old red cells are recycled. Your liver clears it away.",
    l: "The waste from recycling. If the truck does not come, it piles up.",
    v: "yellow",
    src: "bilirubin-blood-test",
    high: {
      f: [
        ["sun", "Yellow eyes or skin", "Doctors call this jaundice"],
        ["glass", "Dark urine, pale stool", "A sign to act today"],
        ["heart", "Pain in the upper belly", "Tell a doctor"],
      ],
      n: "It can come from the liver, a blocked bile duct, or red cells breaking too fast. A doctor needs to find out which.",
      y: [
        "A liver infection or condition",
        "A blocked bile duct",
        "Red cells breaking down quickly",
        "A harmless inherited trait, when only slightly high",
      ],
    },
  },
  bild: {
    w: "The part of bilirubin your liver has already processed.",
    l: "Waste that is packed, but not collected.",
    v: "yellow",
    src: "bilirubin-blood-test",
    high: {
      f: [["sun", "Yellow eyes or skin", "If it keeps rising"]],
      n: "It points more towards the liver or the bile ducts.",
      y: ["Liver conditions", "A blocked bile duct"],
    },
  },
  bili: {
    w: "The part of bilirubin your liver has not processed yet.",
    l: "Waste still waiting to be packed.",
    v: "yellow",
    src: "bilirubin-blood-test",
    high: {
      f: [["sun", "Yellow eyes or skin", "If it keeps rising"]],
      n: "It points more towards red cells breaking down, or a harmless inherited trait.",
      y: ["Red cells breaking down quickly", "A harmless inherited trait"],
    },
  },
  alb: {
    say: "al byoo min",
    w: "The main protein in your blood, made by your liver. It keeps water inside your blood vessels.",
    l: "A sponge that holds water in the pipe.",
    v: "leak",
    src: "albumin-blood-test",
    low: {
      f: [
        ["glass", "Swelling in feet or belly", "Water leaks out of the vessels"],
        ["battery", "Weak or tired", "Less protein to go around"],
      ],
      n: "A very low value needs a doctor soon, because it can come from the liver, the kidneys or poor nutrition.",
      y: ["Liver conditions", "Protein lost through the kidneys", "Not enough protein in food", "Serious infection"],
    },
    high: {
      f: [["glass", "Thirst", "Most often from dehydration"]],
      n: "It usually settles once you drink enough.",
      y: ["Dehydration"],
      d: [["glass", "Drink water, then retest", "That is often all it takes."]],
    },
  },
  tp: {
    w: "All the proteins in your blood added up, mainly albumin and globulin.",
    l: "The whole team, counted together.",
    v: "leak",
    src: "total-protein-and-albumin-globulin-a-g-ratio",
    low: {
      f: [["glass", "Swelling in feet or belly", "When albumin is low"]],
      n: "Look at albumin to see why it is low.",
      y: ["Liver conditions", "Kidney conditions", "Not enough protein in food"],
    },
    high: {
      f: [["smile", "Often nothing", "Dehydration can do it"]],
      n: "If it stays high, a doctor may check the globulins.",
      y: ["Dehydration", "Long-lasting infection or inflammation"],
      d: DRC,
    },
  },
  ag: {
    w: "Albumin compared with the other proteins in your blood.",
    l: "The balance between two halves of a team.",
    src: "total-protein-and-albumin-globulin-a-g-ratio",
    low: {
      f: [["smile", "Nothing by itself", "It follows albumin"]],
      n: "It is low here because one side of the balance has changed.",
      y: ["Low albumin", "High globulins"],
    },
    high: {
      f: [["smile", "Usually nothing", "Rarely matters alone"]],
      n: "It is read with the other proteins.",
      y: ["Low globulins"],
      d: DRC,
    },
  },
  alt: {
    w: "An enzyme that lives inside liver cells. It leaks into the blood when those cells are irritated.",
    l: "Water on the floor tells you there is a leak. It does not say where from.",
    src: "alt-blood-test",
    high: {
      f: [["smile", "Often nothing", "The liver rarely complains early"]],
      n: "A small rise is common and often settles. If it stays up for months, the liver should be checked.",
      y: ["Fatty liver", "Alcohol", "Some medicines and herbs", "A viral infection"],
      d: [
        ["none", "Skip alcohol for a while", "It gives the liver a rest before the next test."],
        ["leaf", "List every tablet and herb", "Include protein powders and herbal powders."],
        ["shoe", "Move most days", "It is one of the best ways to reduce fat in the liver."],
        ["doctor", "Repeat it", "Ask when. Many doctors look again after some weeks."],
      ],
    },
  },
  ast: {
    w: "An enzyme found in the liver and in muscles.",
    l: "A leak from the liver, or from a hard gym day.",
    src: "ast-test",
    high: {
      f: [["smile", "Often nothing", "It is read with ALT"]],
      n: "If only AST is high, muscles may be the reason.",
      y: ["Hard exercise", "Fatty liver", "Alcohol", "Some medicines"],
      d: [
        ["weight", "Rest two days before a retest", "Heavy exercise can raise it."],
        ["none", "Skip alcohol for a while", "It gives the liver a rest."],
        ["doctor", "Repeat it with ALT", "The two together tell more."],
      ],
    },
  },
  na: {
    w: "A salt that controls how much water sits in and around your cells. Your nerves and muscles need it too.",
    l: "Salt in dal. Too little water, and it gets too strong.",
    src: "sodium-blood-test",
    high: {
      f: [
        ["glass", "Strong thirst", "Your body is asking for water"],
        ["brain", "Confusion or sleepiness", "This needs urgent care"],
        ["muscle", "Muscle twitching", "When levels are far out"],
      ],
      n: "High sodium is often about too little water, not too much salt in food. Far out of range, it can be dangerous.",
      y: ["Dehydration", "Loose motions or fever", "Water tablets", "Kidney or hormone conditions"],
    },
    low: {
      f: [
        ["battery", "Weak or tired", "Nerves and muscles slow down"],
        ["brain", "Confusion", "This needs urgent care"],
      ],
      n: "Far out of range, it can be dangerous.",
      y: ["Vomiting or loose motions", "Water tablets and some other medicines", "Heart, liver or kidney conditions"],
    },
  },
  k: {
    w: "A mineral that keeps your heartbeat and muscles steady.",
    l: "The battery charge for your muscles.",
    src: "potassium-blood-test",
    high: {
      f: [
        ["heart", "Uneven heartbeat", "Get help straight away"],
        ["muscle", "Weak muscles", "When it is far out"],
      ],
      n: "High potassium can affect the heart, so repeat it quickly.",
      y: ["Kidney conditions", "Some blood pressure medicines", "How the sample was handled"],
    },
    low: {
      f: [
        ["muscle", "Cramps or weakness", "Muscles need potassium"],
        ["heart", "Uneven heartbeat", "Get help straight away"],
      ],
      n: "Low potassium can affect the heart too.",
      y: ["Vomiting or loose motions", "Water tablets"],
    },
  },
  cl: {
    w: "A salt that works with sodium to keep water and acid in balance.",
    l: "Sodium's partner. They usually move together.",
    src: "chloride-blood-test",
    low: {
      f: [["smile", "Usually nothing by itself", "Look at sodium first"]],
      n: "It is read with sodium and potassium.",
      y: ["Vomiting", "Water tablets"],
    },
    high: {
      f: [["glass", "Thirst", "Often from dehydration"]],
      n: "It is read with sodium and potassium.",
      y: ["Dehydration", "Kidney conditions"],
    },
  },
  ca: {
    w: "The mineral your bones are made of. Your muscles, nerves and heart use it too.",
    l: "Bricks for bones, and a spark for muscles.",
    src: "calcium-blood-test",
    low: {
      f: [
        ["muscle", "Cramps or tingling", "Around the mouth, hands or feet"],
        ["smile", "Often nothing", "When only a little low"],
      ],
      n: "Calcium rides on albumin. When albumin is low, calcium looks low too, so doctors correct for it.",
      y: ["Low albumin", "Low vitamin D", "Kidney or hormone conditions"],
    },
    high: {
      f: [
        ["glass", "Thirst, constipation", "Calcium slows the gut"],
        ["battery", "Tiredness", "It can have many causes"],
      ],
      n: "It should be repeated, and a doctor should look for the reason.",
      y: ["Too much vitamin D or calcium", "An overactive parathyroid gland"],
      d: [
        ["none", "Pause calcium and vitamin D", "Until your doctor has seen this."],
        ["doctor", "See a doctor", "Ask about a repeat and a parathyroid test."],
      ],
    },
  },
  phos: {
    w: "A mineral that works with calcium to build bones.",
    l: "Calcium's partner on a seesaw. When one goes up, the other can go down.",
    src: "phosphate-in-blood-test",
    high: {
      f: [
        ["smile", "Usually nothing by itself", "You may feel the low calcium instead"],
        ["muscle", "Cramps or itching", "When calcium is low too"],
      ],
      n: "Kidneys clear phosphorus, so a doctor will look at them first.",
      y: ["Kidney conditions", "A hormone imbalance", "How the sample was handled"],
    },
    low: {
      f: [["muscle", "Weak muscles", "When it is very low"]],
      n: "Mild changes often cause nothing.",
      y: ["Low vitamin D", "Poor nutrition", "Some acidity medicines"],
      d: DRC,
    },
  },
  t4: {
    w: "The main hormone from your thyroid, a small gland in your neck. It sets how fast your body uses energy.",
    l: "The regulator on a fan. Low means everything runs slowly.",
    src: "thyroxine-t4-test",
    low: {
      f: [
        ["battery", "Tired and slow", "Your body saves energy"],
        ["weight", "Weight gain, feeling cold", "Things slow down"],
        ["hair", "Dry skin, thinning hair", "Common when it is truly low"],
      ],
      n: "Total T4 can also look low when blood proteins are low. TSH and free T4 settle the question.",
      y: ["An underactive thyroid", "Low protein in blood", "Severe illness", "Some medicines"],
    },
    high: {
      f: [
        ["heart", "Fast heartbeat", "Everything runs quickly"],
        ["weight", "Losing weight", "Even when eating well"],
      ],
      n: "A doctor will read it together with TSH.",
      y: ["An overactive thyroid", "Thyroid tablets", "Pregnancy or hormone pills"],
      d: [["doctor", "See a doctor", "Ask for free T4 and TSH together."]],
    },
  },
  tsh: {
    w: "A signal from your brain that tells the thyroid to work.",
    l: "A boss calling a worker. The louder the call, the less work is getting done.",
    src: "tsh-thyroid-stimulating-hormone-test",
    high: {
      f: [
        ["battery", "Tired and slow", "The thyroid may be underactive"],
        ["weight", "Weight gain, feeling cold", "Things slow down"],
        ["hair", "Hair fall, dry skin", "It can have other causes too"],
      ],
      n: "It can raise cholesterol and affect periods and pregnancy.",
      y: ["An underactive thyroid", "Thyroid tablets at too low a dose", "A recent illness"],
      d: [
        ["doctor", "Repeat with free T4", "One test is not enough to start treatment."],
        ["leaf", "Mention biotin", "Hair and nail tablets can disturb the test."],
      ],
    },
    low: {
      f: [
        ["heart", "Fast heartbeat", "The thyroid may be overactive"],
        ["weight", "Losing weight", "Even when eating well"],
        ["moon", "Trouble sleeping", "You may feel restless"],
      ],
      n: "It can strain the heart and bones if it stays low.",
      y: ["An overactive thyroid", "Too much thyroid medicine", "Early pregnancy"],
      d: [["doctor", "See a doctor", "Ask for free T4 and T3."]],
    },
  },
  hscrp: {
    w: "A protein your liver makes when there is irritation or infection somewhere in the body.",
    l: "A smoke alarm. It tells you there is smoke, not where the fire is.",
    src: "c-reactive-protein-crp-test",
    high: {
      f: [
        ["flame", "Fever, pain or a cough", "If an infection is behind it"],
        ["smile", "Sometimes nothing", "It can rise and fall quietly"],
      ],
      n: "It often falls again once the cause has gone.",
      y: ["A recent infection", "An injury or dental problem", "Joint or gut inflammation"],
    },
  },
  esr: {
    w: "How fast red cells sink in a tube. They sink faster when there is inflammation.",
    l: "A slow smoke alarm. It takes days to go up and weeks to come down.",
    src: "erythrocyte-sedimentation-rate-esr",
    high: {
      f: [
        ["flame", "Depends on the cause", "Fever, pain or stiffness"],
        ["smile", "Sometimes nothing", "Low haemoglobin raises it too"],
      ],
      n: "It is rarely useful alone. Your doctor reads it with CRP and your symptoms.",
      y: ["Infection or inflammation", "Low haemoglobin", "Pregnancy", "Age"],
    },
  },
  ua: {
    w: "Waste made when your body breaks down certain foods and old cells. Kidneys send it out.",
    l: "Salt crystals. Too much, and they settle in joints.",
    src: "uric-acid-test",
    high: {
      f: [
        ["smile", "Often nothing", "Many people never notice"],
        ["weight", "Sudden joint pain", "Often the big toe. This is gout"],
      ],
      n: "It can also form kidney stones.",
      y: ["Alcohol, mainly beer", "Red meat and organ meat", "Sugary drinks", "Dehydration", "Kidney conditions"],
      d: [
        ["glass", "Drink water through the day", "It helps kidneys send it out, unless a doctor limits your fluids."],
        ["none", "Go easy on beer and soft drinks", "Both can raise uric acid."],
        ["doctor", "Tell a doctor about joint pain", "High uric acid without symptoms often needs no medicine."],
      ],
    },
  },
  creat: {
    say: "kree at in een",
    w: "Waste from your muscles that healthy kidneys filter out.",
    l: "Dust in a filter. If it builds up, the filter may be slow.",
    src: "creatinine-test",
    high: {
      f: [
        ["smile", "Often nothing", "Kidneys rarely complain early"],
        ["glass", "Swelling or less urine", "When it is far out"],
      ],
      n: "Kidney changes are easiest to slow down when found early.",
      y: ["Dehydration", "A big meat meal or hard gym day", "Some painkillers", "Kidney conditions, often from sugar or blood pressure"],
    },
    low: {
      f: [["smile", "Usually nothing", "Often from less muscle"]],
      n: "It is rarely a concern.",
      y: ["Low muscle mass", "Pregnancy"],
      d: DRC,
    },
  },
  egfr: {
    w: "An estimate of how well your kidneys clean your blood.",
    l: "The speed of a water filter.",
    src: "estimated-glomerular-filtration-rate-egfr-and-gfr-tests",
    low: {
      f: [["smile", "Often nothing", "Kidneys rarely complain early"]],
      n: "It counts as a kidney problem only if it stays low for about three months.",
      y: ["Age", "Dehydration", "High blood pressure", "High blood sugar"],
    },
  },
  bcr: {
    w: "Two waste products, urea nitrogen and creatinine, compared with each other.",
    l: "It only matters when one of the two is out of range.",
    src: "bun-blood-urea-nitrogen",
    low: {
      f: [["smile", "Nothing", "You will not feel this"]],
      n: "If urea nitrogen and creatinine are both in range, a low ratio rarely means much.",
      y: ["Less protein in food", "Drinking a lot of water", "Pregnancy"],
      d: DRC,
    },
    high: {
      f: [["glass", "Thirst", "Often from dehydration"]],
      n: "It often settles when you drink enough.",
      y: ["Dehydration", "A lot of protein in food"],
      d: [["glass", "Drink water, then retest", "Unless a doctor limits your fluids."]],
    },
  },
  pdw: {
    w: "How different your platelets are from each other in size. Platelets are the tiny cells that stop bleeding.",
    l: "Plasters of mixed sizes in one box.",
    src: null,
    high: {
      f: [["smile", "Nothing", "You will not feel this"]],
      n: "If your platelet count is in range, this rarely needs action.",
      y: ["Low iron or B12", "How long the sample waited"],
      d: DRC,
    },
    low: { f: [["smile", "Nothing", "You will not feel this"]], n: "It rarely needs action.", y: ["Normal for you"], d: DRC },
  },
  mpv: {
    w: "The average size of your platelets. Platelets are the tiny cells that stop bleeding.",
    l: "How big the plasters in the box are.",
    src: "mpv-blood-test",
    high: {
      f: [["smile", "Nothing", "You will not feel this"]],
      n: "New platelets are bigger, so it can mean your body is making many of them. It is read with the platelet count.",
      y: ["New platelets being made", "How long the sample waited"],
      d: DRC,
    },
    low: {
      f: [["smile", "Nothing", "You will not feel this"]],
      n: "It is read with the platelet count.",
      y: ["Fewer new platelets being made", "Some medicines"],
      d: DRC,
    },
  },
  plt: {
    w: "Tiny cells that stick together to stop bleeding.",
    l: "The plasters in your blood.",
    src: "platelet-tests",
    low: {
      f: [
        ["drop", "Easy bruising", "Or tiny red spots on the skin"],
        ["drop", "Bleeding gums or nose", "Tell a doctor"],
      ],
      n: "With fever, get checked the same day. Dengue can lower platelets.",
      y: ["Dengue or another viral infection", "Some medicines", "Low B12 or folate", "Cells clumping in the sample"],
      d: [
        ["doctor", "See a doctor soon", "The same day if you have fever or bleeding."],
        ["none", "Avoid aspirin and ibuprofen", "Unless a doctor told you to take them."],
      ],
    },
    high: {
      f: [["smile", "Often nothing", "It can follow an infection"]],
      n: "It often settles by itself.",
      y: ["Low iron", "A recent infection"],
      d: [["doctor", "Check iron, then repeat", "Low iron is a common reason."]],
    },
  },
  wbc: {
    w: "The cells that fight infection.",
    l: "Your body's security guards.",
    src: "white-blood-count-wbc",
    high: {
      f: [
        ["flame", "Fever or pain", "If an infection is behind it"],
        ["smile", "Sometimes nothing", "Stress and smoking raise it too"],
      ],
      n: "It usually comes down as you get better.",
      y: ["Infection", "Steroid medicines", "Smoking", "Stress"],
      d: [["doctor", "Tell a doctor about any fever", "Or repeat it once you are well."]],
    },
    low: {
      f: [["flame", "Catching infections often", "Fewer guards on duty"]],
      n: "A small dip after a viral fever is common.",
      y: ["A recent viral infection", "Some medicines", "Low B12 or folate"],
      d: [["doctor", "Repeat it", "See a doctor the same day if you have fever."]],
    },
  },
  eos: {
    say: "ee oh sin oh fils",
    w: "White cells that respond to allergies and worms.",
    l: "The guards who handle allergies.",
    src: null,
    high: {
      f: [
        ["cloud", "Sneezing, wheezing, itching", "If an allergy is behind it"],
        ["smile", "Sometimes nothing", "It can come and go"],
      ],
      n: "It often settles once the cause is treated.",
      y: ["Allergy or asthma", "Worm infection", "Some medicines"],
      d: [["doctor", "Mention allergies", "And ask if a stool test is needed."]],
    },
  },
  uapp: {
    w: "How clear the urine sample looked.",
    l: "Clean water, or water with a little dust.",
    v: null,
    src: null,
    high: {
      f: [
        ["smile", "Usually nothing", "If you feel fine, it rarely matters"],
        ["flame", "Burning or needing to go often", "Tell a doctor, it may be an infection"],
      ],
      n: "Cloudiness often comes from skin cells in the sample, or from drinking too little.",
      y: ["Skin cells in the sample", "Drinking too little", "Periods", "An infection"],
    },
  },
  uepi: {
    say: "eppy thee lee al",
    w: "Skin-like cells that line the urinary tract. A few always wash into the sample.",
    l: "Dust from the bottle, not always from inside.",
    src: "epithelial-cells-in-urine",
    high: {
      f: [
        ["smile", "Usually nothing", "It is often about how the sample was taken"],
        ["flame", "Burning or needing to go often", "Tell a doctor, it may be an infection"],
      ],
      n: "With a clean sample, a high number can point to an infection or a kidney problem, so repeat it properly.",
      y: ["Not a clean, mid-stream sample", "Periods", "A urine or yeast infection"],
    },
  },
};
export const COPY = { crp: "hscrp", vldl: "tg", urea: "creat", bun: "creat", eag: "hba1c" };
export const deepOf = (m) => {
  const d = DD[m.id] || null;
  return d && (d[m.st === "low" ? "low" : "high"] ? { ...d, ...d[m.st === "low" ? "low" : "high"] } : null);
};
// The how, for each action in a story (same order as T[...].help)
export const HOW = {
  iron: [
    "Have a bowl of rajma, chana or lobia most days. Squeeze half a lemon on top, because vitamin C helps your body take in plant iron.",
    "Wait about an hour after lunch and dinner. Tea and coffee hold on to iron, so less of it gets in.",
    "Make one roti from bajra, or add a bowl of palak or methi. Cook it with tomato to help the iron along.",
    "Ask about ferritin, periods, and any bleeding. Iron tablets can help, but the dose should come from a doctor.",
  ],
  b12: [
    "Two servings a day, such as a glass of milk and a bowl of curd. Plant foods have almost none unless they are fortified.",
    "One or two a day suits most people. Keep the yolk, because that is where the B12 is.",
    "Rohu, sardine or mackerel, curried or grilled.",
    "If B12 is this low, food is often too slow. A doctor may suggest tablets or injections. Take your medicine list along.",
  ],
  vitd: [
    "A few short spells a week with arms and legs in the sun. Never long enough to burn.",
    "Look for the +F mark on milk and oil packs. It means vitamins A and D were added.",
    "Squats, stairs or light weights. Bones grow stronger when they carry load.",
    "Sachets are strong. Ask how much, how often, and when to stop.",
  ],
  sugar: [
    "Ten minutes after lunch and dinner. Muscles use up sugar while you walk.",
    "Eat sabzi and dal first, then rice or roti. Sugar rises more slowly.",
    "Keep the same bedtime most days. Short nights make the body handle sugar badly.",
    "Ask for a repeat before anyone names a disease. A cold or poor sleep can move one test.",
  ],
  lipid: [
    "Use a teaspoon for each person, for each meal. Pouring from the bottle easily doubles it.",
    "Swap samosa and chips for roasted chana, or a small handful of nuts.",
    "That is 30 minutes, five days a week. You should be able to talk, but not sing.",
    "Your target depends on age, blood pressure, sugar, smoking and family. Ask for yours.",
  ],
  liver: [
    "Go today or tomorrow. Take the whole report, not only this page.",
    "Even small amounts add work for the liver right now.",
    "Include painkillers, protein powders and herbal powders. Do not stop a prescribed medicine by yourself.",
  ],
  salts: [
    "Ask for a repeat within a day or two. One odd value can also be a lab or sample issue.",
    "Water tablets, laxatives and some blood pressure medicines can shift salts.",
  ],
  thyroid: [
    "Free T4 is not affected by blood proteins in the same way, so it clears up the doubt.",
    "Doctors often ask you to stop it for a couple of days before the test.",
  ],
  kidney: [
    "Sip water across the day. If you have heart or kidney disease, ask how much first.",
    "Tablets like ibuprofen and diclofenac can strain kidneys when used often.",
    "Avoid a heavy workout and a big meat meal the day before.",
  ],
  inflam: [
    "Think back over two weeks: fever, toothache, injury, joint pain. Tell your doctor.",
    "Repeat it a few weeks after you feel well.",
  ],
  urine: [
    "Wash, let the first part go, then collect the middle part in the cup.",
    "Wait until a few days after it ends.",
    "Burning, fever or back pain with these results may be an infection.",
  ],
  other: ["Take the list to your next visit."],
};
export const RED = {
  iron: "See a doctor the same day for chest pain, fainting, breathlessness at rest, or black stools.",
  b12: "See a doctor soon for numbness, trouble walking, or sudden memory or vision changes.",
  lipid: "Chest pain, or sudden weakness on one side, is an emergency. Call 112.",
  sugar: "Go the same day for vomiting, heavy thirst or confusion with high sugar.",
  urine: "See a doctor for fever, back pain or burning.",
  liver: "Go to a hospital now for yellow eyes with confusion, heavy sleepiness or bleeding.",
  salts: "Go to a hospital now for confusion, fits or heavy sleepiness.",
  thyroid: "Go the same day for a racing heart, or heavy sleepiness with feeling very cold.",
  inflam: "See a doctor for fever above 3 days, or severe pain.",
  kidney: "Go the same day if you pass very little urine or your face swells.",
  vitd: "See a doctor for severe cramps or a fracture after a small fall.",
  hormones: "See a doctor soon for vision changes, bad headaches, fainting or heavy weakness.",
  food: "See a doctor soon for an irregular heartbeat, or cramps that do not stop.",
  markers: "See a doctor soon for weight loss you cannot explain, bleeding, or a new lump.",
  other: "See a doctor if you feel unwell, whatever the report says.",
};

// Moving pictures: g is true for the in-range version. They show the idea, not exact amounts.
export const PIC = {
  van: (g, m) => {
    const n = 5,
      load = (i) => (m.id === "hb" ? (g ? 4 : m.st === "low" ? 2 : 4) : g ? (i % 2 ? 0 : 4) : i ? 0 : 4);
    return `<rect y="150" width="560" height="50" fill="#0a3d39"/><path d="M0 176H560" stroke="#8fd3cd88" stroke-width="4" stroke-dasharray="26 22"/>${[...Array(n)].map((_, i) => `<g class="vn" style="animation-delay:${-i * 2.2}s"><rect x="0" y="92" width="82" height="58" rx="9" fill="#cc203b"/><path d="M82 110h20l14 18v22H82z" fill="#ff8a9b"/><circle cx="24" cy="152" r="11" fill="#fff"/><circle cx="92" cy="152" r="11" fill="#fff"/>${[...Array(4)].map((_, k) => `<rect x="${9 + (k % 2) * 33}" y="${120 - (k >> 1) * 23}" width="30" height="20" rx="4" fill="${k < load(i) ? "#c9f7f0" : "none"}" stroke="#ffffff66" stroke-dasharray="${k < load(i) ? 0 : 4}"/>`).join("")}</g>`).join("")}`;
  },
  empty: (g, m) => PIC.van(g, { id: "uibc", st: "low" }),
  cells: (r, c, n) =>
    [...Array(n)]
      .map((_, i) => {
        const x = 52 + (i % 7) * 76,
          y = 58 + ((i / 7) | 0) * 84,
          z = r(i);
        return `<g class="cl" style="animation-delay:${-i * 0.37}s"><circle cx="${x}" cy="${y}" r="${z}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${z * 0.42}" fill="#00000026"/></g>`;
      })
      .join(""),
  size: (g, m) => PIC.cells(() => (g ? 28 : m.st === "low" ? 17 : 37), g ? "#e0354f" : m.st === "low" ? "#ee8b98" : "#e0354f", 14),
  pale: (g, m) => PIC.cells(() => (g ? 28 : 24), g ? "#d92b47" : m.st === "low" ? "#f2b3bc" : "#a5142d", 14),
  mix: (g) => PIC.cells((i) => (g ? 27 : [14, 33, 21, 37, 16, 28, 12][(i * 3) % 7]), "#e0354f", 14),
  count: (g, m) => PIC.cells(() => 27, "#e0354f", g ? 12 : m.st === "low" ? 7 : 14),
  pipe: (g, m) => {
    const hd = m.id === "hdl",
      n = hd ? 12 : g ? 5 : 16,
      cr = hd ? (g ? 6 : 1) : 3,
      w = g ? 8 : 34;
    return `<path d="M0 20H560V180H0z" fill="#7d1226"/><path d="M0 20H560M0 180H560" stroke="#ff8a9b" stroke-width="12"/><path d="M150 180Q280 ${180 - w * 2} 410 180z" fill="#ffc861"/>${[...Array(n)].map((_, i) => `<circle class="fl2" style="animation-delay:${-((i * 1.37) % 6)}s" cx="0" cy="${46 + ((i * 47) % 92)}" r="9" fill="#ffc861"/>`).join("")}${[...Array(cr)].map((_, i) => `<rect class="fl2" style="animation-delay:${-((i * 2.1) % 6)}s;animation-duration:4.4s" x="-10" y="${52 + ((i * 61) % 84)}" width="24" height="16" rx="6" fill="#8fd3cd"/>`).join("")}`;
  },
  sugar: (g) =>
    `<path d="M0 20H560V180H0z" fill="#7d1226"/><path d="M0 20H560M0 180H560" stroke="#ff8a9b" stroke-width="12"/>${[...Array(g ? 5 : 15)].map((_, i) => `<rect class="fl2" style="animation-delay:${-((i * 1.31) % 6)}s" x="-9" y="${42 + ((i * 43) % 104)}" width="18" height="18" rx="4" fill="#fff"/>`).join("")}`,
  nerve: (g) =>
    `<path d="M0 100H560" stroke="#ffc861" stroke-width="9"/>${[...Array(7)].map((_, i) => (g || ![1, 3, 4].includes(i) ? `<rect x="${12 + i * 79}" y="76" width="66" height="48" rx="22" fill="#8fd3cd"/>` : `<rect x="${12 + i * 79}" y="76" width="66" height="48" rx="22" fill="none" stroke="#8fd3cd88" stroke-width="2" stroke-dasharray="5 6"/>`)).join("")}<circle class="sg" cx="0" cy="100" r="13" fill="#fff" style="animation-duration:${g ? 1.5 : 4.6}s"/>${g ? "" : `<circle class="sp" cx="124" cy="60" r="5" fill="#ffc861"/><circle class="sp" cx="300" cy="146" r="5" fill="#ffc861" style="animation-delay:-.7s"/>`}`,
  yellow: (g) =>
    `<circle cx="280" cy="100" r="82" fill="${g ? "#fff" : "#ffe08a"}"/><circle cx="280" cy="100" r="36" fill="#5b3a21"/><circle cx="280" cy="100" r="16" fill="#111"/><circle cx="292" cy="88" r="7" fill="#fff"/><path d="M120 100Q280 -30 440 100Q280 230 120 100z" fill="none" stroke="#8fd3cd" stroke-width="7"/>`,
  leak: (g) =>
    `<path d="M0 50H560V130H0z" fill="#7d1226"/><path d="M0 50H560" stroke="#ff8a9b" stroke-width="10"/><path d="M0 130H560" stroke="#ff8a9b" stroke-width="10" stroke-dasharray="${g ? 0 : "38 16"}"/>${[...Array(g ? 10 : 3)].map((_, i) => `<circle class="fl2" style="animation-delay:${-((i * 1.3) % 6)}s" cx="0" cy="${72 + ((i * 29) % 40)}" r="10" fill="#8fd3cd"/>`).join("")}${g ? "" : [...Array(7)].map((_, i) => `<path class="lk2" style="animation-delay:${-(i * 0.43)}s" d="M${46 + i * 78} 142q-8 13 0 19q8-6 0-19z" fill="#bfe9ff"/>`).join("")}`,
};
export const CAP = {
  van: ["Vans are leaving with too little on board.", "Vans are leaving well loaded."],
  empty: ["Too many vans are driving around empty.", "Fewer vans need to drive empty."],
  size: ["The cells are not the usual size.", "The cells are the usual size."],
  pale: ["The cells are not filled the usual way.", "The cells are well filled."],
  mix: ["Small and large cells are mixed.", "The cells are about the same size."],
  count: ["The number of cells is not as expected.", "A healthy number of cells."],
  pipe: ["More fat is left behind in the artery.", "The artery stays clearer."],
  sugar: ["Too much sugar is waiting in the blood.", "Sugar moves on into your muscles."],
  nerve: ["The cover is patchy, so signals travel slowly.", "The cover is whole, so signals travel fast."],
  yellow: ["When bilirubin builds up, eyes can look yellow.", "The liver keeps up, so eyes stay clear."],
  leak: ["Without enough protein, water leaks out.", "Protein keeps water in the vessel."],
};
export const ASK = {
  hlratio: "What is the HDL to LDL ratio?",
  lpa: "What is lipoprotein(a)?",
  ucrr: "What is the urea ratio?",
  mg: "What is magnesium?",
  zn: "What is zinc?",
  vitc: "What is vitamin C?",
  cai: "What is calcium?",
  esra: "What is ESR?",
  rdwg: "What is RDW?",
  mentzer: "What is the Mentzer index?",
  gk: "What is the GK index?",
  rdwi: "What is RDWI?",
  ck: "What is CK?",
  ldh: "What is LDH?",
  ige: "What is total IgE?",
  dheas: "What is DHEA-S?",
  igf: "What is IGF-1?",
  pth: "What is PTH?",
  lh: "What is LH?",
  fsh: "What is FSH?",
  psa: "What is PSA?",
  cea: "What is CEA?",
  afp: "What is AFP?",
  ca199: "What is CA 19-9?",
  ca125: "What is CA 125?",
  ca153: "What is CA 15.3?",
  uoth: "What are other urine findings?",
  um0: "What does yeast in urine mean?",
  um1: "What do bacteria in urine mean?",
  um19: "What are casts?",
  um20: "What are crystals?",
  unit: "What is nitrite?",
  rbc: "What are red blood cells?",
  mcv: "What is red cell size?",
  mch: "What is MCH?",
  mchc: "What is MCHC?",
  rdw: "What is RDW?",
  iron: "What is iron in blood?",
  uibc: "What is UIBC?",
  tibc: "What is TIBC?",
  alt: "What is ALT?",
  ast: "What is AST?",
  t4: "What is T4?",
  tsh: "What is TSH?",
  hscrp: "What is hs-CRP?",
  esr: "What is ESR?",
  ldl: "What is LDL cholesterol?",
  hdl: "What is HDL cholesterol?",
  nonhdl: "What is non-HDL cholesterol?",
  tg: "What are triglycerides?",
  bcr: "What is the BUN ratio?",
  ag: "What is the A/G ratio?",
  pdw: "What is PDW?",
  mpv: "What is MPV?",
  plt: "What are platelets?",
  wbc: "What are white blood cells?",
  eos: "What are eosinophils?",
  uepi: "What are epithelial cells?",
  hba1c: "What is HbA1c?",
  egfr: "What is eGFR?",
  ca: "What is calcium?",
  b12: "What is vitamin B12?",
  vitd: "What is vitamin D?",
};
DD.rdwg = DD.rdw;
DD.esra = DD.esr;
