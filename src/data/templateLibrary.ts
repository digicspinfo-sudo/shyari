import { CategoryId, FrameStyleId, LanguageId, TemplateItem } from '../types';

type CatKey = Exclude<CategoryId, 'all'>;
type LangKey = Exclude<LanguageId, 'all'>;

interface LangVerseBank {
  kickers: string[];
  attributions: string[];
  openings: string[];
  closings: string[];
  titles: string[];
}

type CategoryBank = Record<LangKey, LangVerseBank>;

const BG_POOL_BY_CAT: Record<CatKey, string[]> = {
  'good-morning': ['img-good-morning', 'grad-saffron-dawn', 'grad-paper-ivory', 'grad-rose-mist', 'grad-teal-horizon', 'img-motivation-horizon'],
  devotion: ['img-devotion-temple', 'grad-saffron-dawn', 'grad-burgundy-velvet', 'grad-ink-midnight', 'grad-amber-ember', 'img-festival-diwali'],
  festivals: ['img-festival-diwali', 'grad-burgundy-velvet', 'grad-amber-ember', 'grad-royal-plum', 'img-shayari-night', 'grad-saffron-dawn'],
  motivation: ['img-motivation-horizon', 'grad-ink-midnight', 'grad-slate-steel', 'grad-paper-ivory', 'grad-emerald-dusk', 'grad-teal-horizon'],
  'good-night': ['img-shayari-night', 'grad-ink-midnight', 'grad-midnight-indigo', 'grad-royal-plum', 'img-motivation-horizon', 'grad-slate-steel'],
  birthday: ['grad-royal-plum', 'grad-burgundy-velvet', 'grad-rose-mist', 'img-festival-diwali', 'grad-amber-ember', 'grad-paper-ivory'],
  shayari: ['img-shayari-night', 'grad-burgundy-velvet', 'grad-ink-midnight', 'grad-royal-plum', 'grad-emerald-dusk', 'grad-midnight-indigo', 'grad-paper-ivory'],
  astrology: ['grad-midnight-indigo', 'img-shayari-night', 'grad-royal-plum', 'grad-ink-midnight', 'grad-slate-steel', 'img-devotion-temple'],
  anniversary: ['grad-burgundy-velvet', 'grad-rose-mist', 'grad-royal-plum', 'img-shayari-night', 'grad-amber-ember', 'grad-paper-ivory'],
  business: ['grad-ink-midnight', 'grad-paper-ivory', 'grad-slate-steel', 'img-festival-diwali', 'grad-emerald-dusk', 'grad-amber-ember'],
  'todays-special': ['grad-paper-ivory', 'img-good-morning', 'grad-saffron-dawn', 'grad-teal-horizon', 'img-motivation-horizon', 'grad-emerald-dusk'],
  'national-days': ['img-good-morning', 'grad-saffron-dawn', 'grad-emerald-dusk', 'grad-slate-steel', 'grad-ink-midnight', 'grad-paper-ivory'],
};

const BG_ACCENT: Record<string, string> = {
  'img-shayari-night': '#E0BA6F',
  'img-good-morning': '#F0CA7A',
  'img-festival-diwali': '#E8B85C',
  'img-devotion-temple': '#E5BF78',
  'img-motivation-horizon': '#E6C6A8',
  'grad-ink-midnight': '#E0BA6F',
  'grad-burgundy-velvet': '#E8C082',
  'grad-emerald-dusk': '#E0BA6F',
  'grad-royal-plum': '#E5B1C0',
  'grad-paper-ivory': '#9E7328',
  'grad-saffron-dawn': '#F6D38A',
  'grad-midnight-indigo': '#D9B978',
  'grad-rose-mist': '#F2C5CF',
  'grad-teal-horizon': '#DFC48A',
  'grad-amber-ember': '#F4CA74',
  'grad-slate-steel': '#E0BA6F',
};

const FRAMES: FrameStyleId[] = [
  'portrait-badge',
  'editorial-bar',
  'gallery-card',
  'minimal-sign',
];

const VERSE_BANKS: Record<CatKey, CategoryBank> = {
  'good-morning': {
    hindi: {
      kickers: ['सुप्रभात', 'शुभ सवेरा', 'मंगल प्रभात', 'प्रातः वंदन', 'नयी सुबह'],
      attributions: ['शुभ दिन की शुभकामना', 'प्रभात संदेश', 'सद्भावना सहित', 'सुबह का नमस्कार'],
      titles: ['सुप्रभात संदेश', 'मंगल सवेरा', 'नयी किरण', 'प्रातः शुभकामना', 'खुशियों की सुबह', 'सवेरे की रोशनी'],
      openings: [
        'हर नई सुबह एक नया अवसर लाती है,\nमन में विश्वास और चेहरे पर मुस्कान रखिए,',
        'सूरज की पहली किरण आपके जीवन में,\nनई ऊर्जा, सुख और शांति का संचार करे,',
        'बीते कल की चिंता आज के सवेरे में मत लाइए,\nहर नया दिन अपनी नई उम्मीद लेकर आता है,',
        'फूलों की खुशबू और पक्षियों की चहचहाहट के साथ,\nईश्वर करे आपका यह दिन बेहद खूबसूरत हो,',
        'सुबह की ताजी हवा आपके मन को शीतलता दे,\nऔर हर कदम पर आपको अपनों का साथ मिले,',
        'उठिए, मुस्कुराइए और अपने सपनों की ओर बढ़िए,\nसफलता उन्हीं को मिलती है जो शुरुआत करते हैं,',
        'सवेरा सिर्फ रोशनी नहीं, एक नई शुरुआत है,\nअच्छे विचारों के साथ आज का दिन शुरू कीजिए,',
        'ताजगी भरी सुबह और अपनों का प्यार हो,\nआपका पूरा दिन खुशियों से सराबोर हो,',
        'धूप की तरह चमकता रहे आपका हर काम,\nऔर शांत रहे हमेशा आपका पावन मन,',
        'एक प्यारी मुस्कान ही दिन की सबसे अच्छी शुरुआत है,\nइसे आज भी अपने साथ जरूर रखिए,',
      ],
      closings: [
        'आपका आज का दिन मंगलमय हो।',
        'ईश्वर आपकी हर मनोकामना पूरी करे।',
        'सदैव स्वस्थ, प्रसन्न और शांत रहें।',
        'आज हर कदम पर सफलता आपका स्वागत करे।',
        'शुभकामनाओं सहित आपका दिन शुभ हो।',
        'हर पल में सकारात्मकता और सुख बना रहे।',
        'आज का हर क्षण आपके लिए यादगार बने।',
        'आप और आपका परिवार सदा खुशहाल रहे।',
      ],
    },
    english: {
      kickers: ['Good Morning', 'Morning Blessing', 'New Dawn', 'Fresh Start', 'Daily Morning'],
      attributions: ['Morning Wish', 'Warm Regards', 'Daily Blessing', 'With Positivity'],
      titles: ['Golden Morning', 'Peaceful Dawn', 'Morning Light', 'Fresh Horizon', 'Quiet Start', 'Bright Day'],
      openings: [
        'May this quiet morning bring you gentle clarity,\nsteady energy for the hours ahead,',
        'Wake up with gratitude in your heart,\nand calm confidence in every step you take,',
        'Yesterday has passed into memory;\nthis sunrise offers a clean page filled with promise,',
        'Like warm sunlight drifting across still hills,\nmay peace settle softly over your home today,',
        'Begin the morning slowly with kind thoughts,\na grateful breath, and an open mind,',
        'Every sunrise is a gentle reminder\nthat new strength arrives right when you need it,',
        'Leave hurried worries behind for a moment\nand welcome the quiet grace of this morning,',
        'May today reward your quiet patience\nwith meaningful progress and honest laughter,',
        'A calm morning sets the rhythm for a good day;\ntake your first step with joy and purpose,',
        'Warm rays, clear skies, and peaceful thoughts\nare my wishes for you as the day begins,',
      ],
      closings: [
        'Have a calm and fulfilling day ahead.',
        'Wishing you good health and quiet joy today.',
        'May kindness meet you at every turn today.',
        'Step into today knowing you are capable.',
        'May your home stay bright and peaceful all day.',
        'Wishing you clarity, warmth, and steady grace.',
        'Make room for one small joy before noon.',
        'May everything good find its way to you today.',
      ],
    },
    hinglish: {
      kickers: ['Suprabhat', 'Good Morning', 'Nayi Subah', 'Subah Ki Dua'],
      attributions: ['Dil Se Shubhkaamna', 'Morning Note', 'Shubh Din'],
      titles: ['Nayi Subah', 'Subah Ki Kiran', 'Pyari Morning', 'Sukoon Bhari Subah'],
      openings: [
        'Har nayi subah ek naya umeed ka tohfa hai,\nMuskaan ke saath iska swagat kijiye,',
        'Suraj ki pehli kiran aapke ghar aaye,\nKhushiyan aur sukoon hamesha saath laaye,',
        'Kal ki thakaan ko peeche chhod kar,\nAaj ek nayi shuruat poore vishwas se kijiye,',
        'Chai ki khushboo aur thandi hawa ke saath,\nAapka aaj ka din bemisaal guzre,',
        'Subah uthkar sabse pehle shukriya kahiye,\nKyunki achhe din achhi soch se shuru hote hain,',
        'Dil mein shanti aur chehre par noor ho,\nAaj ki subah har tension se door ho,',
      ],
      closings: [
        'Aapka aaj ka din shubh aur sukoon bhara ho.',
        'Har kaam mein aapko khoob kamyabi mile.',
        'Aap aur aapka parivaar hamesha khush rahe.',
        'Haste rahiye aur sabko khush rakhiye.',
      ],
    },
  },

  devotion: {
    hindi: {
      kickers: ['भक्ति संदेश', 'महादेव कृपा', 'हनुमान वंदना', 'ईश्वर स्मरण', 'प्रातः भक्ति'],
      attributions: ['शुभ भक्ति विचार', 'आशीर्वाद सहित', 'श्रद्धा और विश्वास', 'भक्ति संग्रह'],
      titles: ['प्रभु की कृपा', 'महादेव संदेश', 'पावन प्रातः', 'सच्ची श्रद्धा', 'भक्ति भाव', 'मंगल प्रार्थना'],
      openings: [
        'मन में सच्ची श्रद्धा और वाणी में मधुरता हो,\nजहाँ विश्वास होता है वहाँ ईश्वर का वास होता है,',
        'सिर पर प्रभु का हाथ और दिल में शांति हो,\nहर कठिन रास्ता अपने आप आसान हो जाता है,',
        'हे प्रभु, सबको सद्बुद्धि, अच्छा स्वास्थ्य और सुकून दें,\nहर घर में धर्म, प्रेम और उजियारा बना रहे,',
        'जब कोई रास्ता नजर न आए तब धैर्य रखिए,\nईश्वर की योजना हमेशा हमारी सोच से बेहतर होती है,',
        'सुबह उठकर प्रभु का नाम लेने से मन शुद्ध होता है,\nऔर पूरा दिन सकारात्मक ऊर्जा से भर जाता है,',
        'न कोई चिंता रहे, न कोई भय सताए,\nजब महादेव की छाया सदा आपके साथ हो,',
        'सेवा, करुणा और सच्चाई ही सबसे बड़ी पूजा है,\nजो दूसरों के दुख बांटे वही ईश्वर के करीब है,',
        'धूप-दीप की सुगंध की तरह आपका जीवन महके,\nसदा आपके जीवन पर प्रभु की असीम कृपा बनी रहे,',
        'प्रार्थना में इतनी शक्ति होती है कि वह\nटूटे हुए मन को फिर से शांत और मजबूत बना देती है,',
        'जो मिला है उसका धन्यवाद कीजिए,\nसंतोष ही सबसे बड़ा दैवीय वरदान है,',
      ],
      closings: [
        'हर हर महादेव — आपका दिन मंगलमय हो।',
        'ईश्वर का आशीर्वाद सदा आपके साथ रहे।',
        'जय श्री राम — सबके जीवन में सुख आए।',
        'आपका परिवार सदा सुरक्षित और खुशहाल रहे।',
        'प्रभु की अनुकंपा से सभी कार्य सिद्ध हों।',
        'ओम नमः शिवाय — मन शांत और प्रसन्न रहे।',
        'सच्चे हृदय की हर प्रार्थना अवश्य स्वीकार हो।',
        'राधे राधे — जीवन में आनंद बना रहे।',
      ],
    },
    english: {
      kickers: ['Morning Prayer', 'Spiritual Note', 'Faith & Peace', 'Divine Grace', 'Sacred Thought'],
      attributions: ['With Blessings', 'Daily Prayer', 'Peace & Faith', 'Spiritual Reflection'],
      titles: ['Quiet Faith', 'Grace & Stillness', 'Sacred Morning', 'Path of Peace', 'Daily Blessing'],
      openings: [
        'Where faith is steady and the heart is humble,\neven quiet steps lead toward lasting peace,',
        'May divine grace shelter your family today,\nguiding every decision with calm wisdom,',
        'Offer gratitude before asking for more;\na thankful spirit invites quiet abundance,',
        'In moments when the road feels uncertain,\ntrust that stillness reveals the right direction,',
        'Kind speech, gentle patience, and honest work\nare the truest prayers we carry through the day,',
        'May every lamp lit in your heart today\ndrive out worry and welcome steady calm,',
        'Nothing given with pure devotion is ever lost;\ngoodness returns in quiet, unexpected ways,',
        'Walk gently today and wish well for all;\nwhat we bless in others grows within us,',
        'Pause for a quiet breath of gratitude;\nevery new morning itself is a sacred gift,',
      ],
      closings: [
        'May peace and protection surround your home.',
        'Wishing you grace, strength, and calm today.',
        'May every honest prayer be answered in time.',
        'Stay blessed, grounded, and full of light.',
        'May goodwill and stillness guide your path.',
        'Blessings to you and everyone you love.',
      ],
    },
    hinglish: {
      kickers: ['Bhakti Vichar', 'Pratah Smaran', 'Mahadev Kripa', 'Ishwar Vishwas'],
      attributions: ['Shraddha Sahit', 'Ashirwad', 'Bhakti Sandesh'],
      titles: ['Prabhu Kripa', 'Sachchi Shraddha', 'Bholenath Saath', 'Shanti Ka Marg'],
      openings: [
        'Jahan shraddha aur sachai hoti hai,\nWahan mushkilein bhi raasta de deti hain,',
        'Subah uthkar ek pal Prabhu ko yaad kijiye,\nPoora din sukoon aur taakat se guzrega,',
        'Dil saaf aur niyat nek rakhiye,\nBhagwan khud har bigda kaam bana dete hain,',
        'Har haal mein shukrana ada kijiye,\nSabr aur vishwas sabse badi pooja hai,',
        'Mahadev ka naam har chinta door karta hai,\nAur man ko gahri shanti se bhar deta hai,',
      ],
      closings: [
        'Ishwar ki kripa hamesha aap par bani rahe.',
        'Aapka aaj ka din shubh aur pavan ho.',
        'Har har Mahadev — khushiyan barasati rahein.',
        'Sabke jeevan mein sukh aur shanti aaye.',
      ],
    },
  },

  festivals: {
    hindi: {
      kickers: ['शुभ दीपावली', 'होली शुभकामना', 'ईद मुबारक', 'रक्षाबंधन', 'नवरात्रि', 'गणेश चतुर्थी', 'नव वर्ष शुभकामना'],
      attributions: ['सपरिवार शुभकामनाएँ', 'हार्दिक बधाई', 'उत्सव की शुभकामना'],
      titles: ['उत्सव शुभकामना', 'त्योहार की रौनक', 'दीयों की रोशनी', 'पावन पर्व', 'खुशियों का उत्सव', 'रंग और उमंग'],
      openings: [
        'दीपों और खुशियों के इस पावन पर्व पर,\nआपके आंगन में सदा सुख और समृद्धि का वास हो,',
        'रंगों, मिठास और अपनों के प्यार के साथ,\nयह त्योहार आपके जीवन में नई उमंग लेकर आए,',
        'त्योहार केवल रस्में नहीं, दिलों को जोड़ने का अवसर हैं,\nहर घर में हंसी और आपसी सौहार्द बना रहे,',
        'ईश्वर करे यह शुभ पर्व आपके परिवार के लिए,\nअच्छा स्वास्थ्य, सफलता और अनगिनत खुशियाँ लाए,',
        'रोशनी की यह जगमगाहट आपके जीवन के हर कोने से\nनिराशा दूर कर नई उम्मीदों का संचार करे,',
        'पावन उत्सव की इस मधुर बेला पर,\nआपके जीवन का हर दिन किसी त्योहार सा सुंदर हो,',
        'अच्छाई की जीत और स्नेह का यह संदेश,\nहमेशा हमारे रिश्तों में मिठास घोलता रहे,',
        'उत्सव का हर पल आपके अपनों के संग\nयादगार और आनंदमय व्यतीत हो,',
        'नए अवसर, नया उत्साह और ढेर सारी खुशियाँ\nइस शुभ त्योहार पर आपके नाम हों,',
      ],
      closings: [
        'आपको और आपके परिवार को हार्दिक शुभकामनाएँ।',
        'यह पावन पर्व सुख, शांति और समृद्धि लाए।',
        'सदा मुस्कुराते रहें, त्योहार की बहुत बधाई।',
        'हर आंगन खुशियों और रोशनी से जगमगाए।',
        'हार्दिक स्नेह सहित उत्सव की शुभकामनाएँ।',
        'जीवन में सदा आनंद और शुभता बनी रहे।',
      ],
    },
    english: {
      kickers: ['Happy Diwali', 'Eid Mubarak', 'Festive Wishes', 'Happy New Year', 'Happy Holi', 'Season Greetings'],
      attributions: ['Festive Greeting', 'With Warmth', 'From Our Family'],
      titles: ['Festival of Lights', 'Warm Celebrations', 'Festive Joy', 'Season Blessing', 'Shared Warmth'],
      openings: [
        'May this festive season fill your home\nwith lasting warmth, kindness, and quiet prosperity,',
        'As lights glow softly across every courtyard,\nmay joy find a permanent place in your family,',
        'Celebrations shine brightest when shared with people\nwho bring peace, laughter, and honesty to our lives,',
        'May every sweet moment of this special festival\nbring fresh hope and brighter days ahead,',
        'Wishing your household good health, abundant grace,\nand stories worth remembering for years to come,',
        'Let gratitude, generosity, and warm company\nturn this festival into your happiest memory yet,',
        'May peace linger long after the lanterns dim,\nand goodwill travel with you all year round,',
        'Here is to bright beginnings, healed friendships,\nand quiet blessings arriving right on time,',
      ],
      closings: [
        'Warmest festive wishes to you and your loved ones.',
        'Wishing your home joy, peace, and celebration.',
        'Celebrate brightly and stay blessed always.',
        'Sending heartfelt greetings for a joyful season.',
        'May this occasion bring abundant goodness.',
      ],
    },
    hinglish: {
      kickers: ['Shubh Deepawali', 'Eid Mubarak', 'Happy Holi', 'Tyohar Mubarak', 'Nav Varsh'],
      attributions: ['Saparivaar Badhai', 'Dil Se Wishes', 'Festive Note'],
      titles: ['Tyohar Ki Raunak', 'Roshni Ka Tyohar', 'Mithas Aur Khushi', 'Dil Se Badhai'],
      openings: [
        'Diyon ki roshni aur apnon ke saath,\nIs tyohar har ghar khushiyan hi khushiyan hon,',
        'Mithai ki mithas aur rishton ka pyaar,\nHar din aapke liye bane ek yaadgar tyohar,',
        'Utsav ke is khoobsurat mauke par,\nAapki har dua aur khwahish poori ho,',
        'Rangeen pal aur muskaan bhari mulaqatein,\nIs tyohar aapke jeevan mein nayi bahaar laayein,',
        'Khushi, barkat aur achhi sehat ki duaon ke saath,\nAap sabko dil se shubhkaamnayein,',
      ],
      closings: [
        'Aap sabko is paavan parv ki dher sari badhai.',
        'Ghar mein sukoon aur barkat hamesha bani rahe.',
        'Tyohar mubarak — haste rahiye, khush rahiye.',
      ],
    },
  },

  motivation: {
    hindi: {
      kickers: ['आज का सुविचार', 'प्रेरणादायक विचार', 'सफलता मंत्र', 'जीवन दर्शन', 'अनमोल वचन'],
      attributions: ['सुविचार संग्रह', 'सकारात्मक सोच', 'जीवन सीख', 'प्रेरणा संदेश'],
      titles: ['आज का सुविचार', 'हौसले की उड़ान', 'मेहनत का फल', 'सफलता की राह', 'आत्मविश्वास', 'सच्ची पूँजी'],
      openings: [
        'वक्त बदलता है और हालात भी बदलते हैं,\nलेकिन आपका नेक स्वभाव और मेहनत आपकी असली पूँजी है,',
        'बड़े सपने देखने के लिए पहले छोटे कदम\nपूरी ईमानदारी और निरंतरता से उठाने पड़ते हैं,',
        'जो इंसान अपनी तुलना दूसरों से करने के बजाय\nखुद को कल से बेहतर बनाता है वही आगे बढ़ता है,',
        'मुश्किलें अक्सर उन्हीं के हिस्से आती हैं\nजो उन्हें पार करने की सच्ची क्षमता रखते हैं,',
        'धीमी गति से चलना हार नहीं है,\nबस सही दिशा में लगातार बढ़ते रहना जरूरी है,',
        'बोलने से ज्यादा काम करने पर विश्वास रखिए,\nसफलता का शोर अपने आप सुनाई देता है,',
        'धैर्य और अनुशासन वे दो कुंजियाँ हैं\nजो हर बंद दरवाजे को समय पर खोल देती हैं,',
        'अपनी गलतियों से सीखना ही सबसे बड़ी समझदारी है,\nहर ठोकर एक नया अनुभव सिखाती है,',
        'सकारात्मक सोच का अर्थ समस्याएं न देखना नहीं,\nबल्कि समाधान पर भरोसा रखना है,',
      ],
      closings: [
        'आज भी खुद पर विश्वास बनाए रखिए।',
        'आपकी लगन एक दिन जरूर रंग लाएगी।',
        'आगे बढ़िए, समय आपके पक्ष में होगा।',
        'सच्ची मेहनत कभी व्यर्थ नहीं जाती।',
        'धीरज रखिए, बेहतरीन कल अभी बाकी है।',
        'खुद को कभी कम मत आंकिए।',
      ],
    },
    english: {
      kickers: ['Daily Thought', 'Motivation', 'Suvichar', 'Life Lesson', 'Quiet Strength'],
      attributions: ['Daily Reflection', 'Words to Live By', 'Morning Thought', 'Mindset Note'],
      titles: ['Steady Progress', 'Quiet Discipline', 'Inner Strength', 'Clear Direction', 'Keep Building'],
      openings: [
        'Small, steady effort carried out with patience\noutlasts every loud promise made in a rush,',
        'Growth rarely happens in dramatic leaps;\nit hides inside the quiet choices you repeat daily,',
        'Focus less on impressing strangers\nand more on building a life that feels honest to you,',
        'Discipline is simply choosing what you respect most\nover whatever feels easiest in the moment,',
        'Even on days when progress looks invisible,\ndeep roots are quietly holding everything together,',
        'Do not mistake a slow chapter for a dead end;\nclarity arrives while you keep walking forward,',
        'Peace multiplies the moment you stop competing\nwith someone else’s highlight reel,',
        'Protect your energy, honor your time,\nand finish one meaningful thing before resting,',
      ],
      closings: [
        'Keep showing up — consistency always wins.',
        'Trust the pace of your own journey.',
        'One calm step today beats ten plans tomorrow.',
        'Stay patient, stay kind, stay steady.',
        'Your quiet work will speak for itself.',
      ],
    },
    hinglish: {
      kickers: ['Aaj Ka Suvichar', 'Life Quote', 'Hausla', 'Soch Badlo'],
      attributions: ['Prerak Vichar', 'Daily Thought', 'Zindagi Seekh'],
      titles: ['Sabr Aur Mehnat', 'Apni Pehchaan', 'Kamyabi Ka Raaz', 'Positive Soch'],
      openings: [
        'Bade badlaav ek raat mein nahi aate,\nRoz ki thodi lagan insaan ko alag banati hai,',
        'Waqt sabka aata hai, bas khamoshi se\nApni mehnat par bharosa rakhna zaroori hai,',
        'Log kya kahenge isse zyada zaroori hai\nKi aap khud ki nazron mein kitne sacche hain,',
        'Har mushkil ek naya raasta sikhati hai,\nBas rukna nahi, aage badhte rehna hai,',
        'Chupchap kaam kijiye aur dhairya rakhiye,\nAsli kamyabi khud apni aawaaz banati hai,',
      ],
      closings: [
        'Vishwas rakhiye — behtar waqt aa raha hai.',
        'Aaj ka ek chhota kadam kal badal sakta hai.',
        'Lagatar chaliye, manzil zaroor milegi.',
      ],
    },
  },

  'good-night': {
    hindi: {
      kickers: ['शुभ रात्रि', 'शांति भरी रात', 'सुकून की नींद', 'मीठे सपने'],
      attributions: ['शुभ रात्रि संदेश', 'स्नेह सहित', 'रात्रि शुभकामना'],
      titles: ['शुभ रात्रि', 'सुकून की रात', 'मीठे सपने', 'तारों की छांव', 'शांत संध्या'],
      openings: [
        'दिन भर की भागदौड़ और थकान को यहीं विराम दें,\nरात के शांत आंचल में गहरी सुकून भरी नींद लें,',
        'जो बीत गया उसका आभार मानिए,\nकल की सुबह नई ऊर्जा और खुशियाँ लेकर आएगी,',
        'चाँद की शीतल चांदनी आपके मन को शांत करे,\nऔर मीठे सपने आपकी रात को खुशनुमा बनाएं,',
        'सारी चिंताएं ईश्वर के भरोसे छोड़ दीजिए,\nएक सुकून भरी नींद हर थकान दूर कर देती है,',
        'रात का मौन हमें खुद से मिलने का वक्त देता है,\nहल्के मन और मुस्कान के साथ विश्राम कीजिए,',
        'सितारों जैसी शांति आपके चारों ओर बनी रहे,\nकल का दिन आज से भी ज्यादा उज्जवल होगा,',
        'जिन लोगों ने आज आपका साथ दिया उन्हें धन्यवाद कहिए,\nऔर शांत मन से नई सुबह का स्वागत कीजिए,',
        'थकी हुई आँखों को अब आराम दीजिए,\nसपनों की दुनिया में आपका हार्दिक स्वागत है,',
      ],
      closings: [
        'शुभ रात्रि — मीठे और सुनहरे सपने।',
        'आराम से सोइए, कल एक नई शुरुआत होगी।',
        'आपकी रात शांत और मंगलमय हो।',
        'ईश्वर आपकी और आपके परिवार की रक्षा करे।',
        'सुकून भरी नींद के साथ शुभ रात्रि।',
      ],
    },
    english: {
      kickers: ['Good Night', 'Sweet Dreams', 'Quiet Evening', 'Peaceful Rest'],
      attributions: ['Evening Note', 'Warm Wishes', 'Good Night'],
      titles: ['Quiet Night', 'Moonlit Rest', 'Evening Peace', 'Soft Slumber', 'Calm Closing'],
      openings: [
        'Close the day with gratitude for what went well,\nand gentle rest for everything still unfolding,',
        'You do not have to solve tomorrow tonight;\nlet the dark sky hold your worries until dawn,',
        'Under the quiet glow of moon and stars,\nmay deep peace settle softly over your mind,',
        'Release the weight of hurried hours\nand drift into calm, unhurried sleep tonight,',
        'Every tired heart deserves silence at midnight\nand a fresh breath waiting in the morning,',
        'Thank yourself for showing up today,\nthen give your thoughts permission to rest,',
        'May tonight restore your strength quietly\nso tomorrow greets you light and renewed,',
      ],
      closings: [
        'Good night and sleep peacefully.',
        'Wishing you restful sleep and gentle dreams.',
        'Rest well — tomorrow holds fresh light.',
        'Peaceful night to you and your loved ones.',
      ],
    },
    hinglish: {
      kickers: ['Shubh Ratri', 'Good Night', 'Sukoon Ki Neend'],
      attributions: ['Meethe Sapne', 'Evening Note', 'Dil Se'],
      titles: ['Chaand Ki Raat', 'Sukoon Bhari Raat', 'Shubh Ratri'],
      openings: [
        'Din bhar ki bhaag-daud ko yahin chhodiye,\nKal ki subah nayi umeed lekar aayegi,',
        'Saari tension takiye ke neeche rakh dijiye,\nAaj sirf sukoon aur meethi neend ka haq hai,',
        'Chaand taare bhi ab chup ho gaye hain,\nAb aaram se so jaiye aur muskuraiye,',
        'Shukriya kahiye aaj ke achhe lamhon ka,\nAur shaant man se aankhein band kijiye,',
      ],
      closings: [
        'Shubh Ratri — meethe sapne dekhiye.',
        'Aaram se soiye, kal naya din hoga.',
        'Good night, sukoon bhari neend mile.',
      ],
    },
  },

  birthday: {
    hindi: {
      kickers: ['जन्मदिन मुबारक', 'हार्दिक शुभकामना', 'विशेष दिवस', 'अनमोल दिन'],
      attributions: ['ढेर सारा प्यार', 'हार्दिक बधाई सहित', 'शुभकामनाएँ'],
      titles: ['जन्मदिन मुबारक', 'खुशियों का साल', 'स्नेह भरा दिन', 'बधाई संदेश'],
      openings: [
        'आपके जीवन का हर आने वाला साल\nअच्छे स्वास्थ्य, सम्मान और अपार खुशियों से भरा हो,',
        'हँसी कभी कम न हो और सपने हमेशा पूरे हों,\nआपका जन्मदिन आपके जैसा ही खास और प्यारा हो,',
        'ईश्वर आपको दीर्घायु, सफलता और शांति प्रदान करे,\nआपके चेहरे की यह मुस्कान हमेशा बनी रहे,',
        'यह खास दिन आपके लिए नई उम्मीदें,\nप्यारे पल और अपनों का ढेर सारा आशीर्वाद लाए,',
        'सूरज जैसी चमक और चाँद जैसी शीतलता\nसदैव आपके जीवन पथ पर बनी रहे,',
        'हर साल आप पहले से अधिक मजबूत और खुश रहें,\nआपकी हर नेक ख्वाहिश पूरी हो,',
      ],
      closings: [
        'जन्मदिन की अनंत हार्दिक शुभकामनाएँ।',
        'सदा मुस्कुराते रहिए और खुश रहिए।',
        'ईश्वर आपको जीवन की हर खुशी दे।',
        'आपका यह नया साल बेहद शानदार रहे।',
      ],
    },
    english: {
      kickers: ['Happy Birthday', 'Birthday Wishes', 'Celebrate You', 'Special Day'],
      attributions: ['With Warm Wishes', 'Cheers to You', 'Heartfelt Note'],
      titles: ['Birthday Blessing', 'Another Bright Year', 'Joyful Milestone', 'Warm Wishes'],
      openings: [
        'Wishing you a year shaped by good health,\nhonest laughter, and moments worth keeping close,',
        'May this new chapter reward your kindness\nwith peaceful mornings and bright milestones,',
        'Here is to another trip around the sun filled with\ngreat company, clear skies, and quiet joy,',
        'You bring warmth wherever you go;\nmay today return that same happiness tenfold,',
        'May every wish you whisper tonight\ngrow gently into something real this year,',
        'Celebrate how far you have come today\nand welcome the exciting roads ahead,',
      ],
      closings: [
        'Happy Birthday — wishing you the very best.',
        'May your year ahead be peaceful and bright.',
        'Sending warm love and laughter on your day.',
        'Enjoy every moment of your celebration.',
      ],
    },
    hinglish: {
      kickers: ['Janamdin Mubarak', 'Happy Birthday', 'Dil Se Badhai'],
      attributions: ['Dil Se Dua', 'Pyaar Sahit'],
      titles: ['Janamdin Mubarak', 'Khushiyon Ka Saal', 'Khas Din'],
      openings: [
        'Har saal aapki muskaan aur gehri ho,\nHar khwaab sukoon se poora ho,',
        'Allah aur Bhagwan aapko hamesha khush rakhe,\nHar kadam par aapko tarakki aur pyaar mile,',
        'Aaj ka din sirf aapke naam hai,\nHaste rahiye aur khoob jashn manaiye,',
      ],
      closings: [
        'Janamdin ki dher sari mubarakbad.',
        'Khush raho, aabaad raho, muskurate raho.',
      ],
    },
  },

  shayari: {
    hindi: {
      kickers: ['हिन्दी शायरी', 'दिल की बात', 'अल्फ़ाज़', 'महफ़िल-ए-शायरी', 'ख़ामोशी'],
      attributions: ['दिल की कलम से', 'अल्फ़ाज़ संग्रह', 'शायरी फ्रेम', 'खास नज़्म'],
      titles: ['दिल की बात', 'खामोशी के लफ्ज़', 'चाँद और यादें', 'सुकून की तलाश', 'ज़िन्दगी के रंग', 'वक्त और रिश्ते'],
      openings: [
        'कुछ बातें किताबों में नहीं मिलतीं,\nकुछ लम्हे तस्वीरों में नहीं ठहरते,',
        'ख़ामोशी भी बहुत कुछ कह जाती है,\nबस सुनने वाले का दिल सच्चा होना चाहिए,',
        'हमने वक्त से नहीं, लोगों के बदलते\nलहज़ों से बहुत कुछ सीखा है,',
        'मुस्कान के पीछे कितने ही राज़ छुपे होते हैं,\nहर हँसता हुआ चेहरा बेफिक्र नहीं होता,',
        'रिश्तों की खूबसूरती इस बात में नहीं कि वे कितने पुराने हैं,\nबल्कि इस बात में है कि वे कितने सच्चे हैं,',
        'चाँद को देखने की आदत पुरानी है,\nदूर रहकर भी जो अपना लगे, वही कहानी है,',
        'भीड़ में अक्सर इंसान खुद को भूल जाता है,\nसच्चा सुकून तो बस तन्हाई के दो पल में मिलता है,',
        'अल्फ़ाज़ कम हों तो भी एहसास गहरे होते हैं,\nसच्चे जज़्बात कभी शोर नहीं मचाते,',
        'ज़िन्दगी ने सिखाया है कि हर किसी को\nसफाई देना जरूरी नहीं होता,',
        'वो लोग बहुत किस्मत वाले होते हैं,\nजिन्हें बिना कहे समझने वाला कोई मिलता है,',
        'आसमान जितना खुला हो उतना बेहतर लगता है,\nऔर दिल जितना साफ़ हो उतना सुंदर लगता है,',
        'यादें कभी बूढ़ी नहीं होतीं,\nवे तो बस हर शाम एक नया रंग पहन लेती हैं,',
      ],
      closings: [
        'सच्चे लोग हमेशा दिल में रहते हैं।',
        'यही सबसे खूबसूरत एहसास होता है।',
        'कुछ रिश्ते लफ्ज़ों के मोहताज नहीं होते।',
        'वक़्त सब कुछ बड़ी खामोशी से समझा देता है।',
        'सुकून वही है जो मन को अपना लगे।',
        'इंसान की पहचान उसके बर्ताव से होती है।',
        'दिल से जुड़ी बातें कभी नहीं भूलतीं।',
        'शायद यही ज़िन्दगी का असली फलसफा है।',
      ],
    },
    english: {
      kickers: ['Poetry Card', 'Short Verse', 'Late Night Verse', 'Quiet Lines', 'Original Shayari'],
      attributions: ['Original Verse', 'Quiet Pen', 'Evening Lines', 'Ink & Thought'],
      titles: ['Porch Light', 'After Rain', 'Quiet Rooms', 'Soft Echoes', 'Unspoken Letters', 'Midnight Ink'],
      openings: [
        'Some people arrive like rain\nafter a long, unhurried summer,',
        'I kept the porch light burning late,\nnot because I waited for a knock,',
        'We outgrow places we once loved\nthe way rivers quietly carve new banks,',
        'Not every silence means distance;\nsome silences feel like finally coming home,',
        'Between who we were and who we are becoming,\nthere is a quiet grace worth honoring,',
        'I learned to stop asking closed doors\nwhy they refused to let the light in,',
        'The truest friendships ask very little\nyet leave your chest feeling lighter,',
        'Memory is a lantern we carry backward,\nsoftening edges that once felt too sharp,',
        'Even unfinished poems have rhythm\nwhen written honestly without fear,',
        'Keep the conversations that heal you,\nand release the ones that keep you small,',
      ],
      closings: [
        'quietly changing everything they touch.',
        'but because quiet nights deserve warmth.',
        'carrying the light without saying a word.',
        'still lingering softly after the song ends.',
        'leaving peace where hurried noise once lived.',
        'a gentle promise kept between two hearts.',
      ],
    },
    hinglish: {
      kickers: ['Shayari', 'Dosti Shayari', 'Dil Ki Baat', 'Zindagi', 'Alfaaz'],
      attributions: ['Dil Se', 'Khaas Alfaaz', 'ShayariFrame'],
      titles: ['Khamoshi', 'Dosti Ke Naam', 'Alfaaz', 'Raat Ki Baat', 'Yaadon Ka Safar'],
      openings: [
        'Khamoshi bhi ek zubaan hoti hai,\nJo sab keh jaaye bina lafzon ke,',
        'Bheed mein har koi saath chalta hai,\nAsli dost woh hai jo khamoshi samajh le,',
        'Kuch log zindagi mein itne khaas hote hain,\nKi unki yaad bhi muskaan ban jaati hai,',
        'Aansu aur muskaan ka rishta purana hai,\nHar dil ke paas apna ek afsana hai,',
        'Waqt ne sikha diya sabko parakhna,\nAb har chehre par aitbaar nahi karte,',
        'Sukoon mehngi cheezon mein nahi milta,\nBas dil saaf aur niyat nek honi chahiye,',
      ],
      closings: [
        'Wahi sabse gehri pehchaan hoti hai.',
        'Sacche rishte kabhi kamzor nahi padte.',
        'Yeh ehsaas lafzon se pare hota hai.',
        'Shayad isi ka naam zindagi hai.',
      ],
    },
  },

  astrology: {
    hindi: {
      kickers: ['आज का राशिफल', 'ग्रह संकेत', 'ज्योतिष विचार', 'शुभ संकेत'],
      attributions: ['दैनिक मार्गदर्शन', 'ज्योतिष संग्रह', 'शुभ विचार'],
      titles: ['आज का संकेत', 'सितारों की चाल', 'शुभ योग', 'राशि संदेश'],
      openings: [
        'आज ग्रहों की स्थिति धैर्य और शांत निर्णय का संकेत दे रही है,\nजल्दबाज़ी के बजाय सोच-समझकर कदम बढ़ाएं,',
        'मन की एकाग्रता आज आपका सबसे बड़ा बल रहेगी,\nअधूरे कार्यों को शांत मन से पूरा कीजिए,',
        'सकारात्मक संवाद से रुके हुए रिश्ते फिर जुड़ सकते हैं,\nअपनी वाणी में संयम और मधुरता रखें,',
        'आर्थिक निर्णयों में आज संतुलन बनाए रखें,\nअनुभवी व्यक्ति की सलाह आपके लिए लाभकारी होगी,',
        'आज का दिन आत्मचिंतन और नई योजनाएं बनाने के लिए शुभ है,\nधैर्य रखें, उचित समय पर अच्छा फल मिलेगा,',
        'शुभ कार्यों की शुरुआत के लिए सकारात्मक सोच जरूरी है,\nईश्वर स्मरण से दिन की ऊर्जा संतुलित रहेगी,',
      ],
      closings: [
        'शुभ समय और धैर्य आपका साथ दें।',
        'आत्मविश्वास बनाए रखें, दिन शुभ रहेगा।',
        'ईश्वर कृपा से सभी कार्य अनुकूल होंगे।',
      ],
    },
    english: {
      kickers: ['Daily Astrology', 'Cosmic Note', 'Star Guidance', 'Daily Alignment'],
      attributions: ['Daily Forecast', 'Celestial Guide', 'Zodiac Note'],
      titles: ['Calm Alignment', 'Evening Sky', 'Quiet Orbit', 'Star Guide'],
      openings: [
        'Today favors thoughtful pacing over rushed moves;\nlisten closely before committing to big plans,',
        'Clear conversations open doors that silence kept shut;\nspeak plainly and with steady kindness,',
        'Balance ambition with rest today;\nsteady clarity arrives when you stop forcing outcomes,',
        'Trust quiet intuition alongside practical facts;\nboth are pointing you toward wiser choices,',
        'Focus on finishing one meaningful task well\nrather than scattering your energy in five directions,',
      ],
      closings: [
        'Move with patience and calm clarity today.',
        'Good timing meets steady preparation.',
        'Stay grounded and open to quiet blessings.',
      ],
    },
    hinglish: {
      kickers: ['Aaj Ka Rashifal', 'Astrology Note', 'Shubh Sanket'],
      attributions: ['Dainik Sanket', 'Sitaaron Ki Baat'],
      titles: ['Aaj Ka Sanket', 'Shubh Din', 'Graha Vichar'],
      openings: [
        'Aaj sitaare shanti aur dhairya ka sanket de rahe hain,\nHar faisle se pehle apne man ki suniye,',
        'Apni mehnat par bharosa rakhiye,\nAaj kisi achhe samachaar ki umeed ban rahi hai,',
        'Baatchit mein narmi rakhiye,\nKisi purani baat ka samadhaan nikal sakta hai,',
      ],
      closings: [
        'Aapka din santulit aur shubh rahe.',
        'Shubh soch se achhe nateeje milte hain.',
      ],
    },
  },

  anniversary: {
    hindi: {
      kickers: ['शादी की सालगिरह', 'सालगिरह मुबारक', 'स्नेह शुभकामना'],
      attributions: ['हार्दिक शुभकामनाएँ', 'सपरिवार बधाई'],
      titles: ['सालगिरह मुबारक', 'प्यारा साथ', 'खुशहाल सफ़र'],
      openings: [
        'विश्वास, सम्मान और प्रेम से सजा आपका यह सुंदर साथ,\nसाल दर साल और भी गहरा और खुशनुमा होता रहे,',
        'सुख-दुख में एक-दूसरे का हाथ थामे रहने की यही कला\nआपके दांपत्य जीवन को सदा महकाती रहे,',
        'ईश्वर करे आपके जीवन की हर शाम शांत हो\nऔर हर सुबह नई मुस्कुराहट लेकर आए,',
        'सालगिरह के इस पावन अवसर पर ढेर सारी दुआएँ,\nआपका परिवार सदा प्रेम और आनंद से भरा रहे,',
      ],
      closings: [
        'शादी की सालगिरह की हार्दिक शुभकामनाएँ।',
        'यह प्यारा साथ जन्मों तक बना रहे।',
        'आप दोनों सदा स्वस्थ और प्रसन्न रहें।',
      ],
    },
    english: {
      kickers: ['Happy Anniversary', 'Years Together', 'Warm Wishes'],
      attributions: ['With Love', 'Warm Celebration'],
      titles: ['Anniversary Blessing', 'Shared Journey', 'Timeless Bond'],
      openings: [
        'May your journey together grow richer in kindness,\npatience, and shared smiles with every passing year,',
        'A lasting marriage is built in quiet everyday mercies\nand laughter around the simplest table,',
        'Wishing you both steady health, gentle understanding,\nand countless new memories still waiting ahead,',
        'Congratulations on another year of walking side by side\nwith loyalty, grace, and genuine warmth,',
      ],
      closings: [
        'Happy Anniversary to a wonderful couple.',
        'Here is to many more joyful years together.',
      ],
    },
    hinglish: {
      kickers: ['Anniversary Mubarak', 'Saalgirah Wishes'],
      attributions: ['Dil Se Badhai', 'Saparivaar'],
      titles: ['Saalgirah Mubarak', 'Khushiyon Ka Saath'],
      openings: [
        'Aap dono ki jodi hamesha salamat rahe,\nHar saal pyaar aur vishwas aur gehra ho,',
        'Saath chalte rahiye hamesha yun hi muskurate hue,\nHar din aapke liye khushiyon se bhara rahe,',
      ],
      closings: [
        'Shaadi ki saalgirah ki dher sari badhai.',
        'Hamesha khush aur saath raho.',
      ],
    },
  },

  business: {
    hindi: {
      kickers: ['विशेष ऑफर', 'धन्यवाद संदेश', 'नया शुभारंभ', 'ग्राहक सम्मान', 'त्योहार सेल'],
      attributions: ['संपर्क करें', 'आपकी सेवा में', 'सपरिवार पधारें'],
      titles: ['ग्राहक धन्यवाद', 'विशेष छूट ऑफर', 'शुभारंभ सूचना', 'विश्वास और गुणवत्ता'],
      openings: [
        'आपके निरंतर विश्वास और सहयोग के लिए हृदय से धन्यवाद,\nहम सदा श्रेष्ठ गुणवत्ता के साथ आपकी सेवा में तत्पर हैं,',
        'इस शुभ अवसर पर विशेष त्योहारी छूट का लाभ उठाएं,\nहमारे नए कलेक्शन को देखने आज ही पधारें,',
        'गुणवत्ता, ईमानदारी और समय पर सेवा यही हमारी पहचान है,\nकिसी भी जानकारी के लिए नीचे दिए नंबर पर संपर्क करें,',
        'हमारे सभी सम्मानित ग्राहकों एवं शुभचिंतकों को\nनए सप्ताह और आने वाले उत्सवों की हार्दिक शुभकामनाएँ,',
        'अपनी आवश्यकताओं के लिए एक बार सेवा का अवसर अवश्य दें,\nसर्वोत्तम उत्पाद और उचित मूल्य हमारा वादा है,',
        'शुभ शुरुआत और विशेष ऑफर्स के साथ आपका हार्दिक स्वागत है,\nसीमित समय के लिए आकर्षक लाभ उपलब्ध हैं,',
      ],
      closings: [
        'आज ही कॉल करें या हमारे स्टोर पर पधारें।',
        'आपका विश्वास ही हमारी सबसे बड़ी पूँजी है।',
        'संपर्क करने के लिए धन्यवाद — हम प्रतीक्षा करेंगे।',
        'गुणवत्ता और सेवा के लिए हमें चुनें।',
      ],
    },
    english: {
      kickers: ['Special Offer', 'Thank You', 'New Arrival', 'Grand Opening', 'Seasonal Sale'],
      attributions: ['Visit Us Today', 'Call to Order', 'From Our Team'],
      titles: ['Customer Thank You', 'Festive Offer', 'New Week Wish', 'Store Announcement'],
      openings: [
        'Thank you for trusting our craft and being part\nof our growing family — we look forward to serving you,',
        'Celebrate the season with timeless quality\nand special limited-time pricing across our collection,',
        'Honest quality, careful service, and lasting trust\nare at the heart of everything we deliver every day,',
        'Wishing all our valued customers, partners, and families\na productive, peaceful, and rewarding week ahead,',
        'New arrivals are now ready at our store;\nreach out on WhatsApp or call us to reserve yours,',
        'We appreciate every referral, review, and visit —\nyour support helps our local business thrive,',
      ],
      closings: [
        'Call or message us today for details.',
        'Visit our store — always happy to serve you.',
        'Quality you can trust, service you remember.',
        'Thank you for choosing us every season.',
      ],
    },
    hinglish: {
      kickers: ['Special Offer', 'Thank You', 'Naya Stock', 'Festive Deal'],
      attributions: ['Call Karein', 'Visit Karein'],
      titles: ['Grahak Dhanyawad', 'Bada Offer', 'Nayi Collection'],
      openings: [
        'Aapke vishwas aur pyaar ke liye dil se shukriya,\nHum hamesha behtar quality dene ke liye taiyaar hain,',
        'Is season payein khaas discount aur nayi variety,\nAaj hi hamare store par zaroor padharein,',
        'Best quality aur sahi daam ke liye ek baar zaroor judiye,\nOrder ya jaankari ke liye seedhe call karein,',
      ],
      closings: [
        'Aaj hi sampark karein — limited period offer.',
        'Aapka vishwas hamari sabse badi taakat hai.',
      ],
    },
  },

  'todays-special': {
    hindi: {
      kickers: ['आज का विशेष', 'दिन की बात', 'खास संदेश'],
      attributions: ['दैनिक संदेश', 'आज का नोट'],
      titles: ['आज का खास', 'प्यारा संदेश', 'दिन की शुरुआत'],
      openings: [
        'आज का दिन एक पल रुककर यह महसूस करने का है कि\nआपने अब तक कितनी दूरी तय कर ली है,',
        'किसी एक इंसान को आज दिल से धन्यवाद जरूर कहिए,\nकभी-कभी दो मीठे शब्द पूरा दिन बदल देते हैं,',
        'अच्छे पल हमेशा बड़े नहीं होते,\nकभी-कभी छोटी-सी शांति ही सबसे बड़ी दौलत होती है,',
        'हर दिन खुद से एक वादा कीजिए —\nआज मन शांत रखूंगा और अपनों से प्यार से बोलूंगा,',
      ],
      closings: [
        'आज का दिन आनंद और सुकून से बिताइए।',
        'आपकी मुस्कान आज भी किसी की खुशी बने।',
      ],
    },
    english: {
      kickers: ["Today's Special", 'Daily Note', 'Moment of Grace'],
      attributions: ['Daily Card', 'Thought for Today'],
      titles: ['Quiet Pause', 'Today Matters', 'Small Gratitude'],
      openings: [
        'Take one quiet moment today to appreciate\nhow far you have come and who walked beside you,',
        'Send one honest message of gratitude today —\nkind words rarely arrive at the wrong moment,',
        'Good days are not always grand celebrations;\nsometimes they are simply calm, honest, and unhurried,',
        'Choose gentleness in your words today;\nyou never know how quietly someone needed it,',
      ],
      closings: [
        'Make today simple, kind, and meaningful.',
        'May something unexpectedly good happen today.',
      ],
    },
    hinglish: {
      kickers: ["Today's Special", 'Aaj Ki Baat'],
      attributions: ['Daily Note', 'Shubh Sandesh'],
      titles: ['Aaj Ka Khas', 'Chhoti Khushi'],
      openings: [
        'Aaj ek chhota sa pal nikal kar apnon ko yaad kijiye,\nEk phone call ya message kisi ka din bana sakta hai,',
        'Zyada bhaagne ki zaroorat nahi hai aaj,\nBas sukoon se jo haath mein hai use acche se kijiye,',
      ],
      closings: [
        'Aaj ka din khoobsurat aur yaadgar ho.',
        'Khush rahiye aur positivity failaiye.',
      ],
    },
  },

  'national-days': {
    hindi: {
      kickers: ['देश भक्ति', 'स्वतंत्रता दिवस', 'गणतंत्र दिवस', 'राष्ट्रीय गौरव'],
      attributions: ['जय हिन्द', 'गर्व सहित', 'राष्ट्र वंदन'],
      titles: ['देश की शान', 'एकता का संकल्प', 'अमर तिरंगा', 'मेरा भारत'],
      openings: [
        'आइए इस गौरवपूर्ण दिवस पर एकता, सद्भाव\nऔर देश के उज्जवल भविष्य का संकल्प दोहराएं,',
        'तिरंगे की शान और वीर शहीदों का बलिदान\nसदा हमारे हृदय में प्रेरणा का दीप जलाए रखता है,',
        'विविधता में एकता ही हमारे भारत की असली शक्ति है,\nहर नागरिक के जीवन में सुख और सम्मान बना रहे,',
        'अनेकता में एकता, शांति और प्रगति का संदेश\nहर घर और हर दिल में सदा गूँजता रहे,',
      ],
      closings: [
        'जय हिन्द — देश की एकता और समृद्धि की कामना।',
        'आप सभी को राष्ट्रीय पर्व की हार्दिक शुभकामनाएँ।',
      ],
    },
    english: {
      kickers: ['National Pride', 'Unity & Honor', 'Independence Day', 'Republic Day'],
      attributions: ['Jai Hind', 'With Pride'],
      titles: ['Spirit of Unity', 'Tribute & Pride', 'Shared Freedom'],
      openings: [
        'Today we honor the quiet courage, sacrifice,\nand unity that shaped our shared freedom,',
        'May our nation grow stronger in compassion,\nhonest progress, and harmony for every citizen,',
        'Diversity is our lasting strength;\nunity is the promise we renew together each year,',
        'Remembering every hero who stood tall\nso future generations could dream without fear,',
      ],
      closings: [
        'Warm wishes on this proud national occasion.',
        'Saluting the spirit of unity and peace.',
      ],
    },
    hinglish: {
      kickers: ['Desh Bhakti', 'Jai Hind', 'Tiranga Shaan'],
      attributions: ['Garv Sahit', 'National Wish'],
      titles: ['Desh Ki Shaan', 'Ekta Ka Sankalp'],
      openings: [
        'Ekta, samman aur pragati ka sankalp\nhamesha hamare dil mein zinda rahe,',
        'Veeron ke balidaan aur tirange ki shaan ko\naaj poore dil se salaam karte hain,',
      ],
      closings: [
        'Jai Hind — har naagarik ko shubhkaamnayein.',
        'Desh hamesha aage badhta rahe.',
      ],
    },
  },
};

// Target distribution: 1,080+ templates total
// Ratio across every category: 45% Hindi, 37% English (= 82% Hindi+English), 18% Hinglish
const CATEGORY_TARGETS: { category: CatKey; total: number }[] = [
  { category: 'good-morning', total: 120 },
  { category: 'devotion', total: 110 },
  { category: 'festivals', total: 110 },
  { category: 'motivation', total: 100 },
  { category: 'good-night', total: 90 },
  { category: 'birthday', total: 85 },
  { category: 'shayari', total: 145 },
  { category: 'astrology', total: 65 },
  { category: 'anniversary', total: 65 },
  { category: 'business', total: 95 },
  { category: 'todays-special', total: 60 },
  { category: 'national-days', total: 60 },
];
// Sum = 1,105 generated + 24 handcrafted featured = 1,129 templates!

export function generateTemplateLibrary(): TemplateItem[] {
  const results: TemplateItem[] = [];

  for (const { category, total } of CATEGORY_TARGETS) {
    const bank = VERSE_BANKS[category];
    const bgs = BG_POOL_BY_CAT[category];

    const hindiCount = Math.round(total * 0.45);
    const englishCount = Math.round(total * 0.37);
    const hinglishCount = total - hindiCount - englishCount;

    const langCounts: { lang: LangKey; count: number }[] = [
      { lang: 'hindi', count: hindiCount },
      { lang: 'english', count: englishCount },
      { lang: 'hinglish', count: hinglishCount },
    ];

    let catIdx = 0;
    for (const { lang, count } of langCounts) {
      const lb = bank[lang];
      for (let i = 0; i < count; i++) {
        const opening = lb.openings[i % lb.openings.length];
        const closing =
          lb.closings[(i + Math.floor(i / lb.openings.length)) % lb.closings.length];
        const kicker = lb.kickers[(i + catIdx) % lb.kickers.length];
        const attribution = lb.attributions[i % lb.attributions.length];
        const baseTitle = lb.titles[i % lb.titles.length];
        const variantNum = Math.floor(i / lb.titles.length) + 1;
        const title = variantNum > 1 ? `${baseTitle} ${variantNum}` : baseTitle;

        const backgroundId = bgs[(i * 3 + catIdx) % bgs.length];
        const accentColor = BG_ACCENT[backgroundId] || '#E0BA6F';
        const recommendedFrame: FrameStyleId =
          category === 'business'
            ? 'business-strip'
            : FRAMES[(i + catIdx) % FRAMES.length];

        results.push({
          id: `${category}-${lang}-${String(i + 1).padStart(3, '0')}`,
          title,
          category,
          language: lang,
          kicker,
          lines: `${opening}\n${closing}`,
          attribution,
          backgroundId,
          accentColor,
          recommendedFrame,
          fontStyle: i % 5 === 0 && lang === 'english' ? 'sans' : 'serif',
          textAlign: i % 4 === 0 && category !== 'festivals' ? 'left' : 'center',
        });
        catIdx++;
      }
    }
  }

  // Interleave categories so the initial gallery page shows rich variety immediately
  const byCategory = new Map<CatKey, TemplateItem[]>();
  for (const item of results) {
    const list = byCategory.get(item.category) || [];
    list.push(item);
    byCategory.set(item.category, list);
  }

  const interleaved: TemplateItem[] = [];
  const maxLen = Math.max(...Array.from(byCategory.values()).map((l) => l.length));
  for (let round = 0; round < maxLen; round++) {
    for (const { category } of CATEGORY_TARGETS) {
      const list = byCategory.get(category);
      if (list && list[round]) {
        interleaved.push(list[round]);
      }
    }
  }

  return interleaved;
}
