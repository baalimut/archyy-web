// circles/pro/prompts.js — what a family wants to know before it chooses, asked in the terms of the activity itself. The examples show how short an answer can
// be; tapped, one is a start to change, never an answer by itself.

const G = {
  making: ["model-aircraft", "model-building", "robotics", "drones", "3d-printing", "electronics", "engineering", "lego", "woodworking", "science", "technology", "coding", "ceramics", "art", "comics", "sewing", "jewelry-making", "fashion-design", "crafts", "cooking", "baking", "gardening", "photography", "filmmaking"],
  ride: ["cycling", "horseback-riding", "horse-riding", "skateboarding", "roller-skating", "ice-skating", "figure-skating", "climbing", "parkour", "ninja", "scouting", "nature", "fishing"],
  water: ["swimming", "sailing", "surfing", "windsurfing", "kayaking", "rowing", "water-sports", "triathlon"],
  fight: ["judo", "karate", "krav-maga", "taekwondo", "jiu-jitsu", "kickboxing", "muay-thai", "boxing", "martial-arts", "capoeira", "fencing"],
  dance: ["dance", "ballet", "hip-hop-dance", "jazz-dance", "modern-dance", "latin-dance", "acro-dance", "breakdance", "gaga", "zumba", "rhythmic-gymnastics", "gymnastics", "acrobatics", "circus", "cheerleading", "trampoline"],
  music: ["music", "piano", "guitar", "violin", "drums", "flute", "clarinet", "trumpet", "oboe", "singing", "string-instrument", "wind-instrument"],
  stage: ["theater", "drama", "magic", "storytelling", "creative-writing", "social-skills"],
  mind: ["chess", "thinking-games", "board-games", "math", "english", "foreign-language", "hebrew-literacy", "tutoring", "school-readiness", "financial-literacy", "entrepreneurship", "judaism", "tabletop-rpg", "trading-card-game"],
  animals: ["animals", "dog-training"],
};
const E = {                                                     // [what a month is for, how they teach, what the price includes, what the children bring]
  making: [["Build a project of their own", "בונים פרויקט משלהם"], ["I show one step, everyone tries it, then we go on to the next.", "אני מראה שלב אחד, כולם מנסים, ואז ממשיכים לשלב הבא."], ["The studio, the tools and all project materials", "הסטודיו, הכלים וכל החומרים לפרויקט"], ["A small box with their name on it", "קופסה קטנה עם השם שלהם"]],
  ride: [["Ride a short route together", "רוכבים יחד במסלול קצר"], ["There are two ways around every obstacle, so each child chooses.", "לכל מכשול יש שתי דרכים, וכל ילד בוחר."], ["The site, all equipment and safety gear", "המקום, כל הציוד וציוד הבטיחות"], ["Closed shoes and a water bottle", "נעליים סגורות ובקבוק מים"]],
  water: [["Swim a full length", "שוחים בריכה שלמה"], ["Small steps, always within reach.", "צעדים קטנים, תמיד קרוב אליי."], ["The pool or the beach, all equipment and a lifeguard", "הבריכה או החוף, כל הציוד ומציל"], ["A swimsuit and a towel", "בגד ים ומגבת"]],
  fight: [["Three basic techniques", "שלוש טכניקות בסיס"], ["Short drills, plenty of games, and nobody sits out.", "תרגילים קצרים, הרבה משחק, ואף אחד לא יושב בצד."], ["The hall, mats and all equipment", "האולם, המזרנים וכל הציוד"], ["Comfortable clothes and a water bottle", "בגדים נוחים ובקבוק מים"]],
  dance: [["A short dance to show the family", "ריקוד קצר שמראים למשפחה"], ["We repeat each move together until everyone feels sure of it.", "חוזרים יחד על כל תנועה עד שכולם מרגישים בטוחים."], ["The studio, music and all equipment", "הסטודיו, המוזיקה וכל הציוד"], ["Comfortable clothes and a water bottle", "בגדים נוחים ובקבוק מים"]],
  music: [["Play a first song", "מנגנים שיר ראשון"], ["A few minutes with each child in every lesson.", "כמה דקות עם כל ילד בכל שיעור."], ["The room, instruments for the lesson and sheet music", "החדר, כלי נגינה לשיעור ותווים"], ["Their own instrument, if they have one", "כלי הנגינה שלהם, אם יש"]],
  stage: [["Write and perform a short scene", "כותבים ומציגים סצנה קצרה"], ["Shy children start with a small part, next to a friend.", "ילדים ביישנים מתחילים בתפקיד קטן, לצד חבר."], ["The room, costumes and props", "החדר, התלבושות והאביזרים"], ["Comfortable clothes", "בגדים נוחים"]],
  mind: [["Play a full game and think ahead", "משחקים משחק שלם וחושבים קדימה"], ["More questions than answers, and plenty of tries.", "יותר שאלות מתשובות, והרבה ניסיונות."], ["The room and all materials", "החדר וכל החומרים"], ["A pencil case", "קלמר"]],
  animals: [["Care for one animal", "מטפלים בבעל חיים אחד"], ["Quietly, in turns, and at the animal's pace.", "בשקט, בתורות, ובקצב של בעל החיים."], ["The place, and everything the animals need", "המקום, וכל מה שבעלי החיים צריכים"], ["Clothes that can get dirty", "בגדים שאפשר ללכלך"]],
  sport: [["One new skill every week", "מיומנות חדשה בכל שבוע"], ["Everyone has a ball, and nobody waits in line.", "לכל אחד יש כדור, ואף אחד לא מחכה בתור."], ["The court, the balls and all equipment", "המגרש, הכדורים וכל הציוד"], ["Sports shoes and a water bottle", "נעלי ספורט ובקבוק מים"]],
};
export const kindOf = (key) => Object.keys(G).find((k) => G[k].includes(key)) ?? "sport";
/** An example of what a month can be for, in the terms of this activity. */
export const monthOf = (key) => E[kindOf(key)][0];
/** The same for the fields of a proposal: they stand there as an example in grey, and never as an answer. */
export const examplesOf = (key) => E[kindOf(key)];
/** The questions of the profile: its field, the question, a hint, an example, and how much has to be there before a proposal can go out. `line`: one line. */
export const questions = (key) => [
  { k: "headline", line: true, q: ["In one line", "בשורה אחת"], hint: ["A fact families can count on, up to 60 characters.", "עובדה אחת שאפשר לסמוך עליה, עד 60 תווים."], ex: ["6 years teaching small groups", "6 שנות הוראה בקבוצות קטנות"] },
  { k: "with_children", must: 20, q: ["Your experience with children", "הניסיון שלך עם ילדים"], hint: ["Which ages, for how long, and where?", "אילו גילים, כמה זמן ואיפה?"], ex: ["I've taught groups of children aged 7–12 for six years, at a community center.", "שש שנים של הדרכת קבוצות, לילדים בני 7 עד 12, במרכז קהילתי."] },
  { k: "approach", must: 15, q: ["How you teach", "איך נראה שיעור אצלך"], hint: ["What a parent would see in a lesson.", "מה הורה היה רואה בשיעור."], ex: E[kindOf(key)][1] },
  { k: "brings", q: ["Your studio and equipment", "הסטודיו והציוד שלך"], hint: ["Where you usually teach, and what's there.", "איפה מתקיימים השיעורים בדרך כלל, ומה יש שם."], ex: ["My studio has room for six children, with all the equipment.", "בסטודיו שלי יש מקום לשישה ילדים, עם כל הציוד."] },
];
