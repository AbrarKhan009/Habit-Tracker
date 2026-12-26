/* namaz: see README, 'Project structure' */
/* ---------- How to pray (Hanafi, Deobandi): text and drawings ----------
   Main sources: Mufti Taqi Usmani, "Perform Salah Correctly"; Darul Ifta Birmingham (Hanafi) answers;
   Darul Uloom Deoband on hands below the navel. Have a scholar check any change.
   Figures are original and have no faces. */
let nzG=null,nzI=-1;

/* ----- drawings ----- */
const NZ_SK='#d9a57c',NZ_TH='#f4efe4',NZ_LN='#3b4a48',NZ_TR='#8d9b99',NZ_CAP='#1f6f5c',NZ_BD='#3a2c24';
const nzP=(d,f,s=NZ_LN)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"/>`;
const nzL=(d,c,w)=>`<path d="${d}" fill="none" stroke="${NZ_LN}" stroke-width="${w+4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const nzO=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${NZ_LN}" stroke-width="2"/>`;
const nzSvg=(b,label)=>`<svg class="nzf" viewBox="0 0 240 240" role="img" aria-label="${label}"><ellipse cx="120" cy="226" rx="104" ry="9" fill="rgba(0,0,0,.14)"/>${b}</svg>`;
/* front view: head (turn = -1, 0, 1) and body */
function nzFront(arms,turn=0){const x=120+turn*7;
  return nzL('M108 186V214',NZ_TR,14)+nzL('M132 186V214',NZ_TR,14)
  +nzP('M97 217q0-8 11-8t9 9q0 5-10 5t-10-6z',NZ_SK)+nzP('M143 217q0-8-11-8t-9 9q0 5 10 5t10-6z',NZ_SK)
  +nzP('M96 72q24-10 48 0l8 122q-32 8-64 0z',NZ_TH)
  +nzO(x,44,22,NZ_SK)+nzP(`M${x-18} 50q${18+turn*9} 36 36 0q-18 12-36 0z`,NZ_BD,NZ_BD)
  +nzP(`M${x-22} 36q22-32 44 0q-22-9-44 0z`,NZ_CAP)+arms}
const nzArmsDown=nzL('M100 82L88 120L86 156',NZ_TH,13)+nzL('M140 82L152 120L154 156',NZ_TH,13)+nzO(86,162,7,NZ_SK)+nzO(154,162,7,NZ_SK);
const nzHandUp=(x,k)=>nzP(`M${x-8} 62V44q0-5 4-5t4 5v-4q0-5 4-5t4 5v22q0 9-8 9t-8-9z`,NZ_SK)+nzL(`M${x+k*9} 62l${k*5} -9`,NZ_SK,4);
const nzArmsUp=nzL('M100 82L70 112L76 76',NZ_TH,13)+nzL('M140 82L170 112L164 76',NZ_TH,13)+nzHandUp(82,1)+nzHandUp(158,-1);
const nzArmsTied=nzL('M100 82L84 124L108 140',NZ_TH,13)+nzL('M140 82L156 124L132 140',NZ_TH,13)+nzP('M106 134h26q8 0 8 8t-8 8h-26q-8 0-8-8t8-8z',NZ_SK)
  +`<path d="M112 134v16M119 134v16M126 134v16" stroke="${NZ_LN}" stroke-width="1.4"/><circle cx="120" cy="126" r="2.5" fill="${NZ_LN}"/>`;
const nzArrow=d=>`<path d="${d}" fill="none" stroke="#d99a1e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
/* side view, facing right (the qibla) */
const nzHeadS=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">${nzO(0,0,19,NZ_SK)}${nzP('M4 9q14 2 16-5q4 22-12 24q-10-4-4-19z',NZ_BD,NZ_BD)}${nzP('M-19-6q4-28 36-6q-20-4-36 6z',NZ_CAP)}</g>`;
const nzRuku=nzL('M104 138L104 214',NZ_TR,20)+nzP('M96 213h28q6 9-2 10h-26z',NZ_SK)+nzL('M94 130L164 126',NZ_TH,36)+nzHeadS(197,126,0)+nzL('M160 128L134 152L108 168',NZ_TH,12)+nzO(106,171,8,NZ_SK)
  +`<path d="M80 105H182" stroke="#d99a1e" stroke-width="3" stroke-dasharray="7 7"/>`;
const nzSajdah=nzL('M46 214L40 196',NZ_SK,9)+nzL('M46 214L104 216',NZ_TR,17)+nzL('M104 216L82 172',NZ_TR,20)+nzL('M86 164L152 188',NZ_TH,34)+nzHeadS(184,200,62)+nzL('M148 188L128 196L172 217',NZ_TH,11)+nzP('M168 214h22q6 4 0 8h-22z',NZ_SK);
const nzSit=(h)=>nzL('M70 214L64 196',NZ_SK,9)+nzL('M80 206L160 206',NZ_TR,24)+nzL('M92 196L150 208',NZ_TH,18)+nzL('M100 190L102 118',NZ_TH,36)+nzHeadS(108,82,h)+nzL('M106 128L112 168L144 190',NZ_TH,12)+nzP('M142 184q14 0 20 8q-4 8-20 6z',NZ_SK);
const nzCircle=b=>`<circle cx="120" cy="118" r="104" fill="rgba(31,111,92,.14)"/>${b}`;
/* close-up of the two hands: right palm on the back of the left, thumb and little finger round the wrist */
const nzHandsUp=nzCircle(nzL('M22 96L86 122',NZ_TH,44)+nzL('M218 96L154 122',NZ_TH,44)+nzP('M76 106q50-6 108 14q14 6 8 16q-6 8-24 6l-90-12z',NZ_SK)
  +nzP('M164 108q-14-10-58-4q-22 4-34 18q-2 12 12 14l26-4z',NZ_SK)+nzL('M112 108L60 104',NZ_SK,9)+nzL('M112 118L58 116',NZ_SK,9)+nzL('M112 128L62 129',NZ_SK,9)
  +nzL('M150 108q-6-18-30-14',NZ_SK,10)+nzL('M146 130q-4 22-34 20',NZ_SK,9));
/* right hand for tashahhud: thumb and middle finger in a ring, index finger raised */
const nzFinger=nzCircle(nzL('M20 180L84 150',NZ_TH,44)+nzP('M76 128q34-18 62-6q14 8 10 30q-12 26-52 22q-24-4-28-24z',NZ_SK)
  +nzL('M128 130L200 86',NZ_SK,15)+nzL('M134 152q30 0 34 14q-6 14-36 8',NZ_SK,13)+nzL('M126 172q18 4 16 14',NZ_SK,12)+nzL('M108 176q12 8 6 16',NZ_SK,11)+nzArrow('M196 122V104M189 112l7-9l7 9'));
const NZ_FIG={
  stand:()=>nzSvg(nzFront(nzArmsDown),'Man standing straight facing the qibla'),
  takbir:()=>nzSvg(nzFront(nzArmsUp),'Man raising both hands to the ears'),
  tied:()=>nzSvg(nzFront(nzArmsTied),'Man standing with hands folded below the navel'),
  hands:()=>nzSvg(nzHandsUp,'Right hand holding the left wrist'),
  ruku:()=>nzSvg(nzRuku,'Man bowing in ruku with a flat back'),
  sajdah:()=>nzSvg(nzSajdah,'Man in sajdah'),
  sit:()=>nzSvg(nzSit(12),'Man sitting between prostrations'),
  finger:()=>nzSvg(nzFinger,'Right hand with the index finger raised'),
  salamR:()=>nzSvg(nzFront(nzL('M100 82L90 140L100 170',NZ_TH,13)+nzL('M140 82L150 140L140 170',NZ_TH,13)+nzO(102,174,7,NZ_SK)+nzO(138,174,7,NZ_SK),-1)+nzArrow('M80 26q-18 14-12 36M60 52l8 11l11-7'),'Man turning his face to his right')
};

/* women: full covering, no face; arms stay close to the body */
const NZ_HJ='#7b4a86',NZ_DR='#a56fae';
const nzHeadW=(x,y,turn=0)=>nzP(`M${x-27} ${y+44}q-6-72 27-72t27 72q-27 14-54 0z`,NZ_HJ)+`<ellipse cx="${x+turn*9}" cy="${y}" rx="${15-Math.abs(turn)*3}" ry="19" fill="${NZ_SK}" stroke="${NZ_LN}" stroke-width="2"/>`;
function nzWFront(arms,turn=0){return nzP('M97 80q23-10 46 0l17 138q-40 9-80 0z',NZ_DR)+nzP('M110 221q10-7 20 0z',NZ_SK)+nzHeadW(120,46,turn)+nzP('M93 82q27 18 54 0l13 66q-40 17-80 0z',NZ_HJ)+arms}
const nzWMitt=x=>nzP(`M${x-7} 102V86q0-7 7-7t7 7v16q0 7-7 7t-7-7z`,NZ_SK);
const nzWUp=nzL('M99 98L90 132L100 108',NZ_HJ,12)+nzL('M141 98L150 132L140 108',NZ_HJ,12)+nzWMitt(98)+nzWMitt(142);
const nzWChest=nzL('M98 92L90 130L112 120',NZ_HJ,12)+nzL('M142 92L150 130L128 120',NZ_HJ,12)+nzP('M106 111h28q8 0 8 8t-8 8h-28q-8 0-8-8t8-8z',NZ_SK)+`<path d="M113 112v14M120 112v14M127 112v14" stroke="${NZ_LN}" stroke-width="1.4"/>`;
const nzWRuku=nzP('M96 218L104 172Q92 142 112 128L142 144Q128 168 134 190L134 218z',NZ_DR)+nzP('M130 218h16q4-7-8-8z',NZ_SK)+nzL('M112 144L166 112',NZ_HJ,38)+nzP('M178 82q34 2 24 58q-16 6-34-8q-8-34 10-50z',NZ_HJ)+`<ellipse cx="190" cy="110" rx="13" ry="17" transform="rotate(35 190 110)" fill="${NZ_SK}" stroke="${NZ_LN}" stroke-width="2"/>`+nzL('M150 130L140 162L126 180',NZ_HJ,12)+nzO(124,184,7,NZ_SK);
const nzWSajdah=nzP('M46 218q2-30 34-32l66 4l8 28z',NZ_DR)+nzP('M70 190q26-32 68-12q28 12 36 34l-22 6q-40-16-82-6z',NZ_HJ)+nzP('M160 188q40-10 46 28q-22 8-44 0q-14-16-2-28z',NZ_HJ)+`<ellipse cx="196" cy="208" rx="10" ry="13" transform="rotate(60 196 208)" fill="${NZ_SK}" stroke="${NZ_LN}" stroke-width="2"/>`+nzL('M140 206L178 217',NZ_HJ,11)+nzP('M178 212h20q8 4 0 9h-20z',NZ_SK);
const nzWSit=nzP('M60 218q0-34 40-38h54q28 12 24 38q-60 10-118 0z',NZ_DR)+nzP('M62 214q-28 4-34-8q14-10 36-4z',NZ_SK)+nzHeadW(124,78)+nzP('M97 112q27 18 54 0l12 66q-40 17-78 0z',NZ_HJ)+nzL('M102 124L96 168L112 188',NZ_HJ,12)+nzL('M146 124L154 168L140 188',NZ_HJ,12)+nzO(114,193,8,NZ_SK)+nzO(139,193,8,NZ_SK);
const nzWHands=nzCircle(nzL('M22 92L86 124',NZ_HJ,44)+nzL('M218 92L154 124',NZ_HJ,44)+nzP('M76 108q50-6 108 14q14 6 8 16q-6 8-24 6l-90-12z',NZ_SK)
  +nzP('M164 110q-14-10-58-4q-22 4-34 18q-2 12 12 14l26-4z',NZ_SK)+nzL('M112 110L60 108',NZ_SK,9)+nzL('M112 120L58 120',NZ_SK,9)+nzL('M112 130L62 132',NZ_SK,9)+nzL('M112 140L74 143',NZ_SK,8));
const NZ_FW={
  stand:()=>nzSvg(nzWFront(nzL('M96 96L90 140L92 162',NZ_HJ,12)+nzL('M144 96L150 140L148 162',NZ_HJ,12)+nzO(92,167,6,NZ_SK)+nzO(148,167,6,NZ_SK)),'Woman standing with feet together'),
  takbir:()=>nzSvg(nzWFront(nzWUp),'Woman raising her hands to shoulder height'),
  tied:()=>nzSvg(nzWFront(nzWChest),'Woman standing with hands on the chest'),
  hands:()=>nzSvg(nzWHands,'Right palm resting on the back of the left hand and wrist'),
  ruku:()=>nzSvg(nzWRuku,'Woman bowing slightly in ruku with knees bent'),
  sajdah:()=>nzSvg(nzWSajdah,'Woman in sajdah, low and close to the ground'),
  sit:()=>nzSvg(nzWSit,'Woman sitting on her left hip with both feet out to the right'),
  finger:()=>NZ_FIG.finger().replaceAll(NZ_TH,NZ_HJ),
  salamR:()=>nzSvg(nzWFront(nzL('M96 96L90 140L104 166',NZ_HJ,12)+nzL('M144 96L150 140L136 166',NZ_HJ,12),-1)+nzArrow('M76 26q-18 14-12 36M56 52l8 11l11-7'),'Woman turning her face to her right')
};

/* ----- recitations: a = Arabic, l = how to say it, e = English, u = Urdu ----- */
const NZ_R={
 takbir:{a:'اَللّٰهُ اَكْبَرُ',l:'Allahu Akbar',e:'Allah is the Greatest.',u:'اللہ سب سے بڑا ہے۔'},
 sana:{a:'سُبْحٰنَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَاۤ اِلٰهَ غَیْرُكَ',l:'Subhanakal-lahumma wa bihamdika, wa tabarakasmuka, wa ta’ala jadduka, wa la ilaha ghairuk',e:'Glory be to You, O Allah, and praise. Blessed is Your name, exalted is Your majesty, and there is no god but You.',u:'اے اللہ! تو پاک ہے اور تیری ہی تعریف ہے، تیرا نام برکت والا ہے، تیری شان بلند ہے، اور تیرے سوا کوئی معبود نہیں۔'},
 taawwuz:{a:'اَعُوْذُ بِاللّٰهِ مِنَ الشَّیْطٰنِ الرَّجِیْمِ',l:'A’udhu billahi minash-shaitanir-rajeem',e:'I seek refuge in Allah from the rejected Shaitan.',u:'میں شیطان مردود سے اللہ کی پناہ مانگتا ہوں۔'},
 bismillah:{a:'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ',l:'Bismillahir-Rahmanir-Raheem',e:'In the name of Allah, the Most Merciful, the Especially Merciful.',u:'اللہ کے نام سے جو بڑا مہربان، نہایت رحم والا ہے۔'},
 fatiha:{a:'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِیْنَ ۙ الرَّحْمٰنِ الرَّحِیْمِ ۙ مٰلِكِ یَوْمِ الدِّیْنِ ؕ اِیَّاكَ نَعْبُدُ وَاِیَّاكَ نَسْتَعِیْنُ ؕ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِیْمَ ۙ صِرَاطَ الَّذِیْنَ اَنْعَمْتَ عَلَیْهِمْ ۙ غَیْرِ الْمَغْضُوْبِ عَلَیْهِمْ وَلَا الضَّآلِّیْنَ',l:'Alhamdu lillahi rabbil-’alameen. Ar-rahmanir-raheem. Maliki yawmid-deen. Iyyaka na’budu wa iyyaka nasta’een. Ihdinas-siratal-mustaqeem. Siratal-ladheena an’amta ’alaihim, ghairil-maghdubi ’alaihim wa lad-dalleen.',e:'All praise is for Allah, Lord of all worlds, the Most Merciful, the Especially Merciful, Master of the Day of Judgment. You alone we worship and You alone we ask for help. Guide us on the straight path, the path of those You have blessed, not of those who earned anger, nor of those who went astray.',u:'سب تعریفیں اللہ کے لیے ہیں جو تمام جہانوں کا رب ہے۔ بڑا مہربان، نہایت رحم والا۔ بدلے کے دن کا مالک۔ ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔ ہمیں سیدھا راستہ دکھا۔ ان لوگوں کا راستہ جن پر تو نے انعام کیا، نہ ان کا جن پر غضب ہوا اور نہ گمراہوں کا۔'},
 ameen:{a:'اٰمِیْنَ',l:'Ameen (quietly)',e:'O Allah, accept.',u:'اے اللہ! قبول فرما۔'},
 ikhlas:{a:'قُلْ هُوَ اللّٰهُ اَحَدٌ ۚ اَللّٰهُ الصَّمَدُ ۚ لَمْ یَلِدْ ۙ وَلَمْ یُوْلَدْ ۙ وَلَمْ یَكُنْ لَّهٗ كُفُوًا اَحَدٌ',l:'Qul huwallahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakul-lahu kufuwan ahad.',e:'Say: He is Allah, the One. Allah, on whom all depend. He has no child, nor was He born. And there is none equal to Him.',u:'کہہ دو: وہ اللہ ایک ہے۔ اللہ بے نیاز ہے۔ نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد ہے۔ اور کوئی اس کے برابر نہیں۔'},
 ruku:{a:'سُبْحَانَ رَبِّیَ الْعَظِیْمِ',l:'Subhana Rabbiyal-’Azeem (3 times)',e:'Glory be to my Lord, the Most Great.',u:'پاک ہے میرا رب جو عظمت والا ہے۔'},
 samia:{a:'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهٗ',l:'Sami’allahu liman hamidah (while rising)',e:'Allah hears the one who praises Him.',u:'اللہ نے اس کی سن لی جس نے اس کی تعریف کی۔'},
 hamd:{a:'رَبَّنَا لَكَ الْحَمْدُ',l:'Rabbana lakal-hamd (once upright)',e:'Our Lord, all praise is Yours.',u:'اے ہمارے رب! تمام تعریف تیرے ہی لیے ہے۔'},
 sajda:{a:'سُبْحَانَ رَبِّیَ الْاَعْلٰى',l:'Subhana Rabbiyal-A’la (3 times)',e:'Glory be to my Lord, the Most High.',u:'پاک ہے میرا رب جو سب سے بلند ہے۔'},
 jalsa:{a:'اَللّٰهُمَّ اغْفِرْ لِیْ',l:'Allahummagh-fir lee (optional)',e:'O Allah, forgive me.',u:'اے اللہ! مجھے بخش دے۔'},
 tashahhud:{a:'اَلتَّحِیَّاتُ لِلّٰهِ وَالصَّلَوٰتُ وَالطَّیِّبٰتُ ؕ اَلسَّلَامُ عَلَیْكَ اَیُّهَا النَّبِیُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهٗ ؕ اَلسَّلَامُ عَلَیْنَا وَعَلٰى عِبَادِ اللّٰهِ الصّٰلِحِیْنَ ؕ اَشْهَدُ اَنْ لَّاۤ اِلٰهَ اِلَّا اللّٰهُ وَاَشْهَدُ اَنَّ مُحَمَّدًا عَبْدُهٗ وَرَسُوْلُهٗ',l:'At-tahiyyatu lillahi was-salawatu wat-tayyibat. As-salamu ’alaika ayyuhan-nabiyyu wa rahmatullahi wa barakatuh. As-salamu ’alaina wa ’ala ’ibadillahis-saliheen. Ash-hadu al-la ilaha illallahu wa ash-hadu anna Muhammadan ’abduhu wa rasooluh.',e:'All worship by word, body and wealth is for Allah. Peace be upon you, O Prophet, and Allah’s mercy and blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and Messenger.',u:'تمام زبانی، بدنی اور مالی عبادتیں اللہ کے لیے ہیں۔ اے نبی! آپ پر سلام ہو اور اللہ کی رحمت اور برکتیں۔ ہم پر اور اللہ کے نیک بندوں پر سلام ہو۔ میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں، اور گواہی دیتا ہوں کہ محمد (صلی اللہ علیہ وسلم) اس کے بندے اور رسول ہیں۔'},
 durood:{a:'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَّعَلٰۤى اٰلِ مُحَمَّدٍ كَمَا صَلَّیْتَ عَلٰۤى اِبْرٰهِیْمَ وَعَلٰۤى اٰلِ اِبْرٰهِیْمَ اِنَّكَ حَمِیْدٌ مَّجِیْدٌ ؕ اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَّعَلٰۤى اٰلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰۤى اِبْرٰهِیْمَ وَعَلٰۤى اٰلِ اِبْرٰهِیْمَ اِنَّكَ حَمِیْدٌ مَّجِیْدٌ',l:'Allahumma salli ’ala Muhammadin wa ’ala aali Muhammad, kama sallaita ’ala Ibraheema wa ’ala aali Ibraheem, innaka Hameedum-Majeed. Allahumma barik ’ala Muhammadin wa ’ala aali Muhammad, kama barakta ’ala Ibraheema wa ’ala aali Ibraheem, innaka Hameedum-Majeed.',e:'O Allah, send mercy on Muhammad and his family as You did on Ibrahim and his family; You are Praiseworthy, Glorious. O Allah, bless Muhammad and his family as You blessed Ibrahim and his family; You are Praiseworthy, Glorious.',u:'اے اللہ! محمد اور ان کی آل پر رحمت نازل فرما جیسے تو نے ابراہیم اور ان کی آل پر نازل فرمائی، بے شک تو تعریف والا، بزرگی والا ہے۔ اے اللہ! محمد اور ان کی آل پر برکت نازل فرما جیسے تو نے ابراہیم اور ان کی آل پر برکت نازل فرمائی، بے شک تو تعریف والا، بزرگی والا ہے۔'},
 dua:{a:'اَللّٰهُمَّ اِنِّیْ ظَلَمْتُ نَفْسِیْ ظُلْمًا كَثِیْرًا وَّلَا یَغْفِرُ الذُّنُوْبَ اِلَّاۤ اَنْتَ فَاغْفِرْ لِیْ مَغْفِرَةً مِّنْ عِنْدِكَ وَارْحَمْنِیْ اِنَّكَ اَنْتَ الْغَفُوْرُ الرَّحِیْمُ',l:'Allahumma inni zalamtu nafsi zulman katheeran, wa la yaghfirudh-dhunooba illa Anta, faghfir lee maghfiratam-min ’indika warhamni, innaka Antal-Ghafoorur-Raheem',e:'O Allah, I have wronged myself greatly, and no one forgives sins but You. So forgive me with forgiveness from You and have mercy on me. You are the Forgiving, the Merciful.',u:'اے اللہ! میں نے اپنی جان پر بہت ظلم کیا، اور تیرے سوا کوئی گناہ معاف نہیں کر سکتا، پس اپنی طرف سے مجھے بخش دے اور مجھ پر رحم فرما، بے شک تو ہی بخشنے والا، رحم کرنے والا ہے۔'},
 salam:{a:'اَلسَّلَامُ عَلَیْكُمْ وَرَحْمَةُ اللّٰهِ',l:'As-salamu ’alaikum wa rahmatullah (right, then left)',e:'Peace and the mercy of Allah be upon you.',u:'تم پر سلامتی اور اللہ کی رحمت ہو۔'},
 qunut:{a:'اَللّٰهُمَّ اِنَّا نَسْتَعِیْنُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَیْكَ وَنُثْنِیْ عَلَیْكَ الْخَیْرَ ؕ وَنَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ یَّفْجُرُكَ ؕ اَللّٰهُمَّ اِیَّاكَ نَعْبُدُ وَلَكَ نُصَلِّیْ وَنَسْجُدُ وَاِلَیْكَ نَسْعٰى وَنَحْفِدُ وَنَرْجُوْا رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ اِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',l:'Allahumma inna nasta’eenuka wa nastaghfiruk, wa nu’minu bika wa natawakkalu ’alaik, wa nuthni ’alaikal-khair, wa nashkuruka wa la nakfuruk, wa nakhla’u wa natruku may-yafjuruk. Allahumma iyyaka na’budu, wa laka nusalli wa nasjud, wa ilaika nas’a wa nahfid, wa narju rahmataka wa nakhsha ’adhabak, inna ’adhabaka bil-kuffari mulhiq.',e:'O Allah, we seek Your help and forgiveness, we believe in You, rely on You and praise You with all good. We thank You and are not ungrateful, and we leave whoever disobeys You. O Allah, You alone we worship; for You we pray and prostrate; to You we hasten. We hope for Your mercy and fear Your punishment, which surely reaches those who deny.',u:'اے اللہ! ہم تجھ سے مدد اور بخشش مانگتے ہیں، تجھ پر ایمان لاتے اور بھروسا کرتے ہیں، تیری اچھی تعریف کرتے ہیں، تیرا شکر کرتے ہیں، ناشکری نہیں کرتے، اور جو تیری نافرمانی کرے اسے چھوڑتے ہیں۔ اے اللہ! ہم تیری ہی عبادت کرتے ہیں، تیرے ہی لیے نماز پڑھتے اور سجدہ کرتے ہیں، تیری ہی طرف دوڑتے ہیں، تیری رحمت کی امید رکھتے اور تیرے عذاب سے ڈرتے ہیں، بے شک تیرا عذاب کافروں کو پہنچنے والا ہے۔'}
};

/* ----- male prayer: figure, what to do (d), where to look (k), what to say (r) ----- */
const NZ_M=[
 {t:'Get ready and make the intention',f:'stand',k:'At the spot where your forehead will go in sajdah',
  d:['Have wudu, clean clothes and a clean place, and be sure the prayer time has started.','Face the qibla. Keep the feet straight, at least four fingers apart, toes towards the qibla.','Keep the ankles uncovered.','Niyyah is the intention in your heart: which prayer, how many rak’ahs, for Allah, facing the qibla (and “behind this imam” in congregation).','Saying it aloud is not required. Example in your heart: “I am praying the two fard of Fajr for Allah.”']},
 {t:'Raise the hands and say Takbir',f:'takbir',k:'At the place of sajdah',
  d:['Raise both hands until the thumbs are level with the earlobes.','Palms face the qibla; fingers stay natural.','Say Allahu Akbar as you raise them. The prayer has now begun.'],r:['takbir']},
 {t:'Fold the hands below the navel',f:'tied',k:'At the place of sajdah',
  d:['Bring the hands down and tie them just below the navel.','Stand straight and calm.'],more:'hands'},
 {t:'Sana, Ta’awwudh and Bismillah',f:'tied',k:'At the place of sajdah',
  d:['Recite quietly: Sana first, then Ta’awwudh, then Bismillah.','Behind an imam, recite only Sana, then stay silent.','Recite so that your lips and tongue move.'],r:['sana','taawwuz','bismillah']},
 {t:'Surah Al-Fatiha, then another surah',f:'tied',k:'At the place of sajdah',
  d:['Recite Al-Fatiha, then say Ameen quietly.','Add a surah, or at least three short verses or one long verse. Surah Al-Ikhlas is shown as an example.','Behind an imam you do not recite; listen and stay silent.'],r:['fatiha','ameen','bismillah','ikhlas']},
 {t:'Ruku (bowing)',f:'ruku',k:'Towards your feet',
  d:['Say Allahu Akbar and bow.','Keep the back flat, with the head level with it, neither raised nor lowered.','Hold the knees with fingers spread. Arms and legs stay straight.','Say the tasbih calmly, at least three times.'],r:['ruku']},
 {t:'Stand up straight (Qawmah)',f:'stand',k:'At the place of sajdah',
  d:['Rise saying Sami’allahu liman hamidah.','Once fully upright, say Rabbana lakal-hamd. Arms stay at your sides.','Do not go down before you are completely straight.','Behind an imam, say only Rabbana lakal-hamd.'],r:['samia','hamd']},
 {t:'First Sajdah (prostration)',f:'sajdah',k:'Towards the tip of the nose',
  d:['Say Allahu Akbar and go down: knees first, then hands, then nose, then forehead.','Keep the face between the hands, thumbs level with the earlobes, fingers together pointing to the qibla.','Elbows off the floor and away from the sides; stomach away from the thighs.','Toes stay on the floor, bent towards the qibla. Do not lift both feet.','Say the tasbih at least three times.'],r:['sajda']},
 {t:'Sit between the two Sajdahs (Jalsah)',f:'sit',k:'At your lap',
  d:['Say Allahu Akbar and sit up fully straight.','Lay the left foot flat and sit on it; keep the right foot upright with toes towards the qibla.','Hands rest on the thighs, fingertips near the knees.','Stay a moment. Saying the short dua is optional.'],r:['jalsa']},
 {t:'Second Sajdah',f:'sajdah',k:'Towards the tip of the nose',
  d:['Say Allahu Akbar and do the second sajdah exactly like the first.','This completes one rak’ah.','To rise, lift the forehead, then the nose, then the hands, then the knees, and stand up saying Allahu Akbar.'],r:['sajda']},
 {t:'Second rak’ah',f:'tied',k:'At the place of sajdah',
  d:['Tie the hands again. Do not repeat Sana or Ta’awwudh.','Recite Bismillah, Al-Fatiha and another surah.','Then do ruku, qawmah and both sajdahs as before, and remain sitting.'],r:['bismillah','fatiha']},
 {t:'Sit and recite At-Tahiyyat',f:'sit',k:'At your lap',
  d:['Sit as between the two sajdahs.','At “Ash-hadu al-la” raise the right index finger, and lower it a little at “illallah”.','In a prayer of 3 or 4 rak’ahs, stand up after At-Tahiyyat (see “Three and four rak’ahs”).'],r:['tashahhud'],more:'finger'},
 {t:'Durood Ibrahim and Dua',f:'sit',k:'At your lap',
  d:['In the last sitting, after At-Tahiyyat, recite Durood Ibrahim.','Then make a dua from the Quran or Sunnah, such as this one.'],r:['durood','dua']},
 {t:'Salam: finish the prayer',f:'salamR',k:'At your shoulder',
  d:['Turn your face to the right and say the salam.','Then turn to the left and say it again.','Intend to greet the angels and the worshippers on that side.'],r:['salam']},
 {t:'Three and four rak’ahs',f:'tied',k:'At the place of sajdah',
  d:['After At-Tahiyyat in the second rak’ah, stand up saying Allahu Akbar.','Fard prayer: in the 3rd and 4th rak’ah recite only Bismillah and Al-Fatiha.','Sunnah and nafl prayers: add a surah after Al-Fatiha in every rak’ah.','Maghrib fard has three rak’ahs: sit after the third.','After the last sajdah sit for At-Tahiyyat, Durood, Dua and Salam.']},
 {t:'Witr and Dua Qunoot',f:'takbir',k:'At the place of sajdah',
  d:['Witr is three rak’ahs after Isha. Sit for At-Tahiyyat after the second.','In the third rak’ah recite Al-Fatiha and a surah.','Then raise the hands to the ears saying Allahu Akbar, tie them again, and recite Dua Qunoot.','Then go into ruku and finish the prayer as usual.'],r:['qunut']}
];
/* women: same recitations; only the points below differ (index = step in NZ_M). Deobandi sources:
   Askimam (Mawlana Fadhlur Rahman Azmi), Mufti Taqi Usmani's women's section, Darul Ifta Deoband. */
const NZ_WD={
 0:{d:['Have wudu, clean clothes and a clean place, and be sure the prayer time has started.','Cover the whole body, including the hair and wrists. Only the face, hands and feet may show.','It is better to pray at home, in the most private spot.','Face the qibla and keep the feet together.','Niyyah is the intention in your heart: which prayer, how many rak’ahs, for Allah. Saying it aloud is not required.']},
 1:{d:['Raise both hands only to shoulder height, not to the ears.','Keep the hands inside your scarf or outer cloth.','Say Allahu Akbar quietly as you raise them. The prayer has now begun.']},
 2:{t:'Place the hands on the chest',d:['Place the hands on the chest.','Keep the arms close to the body and stand calmly, feet together.']},
 3:{d:['Recite quietly: Sana first, then Ta’awwudh, then Bismillah.','Women recite quietly in every prayer, never aloud.','If praying behind a mahram imam, recite only Sana, then stay silent.']},
 5:{d:['Say Allahu Akbar and bow only as far as needed for the hands to reach the knees. The back is not made fully flat.','Keep the fingers together and rest them on the knees.','Keep the knees slightly bent, ankles together and arms close to the sides.','Say the tasbih calmly, at least three times.']},
 6:{d:['Rise saying Sami’allahu liman hamidah.','Once fully upright, say Rabbana lakal-hamd. Arms stay at your sides.','Do not go down before you are completely straight.','Behind an imam, say only Rabbana lakal-hamd.']},
 7:{d:['Say Allahu Akbar and go down. A woman may lower her chest from the start.','Do not keep the feet upright: lay them out to the right, toes towards the qibla.','Stay low and close: stomach against the thighs, arms against the sides.','Rest the forearms and elbows on the floor. Keep the fingers together, pointing to the qibla, with the face between the hands.','Say the tasbih at least three times.']},
 8:{d:['Say Allahu Akbar and sit up fully straight.','Sit on the left hip with both feet out to the right, the right shin over the left.','Rest the hands on the thighs with fingers together.','Stay a moment. Saying the short dua is optional.']},
 9:{d:['Say Allahu Akbar and do the second sajdah exactly like the first.','This completes one rak’ah.','Stand up for the next rak’ah saying Allahu Akbar, without leaning on the hands unless you need to.']},
 10:{t:'Second rak’ah',d:['Place the hands on the chest again. Do not repeat Sana or Ta’awwudh.','Recite Bismillah, Al-Fatiha and another surah quietly.','Then do ruku, qawmah and both sajdahs as before, and remain sitting.']},
 11:{d:['Sit on the left hip with both feet out to the right.','At “Ash-hadu al-la” raise the right index finger, and lower it a little at “illallah”.','In a prayer of 3 or 4 rak’ahs, stand up after At-Tahiyyat (see “Three and four rak’ahs”).']},
 15:{d:['Witr is three rak’ahs after Isha. Sit for At-Tahiyyat after the second.','In the third rak’ah recite Al-Fatiha and a surah.','Then raise the hands to shoulder height saying Allahu Akbar, place them on the chest again, and recite Dua Qunoot quietly.','Then go into ruku and finish the prayer as usual.']}
};
const NZ_W=NZ_M.map((x,i)=>({...x,...NZ_WD[i]}));
const NZ_RAK=[['Fajr','2 sunnah, 2 fard'],['Zuhr','4 sunnah, 4 fard, 2 sunnah, 2 nafl'],['Asr','4 sunnah (optional), 4 fard'],['Maghrib','3 fard, 2 sunnah, 2 nafl'],['Isha','4 sunnah (optional), 4 fard, 2 sunnah, 2 nafl, 3 witr, 2 nafl']];

/* ----- right and wrong: follows a chart certified by the Darul Ifta of Jamia Uloom Islamiyyah, Banuri Town ----- */
/* feet seen from above; a, b = how far the left and right foot are turned, gap = space between them */
const nzFootT=(x,y,a,m)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${m} 1)">${nzP('M-16-22q4-26 24-20q14 8 10 36q-4 20 2 42q2 22-16 24q-18 0-18-22q2-20-4-34z',NZ_SK)}${[[-11,-48,7],[2,-51,6],[12,-47,5],[19,-40,4]].map(t=>nzO(t[0],t[1],t[2],NZ_SK)).join('')}</g>`;
const nzFeet=(a,b,gap=70,dy=0)=>nzSvg(nzFootT(120-gap/2,130+dy,a,-1)+nzFootT(120+gap/2,130-dy,b,1),'Feet seen from above');
const nzUpright=(lean)=>nzL('M112 140L112 214',NZ_TR,20)+nzP('M104 213h28q6 9-2 10h-26z',NZ_SK)+(lean
  ?nzL('M112 138L150 82',NZ_TH,34)+nzHeadS(164,52,25)+nzL('M146 92L142 140L138 162',NZ_TH,12)
  :nzL('M112 138L112 74',NZ_TH,34)+nzHeadS(116,38,0)+nzL('M114 84L118 132L118 162',NZ_TH,12));
const nzRukuBad=nzL('M104 138L104 214',NZ_TR,20)+nzP('M96 213h28q6 9-2 10h-26z',NZ_SK)+nzL('M96 134L152 84',NZ_TH,36)+nzHeadS(178,58,-25)+nzL('M148 90L130 134L108 168',NZ_TH,12)+nzO(106,171,8,NZ_SK);
const nzSajdahBad=nzL('M46 184L30 170',NZ_SK,9)+nzL('M46 184L104 216',NZ_TR,17)+nzL('M104 216L82 172',NZ_TR,20)+nzL('M86 164L152 188',NZ_TH,34)+nzHeadS(184,200,62)+nzL('M148 188L128 214L176 217',NZ_TH,11)+nzP('M172 214h22q6 4 0 8h-22z',NZ_SK);
const nzSitBad=nzL('M70 214L64 196',NZ_SK,9)+nzL('M80 206L160 206',NZ_TR,24)+nzL('M92 196L150 208',NZ_TH,18)+nzL('M100 190L150 132',NZ_TH,36)+nzHeadS(176,112,35)+nzL('M148 140L140 176L150 190',NZ_TH,12);
/* sitting seen from behind: kind 0 = left foot flat and right upright, 1 = both upright (on the heels) */
const nzBackSit=k=>nzP('M62 196q-6-96 58-100q64 4 58 100q-58 18-116 0z',NZ_TH)+nzO(120,66,24,NZ_SK)+nzP('M96 60q24-34 48 0q-24-10-48 0z',NZ_CAP)
  +(k?nzL('M104 222L102 196',NZ_SK,16)+nzL('M136 222L138 196',NZ_SK,16):nzL('M78 212L122 214',NZ_SK,16)+nzL('M160 224L162 194',NZ_SK,16));
const nzHandsAt=(y)=>nzL(`M100 82L84 ${y-16}L108 ${y}`,NZ_TH,13)+nzL(`M140 82L156 ${y-16}L132 ${y}`,NZ_TH,13)+nzP(`M106 ${y-6}h26q8 0 8 8t-8 8h-26q-8 0-8-8t8-8z`,NZ_SK);
const nzArmsMid=nzL('M100 82L74 134L82 108',NZ_TH,13)+nzL('M140 82L166 134L158 108',NZ_TH,13)+nzHandUp(84,1).replace(/^/,'<g transform="translate(0 40)">')+'</g><g transform="translate(0 40)">'+nzHandUp(156,-1)+'</g>';
/* women */
const nzWBody=(arms)=>nzSvg(nzWFront(arms),'Woman standing');
const nzWUpHigh=nzL('M99 98L80 116L96 66',NZ_HJ,12)+nzL('M141 98L160 116L144 66',NZ_HJ,12)+`<g transform="translate(-4 -38)">${nzWMitt(100)}</g><g transform="translate(4 -38)">${nzWMitt(140)}</g>`;
const nzWLow=nzL('M96 96L86 156L112 164',NZ_HJ,12)+nzL('M144 96L154 156L128 164',NZ_HJ,12)+nzP('M106 156h28q8 0 8 8t-8 8h-28q-8 0-8-8t8-8z',NZ_SK);
const nzWRukuBad=nzL('M104 140L104 214',NZ_DR,22)+nzP('M96 213h28q6 9-2 10h-26z',NZ_SK)+nzL('M94 132L166 128',NZ_HJ,38)+nzP('M180 100q34 0 28 56q-18 8-34-4q-10-32 6-52z',NZ_HJ)+`<ellipse cx="200" cy="128" rx="11" ry="15" transform="rotate(75 200 128)" fill="${NZ_SK}" stroke="${NZ_LN}" stroke-width="2"/>`+nzL('M158 132L134 154L108 170',NZ_HJ,12)+nzO(106,173,7,NZ_SK);
const nzWSajdahBad=nzL('M46 214L40 196',NZ_SK,9)+nzL('M46 214L104 216',NZ_DR,19)+nzL('M104 216L82 172',NZ_DR,22)+nzL('M86 164L150 186',NZ_HJ,36)+nzP('M164 176q40-4 44 40q-22 8-44 0q-12-22 0-40z',NZ_HJ)+`<ellipse cx="196" cy="204" rx="10" ry="13" transform="rotate(60 196 204)" fill="${NZ_SK}" stroke="${NZ_LN}" stroke-width="2"/>`+nzL('M146 188L126 196L170 217',NZ_HJ,11);
const nzWBackSit=k=>nzP('M66 204q-14-70 28-110q26-26 52 0q42 40 28 110q-54 20-108 0z',NZ_HJ)+nzP('M96 86q-4-48 24-50q28 2 24 50q-24 12-48 0z',NZ_HJ)
  +(k?nzL('M100 220L96 206',NZ_SK,15)+nzL('M140 220L144 206',NZ_SK,15):nzL('M164 208L206 220',NZ_SK,14)+nzL('M168 196L210 204',NZ_SK,14));
const nzW2=(b,label)=>nzSvg(b,label);

/* step index -> [right drawing, wrong drawing, what to do, the mistake] */
const NZ_RW={m:{
 0:[()=>nzFeet(0,0),()=>nzFeet(-32,32),'Feet straight, toes to the qibla','Toes turned away'],
 1:[()=>NZ_FIG.takbir(),()=>nzSvg(nzFront(nzArmsMid),'Hands raised too low'),'Thumbs level with the earlobes','Hands raised too low'],
 2:[()=>NZ_FIG.tied(),()=>nzSvg(nzFront(nzHandsAt(104)),'Hands held on the chest'),'Hands just below the navel','Hands high on the chest'],
 5:[()=>nzSvg(nzRuku,'Flat back'),()=>nzSvg(nzRukuBad,'Back not level'),'Back flat, head level with it','Back and head not level'],
 6:[()=>nzSvg(nzUpright(false),'Standing fully upright'),()=>nzSvg(nzUpright(true),'Still bent'),'Stand fully upright','Going down while still bent'],
 7:[()=>nzSvg(nzSajdah,'Feet on the floor'),()=>nzSvg(nzSajdahBad,'Feet lifted, arms on the floor'),'Feet on the floor, elbows raised','Feet lifted, forearms on the floor'],
 8:[()=>nzSvg(nzSit(12),'Sitting fully upright'),()=>nzSvg(nzSitBad,'Barely sitting up'),'Sit up fully straight','Going down again without sitting up'],
 11:[()=>nzSvg(nzBackSit(0),'Left foot flat, right foot upright'),()=>nzSvg(nzBackSit(1),'Sitting on both heels'),'Left foot flat, right foot upright','Sitting on both heels']
},f:{
 0:[()=>nzFeet(0,0,48),()=>nzFeet(-32,32,90),'Feet close together and straight','Feet apart and turned away'],
 1:[()=>NZ_FW.takbir(),()=>nzWBody(nzWUpHigh),'Hands up to the shoulders','Hands raised to the ears'],
 2:[()=>NZ_FW.tied(),()=>nzWBody(nzWLow),'Hands on the chest','Hands low, below the navel'],
 5:[()=>NZ_FW.ruku(),()=>nzW2(nzWRukuBad,'Back fully flat'),'Bend only as far as the knees need','Back made fully flat'],
 7:[()=>NZ_FW.sajdah(),()=>nzW2(nzWSajdahBad,'Body raised'),'Low and close to the ground','Body raised and arms apart'],
 8:[()=>nzW2(nzWBackSit(0),'Both feet out to the right'),()=>nzW2(nzWBackSit(1),'Sitting on the feet'),'Both feet out to the right','Sitting on the feet'],
 11:[()=>nzW2(nzWBackSit(0),'Both feet out to the right'),()=>nzW2(nzWBackSit(1),'Sitting on the feet'),'Both feet out to the right','Sitting on the feet']
}};
function nzRight(){const x=NZ_RW[nzG==='f'?'f':'m'][nzI];if(!x)return '';
  return `<h4>Right and wrong</h4><div class="nzrw"><figure class="ok">${x[0]()}<b>✓ Right</b><figcaption>${x[2]}</figcaption></figure><figure class="no">${x[1]()}<b>✗ Wrong</b><figcaption>${x[3]}</figcaption></figure></div>`}

/* ----- screens ----- */
/* the meaning follows the app language: English shows English and Urdu; Urdu and Roman Urdu show only their own */
function nzSay(k){const x=NZ_R[k],say=x.l.replace(/\((.*?)\)/,(m,w)=>'('+T(w)+')');return `<div class="nzr"><p class="dua-ar" lang="ar" dir="rtl">${x.a}</p><p class="dua-l" dir="ltr">${say}</p>${LANG==='ur'?'':`<p>${x.e}</p>`}${LANG==='rom'?'':`<p class="dua-u" lang="ur" dir="rtl">${x.u}</p>`}</div>`}
const nzSet=()=>nzG==='f'?[NZ_W,NZ_FW]:[NZ_M,NZ_FIG];
function nzPick(){return `<p class="sub">Choose whose prayer you want to learn.</p><div class="nzg">
  <button class="card nzc" data-nzg="m">${NZ_FIG.tied()}<b>Men</b><small>Step by step, Hanafi (Deobandi)</small></button>
  <button class="card nzc" data-nzg="f">${NZ_FW.tied()}<b>Women</b><small>Step by step, Hanafi (Deobandi)</small></button></div>`}
function nzList(){const [L]=nzSet();return `<h3 class="dgh">${nzG==='f'?'Women’s prayer':'Men’s prayer'}</h3><button class="btn ghost dback" data-nzg="">‹ Men or Women</button>
  <div class="card nzls">${L.map((s,i)=>`<button class="dli" data-nzi="${i}"><span class="nzn">${i+1}</span>${s.t}</button>`).join('')}</div>
  <button class="btn" style="width:100%" data-nzi="0">Start from step 1</button>
  <h3 class="dgh">Rak’ahs in each prayer</h3><div class="card">${NZ_RAK.map(r=>`<p class="nzk"><b>${r[0]}</b><span>${r[1]}</span></p>`).join('')}</div>
  <p class="note">Method of the Hanafi school as taught by the scholars of Deoband, following ${nzG==='f'?'Mufti Taqi Usmani’s section on women and Mawlana Fadhlur Rahman Azmi’s answer on Askimam':'Mufti Taqi Usmani’s “Perform Salah Correctly”'}. Please confirm any point you are unsure of with a scholar.</p>
  <p class="note">The right and wrong drawings follow a chart certified by the Darul Ifta of Jamia Uloom Islamiyyah, Banuri Town, Karachi.</p>`}
function nzStep(){const [L,F]=nzSet(),s=L[nzI],n=L.length,w=nzG==='f';
  return `<button class="btn ghost dback" data-nzi="-1">‹ All steps</button>
  <div class="card"><small class="nzof">Step ${nzI+1} of ${n}</small><h3 style="margin:2px 0 8px">${s.t}</h3>${F[s.f]()}
  <p class="nzlook">👁 <b>Look:</b> ${s.k}</p><ul class="nzd">${s.d.map(x=>`<li>${x}</li>`).join('')}</ul>
  ${nzRight()}
  ${s.more==='hands'?`<h4>How to hold the hands</h4>${F.hands()}<p>${w?'Put the right palm over the back of the left wrist, with the fingers close together. Do not circle the wrist as men do.':'Put the right palm on the back of the left hand. Circle the left wrist with the right thumb and little finger, and lay the other three fingers along the forearm.'}</p>`:''}
  ${s.more==='finger'?`<h4>The index finger</h4>${F.finger()}<p>Make a ring with the thumb and middle finger, fold the ring and little fingers, and point the index finger towards the qibla as you raise it.</p>`:''}
  ${s.r?`<h4>What to recite</h4>${s.r.map(nzSay).join('')}`:''}</div>
  <div class="actions">${nzI?`<button class="btn ghost" data-nzi="${nzI-1}">‹ Previous</button>`:''}${nzI+1<n?`<button class="btn" data-nzi="${nzI+1}">Next ›</button>`:`<button class="btn" data-nzi="-1">Finish</button>`}</div>`}
function vNamaz(){return !nzG?nzPick():nzI<0?nzList():nzStep()}
/* one step back; false when already on the first screen */
function nzBack(){if(nzI>=0)nzI=-1;else if(nzG)nzG=null;else return false;render();window.scrollTo(0,0);return true}
function nzClick(d){
  if(d.nzg!==undefined){nzG=d.nzg||null;nzI=-1;render();window.scrollTo(0,0);return true}
  if(d.nzi!==undefined){nzI=+d.nzi;render();window.scrollTo(0,0);return true}
  return false}
