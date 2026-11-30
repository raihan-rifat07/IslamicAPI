"use strict";

const DUAS = [
  {
    id: "waking-up",
    category: "Daily",
    title: "Upon Waking Up",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
    transliteration: "Alhamdu lillahil-lathee ahyana ba'da ma amatana wa-ilayhin-nushoor",
    translation: "All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.",
    reference: "Sahih al-Bukhari 6312",
  },
  {
    id: "before-sleeping",
    category: "Daily",
    title: "Before Sleeping",
    arabic: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
    transliteration: "Bismika Allahumma amootu wa-ahya",
    translation: "In Your name, O Allah, I die and I live.",
    reference: "Sahih al-Bukhari 6324",
  },
  {
    id: "before-eating",
    category: "Eating & Drinking",
    title: "Before Eating",
    arabic: "بِسْمِ اللَّهِ",
    transliteration: "Bismillah",
    translation: "In the name of Allah.",
    reference: "Sunan Abu Dawud 3767",
  },
  {
    id: "after-eating",
    category: "Eating & Drinking",
    title: "After Eating",
    arabic: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
    transliteration: "Alhamdu lillahil-lathee at'amanee hatha wa-razaqaneehi min ghayri hawlin minnee wa-la quwwah",
    translation: "Praise is to Allah who fed me this and provided it for me without any might or power on my part.",
    reference: "Sunan Abu Dawud 4023",
  },
  {
    id: "breaking-fast",
    category: "Fasting",
    title: "When Breaking the Fast",
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    transliteration: "Thahaba adh-dhama'u wabtallatil-'urooqu wa-thabatal-ajru in sha Allah",
    translation: "The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.",
    reference: "Sunan Abu Dawud 2357",
  },
  {
    id: "entering-home",
    category: "Home",
    title: "Entering the Home",
    arabic: "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا",
    transliteration: "Bismillahi walajna, wa bismillahi kharajna, wa 'ala Rabbina tawakkalna",
    translation: "In the name of Allah we enter, in the name of Allah we leave, and upon our Lord we depend.",
    reference: "Sunan Abu Dawud 5096",
  },
  {
    id: "leaving-home",
    category: "Home",
    title: "Leaving the Home",
    arabic: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
    transliteration: "Bismillahi tawakkaltu 'alallahi wa la hawla wa la quwwata illa billah",
    translation: "In the name of Allah, I place my trust in Allah, and there is no might nor power except with Allah.",
    reference: "Sunan Abu Dawud 5095",
  },
  {
    id: "entering-masjid",
    category: "Mosque",
    title: "Entering the Masjid",
    arabic: "اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
    transliteration: "Allahumma-ftah lee abwaba rahmatik",
    translation: "O Allah, open the gates of Your mercy for me.",
    reference: "Sahih Muslim 713",
  },
  {
    id: "leaving-masjid",
    category: "Mosque",
    title: "Leaving the Masjid",
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
    transliteration: "Allahumma innee as'aluka min fadlik",
    translation: "O Allah, I ask You from Your bounty.",
    reference: "Sahih Muslim 713",
  },
  {
    id: "travel",
    category: "Travel",
    title: "When Setting Out on a Journey",
    arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    transliteration: "Subhanal-lathee sakhkhara lana hatha wa-ma kunna lahu muqrineen wa-inna ila Rabbina lamunqaliboon",
    translation: "Glory to Him who has subjected this to us, and we could never have it (by our efforts). And to our Lord we shall surely return.",
    reference: "Sahih Muslim 1342",
  },
  {
    id: "protection-anxiety",
    category: "Protection",
    title: "For Anxiety and Grief",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
    transliteration: "Allahumma inni a'oothu bika minal-hammi wal-hazan, wal-'ajzi wal-kasal, wal-bukhli wal-jubn, wa dala'id-dayni wa ghalabatir-rijal",
    translation: "O Allah, I seek refuge in You from anxiety and sorrow, weakness and laziness, miserliness and cowardice, the burden of debts and being overpowered by other men.",
    reference: "Sahih al-Bukhari 6369",
  },
  {
    id: "forgiveness",
    category: "Forgiveness",
    title: "Seeking Forgiveness",
    arabic: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ",
    transliteration: "Astaghfirullah al-'Adheem allathee la ilaha illa Huwal-Hayyul-Qayyoomu wa-atoobu ilayh",
    translation: "I seek the forgiveness of Allah the Mighty, whom there is none worthy of worship except Him, the Living, the Sustainer, and I turn to Him in repentance.",
    reference: "Sunan Abu Dawud 1517",
  },
  {
    id: "rain",
    category: "Weather",
    title: "When It Rains",
    arabic: "اللَّهُمَّ صَيِّبًا نَافِعًا",
    transliteration: "Allahumma sayyiban nafi'a",
    translation: "O Allah, (bring) beneficial rain clouds.",
    reference: "Sahih al-Bukhari 1032",
  },
  {
    id: "for-parents",
    category: "Family",
    title: "For One's Parents",
    arabic: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    transliteration: "Rabbi-rhamhuma kama rabbayanee sagheera",
    translation: "My Lord, have mercy upon them as they brought me up when I was small.",
    reference: "Quran 17:24",
  },
  {
    id: "istikhara-intent",
    category: "Guidance",
    title: "Relief from Difficulty (brief)",
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ",
    transliteration: "La ilaha illallahul-'Adheemul-Haleem, la ilaha illallahu Rabbul-'Arshil-'Adheem",
    translation: "There is no god but Allah, the Mighty, the Forbearing. There is no god but Allah, Lord of the Magnificent Throne.",
    reference: "Sahih al-Bukhari 6345",
  },
  {
    id: "entering-toilet",
    category: "Home",
    title: "Entering the Toilet",
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ",
    transliteration: "Allahumma inni a'oothu bika minal-khubthi wal-khaba'ith",
    translation: "O Allah, I seek refuge in You from male and female devils.",
    reference: "Sahih al-Bukhari 142",
  },
  {
    id: "after-wudu",
    category: "Prayer",
    title: "After Wudu",
    arabic: "أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    transliteration: "Ash-hadu an la ilaha illallahu wahdahu la sharika lahu, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh",
    translation: "I bear witness that none has the right to be worshipped except Allah, alone, without partner, and I bear witness that Muhammad is His slave and Messenger.",
    reference: "Sahih Muslim 234",
  },
  {
    id: "knowledge",
    category: "Guidance",
    title: "Seeking Knowledge",
    arabic: "رَبِّ زِدْنِي عِلْمًا",
    transliteration: "Rabbi zidni 'ilma",
    translation: "My Lord, increase me in knowledge.",
    reference: "Quran 20:114",
  },
  {
    id: "when-sick",
    category: "Protection",
    title: "When Sick",
    arabic: "أَذْهِبِ الْبَأْسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا",
    transliteration: "Adhhib al-ba'sa Rabban-nas, ishfi wa antash-Shafi, la shifa'a illa shifa'uk, shifa'an la yughadiru saqama",
    translation: "Remove the harm, Lord of mankind, and heal, for You are the Healer. There is no healing except Your healing, a healing that leaves no illness behind.",
    reference: "Sahih al-Bukhari 5743",
  },
  {
    id: "after-sneezing",
    category: "Daily",
    title: "After Sneezing",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillah",
    translation: "All praise is for Allah.",
    reference: "Sahih al-Bukhari 6224",
  },
  {
    id: "when-angry",
    category: "Protection",
    title: "When Angry",
    arabic: "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ",
    transliteration: "A'udhu billahi minash-shaytanir-rajim",
    translation: "I seek refuge in Allah from the accursed devil.",
    reference: "Sahih al-Bukhari 6115",
  },
  {
    id: "ayat-al-kursi",
    category: "Daily",
    title: "Ayat al-Kursi (before sleep)",
    arabic: "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    transliteration: "Allahu la ilaha illa Huwal-Hayyul-Qayyoom, la ta'khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard, man dhal-ladhi yashfa'u 'indahu illa bi-idhnih, ya'lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi-shay'in min 'ilmihi illa bima sha', wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifdhuhuma, wa Huwal-'Aliyyul-'Adheem",
    translation: "Allah — there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth...",
    reference: "Quran 2:255 · Sahih al-Bukhari 2311",
  },
];

const CATEGORIES = [...new Set(DUAS.map((d) => d.category))];

function byCategory(category) {
  const key = category.toLowerCase();
  return DUAS.filter((d) => d.category.toLowerCase() === key);
}

function byId(id) {
  return DUAS.find((d) => d.id === id) || null;
}

function random() {
  return DUAS[Math.floor(Math.random() * DUAS.length)];
}

module.exports = { DUAS, CATEGORIES, byCategory, byId, random };
