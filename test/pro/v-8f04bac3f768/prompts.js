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
const E = {                                                     // [the first lesson, over the month, how they teach]
  making: [["Every child builds something small and takes it home.", "כל ילד בונה משהו קטן ולוקח אותו הביתה."], ["By the fourth lesson each child finishes a project of their own.", "עד השיעור הרביעי כל ילד מסיים פרויקט משלו."], ["I show one step, everybody does it, then the next.", "קודם הדגמה של שלב אחד, כולם עושים, ואז השלב הבא."]],
  ride: [["Braking and balance on a closed course, one child at a time.", "בלימה ושיווי משקל במסלול סגור, ילד אחרי ילד."], ["A short route together at the end of the month.", "בסוף החודש יוצאים יחד למסלול קצר."], ["Two ways around every obstacle, so nobody is pushed.", "לכל מכשול שתי דרכים, ואף אחד לא נלחץ."]],
  water: [["Safety first: what each child can do in the water.", "קודם בטיחות: מה כל ילד יודע לעשות במים."], ["One skill a week, and a longer stretch at the end.", "מיומנות אחת בשבוע, ובסוף קטע ארוך יותר."], ["Small steps, always within reach of me.", "צעדים קטנים, תמיד קרוב אליי."]],
  fight: [["Falling safely, then a first technique in pairs.", "נפילה בטוחה, ואז תרגיל ראשון בזוגות."], ["Three basic techniques and the rules of respect.", "שלוש טכניקות בסיס וכללי הכבוד."], ["Short drills, a lot of games, nobody sits out.", "תרגילים קצרים, הרבה משחק, ואף אחד לא יושב בצד."]],
  dance: [["Warm-up, two moves and a short dance to music they know.", "חימום, שתי תנועות וריקוד קצר למוזיקה שהם מכירים."], ["One short dance, shown to the parents at the end of the month.", "ריקוד קצר אחד, שמראים להורים בסוף החודש."], ["I count, I show, and we repeat together until it sits.", "סופרים, מדגימים וחוזרים יחד עד שזה יושב."]],
  music: [["Every child plays a first tune.", "כל ילד מנגן מנגינה ראשונה."], ["Two songs that they can play at home.", "שני שירים שאפשר לנגן בבית."], ["A few minutes with each child in every lesson.", "כמה דקות עם כל ילד בכל שיעור."]],
  stage: [["Games in which everybody says something on stage.", "משחקים שבהם כל אחד אומר משהו על הבמה."], ["A short scene that they write and play.", "סצנה קצרה שהם כותבים ומשחקים."], ["Shy children begin in a small part, together with a friend.", "ילדים ביישנים מתחילים בתפקיד קטן, עם חבר."]],
  mind: [["A game that shows me what each child knows already.", "משחק שמראה לי מה כל ילד כבר יודע."], ["One idea a week, and a small tournament at the end.", "רעיון אחד בשבוע, וטורניר קטן בסוף."], ["Questions rather than answers, and a lot of trying.", "יותר שאלות מתשובות, והרבה ניסיונות."]],
  animals: [["How to come close to an animal, and what it tells us.", "איך מתקרבים לבעל חיים, ומה הוא מספר לנו."], ["Every child cares for one animal for a month.", "כל ילד מטפל בבעל חיים אחד במשך חודש."], ["Quietly, in turns, and the animal decides the pace.", "בשקט, בתורות, ובעל החיים קובע את הקצב."]],
  sport: [["Warm-up, stations in threes, and a short game.", "חימום, תחנות בשלשות ומשחק קצר."], ["One skill a week, and a small match at the end of the month.", "מיומנות אחת בשבוע, ומשחק קטן בסוף החודש."], ["Everybody has a ball, nobody waits in line.", "לכל אחד יש כדור, ואף אחד לא מחכה בתור."]],
};
export const kindOf = (key) => Object.keys(G).find((k) => G[k].includes(key)) ?? "sport";
/** The questions of the profile: its field, the question, a hint, an example, and how much has to be there before an offer can go out. */
export const questions = (key) => {
  const [first, month, way] = E[kindOf(key)];
  return [
    { k: "with_children", must: 20, q: ["Your experience with children", "הניסיון שלך עם ילדים"], hint: ["Which ages, for how long, and where?", "אילו גילים, כמה זמן ואיפה?"], ex: ["Six years with groups of children aged seven to twelve, at a community centre.", "שש שנים עם קבוצות של ילדים בני שבע עד שתים עשרה, במתנ״ס."] },
    { k: "first_lesson", must: 15, q: ["What do the children do in the first lesson?", "מה הילדים עושים בשיעור הראשון?"], hint: ["One or two sentences.", "משפט או שניים."], ex: first },
    { k: "over_the_month", must: 15, q: ["What can they do after a month?", "מה הם ידעו לעשות אחרי חודש?"], hint: ["A project, a skill, a small event.", "פרויקט, מיומנות או אירוע קטן."], ex: month },
    { k: "approach", q: ["How do you teach?", "איך נראה שיעור אצלך?"], hint: ["What a parent would see.", "מה שהורה היה רואה."], ex: way },
    { k: "brings", q: ["What do you bring, and what is included?", "מה מביאים ומה כלול?"], hint: ["Equipment, materials, a place you know.", "ציוד, חומרים או מקום מוכר."], ex: ["All the equipment. Materials are part of the monthly price.", "את כל הציוד. החומרים כלולים במחיר החודשי."] },
  ];
};
