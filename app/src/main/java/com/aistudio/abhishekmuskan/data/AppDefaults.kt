package com.aistudio.abhishekmuskan.data

import com.aistudio.abhishekmuskan.R

object AppDefaults {
    const val ABHISHEK_NAME = "Abhishek Singh"
    const val MUSKAN_NAME = "Muskan Ji"
    const val ANNIVERSARY_YEAR = 2024
    const val ANNIVERSARY_MONTH_ZERO_BASED = 5 // June
    const val ANNIVERSARY_DAY = 1
    const val WEDDING_YEAR = 2029
    const val WEDDING_MONTH_ZERO_BASED = 5 // June
    const val WEDDING_DAY = 1

    const val HERO_EYEBROW = "🌸 MERI DUNIYA, MERI MUSKAN 🌸"
    const val HERO_HEADLINE = "“Mohabbat ka safar wahan se shuru hua, jahan aapne muskurakar mera haath thama.”"
    const val HERO_SUBTEXT = "Muskan, aap meri girlfriend, best friend aur aane wale kal ki sabse khoobsurat hakeekat hain. 💕"
    const val SHAADI_TAG = "💍 Hamara Sapna: 5 Saalon Mein Shaadi & Ghar"
    const val MIXTAPE_SIDE_A = "“Hamari Dhadkan — Abhishek & Muskan”"
    const val MIXTAPE_SIDE_B = "“Tere Sang Zindagi — Meri Muskan 💕”"

    const val PERMISSION_TITLE = "“Muskan Ji, Kya Aap Aage Badhne Ki Ijazat Deti Hain?”"
    val permissionShayari = listOf(
        "“Tere aane se meri har subah gulabi ho gayi, 🌸",
        "Meri har khushi ab tere naam ki aadi ho gayi... 💖",
        "Ijazat ho toh le chalun aapko us duniya mein, ✨",
        "Jahan meri har saans teri yaadon ki deewani ho gayi.” 🌹"
    )
    const val PERMISSION_BTN = "Haan, Mujhe Hamari Duniya Mein Le Chaliye ↗ 💕"

    val timeline: List<TimelineItem> = listOf(
        TimelineItem(
            id = 0,
            badge = "01 — The Day It Started (1 June 2024) 💫",
            title = "Pehli Mulaqat aur Pehli Baat — 1 June 2024",
            desc = "“1 June 2024 ka wo khoobsurat din jab hum pehli baar mile the... Mujhe tab nahi pata tha ki ek din aap meri zindagi ka itna anmol hissa ban jaogi.” Wo pehli jhijhak, wo pehli smile aaj bhi dil mein taaza hai.",
            imageRes = R.drawable.love1,
            reactionLabel = "Pyaari Yaad ❤️"
        ),
        TimelineItem(
            id = 1,
            badge = "02 — When I Realized 💖",
            title = "Jab Dil Ne Kaha: Yahi Hai Meri Manzil",
            desc = "Ek aisa pal jab aapne bina bole meri fikar ki thi. Us din ehsaas hua ki mujhe poori zindagi sirf aapka saath aur aapka sukoon chahiye.",
            imageRes = R.drawable.love4,
            reactionLabel = "Hamesha Saath 💖"
        ),
        TimelineItem(
            id = 2,
            badge = "03 — Growth & Best Friend 🤝",
            title = "Har Mod Par Saath",
            desc = "Hum sirf hase nahi, humne ek doosre ki pareshaniyon ko baanta. Aap meri favourite guide aur meri best dost ban gayi.",
            imageRes = R.drawable.love5,
            reactionLabel = "Best Friend 🌷"
        ),
        TimelineItem(
            id = 3,
            badge = "04 — Future Dreams 💍",
            title = "Shaadi Aur Hamara Parivaar",
            desc = "Padhai poori karke ek doosre ke naam ka sahara banna aur aane wale 5 saalon mein shaadi karke ek pyaara sa ghar basane ka sapna.",
            imageRes = R.drawable.love8,
            reactionLabel = "Ek Duje Ke Liye 💍"
        )
    )

    val vows: List<VowItem> = listOf(
        VowItem(1, "🛡️", "Hifazat Aur Dhal Ka Waada", "“Zindagi mein chahe kaisa bhi toofan aaye, main hamesha aapke aage dhal bankar khada rahunga. Aapki aankh mein kabhi dukh ka ek aansu nahi aane dunga.”"),
        VowItem(2, "✨", "Aapki Muskan Ki Zimmedari", "“Aapka naam hi 'Muskan' hai, aur is muskan ko har roz zinda rakhna mera sabse bada farz aur khushi hogi. Aapka chehra hamesha khilta rahega.”"),
        VowItem(3, "🕊️", "Atut Aitbaar Aur Sach", "“Duniya chahe jo kahe, mera vishwas hamesha sirf aap par hoga. Hamare beech kabhi jhooth ki deewar nahi aayegi, sirf be-inteha sachai hogi.”"),
        VowItem(4, "🎓", "Aapke Sapno Ko Pankh Dena", "“Aapki padhai, career aur har choti-badi khwahish mein main aapka sabse pehla cheerleader bankar aapko manzil tak pahunchaunga.”"),
        VowItem(5, "🫂", "Gusse Mein Bhi Hath Na Chhodna", "“Narazgi chahe kitni bhi ho, gussa chahe kitna bhi aaye—mera hath aapke hath se kabhi alag nahi hoga. Baat karke har baat suljhayenge.”"),
        VowItem(6, "🏡", "Parivaar Aur Izzat Ka Samman", "“Aapke apno ko apne parivaar se badhkar aadar dunga. Hamare aane wale ghar ko prem, samman aur shanti ka mandir banayenge.”"),
        VowItem(7, "💍", "Janmo Janam Tak Muskan Ka Abhishek", "“Is janam mein hi nahi, balki har aane wale janam mein bhagwan se sirf aapko maangunga. Main hamesha sirf aur sirf aapka hoon.”")
    )

    val reasons: List<String> = listOf(
        "Aap bina bole meri thakaan aur mera dukh samajh leti hain. 🌸",
        "Aapki muskurahat mere kharab se kharab din ko roshan kar deti hai. ✨",
        "Aap mere sapnon par mujhse zyada bharosa karti hain. 💖",
        "Aap jab mera haath thamein, tab duniya ka har darr chhota lagta hai. 🤝",
        "Aap meri sabse achhi dost aur sabse pyaari guide hain. 🌷",
        "Aapki care bilkul mummy ke dulaar jaisi shanti deti hai. 🤍",
        "Aapke saath har aam pal bhi yaadgaar ban jaata hai. 💫",
        "Main aapse aadhi raat ko bhi dil ki baat bina dare keh sakta hoon. 💌",
        "Hum chahe kitne bhi chup rahein, wo khamoshi bhi pyari lagti hai. 🕊️",
        "Aapki har dua mein sabse pehla hissa mera hota hai. 🌹",
        "Aapki masoom zidd mujhe har baar jeet leti hai. 🥰",
        "Aapne mujhe sikhaya ki sachi mohabbat kya hoti hai. 💕",
        "Aapke saath shaadi karke apna parivaar basana mera sabse bada sapna hai. 💍",
        "Aap meri har safalta par mujhse zyada khush hoti hain. 🏆",
        "Aapki awaz sunte hi mere dil ka har bojh halka ho jata hai. 🎶",
        "Aap meri har choti pasand aur na-pasand ka khayal rakhti hain. 🍓",
        "Aap jab sharmane lagti hain, tab aapse khoobsurat kuch nahi lagta. 😳",
        "Aapne mujhe ek behtar insaan aur sachcha humsafar banaya. 🌟",
        "Hamari ladai chahe 5 minute chale, par bina baat kiye hum reh nahi sakte. 🫂",
        "The Ultimate Truth: Meri har saans aur aakhri heartbeat sirf Muskan ji ke naam hai. ❤️"
    )

    val openWhenLetters: List<OpenWhenLetter> = listOf(
        OpenWhenLetter("night", "🌙", "Open When You Can't Sleep", "Jab aadhi raat ko neend na aaye aur khayal sata rahe hon...", "Jab Aadhi Raat Ko Neend Na Aaye 🌙", "“Meri Pyaari Muskan, agar abhi raat ke 2 baj rahe hain aur aapko neend nahi aa rahi, toh sabse pehle thoda paani pijiye aur lambi saans lijiye. Aankhein band karke mehsoos kijiye ki main aapke bilkul kareeb hoon, aapke sar par ungliyan pher raha hoon aur dheeme se keh raha hoon—'Sab theek ho jayega meri jaan, so jaao, kal ek naya aur khoobsurat din hoga.' Main hamesha aapke saath hoon.”"),
        OpenWhenLetter("angry", "🥺", "Open When You Are Angry With Me", "Jab meri kisi galti se aapka dil dukha ho aur aap naraz hon...", "Jab Aap Mujhse Naraz Hon 🥺", "“Muskan Ji, agar meri kisi nadani, baat ya galti se aapka dil dukha hai, toh main haath jodkar aapse maafi maangta hoon. Mera maqsad kabhi aapki aankhon mein aansu lana nahi ho sakta. Naraz hone ka poora haq hai aapka, par mujhse door mat hona. Ek baar phone karke mujhe daant lijiye, par apni muskurahat mat chhupaiye.”"),
        OpenWhenLetter("low", "🌧️", "Open When You Feel Overwhelmed", "Jab padhai ya zindagi ki thakan aap par haavi ho rahi ho...", "Jab Dil Thaka Hua Aur Pareshan Ho 🌧️", "“Muskan, aap meri sabse mazboot taqat hain. Zindagi aur padhai kabhi kabhi insaan ko thaka deti hai, par yaad rakhiye aap akele nahi hain. Jab tak aapka Abhishek zinda hai, aap par koi aanch nahi aane dega. Thoda sa aaram kijiye, hum dono milkar har mushkil ko jeet lenge.”"),
        OpenWhenLetter("doubt", "💖", "Open When You Wonder How Much I Love You", "Jab aapko ehsaas chahiye ho ki aap mere liye kitni anmol hain...", "Jab Jaan-na Ho Ki Main Kitna Pyaar Karta Hoon 💖", "“Agar aasmaan ke taare gin sakte ho, ya samandar ki boondein gin sakte ho, toh hi mera pyaar naap sakogi. Muskan, maine aapse sirf waqt bitane ke liye pyaar nahi kiya—maine aapko apni poori rooh, apni zindagi aur apna aane wala har pal sonp diya hai. You are my forever.”"),
        OpenWhenLetter("proud", "🎉", "Open When You Achieved Something Big", "Jab aapne koi nayi manzil haasil ki ho aur jashn manana ho...", "Jab Aapne Kuch Bada Haasil Kiya Ho 🎉", "“WOOHOO! Mujhe hamesha se pata tha ki meri Muskan kuch bhi kar sakti hai! Aapki is kamiyabi par duniya mein agar koi sabse zyada khush aur proud hai, toh wo main hoon. Aap hamesha isi tarah unchaiyan chhuyein, main har jeet par aapke liye taaliyan bajata rahunga!”"),
        OpenWhenLetter("hug", "🤗", "Open When You Need a Tight Hug", "Jab bas ek lambi aur shaant jhappi ki zaroorat ho...", "Jab Ek Tight Virtual Hug Ki Zaroorat Ho 🤗", "“Apni dono baazuon ko apne ird-gird kasein aur aankhein band karein... Ye Abhishek ki taraf se ek sabse warm, sabse tight aur sabse pyaar bhari jhappi hai. Jahan koi darr nahi, koi fikar nahi—sirf sukoon hai. I love you, meri gudiya.”")
    )

    val moods: List<MoodItem> = listOf(
        MoodItem("miss", "🥺 I Miss You", "Jab Meri Yaad Sataye 🥺", "“Agar abhi main paas nahi hoon, toh bhi meri har saans aur khayal sirf aapke ird-gird ghoomte hain. Apni aankhein band kijiye aur mehsoos kijiye—main kahin door nahi hoon. Meri rooh hamesha aapke paas hai.”"),
        MoodItem("low", "🌧️ I Feel Low", "Jab Dil Pareshan Ho 🌧️", "“Muskan, khud par kabhi shaq mat karna. Aap meri sabse badi taqat hain. Ye bura din guzar jayega, aur hum dono har mushkil ko has kar jeet lenge. Abhishek aapka haath kabhi nahi chhodega.”"),
        MoodItem("smile", "✨ Make Me Smile", "Chehre Par Muskan Ke Liye ✨", "“Aap janti hain duniya ka sabse pyara nazara kya hai? Jab aap khilkhilakar hasti hain. Aapki us muskan ki hifazat karna meri zindagi ka mission hai!”"),
        MoodItem("remind", "💍 Remind Me of Us", "Hamare Rishte Ka Ehsaas 💍", "“1 June 2024 se shuru hua hamara safar, aur aane wale 50 saal bhi aapke saath bitane ka sapna hai. Aap meri thi, hain aur hamesha rahengi.”"),
        MoodItem("hug", "🤗 Need a Hug", "Ek Sukoon Bhari Jhappi 🤗", "“Apni aankhein band karein aur dono baazuon ko seene se lagaayein. Ye Abhishek ki taraf se ek sabse warm, tight aur comforting jhappi hai jahan koi darr nahi sirf pyaar hai.”"),
        MoodItem("anxious", "🕊️ Feeling Anxious", "Ghabrahat Ke Waqt Shanti 🕊️", "“Ek gehri saans lijiye meri jaan. Kuch bhi bura nahi hone dunga. Main aapke aage dhal bankar khada hoon. Sab theek ho jayega, shanti mehsoos kijiye.”"),
        MoodItem("angry", "😡 Angry With You", "Jab Mujh Par Gussa Aaye 😡", "“Agar meri kisi baat ya nadani se aapka dil dukha hai, toh main haath jodkar maafi maangta hoon. Aapka gussa hona lazmi hai, par mujhse door mat hona. Chahe daant lijiye, par gusse me khana mat chhodiye!”"),
        MoodItem("sleep", "🌙 Can't Sleep", "Jab Neend Na Aa Rahi Ho 🌙", "“Saari fikar aur thakan ko side mein rakh dijiye. Sochiye hamare aane wale pyare se ghar aur 1 June 2024 ke us khoobsurat din ke baare mein. So jaao meri gudiya, kal ek naya aur haseen din hoga.”"),
        MoodItem("cry", "😢 Feel Like Crying", "Jab Rone Ka Dil Kare 😢", "“Apne aansu mat chhupaiye, par ye yaad rakhiye ki aapka ek aansu mere seene par bojh ban jaata hai. Ro lijiye, apna dil halka kijiye, par uske baad muskurakar mujhe batayiye ki main kya karoon aapko hasane ke liye.”"),
        MoodItem("insecure", "🤍 Insecure / Doubting", "Jab Khud Par Shaq Ho 🤍", "“Muskan, aap bhagwan ka sabse anmol tohfa hain. Aap jaisi masoom, sachchi aur pyari ladki is poori duniya me doosri nahi hai. Meri poori kismat aapke aane se sanwar gayi hai.”"),
        MoodItem("tired", "💆‍♀️ Stressed / Tired", "Jab Padhai Ya Kaam Se Thak Gayi Hon 💆‍♀️", "“Ab bas kitaab ya phone rakh dijiye aur thoda aaram kijiye. Aapne bohot mehnat ki hai. Aapka Abhishek aap par bohot garv (proud) karta hai!”"),
        MoodItem("proud", "🎉 Proud of Something", "Jab Aapne Kuch Bada Haasil Kiya Ho 🎉", "“Mujhe hamesha se pata tha ki meri Muskan kuch bhi kar sakti hai! Aapki kamiyabi par agar duniya me koi sabse zyada jhoom raha hai, toh wo aapka Abhishek hai!”"),
        MoodItem("first-meet", "🌸 1 June 2024", "1 June 2024 Ki Pyaari Mulaqat 🌸", "“Wo pehla din... wo pehli jhijhak aur wo pehla ehsaas jab humne ek dusre ko dekha tha. Tab se lekar aaj tak meri har saans me sirf Muskan ka naam hai.”"),
        MoodItem("future", "🏡 Our Future Home", "Hamare Naye Ghar Ka Sapna 🏡", "“Ek chota sa pyara sa ghar, subah ki chai ek saath, sham ki balcony baatein, aur 5 saalon me aapko dulhan bana kar us ghar me lana. Ye sapna hum milkar sach karenge.”"),
        MoodItem("lonely", "🕯️ Feeling Alone", "Jab Akela-pan Mehsoos Ho 🕯️", "“Aap kabhi akeli nahi ho sakti Muskan. Meri har dua, meri har heartbeat aur mera har khayal har waqt aapke saath rehta hai. Dil par haath rakhiye, main wahin hoon.”"),
        MoodItem("fight", "🤝 After a Fight", "Choti Si Ladai Ke Baad 🤝", "“Hum lad sakte hain, gussa ho sakte hain, par ek doosre ke bina ek pal bhi nahi jee sakte. Aayiye gale lag jaayiye aur is ladai ko hamesha ke liye bhula dein!”")
    )

    val chits: List<String> = listOf(
        "Aapki muskurahat mere din ka sabse khoobsurat hissa hai! ✨",
        "Duniya ki har khushi ek taraf, aur aapka 'haanji' kehna ek taraf. 💖",
        "Aapki aankhon mein jo masoomiyat hai, wo mujhe har roz jeet leti hai. 🌸",
        "Abhishek sirf Muskan ka hai, ye baat patthar par lakeer hai! 💍",
        "Jab aap baal baandh kar aati hain, tab meri jaan nikal jaati hai! 🥰",
        "Aane wale 50 saal baad bhi main aapse isi tarah be-panah mohabbat karunga. 🕊️",
        "Aap mere liye bhagwan ka sabse anmol vardaan hain. 🤍",
        "Aap jab khulkar hasti hain, toh poora kamra roshan ho jata hai! ☀️",
        "Kabhi khud ko kamzor mat samajhna, meri taqat aap se hi hai. 🛡️",
        "Ek din hamara apna pyara sa ghar hoga jahan sirf hamari khushiyan hongi. 🏡",
        "Aaj meri taraf se aapse ek extra tight hug claimable hai! 🤗",
        "Aapki awaz mein jo mithaas hai, wo duniya ki kisi dhun mein nahi. 🎶"
    )

    val scratchCoupons: List<ScratchCoupon> = listOf(
        ScratchCoupon(0, "🍨", "Unlimited Hugs & Midnight Ice Cream Treat", "No complaints, full pampering guaranteed!"),
        ScratchCoupon(1, "👑", "1 Full Day: Abhishek Is Your Personal Butler", "Jo aap kahogi wahi hoga, bina kisi nakhre ke!"),
        ScratchCoupon(2, "🚗", "Late Night Long Drive & Hot Chai", "Bas aap, main aur hamari pasandida dhun!"),
        ScratchCoupon(3, "💆‍♀️", "30-Minute Relaxing Head & Shoulder Massage", "Aapki saari thakan door karne ka Abhishek ka waada!"),
        ScratchCoupon(4, "🍝", "Abhishek Cooks Your Favourite Dish / Maggi", "Special chef service made with 100% love!"),
        ScratchCoupon(5, "📜", "Personalized Handwritten Love Shayari / Letter", "Sirf aapke liye likhi hui romantic panktiyan!"),
        ScratchCoupon(6, "📸", "100-Photo Cute Candid Photoshoot of Muskan", "Har angle se aapki sundarta capture karne ka coupon!"),
        ScratchCoupon(7, "🍿", "Cozy Movie & Blanket Date with Zero Distractions", "Aapki pasand ki movie aur dher saara sukoon!"),
        ScratchCoupon(8, "🕊️", "1 'Get Out of Any Fight Free' Golden Pass", "Is card ko dikhate hi Abhishek turant surrender karega!"),
        ScratchCoupon(9, "🎁", "Surprise Gift on Our Very Next Meeting", "Aapke aane par ek khaas surprise gift wait karega!")
    )

    val wheelSlices: List<String> = listOf(
        "Unlimited Hugs",
        "Romantic Song",
        "Ice Cream Date",
        "Head Massage",
        "Late Drive & Chai",
        "Abhishek Says YES",
        "100 Photoshoot",
        "Surprise Gift"
    )

    val starWishes: List<String> = listOf(
        "“Aane wale 5 saalon mein aap Abhishek ke ghar ki dulhan banengi.”",
        "“Muskan ji ke chehre par hamesha khilkhilati muskurahat rahegi.”",
        "“Har janam mein Abhishek aur Muskan ki jodi amar rahegi.”",
        "“Hamari har subah ek saath aur har shaam sukoon bhari hogi.”"
    )

    val matchIcons: List<String> = listOf("🌹", "💍", "💌", "🧸", "🕊️", "💖", "👑", "✨")

    val defaultBucketList: List<BucketItem> = listOf(
        BucketItem("b-1", "Kedarnath aur Vaishno Devi mein haath jodkar saath darshan 🕉️", false),
        BucketItem("b-2", "Pahadon ki thand mein subah ek pyali garam chai share karna ☕", false),
        BucketItem("b-3", "Raat ko 2 baje highway par driving with romantic slow songs 🚗", false),
        BucketItem("b-4", "Shaadi ke pavitra phere aur sindoor ka anmol lamha 💍", false),
        BucketItem("b-5", "Apna pyara sa ghar basana aur room sajayein 🏡", false),
        BucketItem("b-6", "Ek doosre ke liye bina jalaye favourite dish banana 🍳", false)
    )

    val defaultSharedLetter = SharedLetterData(
        createdAt = "2024-06-01T12:00:00.000Z",
        updatedAt = null,
        abhishekPoints = listOf(
            LetterPoint(
                id = "abh-1",
                text = "Muskan, 1 June 2024 se lekar aaj tak meri har saans par sirf aapka naam likha hai. Chahe kitni bhi doori ho, mera dil hamesha aapke paas dhadakta hai.",
                date = "1 June 2024",
                createdAt = "2024-06-01T12:00:00.000Z"
            ),
            LetterPoint(
                id = "abh-2",
                text = "Main har roz bhagwan se bas yahi prarthna karta hoon ki aane wale 5 saalon mein aap mere ghar ki dulhan bankar aao aur hum ek pyara sa parivaar banayein.",
                date = "Forever Promise"
            )
        ),
        muskanPoints = listOf(
            LetterPoint(
                id = "mus-1",
                text = "Abhishek, aap mere sabse achhe dost aur sabse pyaare humsafar hain. Aapka saath mere liye duniya ka sabse bada sukoon hai.",
                date = "My Dearest"
            )
        )
    )

    val defaultNotes: List<LoveNote> = listOf(
        LoveNote("note-def-1", "Aapki smile meri favourite cheez hai! Hamesha muskuraate rahiye", "Abhishek", "note-pink", "1 June 2024"),
        LoveNote("note-def-2", "Aap mere sabse pyare dost aur humsafar hain.", "Muskan", "note-blue", "Forever")
    )

    val bundledGallery: List<GalleryPhoto> = listOf(
        GalleryPhoto("g-1", imageRes = R.drawable.love1, caption = "Mandir ki pavitra shuruaat", polaroidCaption = "Pehli Mulaqat — 1 June 2024 🌸", album = "First Meet", tag = "Archive"),
        GalleryPhoto("g-2", imageRes = R.drawable.love2, caption = "Wo khoobsurat shaam ki baatein", polaroidCaption = "Pyari Si Shaam ☕", album = "Memories", tag = "Archive"),
        GalleryPhoto("g-3", imageRes = R.drawable.love3, caption = "Hamari ek aur pyaari yaad", polaroidCaption = "Hamari Meethi Yaad 💞", album = "Memories", tag = "Archive"),
        GalleryPhoto("g-4", imageRes = R.drawable.love4, caption = "Aapke saath har pal sukoon", polaroidCaption = "Sukoon Bhara Pal 🕊️", album = "First Meet", tag = "Archive"),
        GalleryPhoto("g-5", imageRes = R.drawable.love5, caption = "Pyaari si muskurahat", polaroidCaption = "Aapki Muskan ✨", album = "Favorites", tag = "Archive"),
        GalleryPhoto("g-6", imageRes = R.drawable.love6, caption = "Aapki aankhon mein mera jahan", polaroidCaption = "Aankhon Mein Jahan 💖", album = "Favorites", tag = "Archive"),
        GalleryPhoto("g-7", imageRes = R.drawable.love7, caption = "Aap meri khushi ki wajah hain", polaroidCaption = "Meri Khushi Ki Wajah 🥰", album = "Future Dreams", tag = "Archive"),
        GalleryPhoto("g-8", imageRes = R.drawable.love8, caption = "Haath mein haath hamesha ke liye", polaroidCaption = "Haath Mein Haath 🤝", album = "Future Dreams", tag = "Archive"),
        GalleryPhoto("g-9", imageRes = R.drawable.love9, caption = "Aapka ehsaas, sabse anmol yaad", polaroidCaption = "Anmol Ehsaas 🌹", album = "Favorites", tag = "Archive")
    )

    val studioFilters: List<StudioFilter> = listOf(
        StudioFilter("natural-glow", "Natural Glow", saturation = 1.1f, contrast = 1.05f, brightness = 10f, tintHex = 0xFFFFF4E6, tintAlpha = 0.08f),
        StudioFilter("golden-hour", "Golden Hour", saturation = 1.28f, contrast = 1.08f, brightness = 12f, tintHex = 0xFFFFB042, tintAlpha = 0.18f),
        StudioFilter("dreamy-pink", "Dreamy Pink", saturation = 1.22f, contrast = 0.96f, brightness = 14f, tintHex = 0xFFFFA0CC, tintAlpha = 0.2f),
        StudioFilter("cinematic", "Cinematic", saturation = 0.85f, contrast = 1.22f, brightness = -8f, tintHex = 0xFF104256, tintAlpha = 0.18f),
        StudioFilter("vintage-film", "Vintage Film", saturation = 0.65f, contrast = 0.92f, brightness = -2f, tintHex = 0xFFD4B27C, tintAlpha = 0.22f),
        StudioFilter("classic-bw", "Classic B&W", saturation = 0f, contrast = 1.24f, brightness = 4f),
        StudioFilter("arctic-blue", "Arctic Blue", saturation = 0.88f, contrast = 1.08f, brightness = 8f, tintHex = 0xFF70D0FF, tintAlpha = 0.2f),
        StudioFilter("retro-flash", "Retro Flash", saturation = 1.18f, contrast = 1.3f, brightness = 18f, tintHex = 0xFFFFFCEB, tintAlpha = 0.12f),
        StudioFilter("pastel-mood", "Pastel Mood", saturation = 0.92f, contrast = 0.86f, brightness = 18f, tintHex = 0xFFFFD6E0, tintAlpha = 0.18f),
        StudioFilter("luxury-gold", "Luxury Gold", saturation = 1.16f, contrast = 1.18f, brightness = 6f, tintHex = 0xFFF3D17A, tintAlpha = 0.22f)
    )

    val collageTemplates: List<CollageTemplate> = listOf(
        CollageTemplate("heart-shape", "Heart Shape Collage", 9, "Our Love In One Heart"),
        CollageTemplate("our-love-story", "Our Love Story", 6, "Our Love Story"),
        CollageTemplate("two-hearts", "Two Hearts Together", 2, "Two Hearts, One Soul"),
        CollageTemplate("romantic-polaroid", "Romantic Polaroid", 6, "Sweetest Polaroids"),
        CollageTemplate("love-scrapbook", "Love Scrapbook", 6, "Our Love Scrapbook"),
        CollageTemplate("memories-timeline", "Memories Timeline", 6, "Memories Timeline"),
        CollageTemplate("forever-together", "Forever Together", 5, "Forever Together"),
        CollageTemplate("romantic-photo-grid", "Romantic Photo Grid", 9, "Our Beautiful Memories"),
        CollageTemplate("love-letter-collage", "Love Letter Collage", 4, "A Letter From My Heart"),
        CollageTemplate("golden-memories", "Golden Memories", 6, "Golden Memories"),
        CollageTemplate("rose-garden", "Rose Garden", 6, "In Our Rose Garden"),
        CollageTemplate("our-beautiful-moments", "Our Beautiful Moments", 9, "Our Beautiful Moments")
    )

    const val GOODNIGHT_TITLE = "“Shubh Ratri, Meri Pyaari Muskan”"
    const val GOODNIGHT_QUOTE = "“Din bhar ki har pareshani ko yahin chhod kar aaram se so jaaiye. Meri duaayein aur mera pyaar aapke sirhane pehra de rahe hain. Kal subah aapse phir meethi baatein hongi. Sweet dreams, meri jaan.”"
    const val GOODNIGHT_SIGN = "— Hamesha Aapke Paas, Abhishek Singh 💕"

    const val SECRET_MESSAGE = "“Muskan, aapse door reh kar ek pal bhi jeena aasan nahi hota. Hamara rishta pavitra hai, sacha hai. Aane wale 5 saalon mein jab hum dono shaadi karke ek ho jayenge, main har roz aapka khayal isi tarah rakhunga. I love you so much!”"
    const val QUIZ_REWARD_LETTER = "“Meri Pyaari Muskan, aapne saare answers kitne pyaar se diye! Yeh game sirf points ka nahi tha, balki aapko yeh mehsoos karana tha ki meri har khushi, har pasand aur har sapne ka pehla hissa aap hain. 1 June 2024 se shuru hua hamara safar aane wale 5 saalon mein shaadi ke pavitra bandhan mein badal jayega. Thank you for making my life magical. Hamesha aapka — Abhishek.”"

    const val CERT_REG_NO = "AM-20240601-ETERNAL-∞"
    const val CERT_SANCTITY_DATE = "01 JUNE 2024"
    const val CERT_HINDI_TITLE = "॥ श्री राधा-कृष्ण साक्षी • अमर प्रेम एवं अखंड समर्पण का पवित्र प्रमाण पत्र ॥"
    const val CERT_DECLARATION = "Are bound together in an unbreakable, holy union of unconditional love, profound loyalty, and eternal devotion. Commenced under divine blessing on 1st June 2024, sanctified for their sacred Royal Wedding in 2029, and sealed to outlast time across all seven lifetimes."
    const val CERT_QUOTE = "“जहाँ अटूट विश्वास हो, सच्चा सम्मान हो और हर धड़कन में एक-दूसरे का नाम हो — वही हमारा अमर प्रेम है।”"
}
