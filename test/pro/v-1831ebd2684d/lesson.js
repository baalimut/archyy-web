// circles/pro/lesson.js — Archyy Pro: a private lesson is a Circle for one family. It has the same pages; what they say of families, a group and places to fill is said here for one
// family (the rules do the same with their own sentences: circles.for_family in circles/db/5_family.sql). The whole sentences come first, the words after them.
// circles/tests/pro_words_test.mjs reads every sentence of the pages through this and lets nothing pass that still speaks of a group.

const EN = [
  ["The families can only meet in", "It has to be in"], ["We'll let you know when enough families have confirmed", "We'll let you know once the family has confirmed"],
  ["Withdraw from this Circle", "Withdraw from these lessons"], ["Unavailable for this Circle?", "Unavailable for this request?"],
  
  ["and the parent sees that it was corrected", "and the family sees that it was corrected"],
  ["Before families can confirm, your credentials have to be complete and verified.", "The lessons begin as soon as your credentials are complete and verified."],
  ["When enough children are interested, you set the first lesson, and each family confirms.", "The first lesson is set as soon as everything is in place."],
  ["Set the first lesson. Then each family confirms for its own children, and with enough of them the lesson goes into everyone's calendar.", "Set the first lesson. Then the family confirms, and the lesson is in both calendars."],
  ["Set the first lesson. Then each family confirms.", "Set the first lesson. Then the family confirms."],
  ["This group is running.", "These lessons are running."], ["Families are confirming", "The family is confirming"], ["Filling up", "Chosen"], ["filling up", "waiting to begin"], ["They asked for ", "The family asked for "], ["they asked for ", "the family asked for "],
  ["Different group size", "Different number of children"], ["Exclusively for your Circle", "Only your children"], ["Exclusively for this Circle", "Only these children"], ["Started this Circle", "Asked for these lessons"],
  ["The families changed their request", "The family changed its request"], ["as the families ask for it today", "as the family asks for it today"], ["for future Circles", "for future requests"],
  
  ["Take it back, and you can set another day or correct how to get in. Then everyone is asked again, also those who have said yes.", "Take it back, and you can set another day. Then the family is asked again."],
  ["Something every family has at home, and nothing that costs money: families pay one price for everything.", "Something the family has at home, and nothing that costs money: it pays one price for everything."], ["What families get", "What the family gets"], ["What will the children make or learn this month?", "What will be learned or made this month?"], ["What the children do (optional)", "What happens in it (optional)"], ["what the children will make or learn", "what will be learned or made"],
  ["families don't read", "the family doesn't read"], ["Families can read it from", "The family can read it from"],
  ["It takes a yes from the parent;", "It takes a yes from the family;"], ["A family asks for a break", "The family asks for a break"], [" If you agree, the families decide.", " If you agree, it's settled."],
  ["The families decide together, and until then", "The family is asked, and until then"], ["Free for every child", "Free"], ["I can't go on teaching this Circle", "I can't go on with these lessons"], ["You teach this group until", "You teach these lessons until"],
  ["After that this page closes for you, and the group goes on with someone new.", "After that this page closes for you."], ["The next lessons appear once the families confirm that they're continuing.", "The next lessons appear once the family confirms that it's continuing."],
  ["Private Circle", "Private lesson"], ["Only for teaching this Circle.", "Only for teaching these lessons."], ["It takes effect once every family agrees.", "It takes effect once the family agrees."],
  ["These are the terms every family agreed to. The price is the same however many children take part. A change takes effect only after every family agrees.", "These are the terms the family agreed to. A change takes effect only after the family agrees."],
  ["The price is the same however many children take part.", "It's one price for each child."], ["A family suggests", "The family suggests"], ["Until they agree the lesson stays where it is.", "Until it agrees the lesson stays where it is."],
  ["Only you and each child's own family see this.", "Only you and the family see this."], ["is in everyone's schedule", "is in both schedules"], ["has changed in everyone's schedule", "has changed in both schedules"],
  ["Each family answers for itself. Once they agree,", "Once the family agrees,"], ["Each family answers for itself. Until they agree,", "Until the family agrees,"],
  ["If it works for you, every family is asked.", "If it works for you, it's settled."], ["The families are answering now, each for itself.", "The family is answering now."], ["Every family answers for itself. Nothing changes unless everyone agrees.", "The family is asked. Nothing changes unless it agrees."],
  ["Nothing changes unless everyone agrees.", "Nothing changes unless you both agree."], ["at the hours of this Circle", "at these hours"], ["The group stays together. The families are told now,", "The family is told now,"], ["Places and price stay the same.", "The price stays the same."], ["Save and show families", "Save and show the family"], ["Group chat", "Lesson chat"], ["View Circle", "View details"],
  ["To everyone, with a notification", "To the family, with a notification"], ["Important: notify everyone", "Important: send a notification"], ["Message Circle", "Message the family"], ["Go to the Circle", "Go to these lessons"], ["The group began", "The lessons began"],
  ["the families were asked about the next", "the family was asked about the next"], ["A family joined", "The family confirmed"], ["A family left", "A child stopped"], 
  ["The families know.", "The family knows."], ["The families have", "The family has"], ["The families are", "The family is"], ["the families are", "the family is"], ["the families confirm", "the family confirms"], ["The families", "The family"], ["the families", "the family"], ["families confirm", "the family confirms"], ["Families", "The family"],
  ["future Circles", "future requests"], ["this Circle", "these lessons"],
];
const HE = [
  ["המשפחות יכולות להיפגש רק ב", "זה צריך להיות ב"], ["נעדכן כשמספיק משפחות יאשרו", "נעדכן כשהמשפחה תאשר"], ["לסגת מהקבוצה הזאת?", "לסגת מהשיעורים האלה?"], ["לסגת מהקבוצה", "לסגת מהשיעורים"],
  ["וההורה רואה שהיא תוקנה", "והמשפחה רואה שהיא תוקנה"],
  ["לפני שמשפחות יכולות לאשר, המסמכים שלך צריכים להיות מלאים ומאומתים.", "השיעורים מתחילים ברגע שהמסמכים שלך מלאים ומאומתים."], ["כשיהיו מספיק מתעניינים קובעים שיעור ראשון, וכל משפחה מאשרת.", "השיעור הראשון נקבע ברגע שהכול מוכן."],
  ["קובעים שיעור ראשון. אחר כך כל משפחה מאשרת בשביל הילדים שלה, וכשיש מספיק אישורים השיעור נכנס ליומן של כולם.", "קובעים שיעור ראשון. אחר כך המשפחה מאשרת, והשיעור נכנס לשני היומנים."], ["קובעים שיעור ראשון, ואז כל משפחה מאשרת.", "קובעים שיעור ראשון, ואז המשפחה מאשרת."],
  ["הקבוצה הזאת כבר פעילה.", "השיעורים האלה כבר פעילים."], ["מתמלאת", "נבחרת"], ["המשפחות ביקשו", "המשפחה ביקשה"], ["רק לילדים של ה־Circle שלכם", "רק לילדים שלכם"], ["רק לילדים של ה־Circle הזה", "רק לילדים האלה"],
  ["גודל קבוצה אחר", "מספר ילדים אחר"], ["פתחה את הקבוצה", "ביקשה את השיעורים"], ["פתח את הקבוצה", "ביקש את השיעורים"], ["פתחו את הקבוצה", "ביקשו את השיעורים"], ["המשפחות שינו את הבקשה", "המשפחה שינתה את הבקשה"], ["מה שהמשפחות מבקשות היום", "מה שהמשפחה מבקשת היום"], ["נחשוב עליך לקבוצות הבאות", "נחשוב עליך לבקשות הבאות"],
  ["אפשר לקחת אותו בחזרה, לקבוע יום אחר או לתקן איך נכנסים. אחר כך כולם נשאלים שוב, גם מי שכבר אישר.", "אפשר לקחת אותו בחזרה ולקבוע יום אחר. אחר כך המשפחה נשאלת שוב."],
  ["המשפחות משלמות מחיר אחד על הכול", "המשפחה משלמת מחיר אחד על הכול"], ["מה המשפחות מקבלות", "מה המשפחה מקבלת"], ["מה הילדים ייצרו או ילמדו", "מה ילמדו או ייצרו"], ["מה הילדים עושים (לא חובה)", "מה עושים בו (לא חובה)"],
  ["המשפחות לא רואות", "המשפחה לא רואה"], ["המשפחות יוכלו לקרוא", "המשפחה תוכל לקרוא"], ["זה דורש הסכמה של ההורה", "זה דורש הסכמה של המשפחה"],
  ["משפחה מבקשת הפסקה", "המשפחה מבקשת הפסקה"], [" אם זה מתאים לך, המשפחות מחליטות.", " אם זה מתאים לך, זה מוסדר."], ["המשפחות מחליטות יחד, ועד אז", "המשפחה נשאלת, ועד אז"], ["חינם לכל הילדים", "חינם"], ["אי אפשר לי להמשיך עם הקבוצה", "אי אפשר לי להמשיך עם השיעורים"],
  ["המשפחות יודעות. אחר כך העמוד הזה נסגר עבורך, והקבוצה ממשיכה עם מישהו חדש.", "המשפחה יודעת. אחר כך העמוד הזה נסגר עבורך."], ["אחרי שהמשפחות יאשרו שהן ממשיכות", "אחרי שהמשפחה תאשר שהיא ממשיכה"], ["קבוצה פרטית", "שיעור פרטי"], ["רק לצורך ההדרכה של הקבוצה.", "רק לצורך השיעורים האלה."],
  ["אחרי שכל המשפחות מסכימות", "אחרי שהמשפחה מסכימה"], ["אלה התנאים שכל משפחה הסכימה להם. המחיר זהה בכל מספר של ילדים.", "אלה התנאים שהמשפחה הסכימה להם."], ["המחיר זהה בכל מספר של ילדים.", "זה מחיר אחד לכל ילד."], ["ההצעה באה ממשפחה.", "ההצעה באה מהמשפחה."],
  ["המשפחות עונות. עד שהן מסכימות", "המשפחה עונה. עד שהיא מסכימה"], ["זה גלוי רק לך ולמשפחה של כל ילד.", "זה גלוי רק לך ולמשפחה."], ["נמצא ביומן של כולם", "נמצא בשני היומנים"], ["עודכן ביומן של כולם", "עודכן בשני היומנים"], ["כל משפחה עונה בשביל עצמה. כשהן מסכימות, השיעור נכנס ליומן של כולם.", "כשהמשפחה מסכימה, השיעור נכנס לשני היומנים."],
  ["כל משפחה עונה בשביל עצמה. עד שהן מסכימות,", "עד שהמשפחה מסכימה,"], ["ולכן המשפחות נשאלות קודם", "ולכן המשפחה נשאלת קודם"], ["אם זה מתאים לך, כל המשפחות נשאלות.", "אם זה מתאים לך, זה מוסדר."], ["המשפחות עונות עכשיו, כל אחת בשביל עצמה.", "המשפחה עונה עכשיו."],
  ["כל משפחה עונה בשביל עצמה. שום דבר לא משתנה עד שכולם מסכימים.", "המשפחה נשאלת. שום דבר לא משתנה בלי הסכמה שלה."], ["שום דבר לא משתנה עד שכולם מסכימים.", "שום דבר לא משתנה בלי הסכמה של שני הצדדים."], ["הוא פנוי בשעות של הקבוצה", "הוא פנוי בשעות האלה"], ["הקבוצה נשארת יחד. המשפחות מקבלות הודעה עכשיו,", "המשפחה מקבלת הודעה עכשיו,"],
  ["המקומות והמחיר נשארים.", "המחיר נשאר."], ["צ׳אט הקבוצה", "צ׳אט השיעורים"], ["הודעה לכולם, עם התראה", "הודעה למשפחה, עם התראה"], ["חשוב, התראה לכולם", "חשוב, עם התראה"], ["הודעה לקבוצה", "הודעה למשפחה"], ["לעמוד הקבוצה", "לעמוד השיעורים"], ["הקבוצה התחילה", "השיעורים התחילו"], ["והמשפחות נשאלו על הבא", "והמשפחה נשאלה על הבא"],
  ["משפחה הצטרפה", "המשפחה אישרה"], ["משפחה עזבה", "ילד הפסיק"], ["משפחה מציעה שינוי", "המשפחה מציעה שינוי"], ["המשפחות מאשרות", "המשפחה מאשרת"], ["המשפחות בחרו", "המשפחה בחרה"], ["המשפחות שוב מחפשות", "המשפחה שוב מחפשת"], ["המשפחות מחפשות", "המשפחה מחפשת"],
  ["המשפחות יכולות", "המשפחה יכולה"], ["המשפחות מחליטות", "המשפחה מחליטה"], ["המשפחות עונות", "המשפחה עונה"], ["המשפחות נשאלות", "המשפחה נשאלת"], ["המשפחות קיבלו", "המשפחה קיבלה"], ["למשפחות", "למשפחה"], ["מהמשפחות", "מהמשפחה"], ["המשפחות", "המשפחה"], ["לקבוצה", "לפרטים"],
];
/** A sentence that was written for a group, said for the one family of a private lesson. */
export const ofOne = (words, he) => (he ? HE : EN).reduce((s, [was, is]) => s.replaceAll(was, is), words);
