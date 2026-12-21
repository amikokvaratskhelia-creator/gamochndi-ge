/* Gamochndi FAQ chatbot: free, rule-based, no external calls. Answers come from the site's own FAQ. */
(function () {
  if (document.getElementById('gc-fab')) return;
  var en = document.body.classList.contains('en') || document.documentElement.lang === 'en';
  var NY = Date.now() < new Date('2027-01-01T00:00:00+04:00').getTime();
  var WA = 'https://wa.me/995593519476';
  var P = en ? '/en' : '';
  var L = en ? {
    title: 'Gamochndi assistant', sub: 'Automatic answers to common questions', ph: 'Type your question…', send: 'Send', open: 'Open chat', close: 'Close chat',
    hi: 'Hello! I can answer common questions about websites, prices, SEO, ads and social media. Pick a topic or type your question.',
    tip: 'Have a question? Get an answer in seconds.', wa: 'Message us on WhatsApp', foot: 'Need a person?', more: 'Other topics',
    fb: 'I don’t have an exact answer to that. Message us on WhatsApp and we will reply soon.',
    chips: ['Prices', 'Which plan?', 'Online booking', 'Instalments', 'SEO', 'Ads', 'Social media'].concat(NY ? ['New Year offer'] : []).concat(['Contact'])
  } : {
    title: 'Gamochndi ასისტენტი', sub: 'ავტომატური პასუხები ხშირ კითხვებზე', ph: 'დაწერეთ კითხვა…', send: 'გაგზავნა', open: 'ჩატის გახსნა', close: 'ჩატის დახურვა',
    hi: 'გამარჯობა! გიპასუხებთ ხშირ კითხვებზე საიტების, ფასების, SEO-ს, რეკლამისა და სოციალური მედიის შესახებ. აირჩიეთ თემა ან დაწერეთ კითხვა.',
    tip: 'გაქვთ კითხვა? გიპასუხებთ წამებში.', wa: 'WhatsApp-ზე მოწერა', foot: 'ადამიანთან საუბარი გსურთ?', more: 'სხვა თემები',
    fb: 'ამ კითხვაზე ზუსტ პასუხს ვერ გაგცემთ. მოგვწერეთ WhatsApp-ზე და მალე გიპასუხებთ.',
    chips: ['ფასები', 'რომელი პაკეტი?', 'ონლაინ ჯავშანი', 'განვადება', 'SEO', 'რეკლამა', 'სოც. მედია'].concat(NY ? ['ახალი წლის შეთავაზება'] : []).concat(['კონტაქტი'])
  };

  /* intents: s = stems (word start; * = anywhere), w = weight factor, ka/en = answer, l = links [ka label, en label, path] */
  var I = [
    { id: 'ny', on: NY, s: ['ახალი წლ', 'ახალწლ', '*საახალწლ', 'შეთავაზ', 'აქცი', 'ფასდაკლ', '*საჩუქ', 'უფასო რილს', 'ბონუს', 'new year', 'offer', 'discount', 'promo', 'gift', 'sale', 'deal', 'free reel'],
      ka: 'ახალი წლის შეთავაზება: პირველ 5 კლიენტს საიტთან ერთად უფასოდ ვუკეთებთ მოკლე რილსს (15–25 წამი). საიტი 300 ₾-დან. შეთავაზება 31 დეკემბრამდე მოქმედებს.',
      en: 'New Year offer: the first 5 clients get a free short Reel (15–25 s) with their website. Websites from 300 ₾. The offer runs until 31 December.',
      wa: { ka: 'გამარჯობა, მინდა ახალი წლის შეთავაზება (საიტი + უფასო რილსი).', en: 'Hello, I would like the New Year offer (website + free Reel).' } },
    { id: 'demo', s: ['დემო', 'არ მომეწონ', 'თუ არ მოგვეწონ', 'თუ არ მომწონ', 'demo', 'trial', 'if i don\'t like', 'dont like', 'do not like', 'money back guarantee'],
      ka: 'დემოს 24 საათში უფასოდ გიკეთებთ. თუ არ მოგეწონათ, არაფერს იხდით. გამოგვიგზავნეთ ბიზნესის სახელი და Facebook, Instagram ან Google Maps ბმული.',
      en: 'We build your demo free within 24 hours. If you don\'t like it, you pay nothing. Send us your business name and a Facebook, Instagram or Google Maps link.',
      l: [['უფასო დემო', 'Free demo', '/#demo']] },
    { id: 'first', s: ['პირველ ადგილ', 'პირველზე', 'გარანტ', 'გპირდებით', 'first place', 'guarantee', 'number one', 'top of google', 'top 1'],
      ka: 'პირველ ადგილს გარანტიას ვერავინ მოგცემთ. სწორად აწყობილი საიტი კი კლიენტების მოსვლის შანსს ბევრად ზრდის.',
      en: 'Nobody can guarantee first place. But a well-built website greatly increases your chances of getting customers.' },
    { id: 'seoother', s: ['სხვის', 'სხვა საიტ', 'უკვე მაქვს საიტ', 'არსებულ საიტ', 'ჩემს საიტზე', 'ჩემი საიტ', 'existing site', 'existing website', 'already have a site', 'already have a website', 'someone else', 'built by others', 'my current site', 'my site'],
      ka: 'SEO-ს ვაკეთებთ მხოლოდ იმ საიტებზე, რომლებიც ჩვენ ავაწყვეთ. თუ საიტი ჯერ არ გაქვთ, ჯერ საიტს გავაკეთებთ, მერე კი SEO-ს.',
      en: 'We only do SEO on websites we built. If you do not have a website yet, we build it first and then do the SEO.' },
    { id: 'inst', s: ['განვადებ', 'ნაწილ-ნაწილ', 'ნაწილნაწილ', 'ნაწილებად', 'ნისიად', 'თვეში გადავიხად', 'თვეობით', 'instalment', 'installment', 'monthly payment', 'pay monthly', 'pay later', 'in parts', 'pay over'],
      ka: 'დიახ, ბიზნესი (100 ₾/თვე, სულ 700 ₾) და პრემიუმი (150 ₾/თვე, სულ 1050 ₾) შეგიძლიათ 7 თვეში გადაიხადოთ, პროცენტის და ბანკის გარეშე. პირველ თანხას შეკვეთის დღეს იხდით, შემდეგ კი ყოველ თვე იმავე რიცხვში, წინასწარ. სტარტი მხოლოდ ერთიანად იხდება.',
      en: 'Yes. Business (100 ₾/month, 700 ₾ total) and Premium (150 ₾/month, 1050 ₾ total) can be paid over 7 months, with no interest and no bank. You pay the first amount on the day you order, then on the same date every month, in advance. Start is paid in full only.',
      l: [['პაკეტები და ფასები', 'Plans and prices', '/pricing/']] },
    { id: 'monthly', s: ['თვიურ', 'ყოველთვიურ', 'აბონენტ', 'გადასახად', 'monthly fee', 'subscription', 'recurring', 'hidden fee', 'every month'],
      ka: 'ერთგვერდიანს (300 ₾), ბიზნესს (600 ₾) და პრემიუმს (999 ₾) თვიური გადასახადი არ აქვთ. 50 ₾ თვეში მხოლოდ სტარტს ემატება.',
      en: 'One-page (300 ₾), Business (600 ₾) and Premium (999 ₾) have no monthly fee. Only Start adds 50 ₾ a month.',
      l: [['პაკეტები და ფასები', 'Plans and prices', '/pricing/']] },
    { id: 'book', s: ['*ჯავშ', '*ჩაწერ', 'ჯავშნ', 'booking', 'book', 'appointment', 'reservation', 'reserve', 'schedule'],
      ka: 'ონლაინ ჯავშანი შედის ბიზნეს (600 ₾) და პრემიუმ (999 ₾) პაკეტებში. ყოველ ჯავშანზე შეტყობინება მოგივათ.',
      en: 'Online booking is included in the Business (600 ₾) and Premium (999 ₾) plans. You get a notification for every booking.',
      l: [['ონლაინ ჯავშნის საიტი', 'Booking website', '/website/online-booking/']] },
    { id: 'menu', s: ['მენიუ', 'menu'],
      ka: 'დიახ, მენიუ ფასებით ყველა პაკეტში შეიძლება.', en: 'Yes, a menu with prices is possible in every plan.',
      l: [['საიტი კაფესთვის', 'Website for a cafe', '/website/cafe/']] },
    { id: 'shop', s: ['*მაღაზი', 'ონლაინ გადახდ', 'ბარათით', 'კალათ', 'პროდუქცი', 'ონლაინ გაყიდ', 'e-shop', 'eshop', 'online shop', 'online store', 'ecommerce', 'e-commerce', 'online payment', 'card payment', 'checkout', 'products'],
      ka: 'პროდუქციის ფოტოები და ფასები ყველა პაკეტში შეიძლება, ბიზნეს და პრემიუმ პაკეტებში კი ცალკე გვერდები კატეგორიებისთვის. ონლაინ გადახდას ჩვენი პაკეტები არ მოიცავს. თუ გჭირდებათ, მოგვწერეთ და განვიხილავთ.',
      en: 'Product photos and prices are possible in every plan, and Business and Premium can have separate category pages. Our plans do not include online payment. If you need it, message us and we will discuss it.' },
    { id: 'maps', s: ['რუკ', 'მეპ', 'maps', 'map', 'google ბიზნეს', 'ბიზნეს პროფილ', 'business profile'],
      ka: 'Google ბიზნეს პროფილი უფასოა და მისი საშუალებით Google Maps-ზე გამოჩნდებით. თუ რუკაზე არ ჩანხართ, ხშირად მიზეზია დაუდასტურებელი პროფილი, არასწორი კატეგორია ან არასრული ინფორმაცია.',
      en: 'A Google Business Profile is free and puts you on Google Maps. If you do not show on the map, the usual reasons are an unverified profile, the wrong category or missing information.',
      l: [['სტატია: Google Maps', 'Article: Google Maps', '/blog/google-maps/']] },
    { id: 'ai', s: ['chatgpt', 'ჩატჯიპიტ', 'ჩატ gpt', 'gpt', 'gemini', 'perplexity', 'ხელოვნურ', 'ai ძიებ', 'ai search', 'ai answers', 'artificial'],
      ka: 'ChatGPT-ში გამოსაჩენად გჭირდებათ საკუთარი საიტი, სადაც მკაფიოდ წერია რას აკეთებთ, სად და რა ღირს, ასევე Google ბიზნეს პროფილი, შეფასებები და ყველგან ერთნაირი ინფორმაცია. Instagram ამისთვის ხშირად საკმარისი არ არის.',
      en: 'To show up in ChatGPT you need your own website that clearly says what you do, where and for how much, plus a Google Business Profile, reviews and the same information everywhere. Instagram is often not enough for this.',
      l: [['სტატია: AI ძიება', 'Article: AI search', '/blog/show-up-in-ai-search/']] },
    { id: 'insta', s: ['ინსტაგრამ', 'ინსტა$', 'instagram', 'insta$', 'ფეისბუქის გვერდ', 'facebook page', 'საიტი რად', 'რატომ მჭირდება საიტ', 'why do i need a website', 'why a website'],
      ka: 'Google Instagram-ის გვერდებს ძიებაში ცუდად აჩვენებს. საიტით კი გიპოვიან ისინი, ვინც თქვენს სერვისს Google-ში ეძებს და მზად არის დარეკოს. Instagram და საიტი ერთად საუკეთესოდ მუშაობს.',
      en: 'Google shows Instagram poorly in search. With a website, people who search for your service on Google and are ready to call will find you. Instagram and a website work best together.' },
    { id: 'refund', s: ['*გაუქმ', '*დაბრუნ', 'გადავიფიქრ', 'refund', 'cancel', 'money back', 'change my mind'],
      ka: 'გადახდა წინასწარია. სამუშაოს დაწყების შემდეგ გაუქმების შემთხვევაში თანხა არ ბრუნდება.',
      en: 'Payment is upfront. If you cancel after work has started, the payment is not refunded.' },
    { id: 'budget', s: ['ბიუჯეტ', 'დავხარჯ', '*ხარჯ', 'რამდენი უნდა დავხარჯ', 'budget', 'how much should i spend', 'ad spend', 'spend'],
      ka: 'რეკლამის ბიუჯეტი მართვის ფასში არ შედის: მას Meta-ს პირდაპირ უხდით თქვენი სარეკლამო ანგარიშიდან. ჩვენი კლიენტები ჩვეულებრივ 150–300 ₾-ს უხდიან თვეში. ბიუჯეტს თქვენ წყვეტთ.',
      en: 'The ad budget is not included in the management price: you pay it directly to Meta from your own ad account. You decide the budget.',
      l: [['რეკლამის მართვა', 'Ad management', '/ads/']] },
    { id: 'ads', s: ['*რეკლამ', 'ტარგეტ', 'ads', 'advert', 'sponsored', 'boost', 'meta ads', 'facebook ads', 'instagram ads', 'campaign'],
      ka: 'Facebook და Instagram რეკლამას ვმართავთ 600 ₾-ად თვეში: 1 კამპანია, 1 პლატფორმა, თვეში 5-მდე ვიდეო, ყოველდღიური კონტროლი და ყოველკვირეული ანგარიში. რეკლამა თქვენი საკუთარი ანგარიშიდან ეშვება, ბიუჯეტს კი Meta-ს პირდაპირ უხდით.',
      en: 'We manage Facebook and Instagram ads for 600 ₾ a month: 1 campaign, 1 platform, up to 5 videos a month, daily monitoring and a weekly report. Ads run from your own ad account, and you pay the budget directly to Meta.',
      l: [['რეკლამის მართვა', 'Ad management', '/ads/']] },
    { id: 'social', s: ['სოც', 'სოციალურ', 'პოსტ', 'ვიდეო', 'რილს', 'სთორ', 'ტიკტოკ', 'smm', 'social', 'posts', 'content', 'tiktok', 'video', 'reels', 'stories'],
      ka: 'სოციალურ მედიას ვმართავთ თვეში 450 ₾-ად (SMM სტარტი: 8 პოსტი და 2 AI რილსი Facebook-სა და Instagram-ზე, დიზაინი, ტექსტები და მოკლე თვიური ანგარიში), 1000 ₾-ად (12 პოსტი, 4 AI ვიდეო) ან 1500 ₾-ად (20 პოსტი, 8 AI ვიდეო, Stories). Standard-სა და Premium-ში რეკლამის მართვაც შედის. რეკლამის ბიუჯეტი ცალკეა და Meta-ს უხდით. ვმუშაობთ Facebook-ზე, Instagram-სა და TikTok-ზე, ვიდეოს გადაღება კი არ მოგიწევთ.',
      en: 'We manage social media for 450 ₾ a month (SMM Start: 8 posts and 2 AI reels on Facebook and Instagram, design, captions and a short monthly report), 1000 ₾ a month (12 posts, 4 AI videos) or 1500 ₾ a month (20 posts, 8 AI videos, Stories). Standard and Premium also include ad management. The ad budget is separate and paid to Meta. We work on Facebook, Instagram and TikTok, and you do not need to film anything.',
      l: [['სოციალური მედია', 'Social media', '/social-media/']] },
    { id: 'seo', s: ['seo', 'სეო', 'გუგლ', 'google', 'ძიებ', 'პოზიცი', 'search', 'rank', 'ranking'],
      ka: 'SEO არის სამუშაო, რომელიც საიტს ისე აწყობს, რომ Google-მა ის მაღლა აჩვენოს, როცა ხალხი თქვენს სერვისს ეძებს. ჩვენთან SEO ღირს 600 ₾ ერთჯერადად ან 300 ₾ თვეში, მხოლოდ ჩვენ მიერ აწყობილ საიტებზე.',
      en: 'SEO is the work that sets up a website so Google shows it higher when people search for your service. With us SEO costs 600 ₾ one-time or 300 ₾ a month, only on websites we built.',
      l: [['SEO', 'SEO', '/seo/']] },
    { id: 'time', s: ['რამდენ ხანში', 'როდის', 'ვადა', 'ვადებ', 'რა დროში', 'სწრაფად', 'how long', 'how soon', 'when', 'timeline', 'deadline', 'how fast'],
      ka: 'მზადების ზუსტ ვადას თქვენს ბიზნესზე და პაკეტზე დაყრდნობით გეტყვით: მოგვწერეთ WhatsApp-ზე. მზა საიტი Google-ში რამდენიმე დღეში ჩნდება, SEO-ს შედეგს კი რამდენიმე კვირიდან რამდენიმე თვემდე სჭირდება.',
      en: 'We will tell you the exact timeline for your business and plan: message us on WhatsApp. A finished website appears on Google within a few days, and SEO takes from a few weeks to a few months to show results.' },
    { id: 'plan', s: ['პაკეტ', 'რომელი ავირჩ', 'რომელი ჯობ', 'რა განსხვავ', 'განსხვავებ', 'შედარებ', 'plan', 'package', 'which one', 'difference', 'compare'],
      ka: 'ერთგვერდიანი (300 ₾) მარტივი საინფორმაციო საიტია, ჯავშნის გარეშე და თვიური გადასახადის გარეშე. ბიზნესი (600 ₾) რამდენიმე გვერდიანია, ონლაინ ჯავშნითა და ერთჯერადი SEO-თი. სტარტი (300 ₾) იგივეა, რაც ბიზნესი, ოღონდ თვეში 50 ₾ ემატება. პრემიუმი (999 ₾) ყველაზე სრულია: ბევრი გვერდი, ანიმაციები, ბლოგი და 2 თვის SEO.',
      en: 'One-page (300 ₾) is a simple information site, with no booking and no monthly fee. Business (600 ₾) has several pages, online booking and one-time SEO. Start (300 ₾) is the same as Business, plus 50 ₾ a month. Premium (999 ₾) is the most complete: many pages, animations, a blog and 2 months of SEO.',
      l: [['პაკეტები და ფასები', 'Plans and prices', '/pricing/']] },
    { id: 'price', w: .3, s: ['ფას', 'ღირ', 'რა ღირს', 'რამდენი ჯდ', 'ჯდება', 'თანხ', 'ტარიფ', 'price', 'cost', 'how much', 'pricing', 'rate', 'fee'],
      ka: 'ერთგვერდიანი საიტი 300 ₾ ღირს, რამდენიმე გვერდიანი ონლაინ ჯავშნით 600 ₾, სრული საიტი ბლოგითა და 2 თვის SEO-თი 999 ₾. რამდენიმე გვერდიანი ჯავშნით შეგიძლიათ 300 ₾-ადაც აიღოთ (სტარტი), ოღონდ მაშინ თვეში 50 ₾ ემატება. სხვა პაკეტებს თვიური გადასახადი არ აქვთ.',
      en: 'A one-page website costs 300 ₾, a multi-page site with online booking 600 ₾, and a full site with a blog and 2 months of SEO 999 ₾. You can also get the multi-page site with booking for 300 ₾ (Start), but then 50 ₾ a month is added. The other plans have no monthly fee.',
      l: [['პაკეტები და ფასები', 'Plans and prices', '/pricing/']] },
    { id: 'check', s: ['*შემოწმ', 'აუდიტ', 'audit', 'free check', 'check my', 'review my', 'check'],
      ka: 'დიახ, ბიზნესის ონლაინ შემოწმება უფასოა და არანაირ ვალდებულებას არ გაკისრებთ.',
      en: 'Yes. The check is free and comes with no obligation.',
      l: [['უფასო შემოწმება', 'Free check', '/free-check/']] },
    { id: 'domain', s: ['დომენ', 'ჰოსტინგ', 'სერვერ', 'domain', 'hosting', 'server'],
      ka: 'დომენს კლიენტი იხდის ცალკე, ყველა პაკეტში. ჰოსტინგის დეტალებს თქვენი პაკეტის მიხედვით გეტყვით. მოგვწერეთ WhatsApp-ზე და ყველაფერს აგიხსნით.',
      en: 'The client pays for the domain separately, in every plan. We will explain the hosting details for your plan. Message us on WhatsApp and we will go through it.' },
    { id: 'works', s: ['ნამუშევ', 'პორტფოლი', 'მაგალით', 'works', 'portfolio', 'examples', 'previous work', 'your work'],
      ka: 'ჩვენი ნამუშევრები შეგიძლიათ ნამუშევრების გვერდზე ნახოთ.', en: 'You can see our work on the works page.',
      l: [['ნამუშევრები', 'Our work', '/works/']] },
    { id: 'contact', s: ['კონტაქტ', 'ნომერ', 'ტელეფონ', 'დაგირეკ', 'დარეკ', 'მეილ', 'ელფოსტ', 'ვოცაპ', 'ვაცაპ', 'whatsapp', 'დაკავშირ', 'მისამართ', 'სად ხართ', 'contact', 'phone', 'call', 'email', 'e-mail', 'reach you', 'address', 'where are you', 'number'],
      ka: 'WhatsApp და ტელეფონი: +995 593 519 476. ელფოსტა: gamochndi@gmail.com. ვმუშაობთ თბილისში.',
      en: 'WhatsApp and phone: +995 593 519 476. Email: gamochndi@gmail.com. We work in Tbilisi.',
      l: [['კონტაქტი', 'Contact', '/contact/']] },
    { id: 'human', s: ['ადამიან', 'ოპერატორ', 'მენეჯერ', 'ცოცხალ', 'real person', 'human', 'operator', 'talk to someone', 'manager'],
      ka: 'რა თქმა უნდა. მოგვწერეთ WhatsApp-ზე და პირადად გიპასუხებთ.', en: 'Of course. Message us on WhatsApp and we will reply personally.' },
    { id: 'about', s: ['ვინ ხართ', 'რას აკეთებ', 'რა სერვის', 'მომსახურებ', 'სერვის', 'who are you', 'what do you do', 'services', 'about you'],
      ka: 'Gamochndi თბილისის მცირე ბიზნესებს უკეთებს სწრაფ, ტელეფონზე მორგებულ საიტებს, ასევე გთავაზობთ SEO-ს, სოციალური მედიის და რეკლამის მართვას. საიტის ფასები ფიქსირებულია: 300, 600 ან 999 ₾.',
      en: 'Gamochndi builds fast, phone-friendly websites for small businesses in Tbilisi, and also offers SEO, social media and ad management. Website prices are fixed: 300 ₾, 600 ₾ or 999 ₾.',
      l: [['ჩვენ შესახებ', 'About us', '/about/']] },
    { id: 'hi', w: .1, s: ['გამარჯობ', 'სალამ', 'გაუმარჯ', 'hello', 'hi$', 'hey$', 'good morning', 'salami', 'gamarjoba'],
      ka: 'გამარჯობა! რით შემიძლია დაგეხმაროთ? აირჩიეთ თემა ან დაწერეთ კითხვა.', en: 'Hello! How can I help? Pick a topic or type your question.' },
    { id: 'thx', w: .1, s: ['მადლობ', 'გმადლობ', 'thank', 'thanks', 'madloba'],
      ka: 'არაფრის! თუ კიდევ გაქვთ კითხვა, მკითხეთ.', en: 'You are welcome! Ask me anything else.' }
  ];
  var FAQ;
  FAQ = en ? [["Is the ad budget included?", "No. You pay the budget directly to Meta."], ["Whose account do the ads run from?", "Your own ad account. That way all the data stays with you."], ["What if I want to cancel?", "Payment is upfront. If you cancel after work has started, the payment is not refunded."], ["Who manages Facebook and Instagram ads in Tbilisi?", "Gamochndi manages ads for 600 ₾ a month: 1 campaign, 1 platform, up to 5 videos a month, daily monitoring and a weekly report."], ["How much should I spend on Facebook ads?", "Our clients usually pay Meta 150–300 ₾ a month. You decide the budget."], ["Is the ad budget included in the management fee?", "No. Management is 600 ₾/month, and you pay the budget to Meta directly from your own ad account."], ["Does adding a business to Google Maps cost money?", "No, a Google Business Profile is free."], ["Why doesn't my business show on the map?", "The most common reasons: the profile is not verified yet, the wrong category is chosen, or the details are incomplete."], ["Do I need a website for the profile?", "It is not required, but a website strengthens the profile and also gets you into regular search results."], ["Is Instagram alone enough?", "For some businesses it can be a start, but Instagram rarely appears in Google search. Without a website you lose customers who search for your service on Google."], ["How much does the simplest website cost?", "A one-page website costs 300 ₾ one-time, with no monthly fee."], ["How do I get my business to show up in ChatGPT?", "You need your own website that clearly says what you do, where and what it costs, plus a Google Business Profile, reviews and the same details everywhere. ChatGPT builds its answer from this public information."], ["Is Instagram enough for AI to find me?", "Often not. AI bots read Instagram poorly. A website and a Google Business Profile work much better."], ["How long until my business shows up in AI answers?", "There is no exact timeline. Usually a few weeks to a few months, because AI first has to find and read your website."], ["Can I show up on Google for free?", "Yes, a Google Business Profile is free and puts you on Google Maps. To appear in regular results you need a website."], ["How long until my website appears on Google?", "A new website usually appears within a few days. Good positions take from a few weeks to a few months."], ["Isn't an Instagram page enough?", "Instagram works for people who already know you, but it rarely shows up in Google search. New customers searching on Google find you through a website."], ["Is there a website with no monthly fee?", "Yes. One-page (300 ₾), Business (600 ₾) and Premium (999 ₾) have no monthly fee. Only Start adds 50 ₾/month."], ["Which plan includes online booking?", "Online booking is included in Business (600 ₾) and Premium (999 ₾). You get a message for every booking."], ["What is SEO?", "SEO is the work of setting up a website so Google shows it higher when people search for your service."], ["How long until SEO shows results?", "Usually from a few weeks to a few months. A new website appears on Google within a few days."], ["How much does SEO cost?", "At Gamochndi SEO costs 600 ₾ one-time or 300 ₾/month, only on websites we built."], ["Why do I need a website if I have Instagram?", "Google shows Instagram poorly in search. With a website, people who search for your service on Google and are ready to call will find you."], ["How soon will I see results?", "A website appears on Google within a few days. SEO takes from a few weeks to a few months to show results."], ["Do you do SEO on websites built by others?", "No. We only do SEO on websites we built. If you do not have a website yet, we build it first and then do the SEO."], ["Is the check really free?", "Yes. The check is free and comes with no obligation."], ["Is the ad budget included in the price?", "No. You pay the budget directly to Meta. Ads run from your own ad account."], ["Do you guarantee first place on Google?", "Nobody can guarantee first place. But a well-built website greatly increases your chances of getting customers."], ["Which company builds websites in Tbilisi?", "Gamochndi builds fast, phone-friendly websites for small businesses in Tbilisi. Fixed prices: 300 ₾, 600 ₾ or 999 ₾. Message us on WhatsApp: +995 593 519 476."], ["How much does a website cost in Tbilisi?", "With us a one-page website costs 300 ₾, a multi-page site with online booking 600 ₾, and a full site with a blog and 2 months of SEO 999 ₾. You can also get the multi-page site with booking for 300 ₾ (Start), but then 50 ₾ a month is added. The other plans have no monthly fee."], ["Who does SEO in Tbilisi?", "Gamochndi does SEO for 600 ₾ one-time or 300 ₾ a month, only on websites it built."], ["Which platforms do you work on?", "Facebook, Instagram and TikTok. Before we start, we choose together what fits your business best."], ["Will I need to film videos?", "The plans include AI videos that we make for you."], ["What if I change my mind mid-month?", "Payment is upfront. If you cancel after work has started, the payment is not refunded."], ["Who manages social media in Tbilisi?", "Gamochndi manages social media for 1000 ₾ a month (12 posts, 4 AI videos) or 1500 ₾ a month (20 posts, 8 AI videos, Stories). Both include ad management."], ["Is there a monthly fee?", "Only Start, 50 ₾/month. One-page, Business and Premium have no monthly fee."], ["Can I put my menu on the website?", "Yes, a menu with prices works in every plan."], ["Can guests book a table on the website?", "Yes, online booking is included in Business (600 ₾) and Premium (999 ₾)."], ["Can the website have a doctors page?", "Yes, Business and Premium websites have several pages, including a doctors page."], ["Can patients book online?", "Yes, in Business (600 ₾) and Premium (999 ₾). You get a message for every booking."], ["Which plan should I choose?", "One-page (300 ₾) is a simple information site, with no booking and no monthly fee. Business (600 ₾) has several pages, online booking and one-time SEO. Start (300 ₾) is the same as Business, plus 50 ₾ a month. Premium (999 ₾) is the most complete: many pages, animations, a blog and 2 months of SEO."], ["Can I pay in instalments?", "Yes. Business (100 ₾/month, 700 ₾ total) and Premium (150 ₾/month, 1050 ₾ total) can be paid over 7 months, with no interest and no bank. You pay the first amount on the day you order, then on the same date every month, in advance. Start is paid in one payment only."], ["Can customers book on the website?", "Yes, online booking is included in Business (600 ₾) and Premium (999 ₾). You get a message for every booking."], ["How much does a salon website cost?", "One-page 300 ₾ (no booking), Business 600 ₾, Premium 999 ₾, all three with no monthly fee. Start 300 ₾ + 50 ₾/month (same as Business)."], ["I have Instagram, why do I need a website?", "A website lets people who search for salons on Google find you and book without messaging. Instagram and a website work best together."], ["Can the website show product photos and prices?", "Yes, in every plan. Business and Premium can have separate pages for categories."], ["Do you build online stores with online payment?", "Our plans do not include online payment. If you need it, message us and we will discuss it."]] : [["რეკლამის ბიუჯეტი ფასში შედის?", "არა. ბიუჯეტს პირდაპირ Meta-ს უხდით."], ["ვისი ანგარიშიდან ეშვება რეკლამა?", "თქვენი საკუთარი სარეკლამო ანგარიშიდან. ასე ყველა მონაცემი თქვენთან რჩება."], ["რა მოხდება, თუ გაუქმება მომინდება?", "გადახდა წინასწარია. სამუშაოს დაწყების შემდეგ გაუქმების შემთხვევაში თანხა არ ბრუნდება."], ["ვინ მართავს Facebook და Instagram რეკლამას თბილისში?", "Gamochndi რეკლამას მართავს 600 ₾-ად თვეში: 1 კამპანია, 1 პლატფორმა, თვეში 5-მდე ვიდეო, ყოველდღიური კონტროლი და ყოველკვირეული ანგარიში."], ["რამდენი უნდა დავხარჯო Facebook რეკლამაზე?", "ჩვენი კლიენტები Meta-ს ჩვეულებრივ 150–300 ₾-ს უხდიან თვეში. ბიუჯეტს თქვენ წყვეტთ."], ["რეკლამის ბიუჯეტი შედის მართვის ფასში?", "არა. მართვა 600 ₾ თვეშია, ბიუჯეტს კი Meta-ს პირდაპირ უხდით თქვენი სარეკლამო ანგარიშიდან."], ["ფასიანია Google Maps-ზე ბიზნესის დამატება?", "არა, Google ბიზნეს პროფილი უფასოა."], ["რატომ არ ჩანს ჩემი ბიზნესი რუკაზე?", "ყველაზე ხშირი მიზეზებია: პროფილი ჯერ არ არის დადასტურებული, არასწორი კატეგორიაა არჩეული ან ინფორმაცია არასრულია."], ["საიტი აუცილებელია პროფილისთვის?", "აუცილებელი არ არის, მაგრამ საიტი პროფილს აძლიერებს და ჩვეულებრივ ძიების შედეგებშიც გაჩენს."], ["საკმარისია თუ არა მხოლოდ Instagram?", "ზოგი ბიზნესისთვის დასაწყისად შეიძლება საკმარისი იყოს, მაგრამ Instagram Google ძიებაში იშვიათად ჩანს. საიტის გარეშე კარგავთ კლიენტებს, რომლებიც სერვისს Google-ში ეძებენ."], ["რა ღირს ყველაზე მარტივი საიტი?", "ერთგვერდიანი საიტი 300 ₾ ღირს ერთჯერადად, თვიური გადასახადის გარეშე."], ["როგორ გამოჩნდეს ჩემი ბიზნესი ChatGPT-ში?", "გჭირდებათ საკუთარი საიტი, სადაც მკაფიოდ წერია რას აკეთებთ, სად და რა ღირს, ასევე Google ბიზნეს პროფილი, შეფასებები და ყველგან ერთნაირი ინფორმაცია. ChatGPT ამ ღია ინფორმაციიდან აწყობს პასუხს."], ["Instagram საკმარისია, რომ AI-მ მიპოვოს?", "ხშირად არა. AI ბოტები Instagram-ს ცუდად კითხულობენ. საიტი და Google ბიზნეს პროფილი ბევრად უკეთ მუშაობს."], ["რამდენ ხანში გამოჩნდება ბიზნესი AI-ის პასუხებში?", "ზუსტი ვადა არ არსებობს. ჩვეულებრივ რამდენიმე კვირიდან რამდენიმე თვემდე, რადგან AI-ს ჯერ საიტი უნდა იპოვოს და წაიკითხოს."], ["უფასოდ შეიძლება Google-ში გამოჩენა?", "დიახ, Google ბიზნეს პროფილი უფასოა და მისი საშუალებით Google Maps-ზე გამოჩნდებით. ჩვეულებრივ შედეგებში გამოსაჩენად საიტი გჭირდებათ."], ["რამდენ ხანში გამოჩნდება საიტი Google-ში?", "ახალი საიტი ჩვეულებრივ რამდენიმე დღეში ჩნდება. კარგ პოზიციებს რამდენიმე კვირიდან რამდენიმე თვემდე სჭირდება."], ["Instagram-ის გვერდი საკმარისი არ არის?", "Instagram კარგია უკვე დაინტერესებული ხალხისთვის, მაგრამ Google ძიებაში იშვიათად ჩანს. ახალ კლიენტებს, რომლებიც სერვისს Google-ში ეძებენ, საიტით იპოვით."], ["არის თუ არა საიტი თვიური გადასახადის გარეშე?", "დიახ, ერთგვერდიანს (300 ₾), ბიზნესს (600 ₾) და პრემიუმს (999 ₾) თვიური გადასახადი არ აქვთ. 50 ₾ თვეში მხოლოდ სტარტს ემატება."], ["რომელ პაკეტშია ონლაინ ჯავშანი?", "ონლაინ ჯავშანი შედის ბიზნეს (600 ₾) და პრემიუმ (999 ₾) პაკეტებში. ყოველ ჯავშანზე შეტყობინება მოგივათ."], ["რა არის SEO?", "SEO არის სამუშაო, რომელიც საიტს ისე აწყობს, რომ Google-მა ის მაღლა აჩვენოს, როცა ხალხი თქვენს სერვისს ეძებს."], ["რამდენ ხანში ჩანს SEO-ს შედეგი?", "ჩვეულებრივ რამდენიმე კვირიდან რამდენიმე თვემდე. ახალი საიტი Google-ში რამდენიმე დღეში ჩნდება."], ["რა ღირს SEO?", "Gamochndi-ში SEO ღირს 600 ₾ ერთჯერადად ან 300 ₾ თვეში, მხოლოდ ჩვენ მიერ აწყობილ საიტებზე."], ["რატომ მჭირდება საიტი, თუ Instagram მაქვს?", "Google Instagram-ის გვერდებს ძიებაში ცუდად აჩვენებს. საიტით კი გიპოვიან ისინი, ვინც თქვენს სერვისს Google-ში ეძებს და მზად არის დარეკოს."], ["რამდენ ხანში ჩანს შედეგი?", "საიტი Google-ში რამდენიმე დღეში ჩნდება. SEO-ს შედეგს რამდენიმე კვირიდან რამდენიმე თვემდე სჭირდება."], ["სხვის მიერ გაკეთებულ საიტზე SEO-ს აკეთებთ?", "არა. SEO-ს ვაკეთებთ მხოლოდ იმ საიტებზე, რომლებიც ჩვენ ავაწყვეთ. თუ საიტი ჯერ არ გაქვთ, ჯერ საიტს გავაკეთებთ, მერე კი SEO-ს."], ["შემოწმება მართლა უფასოა?", "დიახ. შემოწმება უფასოა და არანაირ ვალდებულებას არ გაკისრებთ."], ["Google-ში პირველ ადგილს მპირდებით?", "პირველ ადგილს გარანტიას ვერავინ მოგცემთ. სწორად აწყობილი საიტი კი კლიენტების მოსვლის შანსს ბევრად ზრდის."], ["ვინ აკეთებს საიტებს თბილისში?", "Gamochndi თბილისის მცირე ბიზნესებს უკეთებს სწრაფ, ტელეფონზე მორგებულ საიტებს. ფასები ფიქსირებულია: 300, 600 ან 999 ₾. მოგვწერეთ WhatsApp-ზე: +995 593 519 476."], ["რა ღირს საიტის დამზადება თბილისში?", "ჩვენთან ერთგვერდიანი საიტი 300 ₾ ღირს, რამდენიმე გვერდიანი ონლაინ ჯავშნით 600 ₾, სრული საიტი ბლოგითა და 2 თვის SEO-თი 999 ₾. რამდენიმე გვერდიანი ჯავშნით შეგიძლიათ 300 ₾-ადაც აიღოთ (სტარტი), ოღონდ მაშინ თვეში 50 ₾ ემატება. სხვა პაკეტებს თვიური გადასახადი არ აქვთ."], ["ვინ აკეთებს SEO-ს თბილისში?", "Gamochndi SEO-ს აკეთებს 600 ₾-ად ერთჯერადად ან 300 ₾-ად თვეში, მხოლოდ იმ საიტებზე, რომლებიც თვითონ ააწყო."], ["რომელ სოციალურ ქსელებზე მუშაობთ?", "Facebook-ზე, Instagram-სა და TikTok-ზე. პაკეტის დაწყებამდე ერთად ვარჩევთ, სად ჯობს თქვენი ბიზნესისთვის."], ["ვიდეოს გადაღება მომიწევს?", "პაკეტში შედის AI ვიდეოები, რომლებსაც ჩვენ ვამზადებთ."], ["თუ შუა თვეში გადავიფიქრებ?", "გადახდა წინასწარია. სამუშაოს დაწყების შემდეგ გაუქმების შემთხვევაში თანხა არ ბრუნდება."], ["ვინ მართავს სოციალურ მედიას თბილისში?", "Gamochndi სოციალურ მედიას მართავს თვეში 1000 ₾-ად (12 პოსტი, 4 AI ვიდეო) ან 1500 ₾-ად (20 პოსტი, 8 AI ვიდეო, Stories). ორივეში შედის რეკლამის მართვა."], ["არის თვიური გადასახადი?", "მხოლოდ სტარტს, 50 ₾ თვეში. ერთგვერდიანს, ბიზნესსა და პრემიუმს თვიური გადასახადი არ აქვთ."], ["შეიძლება საიტზე მენიუს დადება?", "დიახ, მენიუ ფასებით ყველა პაკეტში შეიძლება."], ["შეუძლიათ სტუმრებს მაგიდის დაჯავშნა საიტიდან?", "დიახ, ბიზნეს (600 ₾) და პრემიუმ (999 ₾) პაკეტებში შედის ონლაინ ჯავშანი."], ["შეიძლება საიტზე ექიმების გვერდის დამატება?", "დიახ, ბიზნეს და პრემიუმ პაკეტებში საიტს რამდენიმე გვერდი აქვს და ექიმების გვერდიც შეიძლება."], ["შეუძლიათ პაციენტებს ონლაინ ჩაწერა?", "დიახ, ბიზნეს (600 ₾) და პრემიუმ (999 ₾) პაკეტებში. ყოველ ჩაწერაზე შეტყობინება მოგივათ."], ["რომელი პაკეტი ავირჩიო?", "ერთგვერდიანი (300 ₾) მარტივი საინფორმაციო საიტია, ჯავშნის გარეშე და თვიური გადასახადის გარეშე. ბიზნესი (600 ₾) რამდენიმე გვერდიანია, ონლაინ ჯავშნითა და ერთჯერადი SEO-თი. სტარტი (300 ₾) იგივეა, რაც ბიზნესი, ოღონდ თვეში 50 ₾ ემატება. პრემიუმი (999 ₾) ყველაზე სრულია: ბევრი გვერდი, ანიმაციები, ბლოგი და 2 თვის SEO."], ["შეიძლება განვადებით გადახდა?", "დიახ, ბიზნესი (100 ₾/თვე, სულ 700 ₾) და პრემიუმი (150 ₾/თვე, სულ 1050 ₾) შეგიძლიათ 7 თვეში გადაიხადოთ, პროცენტის და ბანკის გარეშე. პირველ თანხას შეკვეთის დღეს იხდით, შემდეგ კი ყოველ თვე იმავე რიცხვში, წინასწარ. სტარტი მხოლოდ ერთიანად იხდება."], ["შეუძლია კლიენტს საიტიდან ჩაწერა?", "დიახ, ბიზნეს (600 ₾) და პრემიუმ (999 ₾) პაკეტებში შედის ონლაინ ჯავშანი. ყოველ ჯავშანზე შეტყობინება მოგივათ."], ["რა ღირს საიტი სალონისთვის?", "ერთგვერდიანი 300 ₾ (ჯავშნის გარეშე), ბიზნესი 600 ₾, პრემიუმი 999 ₾, სამივე თვიური გადასახადის გარეშე. სტარტი 300 ₾ + 50 ₾ თვეში (იგივე, რაც ბიზნესი)."], ["თუ Instagram მაქვს, საიტი რად მინდა?", "საიტით გიპოვიან ისინი, ვინც სალონს Google-ში ეძებს, და შეძლებენ ჩაწერას მიმოწერის გარეშე. Instagram და საიტი ერთად საუკეთესოდ მუშაობს."], ["შეიძლება საიტზე პროდუქციის ფოტოები და ფასები?", "დიახ, ყველა პაკეტში. ბიზნეს და პრემიუმ პაკეტებში შეიძლება ცალკე გვერდები კატეგორიებისთვის."], ["ინტერნეტ-მაღაზიას აკეთებთ ონლაინ გადახდით?", "ჩვენი პაკეტები ონლაინ გადახდას არ მოიცავს. თუ გჭირდებათ, მოგვწერეთ და განვიხილავთ."]];

  var GE = { 'ა': 'a', 'ბ': 'b', 'გ': 'g', 'დ': 'd', 'ე': 'e', 'ვ': 'v', 'ზ': 'z', 'თ': 't', 'ი': 'i', 'კ': 'k', 'ლ': 'l', 'მ': 'm', 'ნ': 'n', 'ო': 'o', 'პ': 'p', 'ჟ': 'zh', 'რ': 'r', 'ს': 's', 'ტ': 't', 'უ': 'u', 'ფ': 'p', 'ქ': 'k', 'ღ': 'g', 'ყ': 'k', 'შ': 'sh', 'ჩ': 'ch', 'ც': 'ts', 'ძ': 'dz', 'წ': 'ts', 'ჭ': 'ch', 'ხ': 'x', 'ჯ': 'j', 'ჰ': 'h' };
  function sk(t) {
    t = String(t).toLowerCase(); var o = '';
    for (var i = 0; i < t.length; i++) { var c = t.charAt(i); o += GE[c] !== undefined ? GE[c] : c; }
    return (' ' + o.replace(/kh/g, 'x').replace(/gh/g, 'g').replace(/th/g, 't').replace(/q/g, 'k').replace(/w/g, 'ts').replace(/c(?!h)/g, 'ts').replace(/f/g, 'p').replace(/y/g, 'k').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ');
  }
  /* from 1 Jan 2027 the One-page plan adds 50 ₾ a month: reword answers (numbers are remapped later by prices.js) */
  if (!NY) (function () {
    var R = {"ამ სამს თვიური გადასახადი არ აქვს.": "ბიზნესს და პრემიუმს თვიური გადასახადი არ აქვთ, ერთგვერდიანს კი, სტარტის მსგავსად, თვეში 50 ₾ ემატება.", "ერთგვერდიანს, ბიზნესსა და პრემიუმს თვიური გადასახადი არ აქვთ": "ბიზნესსა და პრემიუმს თვიური გადასახადი არ აქვთ", "მხოლოდ სტარტს აქვს, 50 ₾ თვეში.": "ერთგვერდიანს და სტარტს აქვს, 50 ₾ თვეში.", "მხოლოდ სტარტს, 50 ₾ თვეში.": "ერთგვერდიანს და სტარტს, 50 ₾ თვეში.", "სხვა პაკეტებს თვიური გადასახადი არ აქვთ.": "ერთგვერდიანს თვეში 50 ₾ ემატება, ბიზნესს და პრემიუმს თვიური გადასახადი არ აქვთ.", "Gamochndi-ში ყველაზე მარტივი, ერთგვერდიანი საიტი 300 ₾ ღირს, თვიური გადასახადის გარეშე.": "Gamochndi-ში ყველაზე მარტივი, ერთგვერდიანი საიტი 300 ₾ ღირს, პლუს 50 ₾ თვეში.", "დიახ, ერთგვერდიანს (300 ₾), ბიზნესს (600 ₾) და პრემიუმს (999 ₾) თვიური გადასახადი არ აქვთ.": "დიახ, ბიზნესს (600 ₾) და პრემიუმს (999 ₾) თვიური გადასახადი არ აქვთ.", "50 ₾ თვეში მხოლოდ სტარტს ემატება.": "50 ₾ თვეში ერთგვერდიანს და სტარტს ემატება.", "Gamochndi-ში ეს არის ერთგვერდიანი პაკეტი, 300 ₾ ერთჯერადად, თვიური გადასახადის გარეშე.": "Gamochndi-ში ეს არის ერთგვერდიანი პაკეტი, 300 ₾ და 50 ₾ თვეში.", "ერთგვერდიანი საიტი 300 ₾ ღირს ერთჯერადად, თვიური გადასახადის გარეშე.": "ერთგვერდიანი საიტი 300 ₾ ღირს, პლუს 50 ₾ თვეში.", "ერთგვერდიანი (300 ₾) მარტივი საინფორმაციო საიტია, ჯავშნის გარეშე და თვიური გადასახადის გარეშე.": "ერთგვერდიანი (300 ₾ + 50 ₾ თვეში) მარტივი საინფორმაციო საიტია, ჯავშნის გარეშე.", "თვეში 50 ₾ მხოლოდ სტარტს ემატება, დანარჩენებს თვიური გადასახადი არ აქვთ.": "თვეში 50 ₾ ერთგვერდიანს და სტარტს ემატება, ბიზნესს და პრემიუმს თვიური გადასახადი არ აქვთ.", "ერთგვერდიანი 300 ₾ (ჯავშნის გარეშე), ბიზნესი 600 ₾, პრემიუმი 999 ₾, სამივე თვიური გადასახადის გარეშე.": "ერთგვერდიანი 300 ₾ + 50 ₾ თვეში (ჯავშნის გარეშე), ბიზნესი 600 ₾ და პრემიუმი 999 ₾ თვიური გადასახადის გარეშე.", "თვიური გადასახადი მხოლოდ სტარტს აქვს": "თვიური გადასახადი მხოლოდ ერთგვერდიანს და სტარტს აქვს", "ერთგვერდიანი საინფორმაციო საიტი, ჯავშნის გარეშე. თვიური გადასახადი არ აქვს.": "ერთგვერდიანი საინფორმაციო საიტი, ჯავშნის გარეშე. დამატებით 50 ₾ თვეში.", "These three have no monthly fee.": "Business and Premium have no monthly fee; One-page, like Start, adds 50 ₾ a month.", "One-page, Business and Premium have no monthly fee": "Business and Premium have no monthly fee", "only Start has one, 50 ₾ a month.": "One-page and Start have one, 50 ₾ a month.", "Only Start, 50 ₾ a month.": "One-page and Start, 50 ₾ a month.", "Only Start, 50 ₾/month.": "One-page and Start, 50 ₾/month.", "Only Start adds 50 ₾ a month; the others have no monthly fee.": "One-page and Start add 50 ₾ a month; Business and Premium have no monthly fee.", "Only Start adds 50 ₾/month.": "One-page and Start add 50 ₾/month.", "Only Start adds 50 ₾ a month.": "One-page and Start add 50 ₾ a month.", "Only Start has a monthly fee": "Only One-page and Start have a monthly fee", "At Gamochndi the simplest one-page website costs 300 ₾, with no monthly fee.": "At Gamochndi the simplest one-page website costs 300 ₾ plus 50 ₾ a month.", "One-page (300 ₾), Business (600 ₾) and Premium (999 ₾) have no monthly fee.": "Business (600 ₾) and Premium (999 ₾) have no monthly fee.", "At Gamochndi that is the One-page plan, 300 ₾ one-time with no monthly fee.": "At Gamochndi that is the One-page plan, 300 ₾ plus 50 ₾ a month.", "A one-page website costs 300 ₾ one-time, with no monthly fee.": "A one-page website costs 300 ₾ plus 50 ₾ a month.", "One-page (300 ₾) is a simple information site, with no booking and no monthly fee.": "One-page (300 ₾ + 50 ₾ a month) is a simple information site, with no booking.", "One-page 300 ₾ (no booking), Business 600 ₾, Premium 999 ₾, all three with no monthly fee.": "One-page 300 ₾ + 50 ₾/month (no booking); Business 600 ₾ and Premium 999 ₾ with no monthly fee.", "A one-page information website, no booking. No monthly fee.": "A one-page information website, no booking. Plus 50 ₾/month.", "ერთგვერდიანს (300 ₾), ბიზნესს (600 ₾) და პრემიუმს (999 ₾) თვიური გადასახადი არ აქვთ.": "ბიზნესს (600 ₾) და პრემიუმს (999 ₾) თვიური გადასახადი არ აქვთ.", "The other plans have no monthly fee.": "One-page also adds 50 ₾ a month; Business and Premium have no monthly fee."};
    var rx = new RegExp(Object.keys(R).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
    var f = function (t) { return typeof t === 'string' ? t.replace(rx, function (m) { return R[m]; }) : t; };
    I.forEach(function (x) { x.ka = f(x.ka); x.en = f(x.en); });
    FAQ = FAQ.map(function (q) { return [q[0], f(q[1])]; });
  })();
  I = I.filter(function (x) { return x.on !== false; });
  I.forEach(function (x) { x.k = x.s.map(function (s) { var any = s.charAt(0) === '*', end = s.slice(-1) === '$'; var v = sk(s.replace(/^\*|\$$/g, '')); return { v: any ? v.trim() : (end ? v : v.replace(/ $/, '')), n: v.trim().split(' ').length }; }); });
  var FQ = FAQ.map(function (f) { return { q: f[0], a: f[1], t: sk(f[0]).trim().split(' ').filter(function (w) { return w.length > 3; }).map(function (w) { return w.slice(0, 5); }) }; });
  function match(text) {
    var s = sk(text), best = null, bs = 0;
    I.forEach(function (x) {
      var sc = 0;
      x.k.forEach(function (k) { if (k.v.length > 0 && s.indexOf(k.v) >= 0) sc += 1 + .6 * (k.n - 1) + (k.v.length > 7 ? .3 : 0); });
      sc *= (x.w || 1);
      if (sc > bs) { bs = sc; best = x; }
    });
    if (best) return { t: en ? best.en : best.ka, l: best.l, wa: best.wa, id: best.id };
    var tw = s.trim().split(' ').filter(function (w) { return w.length > 3; }).map(function (w) { return w.slice(0, 5); }), fb = null, fs = 0;
    FQ.forEach(function (f) { var c = 0; tw.forEach(function (w) { if (f.t.indexOf(w) >= 0) c++; }); if (c > fs) { fs = c; fb = f; } });
    if (fb && fs >= 2) return { t: fb.a, id: 'faq' };
    return null;
  }

  var css = '#gc-fab{position:fixed;right:20px;bottom:24px;z-index:70;width:60px;height:60px;border-radius:50%;border:0;background:#FFD400;color:#0B0B0D;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(0,0,0,.45);transition:transform .2s;-webkit-tap-highlight-color:transparent}' +
    '#gc-fab:hover{transform:scale(1.06)}#gc-fab svg{width:28px;height:28px}#gc-fab .x{display:none}#gc-fab.on .b{display:none}#gc-fab.on .x{display:block}' +
    '#gc-tip{position:fixed;right:20px;bottom:96px;z-index:70;max-width:240px;padding:12px 34px 12px 14px;border-radius:16px 16px 4px 16px;background:#F7F7F5;color:#0B0B0D;font:500 14px/1.4 inherit;font-family:inherit;box-shadow:0 10px 26px rgba(0,0,0,.35);cursor:pointer;animation:gcIn .35s ease-out}' +
    '#gc-tip button{position:absolute;top:4px;right:6px;border:0;background:none;font-size:18px;color:#555;cursor:pointer}' +
    '@keyframes gcIn{from{opacity:0;transform:translateY(10px)}}' +
    '#gc-box{position:fixed;right:20px;bottom:96px;z-index:80;width:380px;height:min(580px,calc(100vh - 130px));display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:#141417;color:#F7F7F5;border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px rgba(0,0,0,.6);font-family:inherit;font-size:15px;line-height:1.5;transform-origin:100% 100%;transform:scale(.85);opacity:0;pointer-events:none;transition:transform .25s cubic-bezier(.3,1.3,.5,1),opacity .2s}' +
    '#gc-box.on{transform:none;opacity:1;pointer-events:auto}' +
    '#gc-box .hd{display:flex;align-items:center;gap:12px;padding:14px 16px;background:linear-gradient(90deg,#1C1C20,#24242a);border-bottom:1px solid rgba(255,255,255,.08)}' +
    '#gc-box .av{width:38px;height:38px;border-radius:11px;background:#FFD400;display:flex;align-items:center;justify-content:center;flex:none}#gc-box .av svg{width:24px;height:24px}' +
    '#gc-box .hd b{display:block;font-size:15.5px}#gc-box .hd small{display:block;color:#9a9aa2;font-size:12.5px}#gc-box .hd small:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#3ddc84;margin-right:6px;vertical-align:1px}' +
    '#gc-box .cl{margin-left:auto;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.06);color:#ccc;font-size:20px;cursor:pointer}' +
    '#gc-log{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}' +
    '.gc-m{max-width:86%;padding:10px 13px;border-radius:16px;white-space:pre-line;animation:gcIn .25s ease-out}' +
    '.gc-b{align-self:flex-start;background:#1F1F24;border:1px solid rgba(255,255,255,.06);border-bottom-left-radius:4px}' +
    '.gc-u{align-self:flex-end;background:#FFD400;color:#0B0B0D;border-bottom-right-radius:4px;font-weight:500}' +
    '.gc-ln{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}.gc-ln a{font-size:13px;padding:6px 11px;border-radius:999px;text-decoration:none;border:1px solid rgba(255,212,0,.5);color:#FFD400}.gc-ln a.w{background:#25D366;border-color:#25D366;color:#0B0B0D;font-weight:600}' +
    '.gc-ty{align-self:flex-start;padding:12px 14px;border-radius:16px;background:#1F1F24;display:flex;gap:4px}.gc-ty i{width:7px;height:7px;border-radius:50%;background:#9a9aa2;animation:gcDot 1s infinite}.gc-ty i:nth-child(2){animation-delay:.15s}.gc-ty i:nth-child(3){animation-delay:.3s}' +
    '@keyframes gcDot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}' +
    '#gc-chips{display:flex;gap:7px;padding:6px 14px 10px;overflow-x:auto;scrollbar-width:none;flex:none}#gc-chips::-webkit-scrollbar{display:none}' +
    '#gc-chips button{flex:none;border:1px solid rgba(255,255,255,.14);background:#1C1C20;color:#F7F7F5;border-radius:999px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer;white-space:nowrap}#gc-chips button:hover{border-color:#FFD400;color:#FFD400}' +
    '#gc-f{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.08);flex:none}' +
    '#gc-f input{flex:1;min-width:0;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:#0B0B0D;color:#F7F7F5;padding:0 16px;font:inherit;font-size:16px;outline:none}#gc-f input:focus{border-color:#FFD400}' +
    '#gc-f button{width:44px;height:44px;border-radius:50%;border:0;background:#FFD400;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}' +
    '#gc-box .ft{padding:0 14px 10px;font-size:12.5px;color:#8a8a92;text-align:center;flex:none}#gc-box .ft a{color:#25D366;text-decoration:none;font-weight:600}' +
    'body:has(.langp) #gc-fab,body:has(.langp) #gc-tip{display:none}' +
    '@media (max-width:720px){#gc-fab{right:14px;bottom:calc(86px + env(safe-area-inset-bottom));width:54px;height:54px}#gc-tip{right:14px;bottom:calc(150px + env(safe-area-inset-bottom))}' +
    '#gc-box{right:0;left:0;bottom:0;width:auto;height:min(86vh,640px);height:min(86dvh,640px);border-radius:22px 22px 0 0;transform-origin:50% 100%;transform:translateY(40px);padding-bottom:env(safe-area-inset-bottom)}}' +
    '@media (prefers-reduced-motion:reduce){#gc-box,.gc-m,#gc-tip{transition:none;animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ico = '<svg viewBox="0 0 24 24" fill="none" stroke="#0B0B0D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var fab = document.createElement('button'); fab.id = 'gc-fab'; fab.type = 'button'; fab.setAttribute('aria-label', L.open); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = ico.replace('<svg', '<svg class="b"') + '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/></svg>' + ico.replace('<svg', '<svg class="x"') + '<path d="M6 6l12 12M18 6L6 18"/></svg>';
  var box = document.createElement('div'); box.id = 'gc-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', L.title);
  box.innerHTML = '<div class="hd"><span class="av"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="13" width="4" height="7" rx="1" fill="#0B0B0D"/><rect x="10" y="9" width="4" height="11" rx="1" fill="#0B0B0D"/><rect x="16" y="5" width="4" height="15" rx="1" fill="#0B0B0D"/></svg></span>' +
    '<div><b>' + L.title + '</b><small>' + L.sub + '</small></div><button class="cl" type="button" aria-label="' + L.close + '">&times;</button></div>' +
    '<div id="gc-log" aria-live="polite"></div><div id="gc-chips"></div>' +
    '<form id="gc-f" autocomplete="off"><input type="text" maxlength="300" placeholder="' + L.ph + '" aria-label="' + L.ph + '"><button type="submit" aria-label="' + L.send + '">' + ico + '<path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form>' +
    '<div class="ft">' + L.foot + ' <a href="' + WA + '" rel="noopener" target="_blank">WhatsApp</a></div>';
  document.body.appendChild(box); document.body.appendChild(fab);
  var log = box.querySelector('#gc-log'), chips = box.querySelector('#gc-chips'), inp = box.querySelector('input');

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var hist = []; try { hist = JSON.parse(sessionStorage.getItem('gc-log') || '[]'); } catch (e) {}
  function save() { try { sessionStorage.setItem('gc-log', JSON.stringify(hist.slice(-40))); } catch (e) {} }
  function add(cls, html, keep) {
    var d = document.createElement('div'); d.className = 'gc-m ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (keep !== false) { hist.push([cls, html]); save(); }
  }
  function botHtml(r, q) {
    var h = esc(r ? r.t : L.fb), ln = '';
    if (r && r.l) r.l.forEach(function (x) { ln += '<a href="' + P + x[2] + '">' + esc(en ? x[1] : x[0]) + '</a>'; });
    var watxt = r && r.wa ? (en ? r.wa.en : r.wa.ka) : (!r || /^(time|human|domain)$/.test(r.id) ? q : '');
    if (!r || r.wa || /^(time|human|contact|ny|domain)$/.test(r.id)) ln += '<a class="w" href="' + WA + (watxt ? '?text=' + encodeURIComponent(watxt) : '') + '" rel="noopener" target="_blank">' + L.wa + '</a>';
    return h + (ln ? '<div class="gc-ln">' + ln + '</div>' : '');
  }
  function renderChips() { chips.innerHTML = ''; L.chips.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = function () { ask(c); }; chips.appendChild(b); }); }
  var busy = false;
  function ask(q) {
    q = String(q).trim(); if (!q || busy) return;
    busy = true; add('gc-u', esc(q)); inp.value = '';
    var r = match(q);
    var ty = document.createElement('div'); ty.className = 'gc-ty'; ty.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(ty); log.scrollTop = log.scrollHeight;
    setTimeout(function () { ty.remove(); add('gc-m gc-b', botHtml(r, q)); busy = false; }, 550 + Math.min(900, (r ? r.t.length : 60) * 4));
  }
  box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });
  var opened = false;
  function toggle(on) {
    box.classList.toggle('on', on); fab.classList.toggle('on', on); fab.setAttribute('aria-expanded', on ? 'true' : 'false'); fab.setAttribute('aria-label', on ? L.close : L.open);
    var t = document.getElementById('gc-tip'); if (t) t.remove();
    try { sessionStorage.setItem('gc-tip', '1'); } catch (e) {}
    if (on && !opened) {
      opened = true; renderChips();
      if (hist.length) hist.forEach(function (m) { add(m[0], m[1], false); }); else add('gc-m gc-b', esc(L.hi));
    }
    if (on && matchMedia('(min-width: 721px)').matches) setTimeout(function () { inp.focus(); }, 250);
  }
  fab.addEventListener('click', function () { toggle(!box.classList.contains('on')); });
  box.querySelector('.cl').addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('on')) toggle(false); });
  var seen = false; try { seen = sessionStorage.getItem('gc-tip') === '1'; } catch (e) {}
  if (!seen) setTimeout(function tipLater() {
    var nt = document.getElementById('ny-gtip'); if (nt && nt.style.display === 'block') { setTimeout(tipLater, 5000); return; }
    if (box.classList.contains('on') || document.getElementById('gc-tip')) return;
    var t = document.createElement('div'); t.id = 'gc-tip'; t.innerHTML = esc(L.tip) + '<button type="button" aria-label="' + L.close + '">&times;</button>';
    t.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') { t.remove(); try { sessionStorage.setItem('gc-tip', '1'); } catch (x) {} } else toggle(true); });
    document.body.appendChild(t);
  }, 26000);
  window.gcMatch = match;
})();
