const state = {
  view: "home",
  reading: null,
  sentenceIndex: 0,
  library: [],
  genres: new Set(),
  answerVisible: false,
  showRuby: true,
  returnView: "home",
  quizAnswers: {},
  settings: { studyOrder: "random" },
};

const $ = (selector) => document.querySelector(selector);

const els = {
  homeView: $("#homeView"),
  menuBtn: $("#menuBtn"),
  drawer: $("#sideDrawer"),
  drawerBackdrop: $("#drawerBackdrop"),
  backBtn: $("#backBtn"),
  appKicker: $("#appKicker"),
  appTitleText: $("#appTitleText"),
  learnedCount: $("#learnedCount"),
  totalCount: $("#totalCount"),
  averageScore: $("#averageScore"),
  learnedBar: $("#learnedBar"),
  scoreBar: $("#scoreBar"),
  libraryView: $("#libraryView"),
  readingView: $("#readingView"),
  sentenceView: $("#sentenceView"),
  libraryList: $("#libraryList"),
  readingStage: $("#readingStage"),
  sentenceStage: $("#sentenceStage"),
  quizStage: $("#quizStage"),
  searchInput: $("#searchInput"),
  typeFilter: $("#typeFilter"),
  statusFilter: $("#statusFilter"),
  genreFilter: $("#genreFilter"),
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const FURIGANA = {
  "閲覧席": "えつらんせき",
  "予約": "よやく",
  "制度": "せいど",
  "最近": "さいきん",
  "駅前": "えきまえ",
  "図書館": "としょかん",
  "朝早く": "あさはやく",
  "並んだ": "ならんだ",
  "長時間": "ちょうじかん",
  "席": "せき",
  "短い": "みじかい",
  "時間": "じかん",
  "勉強": "べんきょう",
  "不便": "ふべん",
  "利用者": "りようしゃ",
  "自分": "じぶん",
  "予定": "よてい",
  "合わせて": "あわせて",
  "確保": "かくほ",
  "一方": "いっぽう",
  "空席": "くうせき",
  "座れない": "すわれない",
  "問題": "もんだい",
  "起きて": "おきて",
  "防ぐ": "ふせぐ",
  "上": "うえ",
  "大切": "たいせつ",
  "罰則": "ばっそく",
  "与える": "あたえる",
  "取り消し": "とりけし",
  "仕組み": "しくみ",
  "作る": "つくる",
  "町": "まち",
  "大きな": "おおきな",
  "商業施設": "しょうぎょうしせつ",
  "陰": "かげ",
  "隠れる": "かくれる",
  "小さな": "ちいさな",
  "映画館": "えいがかん",
  "一軒": "いっけん",
  "残って": "のこって",
  "話題作": "わだいさく",
  "少ない": "すくない",
  "監督": "かんとく",
  "古い": "ふるい",
  "作品": "さくひん",
  "外国": "がいこく",
  "短編": "たんぺん",
  "上映": "じょうえい",
  "大型館": "おおがたかん",
  "効率": "こうりつ",
  "悪い": "わるい",
  "選び方": "えらびかた",
  "味わう": "あじわう",
  "上映後": "じょうえいご",
  "観客": "かんきゃく",
  "感想": "かんそう",
  "話す": "はなす",
  "会": "かい",
  "開かれる": "ひらかれる",
  "知り合い": "しりあい",
  "便利": "べんり",
  "求める": "もとめる",
  "限り": "かぎり",
  "場所": "ばしょ",
  "価値": "かち",
  "見えにくい": "みえにくい",
  "在宅勤務": "ざいたくきんむ",
  "以来": "いらい",
  "通勤時間": "つうきんじかん",
  "減り": "へり",
  "家族": "かぞく",
  "過ごす": "すごす",
  "増えた": "ふえた",
  "仕事": "しごと",
  "休み": "やすみ",
  "境目": "さかいめ",
  "夜遅く": "よるおそく",
  "働き": "はたらき",
  "聞かれる": "きかれる",
  "会社": "かいしゃ",
  "決める": "きめる",
  "力": "ちから",
  "必要": "ひつよう",
  "始める": "はじめる",
  "前": "まえ",
  "机": "つくえ",
  "片づける": "かたづける",
  "昼休み": "ひるやすみ",
  "必ず": "かならず",
  "外": "そと",
  "出る": "でる",
  "小さな習慣": "ちいさなしゅうかん",
  "役": "やく",
  "立つ": "たつ",
  "使う": "つかう",
  "自由": "じゆう",
  "渡して": "わたして",
  "工夫": "くふう",
  "欠かせない": "かかせない",
  "雨": "あめ",
  "日": "ひ",
  "料理": "りょうり",
  "配達": "はいたつ",
  "頼む": "たのむ",
  "人": "ひと",
  "増える": "ふえる",
  "一方": "いっぽう",
  "利用者": "りようしゃ",
  "配達員": "はいたついん",
  "滑りやすい": "すべりやすい",
  "道": "みち",
  "走ら": "はしら",
  "得ない": "えない",
  "急いで": "いそいで",
  "届けよう": "とどけよう",
  "事故": "じこ",
  "危険": "きけん",
  "高まる": "たかまる",
  "恐れ": "おそれ",
  "遅れて": "おくれて",
  "安全": "あんぜん",
  "優先": "ゆうせん",
  "人の話": "ひとのはなし",
  "聞く": "きく",
  "際": "さい",
  "何": "なん",
  "取る": "とる",
  "理由": "りゆう",
  "話": "はなし",
  "最中": "さいちゅう",
  "手": "て",
  "動かして": "うごかして",
  "相手": "あいて",
  "表情": "ひょうじょう",
  "声": "こえ",
  "変化": "へんか",
  "見落として": "みおとして",
  "言葉": "ことば",
  "全部": "ぜんぶ",
  "写す": "うつす",
  "思い出す": "おもいだす",
  "目印": "めじるし",
  "残す": "のこす",
  "単語": "たんご",
  "矢印": "やじるし",
  "代わり": "かわり",
  "長い": "ながい",
  "文": "ぶん",
  "書こう": "かこう",
  "理解": "りかい",
  "浅く": "あさく",
  "記録": "きろく",
  "同時": "どうじ",
  "内容": "ないよう",
  "整理": "せいり",
  "道具": "どうぐ"
};

const FURIGANA_KEYS = Object.keys(FURIGANA).sort((a, b) => b.length - a.length);

const RUBY_SEGMENTS = {
  "閲覧席": [["閲", "えつ"], ["覧", "らん"], ["席", "せき"]],
  "予約": [["予", "よ"], ["約", "やく"]],
  "制度": [["制", "せい"], ["度", "ど"]],
  "最近": [["最", "さい"], ["近", "きん"]],
  "駅前": [["駅", "えき"], ["前", "まえ"]],
  "図書館": [["図", "と"], ["書", "しょ"], ["館", "かん"]],
  "朝早く": [["朝", "あさ"], ["早", "はや"], "く"],
  "並んだ": [["並", "なら"], "んだ"],
  "長時間": [["長", "ちょう"], ["時", "じ"], ["間", "かん"]],
  "短い": [["短", "みじか"], "い"],
  "時間": [["時", "じ"], ["間", "かん"]],
  "勉強": [["勉", "べん"], ["強", "きょう"]],
  "不便": [["不", "ふ"], ["便", "べん"]],
  "利用者": [["利", "り"], ["用", "よう"], ["者", "しゃ"]],
  "自分": [["自", "じ"], ["分", "ぶん"]],
  "予定": [["予", "よ"], ["定", "てい"]],
  "合わせて": [["合", "あ"], "わせて"],
  "確保": [["確", "かく"], ["保", "ほ"]],
  "一方": [["一", "いっ"], ["方", "ぽう"]],
  "空席": [["空", "くう"], ["席", "せき"]],
  "座れない": [["座", "すわ"], "れない"],
  "問題": [["問", "もん"], ["題", "だい"]],
  "起きて": [["起", "お"], "きて"],
  "防ぐ": [["防", "ふせ"], "ぐ"],
  "大切": [["大", "たい"], ["切", "せつ"]],
  "罰則": [["罰", "ばっ"], ["則", "そく"]],
  "与える": [["与", "あた"], "える"],
  "取り消し": [["取", "と"], "り", ["消", "け"], "し"],
  "仕組み": [["仕", "し"], ["組", "く"], "み"],
  "作る": [["作", "つく"], "る"],
  "町": [["町", "まち"]],
  "大きな": [["大", "おお"], "きな"],
  "商業施設": [["商", "しょう"], ["業", "ぎょう"], ["施", "し"], ["設", "せつ"]],
  "陰": [["陰", "かげ"]],
  "隠れる": [["隠", "かく"], "れる"],
  "小さな": [["小", "ちい"], "さな"],
  "映画館": [["映", "えい"], ["画", "が"], ["館", "かん"]],
  "一軒": [["一", "いっ"], ["軒", "けん"]],
  "残って": [["残", "のこ"], "って"],
  "話題作": [["話", "わ"], ["題", "だい"], ["作", "さく"]],
  "少ない": [["少", "すく"], "ない"],
  "監督": [["監", "かん"], ["督", "とく"]],
  "古い": [["古", "ふる"], "い"],
  "作品": [["作", "さく"], ["品", "ひん"]],
  "外国": [["外", "がい"], ["国", "こく"]],
  "短編": [["短", "たん"], ["編", "ぺん"]],
  "上映後": [["上", "じょう"], ["映", "えい"], ["後", "ご"]],
  "上映": [["上", "じょう"], ["映", "えい"]],
  "大型館": [["大", "おお"], ["型", "がた"], ["館", "かん"]],
  "効率": [["効", "こう"], ["率", "りつ"]],
  "悪い": [["悪", "わる"], "い"],
  "選び方": [["選", "えら"], "び", ["方", "かた"]],
  "味わう": [["味", "あじ"], "わう"],
  "観客": [["観", "かん"], ["客", "きゃく"]],
  "感想": [["感", "かん"], ["想", "そう"]],
  "話す": [["話", "はな"], "す"],
  "会": [["会", "かい"]],
  "開かれる": [["開", "ひら"], "かれる"],
  "知り合い": [["知", "し"], "り", ["合", "あ"], "い"],
  "便利": [["便", "べん"], ["利", "り"]],
  "求める": [["求", "もと"], "める"],
  "限り": [["限", "かぎ"], "り"],
  "場所": [["場", "ば"], ["所", "しょ"]],
  "価値": [["価", "か"], ["値", "ち"]],
  "見えにくい": [["見", "み"], "えにくい"],
  "在宅勤務": [["在", "ざい"], ["宅", "たく"], ["勤", "きん"], ["務", "む"]],
  "以来": [["以", "い"], ["来", "らい"]],
  "通勤時間": [["通", "つう"], ["勤", "きん"], ["時", "じ"], ["間", "かん"]],
  "減り": [["減", "へ"], "り"],
  "家族": [["家", "か"], ["族", "ぞく"]],
  "過ごす": [["過", "す"], "ごす"],
  "増えた": [["増", "ふ"], "えた"],
  "仕事": [["仕", "し"], ["事", "ごと"]],
  "休み": [["休", "やす"], "み"],
  "境目": [["境", "さかい"], ["目", "め"]],
  "夜遅く": [["夜", "よる"], ["遅", "おそ"], "く"],
  "働き": [["働", "はたら"], "き"],
  "聞かれる": [["聞", "き"], "かれる"],
  "会社": [["会", "かい"], ["社", "しゃ"]],
  "決める": [["決", "き"], "める"],
  "力": [["力", "ちから"]],
  "必要": [["必", "ひつ"], ["要", "よう"]],
  "始める": [["始", "はじ"], "める"],
  "前": [["前", "まえ"]],
  "机": [["机", "つくえ"]],
  "片づける": [["片", "かた"], "づける"],
  "昼休み": [["昼", "ひる"], ["休", "やす"], "み"],
  "必ず": [["必", "かなら"], "ず"],
  "外": [["外", "そと"]],
  "出る": [["出", "で"], "る"],
  "小さな習慣": [["小", "ちい"], "さな", ["習", "しゅう"], ["慣", "かん"]],
  "役": [["役", "やく"]],
  "立つ": [["立", "た"], "つ"],
  "使う": [["使", "つか"], "う"],
  "自由": [["自", "じ"], ["由", "ゆう"]],
  "渡して": [["渡", "わた"], "して"],
  "工夫": [["工", "く"], ["夫", "ふう"]],
  "欠かせない": [["欠", "か"], "かせない"],
  "雨": [["雨", "あめ"]],
  "日": [["日", "ひ"]],
  "料理": [["料", "りょう"], ["理", "り"]],
  "配達員": [["配", "はい"], ["達", "たつ"], ["員", "いん"]],
  "配達": [["配", "はい"], ["達", "たつ"]],
  "頼む": [["頼", "たの"], "む"],
  "人": [["人", "ひと"]],
  "増える": [["増", "ふ"], "える"],
  "滑りやすい": [["滑", "すべ"], "りやすい"],
  "道": [["道", "みち"]],
  "走ら": [["走", "はし"], "ら"],
  "得ない": [["得", "え"], "ない"],
  "急いで": [["急", "いそ"], "いで"],
  "届けよう": [["届", "とど"], "けよう"],
  "事故": [["事", "じ"], ["故", "こ"]],
  "危険": [["危", "き"], ["険", "けん"]],
  "高まる": [["高", "たか"], "まる"],
  "恐れ": [["恐", "おそ"], "れ"],
  "遅れて": [["遅", "おく"], "れて"],
  "安全": [["安", "あん"], ["全", "ぜん"]],
  "優先": [["優", "ゆう"], ["先", "せん"]],
  "人の話": [["人", "ひと"], "の", ["話", "はなし"]],
  "聞く": [["聞", "き"], "く"],
  "際": [["際", "さい"]],
  "何": [["何", "なん"]],
  "取る": [["取", "と"], "る"],
  "理由": [["理", "り"], ["由", "ゆう"]],
  "話": [["話", "はなし"]],
  "最中": [["最", "さい"], ["中", "ちゅう"]],
  "手": [["手", "て"]],
  "動かして": [["動", "うご"], "かして"],
  "相手": [["相", "あい"], ["手", "て"]],
  "表情": [["表", "ひょう"], ["情", "じょう"]],
  "声": [["声", "こえ"]],
  "変化": [["変", "へん"], ["化", "か"]],
  "見落として": [["見", "み"], ["落", "お"], "として"],
  "言葉": [["言", "こと"], ["葉", "ば"]],
  "全部": [["全", "ぜん"], ["部", "ぶ"]],
  "写す": [["写", "うつ"], "す"],
  "思い出す": [["思", "おも"], "い", ["出", "だ"], "す"],
  "目印": [["目", "め"], ["印", "じるし"]],
  "残す": [["残", "のこ"], "す"],
  "単語": [["単", "たん"], ["語", "ご"]],
  "矢印": [["矢", "や"], ["印", "じるし"]],
  "代わり": [["代", "か"], "わり"],
  "長い": [["長", "なが"], "い"],
  "文": [["文", "ぶん"]],
  "書こう": [["書", "か"], "こう"],
  "理解": [["理", "り"], ["解", "かい"]],
  "浅く": [["浅", "あさ"], "く"],
  "記録": [["記", "き"], ["録", "ろく"]],
  "同時": [["同", "どう"], ["時", "じ"]],
  "内容": [["内", "ない"], ["容", "よう"]],
  "整理": [["整", "せい"], ["理", "り"]],
  "道具": [["道", "どう"], ["具", "ぐ"]]
};

const RUBY_KEYS = Object.keys(RUBY_SEGMENTS).sort((a, b) => b.length - a.length);

const KANJI_FURIGANA = {
  "一": "いち", "上": "うえ", "不": "ふ", "与": "あた", "並": "なら", "中": "なか", "予": "よ", "事": "じ",
  "人": "ひと", "仕": "し", "代": "だい", "以": "い", "休": "やす", "会": "かい", "何": "なん", "作": "さく",
  "使": "つか", "価": "か", "便": "べん", "保": "ほ", "候": "こう", "値": "ち", "側": "がわ", "働": "はたら",
  "優": "ゆう", "先": "せん", "全": "ぜん", "具": "ぐ", "内": "ない", "写": "うつ", "出": "で", "分": "ぶん",
  "切": "せつ", "利": "り", "到": "とう", "制": "せい", "則": "そく", "前": "まえ", "力": "ちから", "効": "こう",
  "勉": "べん", "動": "うご", "務": "む", "勤": "きん", "化": "か", "単": "たん", "印": "じるし", "危": "き",
  "取": "と", "古": "ふる", "合": "あ", "同": "どう", "味": "あじ", "品": "ひん", "員": "いん", "商": "しょう",
  "問": "もん", "図": "と", "国": "こく", "在": "ざい", "型": "がた", "場": "ば", "境": "さかい", "増": "ふ",
  "声": "こえ", "変": "か", "外": "そと", "多": "おお", "夜": "よる", "大": "おお", "天": "てん", "夫": "ふう",
  "始": "はじ", "宅": "たく", "安": "あん", "定": "てい", "客": "きゃく", "家": "か", "容": "よう", "小": "ちい",
  "少": "すく", "届": "とど", "工": "く", "席": "せき", "広": "ひろ", "度": "ど", "座": "すわ", "強": "きょう",
  "役": "やく", "後": "ご", "得": "え", "必": "ひつ", "思": "おも", "急": "いそ", "恐": "おそ", "悪": "わる",
  "情": "じょう", "想": "そう", "感": "かん", "慣": "かん", "所": "ところ", "手": "て", "担": "たん", "故": "こ",
  "整": "せい", "文": "ぶん", "料": "りょう", "方": "ほう", "施": "し", "族": "ぞく", "日": "ひ", "早": "はや",
  "映": "えい", "昼": "ひる", "時": "じ", "書": "しょ", "最": "さい", "朝": "あさ", "机": "つくえ", "来": "らい",
  "業": "ぎょう", "欠": "か", "残": "のこ", "求": "もと", "決": "き", "浅": "あさ", "消": "け", "減": "へ",
  "渡": "わた", "満": "まん", "滑": "すべ", "片": "かた", "率": "りつ", "理": "り", "用": "よう", "由": "ゆう",
  "町": "まち", "画": "が", "監": "かん", "目": "め", "相": "あい", "着": "ちゃく", "督": "とく", "矢": "や",
  "知": "し", "短": "みじか", "確": "かく", "社": "しゃ", "私": "わたし", "空": "くう", "立": "た", "約": "やく",
  "組": "く", "続": "つづ", "編": "ぺん", "罰": "ばつ", "習": "しゅう", "者": "しゃ", "聞": "き", "自": "じ",
  "落": "お", "葉": "ば", "表": "ひょう", "要": "よう", "見": "み", "覧": "らん", "観": "かん", "解": "かい",
  "言": "い", "記": "き", "設": "せつ", "話": "はなし", "語": "ご", "負": "ふ", "走": "はし", "起": "お",
  "軒": "けん", "近": "きん", "通": "つう", "遅": "おく", "過": "す", "道": "みち", "達": "たつ", "選": "えら",
  "部": "ぶ", "配": "はい", "録": "ろく", "長": "なが", "開": "ひら", "間": "かん", "閲": "えつ", "防": "ふせ",
  "限": "かぎ", "陰": "かげ", "険": "けん", "際": "さい", "隠": "かく", "集": "あつ", "雨": "あめ", "頼": "たの",
  "題": "だい", "館": "かん", "駅": "えき", "高": "たか"
};

Object.assign(KANJI_FURIGANA, {
  "交": "こう", "今": "いま", "付": "つ", "件": "けん", "伝": "つた", "住": "じゅう", "例": "れい", "係": "けい",
  "信": "しん", "修": "しゅう", "偏": "かたよ", "公": "こう", "共": "きょう", "初": "はじ", "判": "はん", "割": "わり",
  "功": "こう", "加": "くわ", "勇": "ゆう", "勢": "せい", "包": "ほう", "去": "きょ", "参": "さん", "反": "はん",
  "受": "う", "口": "くち", "史": "し", "回": "かい", "園": "えん", "地": "ち", "埋": "う", "域": "いき",
  "報": "ほう", "士": "し", "失": "うしな", "姿": "すがた", "子": "こ", "字": "じ", "存": "そん", "学": "がく",
  "守": "まも", "帯": "たい", "平": "へい", "店": "みせ", "庭": "にわ", "建": "た", "引": "ひ", "当": "あ",
  "形": "かたち", "待": "ま", "復": "ふく", "心": "こころ", "応": "おう", "意": "い", "憶": "おく", "成": "な",
  "扱": "あつか", "持": "も", "掃": "そう", "支": "ささ", "敗": "はい", "数": "すう", "断": "だん", "新": "あたら",
  "明": "あか", "普": "ふ", "有": "ゆう", "果": "は", "校": "こう", "案": "あん", "機": "き", "次": "つぎ",
  "止": "と", "正": "ただ", "歴": "れき", "段": "だん", "毎": "まい", "民": "みん", "気": "き", "況": "きょう",
  "法": "ほう", "活": "かつ", "流": "なが", "深": "ふか", "清": "せい", "済": "す", "点": "てん", "無": "む",
  "然": "ぜん", "熱": "ねつ", "物": "もの", "特": "とく", "状": "じょう", "環": "かん", "生": "せい", "的": "てき",
  "直": "なお", "示": "しめ", "禁": "きん", "種": "しゅ", "窓": "まど", "章": "しょう", "紙": "かみ", "細": "こま",
  "絡": "らく", "継": "つ", "考": "かんが", "育": "そだ", "行": "ぎょう", "装": "そう", "視": "し", "訪": "おとず",
  "認": "みと", "説": "せつ", "読": "よ", "誰": "だれ", "談": "だん", "識": "しき", "議": "ぎ", "買": "か",
  "費": "ひ", "迷": "まよ", "追": "お", "逆": "ぎゃく", "速": "はや", "連": "れん", "進": "すす", "違": "ちが",
  "重": "じゅう", "量": "りょう", "鏡": "かがみ", "関": "かか", "離": "はな", "難": "むずか", "静": "しず",
  "面": "めん", "顔": "かお", "類": "るい", "齢": "れい"
});

function renderRuby(text = "", readings) {
  const source = String(text || "");
  if (Array.isArray(readings)) {
    let next = 0;
    return Array.from(source, char => {
      if (!/[一-龯々〇]/u.test(char)) return escapeHtml(char);
      const kana = readings[next++];
      return kana ? `<ruby>${escapeHtml(char)}<rt>${escapeHtml(kana)}</rt></ruby>` : escapeHtml(char);
    }).join("");
  }
  let html = "";
  for (let index = 0; index < source.length;) {
    const matched = RUBY_KEYS.find((key) => source.startsWith(key, index));
    if (matched) {
      html += RUBY_SEGMENTS[matched]
        .map((segment) => {
          if (Array.isArray(segment)) {
            return `<ruby>${escapeHtml(segment[0])}<rt>${escapeHtml(segment[1])}</rt></ruby>`;
          }
          return escapeHtml(segment);
        })
        .join("");
      index += matched.length;
    } else {
      const char = source[index];
      html += KANJI_FURIGANA[char]
        ? `<ruby>${escapeHtml(char)}<rt>${escapeHtml(KANJI_FURIGANA[char])}</rt></ruby>`
        : escapeHtml(char);
      index += 1;
    }
  }
  return html;
}

function collectPartRanges(text = "", grammarPoints = []) {
  const source = String(text || "");
  const ranges = [];
  const occupied = [];
  const parts = grammarPoints.flatMap((point) => point.parts || []);
  parts.forEach((part, index) => {
    const target = String(part.text || "").trim();
    if (!target) return;
    let start = source.indexOf(target);
    while (start >= 0) {
      const end = start + target.length;
      const overlaps = occupied.some((range) => start < range.end && end > range.start);
      if (!overlaps) {
        ranges.push({ start, end, color: part.color || `c${(index % 6) + 1}` });
        occupied.push({ start, end });
        break;
      }
      start = source.indexOf(target, start + 1);
    }
  });
  return ranges.sort((a, b) => a.start - b.start || b.end - a.end);
}

function renderJapanese(text = "", grammarPoints = [], colorize = false, withRuby = true) {
  const renderText = (value) => withRuby ? renderRuby(value) : escapeHtml(value);
  if (!colorize) return renderText(text);
  const source = String(text || "");
  const ranges = collectPartRanges(source, grammarPoints);
  if (!ranges.length) return renderText(source);
  let cursor = 0;
  let html = "";
  ranges.forEach((range) => {
    if (cursor < range.start) html += renderText(source.slice(cursor, range.start));
    html += `<span class="jp-highlight ${escapeHtml(range.color)}">${renderText(source.slice(range.start, range.end))}</span>`;
    cursor = range.end;
  });
  if (cursor < source.length) html += renderText(source.slice(cursor));
  return html;
}

function isAndroidRuntime() {
  return typeof window.AndroidStorage !== "undefined";
}

const localStore = {
  readings: null,
  grammarIndex: null,
  progress: null,
};

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function nowIso() {
  return new Date().toISOString().slice(0, 19);
}

function localLoadJsonAsset(assetPath, fallback) {
  try {
    const raw = window.AndroidStorage.loadAsset(assetPath);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`load asset failed: ${assetPath}`, error);
    return fallback;
  }
}

function localReadings() {
  if (!localStore.readings) {
    localStore.readings = localLoadJsonAsset("data/readings.json", []);
  }
  return localStore.readings;
}

function localGrammarIndex() {
  if (!localStore.grammarIndex) {
    localStore.grammarIndex = localLoadJsonAsset("data/grammar_index.json", {});
  }
  return localStore.grammarIndex;
}

function localProgress() {
  if (!localStore.progress) {
    try {
      const raw = window.AndroidStorage.loadProgress();
      localStore.progress = raw ? JSON.parse(raw) : {};
    } catch (error) {
      console.warn("load progress failed", error);
      localStore.progress = {};
    }
  }
  return localStore.progress;
}

function localSaveProgress() {
  window.AndroidStorage.saveProgress(JSON.stringify(localProgress()));
}

function localReadingText(reading) {
  return (reading.sentences || []).map((sentence, index) =>
    (index && sentence.paragraph !== false ? "\n" : "") + sentence.text
  ).join("");
}

function localSentenceStates(progress, readingId) {
  return progress[readingId]?.sentences || {};
}

function localQuizStates(progress, readingId) {
  return progress[readingId]?.quiz || {};
}

function localNormalizeGrammarPoint(point = {}) {
  const grammar = point.grammar || "";
  const indexed = localGrammarIndex()[grammar];
  const value = { ...point };
  if (indexed) {
    value.level = indexed.level || value.level || "未收录";
    value.fromGrammarLearner = true;
  } else {
    value.level = value.level || "未收录";
    value.fromGrammarLearner = false;
  }
  return value;
}

function localReadingScoreDetail(progress, reading) {
  const sentences = reading.sentences || [];
  const questions = reading.questions || [];
  const sentenceStates = localSentenceStates(progress, reading.id);
  const quizStates = localQuizStates(progress, reading.id);
  const judged = sentences
    .map((sentence) => sentenceStates[sentence.id]?.result)
    .filter((result) => result === "good" || result === "weak");
  const good = judged.filter((result) => result === "good").length;
  const answered = questions.filter((question) => quizStates[question.id]);
  const correct = answered.filter((question) => quizStates[question.id]?.correct).length;
  const sentenceQuality = sentences.length ? good / sentences.length : 0;
  const quizAccuracy = questions.length ? correct / questions.length : 0;
  const sentenceCoverage = sentences.length ? judged.length / sentences.length : 0;
  const quizCoverage = questions.length ? answered.length / questions.length : 0;
  const completion = questions.length ? (sentenceCoverage * 0.5 + quizCoverage * 0.5) : sentenceCoverage;
  const score = sentenceQuality * 45 + quizAccuracy * 45 + completion * 10;
  return {
    score: Math.round(Math.max(0, Math.min(100, score)) * 10) / 10,
    sentenceQuality: Math.round(sentenceQuality * 1000) / 10,
    quizAccuracy: Math.round(quizAccuracy * 1000) / 10,
    completion: Math.round(completion * 1000) / 10,
  };
}

function localPublicProgress(progress, reading) {
  const item = progress[reading.id] || {};
  const sentenceStates = localSentenceStates(progress, reading.id);
  const quizStates = localQuizStates(progress, reading.id);
  const learnedSentences = Object.values(sentenceStates).filter((entry) => ["good", "weak"].includes(entry?.result)).length;
  const weakSentences = Object.values(sentenceStates).filter((entry) => entry?.result === "weak").length;
  const quizAnswered = Object.keys(quizStates).length;
  const quizCorrect = Object.values(quizStates).filter((entry) => entry?.correct).length;
  return {
    learned: Boolean(item.learned),
    familiarity: item.familiarity || "new",
    score: localReadingScoreDetail(progress, reading).score,
    scoreDetail: localReadingScoreDetail(progress, reading),
    lastStudied: item.lastStudied,
    reviewCount: Number(item.reviewCount || 0),
    learnedSentences,
    weakSentences,
    totalSentences: (reading.sentences || []).length,
    quizAnswered,
    quizCorrect,
    totalQuestions: (reading.questions || []).length,
  };
}

function localWithProgress(reading, progress, includeSentences = false) {
  const item = cloneJson(reading);
  item.text = localReadingText(reading);
  item.progress = localPublicProgress(progress, reading);
  if (!includeSentences) {
    delete item.sentences;
    return item;
  }
  const states = localSentenceStates(progress, reading.id);
  item.sentences = (reading.sentences || []).map((sentence) => ({
    ...cloneJson(sentence),
    progress: states[sentence.id] || {},
    grammarPoints: (sentence.grammarPoints || []).map(localNormalizeGrammarPoint),
  }));
  item.progress.quiz = localQuizStates(progress, reading.id);
  return item;
}

function localSettings(progress) {
  const saved = progress.__settings || {};
  const studyOrder = ["lengthAsc", "lengthDesc", "random"].includes(saved.studyOrder) ? saved.studyOrder : "random";
  return { studyOrder };
}

function localSummary(progress) {
  const scores = [];
  let learned = 0;
  let weak = 0;
  let strong = 0;
  localReadings().forEach((reading) => {
    const rp = localPublicProgress(progress, reading);
    if (rp.learned) {
      learned += 1;
      scores.push(rp.score);
    }
    if (rp.weakSentences > 0 || rp.familiarity === "weak") weak += 1;
    if (rp.familiarity === "strong") strong += 1;
  });
  return {
    total: localReadings().length,
    learned,
    unlearned: Math.max(0, localReadings().length - learned),
    weak,
    strong,
    averageScore: scores.length ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10 : 0,
    settings: localSettings(progress),
  };
}

function localReadingLength(reading) {
  return localReadingText(reading).replaceAll("\n", "").length;
}

function localApplyStudyOrder(pool, studyOrder) {
  if (studyOrder === "lengthAsc") {
    pool.sort((a, b) => localReadingLength(a) - localReadingLength(b) || a.id.localeCompare(b.id));
  } else if (studyOrder === "lengthDesc") {
    pool.sort((a, b) => localReadingLength(b) - localReadingLength(a) || a.id.localeCompare(b.id));
  } else {
    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [pool[index], pool[swap]] = [pool[swap], pool[index]];
    }
  }
}

function localFilterReadings(params, progress) {
  const q = (params.get("q") || "").trim().toLowerCase();
  const status = params.get("status") || "all";
  const genre = params.get("genre") || "all";
  const source = params.get("source") || "all";
  return localReadings()
    .filter((reading) => {
      const rp = localPublicProgress(progress, reading);
      const haystack = [
        reading.title,
        reading.genre,
        reading.sourceType,
        reading.sourceNote,
        localReadingText(reading),
        ...(reading.tags || []),
      ].join(" ").toLowerCase();
      if (q && !haystack.includes(q)) return false;
      if (genre !== "all" && reading.genre !== genre) return false;
      if (source !== "all" && reading.sourceType !== source) return false;
      if (status === "new" && rp.learned) return false;
      if (status === "learned" && !rp.learned) return false;
      if (status === "weak" && !(rp.weakSentences > 0 || rp.familiarity === "weak")) return false;
      if (status === "strong" && rp.familiarity !== "strong") return false;
      return true;
    })
    .map((reading) => localWithProgress(reading, progress));
}

function localPickReading(mode, progress) {
  let pool;
  if (mode === "review") {
    pool = localReadings().filter((reading) => {
      const rp = localPublicProgress(progress, reading);
      return rp.learned && (rp.weakSentences > 0 || rp.score < 85);
    });
    if (!pool.length) pool = localReadings().filter((reading) => localPublicProgress(progress, reading).learned);
    pool.sort((a, b) => {
      const ap = localPublicProgress(progress, a);
      const bp = localPublicProgress(progress, b);
      return ap.score - bp.score || String(ap.lastStudied || "").localeCompare(String(bp.lastStudied || ""));
    });
  } else {
    pool = localReadings().filter((reading) => !localPublicProgress(progress, reading).learned);
    if (!pool.length) pool = [...localReadings()];
    localApplyStudyOrder(pool, localSettings(progress).studyOrder);
  }
  return pool[0] || null;
}

async function localApi(path, options = {}) {
  const url = new URL(path, "https://local.app");
  const progress = localProgress();
  const method = (options.method || "GET").toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  if (method === "GET" && url.pathname === "/api/readings") {
    return { items: localFilterReadings(url.searchParams, progress), summary: localSummary(progress) };
  }
  if (method === "GET" && url.pathname.startsWith("/api/readings/")) {
    const readingId = decodeURIComponent(url.pathname.split("/").pop());
    const reading = localReadings().find((item) => item.id === readingId);
    if (!reading) throw new Error("没有找到这篇文章");
    return { reading: localWithProgress(reading, progress, true) };
  }
  if (method === "GET" && url.pathname === "/api/pick") {
    const reading = localPickReading(url.searchParams.get("mode") || "learn", progress);
    return { reading: reading ? localWithProgress(reading, progress, true) : null, summary: localSummary(progress) };
  }
  if (method === "GET" && url.pathname === "/api/settings") {
    return { settings: localSettings(progress), summary: localSummary(progress) };
  }
  if (method === "GET" && url.pathname === "/api/summary") {
    return { summary: localSummary(progress) };
  }
  if (method === "POST" && url.pathname === "/api/settings") {
    progress.__settings = { studyOrder: ["lengthAsc", "lengthDesc", "random"].includes(body.studyOrder) ? body.studyOrder : "random" };
    localSaveProgress();
    return { settings: localSettings(progress), summary: localSummary(progress) };
  }
  if (method === "POST" && url.pathname === "/api/progress/sentence") {
    const reading = localReadings().find((item) => item.id === body.readingId);
    if (!reading) throw new Error("没有找到这篇文章");
    const item = progress[body.readingId] || {};
    progress[body.readingId] = item;
    item.sentences = item.sentences || {};
    item.sentences[body.sentenceId] = { result: body.result, updatedAt: nowIso() };
    item.lastStudied = nowIso();
    localSaveProgress();
    return { reading: localWithProgress(reading, progress, true), summary: localSummary(progress) };
  }
  if (method === "POST" && url.pathname === "/api/progress/reading") {
    const reading = localReadings().find((item) => item.id === body.readingId);
    if (!reading) throw new Error("没有找到这篇文章");
    const item = progress[body.readingId] || {};
    progress[body.readingId] = item;
    item.learned = true;
    item.familiarity = ["strong", "weak"].includes(body.familiarity) ? body.familiarity : "weak";
    item.lastStudied = nowIso();
    item.reviewCount = Number(item.reviewCount || 0) + 1;
    item.score = localReadingScoreDetail(progress, reading).score;
    localSaveProgress();
    return { reading: localWithProgress(reading, progress, true), summary: localSummary(progress) };
  }
  if (method === "POST" && url.pathname === "/api/progress/quiz") {
    const reading = localReadings().find((item) => item.id === body.readingId);
    if (!reading) throw new Error("没有找到这篇文章");
    const question = (reading.questions || []).find((item) => item.id === body.questionId);
    if (!question) throw new Error("没有找到这道题");
    const selected = Number(body.selected);
    const item = progress[body.readingId] || {};
    progress[body.readingId] = item;
    item.learned = true;
    item.lastStudied = nowIso();
    item.quiz = item.quiz || {};
    item.quiz[body.questionId] = { selected, correct: selected === Number(question.answer), updatedAt: nowIso() };
    item.score = localReadingScoreDetail(progress, reading).score;
    localSaveProgress();
    return { reading: localWithProgress(reading, progress, true), summary: localSummary(progress) };
  }
  throw new Error("请求失败");
}

async function api(path, options = {}) {
  if (isAndroidRuntime()) {
    return localApi(path, options);
  }
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "请求失败");
  return data;
}

function percent(done, total) {
  if (!total) return "0%";
  return `${Math.min(100, Math.round((done / total) * 100))}%`;
}

function updateSummary(summary = {}) {
  els.learnedCount.textContent = summary.learned || 0;
  els.totalCount.textContent = summary.total || 0;
  els.averageScore.textContent = summary.averageScore || 0;
  els.learnedBar.style.width = percent(summary.learned || 0, summary.total || 0);
  els.scoreBar.style.width = percent(summary.averageScore || 0, 100);
  if (summary.settings) {
    state.settings = summary.settings;
    syncSettingsControls();
  }
}

function statusBadge(progress = {}) {
  if (!progress.learned) return `<span class="status-badge">未学习</span>`;
  if (progress.familiarity === "strong") return `<span class="status-badge strong">熟练 ${progress.score}/100</span>`;
  return `<span class="status-badge weak">不熟练 ${progress.score}/100</span>`;
}

function sourceLine(reading) {
  return `${reading.examTag || "N2风格原创"}｜${reading.sourceType || "项目原创"}`;
}

function setPage(view) {
  state.view = view;
  document.body.classList.toggle("detail-page", view !== "home");
  els.homeView.hidden = view !== "home";
  els.backBtn.hidden = view === "home";
  els.menuBtn.hidden = view !== "home";
  document.querySelectorAll(".view").forEach((item) => item.classList.remove("active"));
  if (view !== "home") {
    const target = $(`#${view}View`);
    if (target) target.classList.add("active");
  }
  const title = {
    home: ["阅读学习器", "japanese-reading-learner"],
    library: ["文章库", "筛选阅读材料"],
    reading: ["全文阅读", state.reading?.title || "阅读"],
    sentence: ["逐句学习", state.reading?.title || "句子"],
    quiz: ["理解检测", state.reading?.title || "做题"],
  }[view] || ["阅读学习器", "japanese-reading-learner"];
  els.appKicker.textContent = title[0];
  els.appTitleText.textContent = title[1];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goHome() {
  setPage("home");
  history.replaceState({ view: "home" }, "", location.pathname);
}

function openDrawer() {
  els.drawer.classList.add("open");
  els.drawer.setAttribute("aria-hidden", "false");
  els.menuBtn.setAttribute("aria-expanded", "true");
  els.drawerBackdrop.hidden = false;
  requestAnimationFrame(() => els.drawerBackdrop.classList.add("open"));
}

function closeDrawer() {
  els.drawer.classList.remove("open");
  els.drawer.setAttribute("aria-hidden", "true");
  els.menuBtn.setAttribute("aria-expanded", "false");
  els.drawerBackdrop.classList.remove("open");
  window.setTimeout(() => {
    if (!els.drawer.classList.contains("open")) els.drawerBackdrop.hidden = true;
  }, 180);
}

function toggleDrawer() {
  if (els.drawer.classList.contains("open")) closeDrawer();
  else openDrawer();
}

function syncSettingsControls() {
  document.querySelectorAll("input[name='studyOrder']").forEach((input) => {
    input.checked = input.value === state.settings.studyOrder;
  });
}

async function loadSettings() {
  const data = await api("/api/settings");
  state.settings = data.settings;
  updateSummary(data.summary);
  syncSettingsControls();
}

async function saveStudyOrder(studyOrder) {
  const data = await api("/api/settings", {
    method: "POST",
    body: JSON.stringify({ studyOrder }),
  });
  state.settings = data.settings;
  updateSummary(data.summary);
}

function goBack() {
  if (state.view === "quiz") {
    renderReading();
    setPage("reading");
    history.replaceState({ view: "reading", id: state.reading?.id, returnView: state.returnView }, "", `#reading-${state.reading?.id || ""}`);
    return;
  }
  if (state.view === "sentence") {
    renderReading();
    setPage("reading");
    history.replaceState({ view: "reading", id: state.reading?.id, returnView: state.returnView }, "", `#reading-${state.reading?.id || ""}`);
    return;
  }
  if (state.view === "reading") {
    if (state.returnView === "home") {
      goHome();
      return;
    }
    setPage("library");
    loadLibrary(false);
    history.replaceState({ view: "library" }, "", "#library");
    return;
  }
  goHome();
}

async function pickReading(mode) {
  const data = await api(`/api/pick?mode=${mode}`);
  updateSummary(data.summary);
  if (!data.reading) {
    const text = mode === "review" ? "目前还没有可复习的文章，先去学习一篇吧。" : "没有可学习的文章。";
    els.readingStage.innerHTML = `<div class="empty-state">${escapeHtml(text)}</div>`;
    setPage("reading");
    return;
  }
  openReadingData(data.reading, "home");
}

function openReadingData(reading, returnView = "library") {
  state.reading = reading;
  state.returnView = returnView;
  renderReading();
  setPage("reading");
  history.pushState({ view: "reading", id: reading.id, returnView }, "", `#reading-${reading.id}`);
}

async function openReading(id) {
  const data = await api(`/api/readings/${encodeURIComponent(id)}`);
  openReadingData(data.reading, "library");
}

function renderReading() {
  const reading = state.reading;
  if (!reading) return;
  const progress = reading.progress || {};
  els.readingStage.innerHTML = `
    <div class="reading-head">
      <section class="reading-title">
        <div class="meta-row">
          <span class="pill">${escapeHtml(reading.level)}</span>
          <span class="pill">${escapeHtml(reading.genre)}</span>
          ${statusBadge(progress)}
        </div>
        <h1 lang="ja">${state.showRuby ? renderRuby(reading.title, reading.titleRuby) : escapeHtml(reading.title)}</h1>
        <p class="muted">${escapeHtml(sourceLine(reading))}</p>
        <p class="muted">${escapeHtml(reading.sourceNote)}</p>
      </section>
    </div>
    <section class="card">
      <button type="button" class="soft-button" data-toggle-ruby>${state.showRuby ? "隐藏注音" : "显示注音"}</button>
      <p class="article-text" lang="ja">${state.showRuby ? renderRuby(reading.text, reading.ruby) : escapeHtml(reading.text)}</p>
    </section>
    <div class="actions">
      <button class="primary-button" data-start-sentences type="button">逐句学习</button>
      <button class="soft-button" data-start-quiz type="button">理解检测</button>
      <div class="judge-actions">
        <button class="danger-button" data-mark-reading="weak" type="button">课文不熟练</button>
        <button class="success-button" data-mark-reading="strong" type="button">课文熟练</button>
      </div>
    </div>
  `;
}

function renderPart(part) {
  return `<span class="part ${escapeHtml(part.color || "c1")}">${escapeHtml(part.label)}：${escapeHtml(part.text)}</span>`;
}

function renderGrammar(point) {
  const level = point.level || "未收录";
  const uncollected = level === "未收录";
  return `
    <section class="grammar-card">
      <header>
        <h3>${escapeHtml(point.grammar)}</h3>
        <span class="level-badge ${uncollected ? "uncollected" : ""}">${escapeHtml(level)}</span>
      </header>
      <p>${escapeHtml(point.meaning || "")}</p>
      <div class="structure-chips">
        ${(point.parts || []).map(renderPart).join("")}
      </div>
      ${point.note ? `<p>${escapeHtml(point.note)}</p>` : ""}
    </section>
  `;
}

function startQuiz() {
  state.quizAnswers = Object.fromEntries(
    Object.entries(state.reading?.progress?.quiz || {}).map(([questionId, item]) => [questionId, { selected: item.selected }]),
  );
  renderQuiz();
  setPage("quiz");
  history.pushState({ view: "quiz", id: state.reading?.id, returnView: state.returnView }, "", `#quiz-${state.reading?.id || ""}`);
}

function renderQuiz() {
  const reading = state.reading;
  const questions = reading?.questions || [];
  if (!questions.length) {
    els.quizStage.innerHTML = `
      <section class="empty-state">
        这篇文章还没有理解检测题。
      </section>
      <div class="actions">
        <button class="primary-button" data-back-reading type="button">返回课文</button>
      </div>
    `;
    return;
  }
  els.quizStage.innerHTML = `
    <section class="quiz-head card">
      <span class="pill">理解检测</span>
      <h1>${escapeHtml(reading.title)}</h1>
      <p class="muted">共 ${questions.length} 题。选择后会立刻显示答案详解。</p>
      <details data-quiz-text>
        <summary>对照原文（无注音）</summary>
        <p class="article-text" lang="ja">${escapeHtml(reading.text)}</p>
      </details>
    </section>
    <div class="quiz-list">
      ${questions.map(renderQuestion).join("")}
    </div>
    <div class="actions">
      <button class="primary-button" data-back-reading type="button">返回课文</button>
    </div>
  `;
}

function renderQuestion(question, index) {
  const saved = state.reading?.progress?.quiz?.[question.id];
  const answered = state.quizAnswers[question.id] || (saved ? { selected: saved.selected } : null);
  const selected = answered?.selected;
  const isAnswered = Number.isInteger(selected);
  return `
    <section class="quiz-card">
      <div class="sentence-count">
        <span>第 ${index + 1} 题</span>
        <span class="sentence-status ${!isAnswered ? "pending" : selected === question.answer ? "good" : "weak"}">
          ${!isAnswered ? "未作答" : selected === question.answer ? "答对" : "答错"}
        </span>
      </div>
      <h2>${escapeHtml(question.prompt)}</h2>
      <div class="option-list">
        ${(question.options || []).map((option, optionIndex) => {
          const className = !isAnswered
            ? ""
            : optionIndex === question.answer
              ? "correct"
              : optionIndex === selected
                ? "wrong"
                : "dim";
          return `
            <button class="option-button ${className}" data-question-id="${escapeHtml(question.id)}" data-option-index="${optionIndex}" type="button" ${isAnswered ? "disabled" : ""}>
              <span>${String.fromCharCode(65 + optionIndex)}</span>
              <b>${escapeHtml(option)}</b>
            </button>
          `;
        }).join("")}
      </div>
      ${isAnswered ? `
        <div class="explanation ${selected === question.answer ? "good" : "weak"}">
          <span class="eyebrow">答案详解</span>
          <p><strong>正确答案：</strong>${String.fromCharCode(65 + question.answer)}. ${escapeHtml(question.options[question.answer])}</p>
          <p><strong>对应翻译：</strong>${escapeHtml(question.answerTranslation || "暂未填写")}</p>
          <p><strong>原文依据：</strong>${escapeHtml(question.evidence || "暂未填写")}</p>
          <p><strong>对应翻译：</strong>${escapeHtml(question.evidenceTranslation || question.explanation || "暂未填写")}</p>
        </div>
      ` : ""}
    </section>
  `;
}

async function answerQuestion(questionId, optionIndex) {
  state.quizAnswers[questionId] = { selected: optionIndex };
  if (state.reading?.id) {
    const data = await api("/api/progress/quiz", {
      method: "POST",
      body: JSON.stringify({
        readingId: state.reading.id,
        questionId,
        selected: optionIndex,
      }),
    });
    state.reading = data.reading;
    updateSummary(data.summary);
  }
  const wasOpen = els.quizStage.querySelector("[data-quiz-text]")?.open;
  renderQuiz();
  if (wasOpen) els.quizStage.querySelector("[data-quiz-text]").open = true;
}

function renderSentence() {
  const reading = state.reading;
  const sentences = reading?.sentences || [];
  const sentence = sentences[state.sentenceIndex];
  if (!sentence) return;
  const result = sentence.progress?.result;
  const sentenceStatusText = result === "weak" ? "本句不熟练" : result === "good" ? "本句熟练" : "未判断";
  const sentenceStatusClass = result === "weak" ? "weak" : result === "good" ? "good" : "pending";
  els.sentenceStage.innerHTML = `
    <section class="sentence-card">
      <div class="sentence-count">
        <span>${state.sentenceIndex + 1} / ${sentences.length}</span>
        <span class="sentence-status ${sentenceStatusClass}">${sentenceStatusText}</span>
      </div>
      <div class="progress-line"><i style="width:${percent(state.sentenceIndex + 1, sentences.length)}"></i></div>
      <p class="jp-sentence ${state.answerVisible ? "is-colorized" : ""}">${renderJapanese(sentence.text, sentence.grammarPoints || [], state.answerVisible, false)}</p>
      <button class="soft-button" data-toggle-translation type="button">${state.answerVisible ? "隐藏翻译与语法" : "显示翻译与语法"}</button>
      <div id="answerBlock" ${state.answerVisible ? "" : "hidden"}>
        <div class="translation">
          <span class="eyebrow">中文翻译</span>
          <p>${escapeHtml(sentence.translation)}</p>
        </div>
        <div class="grammar-list">
          ${(sentence.grammarPoints || []).map(renderGrammar).join("") || `<div class="empty-state">这一句暂未标注语法。</div>`}
        </div>
      </div>
      <div class="judge-actions">
        <button class="danger-button" data-mark-sentence="weak" type="button">这句不熟练</button>
        <button class="success-button" data-mark-sentence="good" type="button">这句熟练</button>
      </div>
      <div class="judge-actions">
        <button class="soft-button" data-step-sentence="-1" type="button">上一句</button>
        <button class="primary-button" data-step-sentence="1" type="button">${state.sentenceIndex === sentences.length - 1 ? "回到课文" : "下一句"}</button>
      </div>
    </section>
  `;
}

function startSentences() {
  state.sentenceIndex = 0;
  state.answerVisible = false;
  renderSentence();
  setPage("sentence");
  history.pushState({ view: "sentence", id: state.reading?.id, index: 0 }, "", `#sentence-${state.reading?.id || ""}`);
}

async function markSentence(result) {
  const sentence = state.reading?.sentences?.[state.sentenceIndex];
  if (!state.reading || !sentence) return;
  const data = await api("/api/progress/sentence", {
    method: "POST",
    body: JSON.stringify({ readingId: state.reading.id, sentenceId: sentence.id, result }),
  });
  state.reading = data.reading;
  updateSummary(data.summary);
  if (result === "good" || result === "weak") {
    const sentences = state.reading?.sentences || [];
    if (state.sentenceIndex < sentences.length - 1) {
      state.sentenceIndex += 1;
      state.answerVisible = false;
      renderSentence();
      return;
    }
    renderReading();
    setPage("reading");
    return;
  }
  renderSentence();
}

async function markReading(familiarity) {
  if (!state.reading) return;
  const data = await api("/api/progress/reading", {
    method: "POST",
    body: JSON.stringify({ readingId: state.reading.id, familiarity }),
  });
  state.reading = data.reading;
  updateSummary(data.summary);
  renderReading();
}

function stepSentence(amount) {
  const sentences = state.reading?.sentences || [];
  if (!sentences.length) return;
  if (amount > 0 && state.sentenceIndex >= sentences.length - 1) {
    state.answerVisible = false;
    renderReading();
    setPage("reading");
    return;
  }
  state.sentenceIndex = Math.min(Math.max(0, state.sentenceIndex + amount), sentences.length - 1);
  state.answerVisible = false;
  renderSentence();
}

function renderLibrary() {
  if (!state.library.length) {
    els.libraryList.innerHTML = `<div class="empty-state">没有找到匹配的文章。</div>`;
    return;
  }
  els.libraryList.innerHTML = state.library.map((reading) => `
    <button class="library-item" data-reading-id="${escapeHtml(reading.id)}" type="button">
      <div class="library-title">
        <strong>${escapeHtml(reading.title)}</strong>
        ${statusBadge(reading.progress)}
      </div>
      <div class="meta-row">
        <span class="pill">${escapeHtml(reading.level)}</span>
        <span class="pill">${escapeHtml(reading.genre)}</span>
        <span class="pill">${escapeHtml(reading.sourceType)}</span>
      </div>
      <p class="muted">${escapeHtml(sourceLine(reading))}</p>
      <p class="muted">${escapeHtml((reading.text || "").slice(0, 72))}...</p>
    </button>
  `).join("");
}

function refreshGenreOptions(items) {
  items.forEach((item) => state.genres.add(item.genre));
  const selected = els.genreFilter.value;
  els.genreFilter.innerHTML = `<option value="all">全部题材</option>${[...state.genres].sort().map((genre) => `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`).join("")}`;
  els.genreFilter.value = selected && [...state.genres, "all"].includes(selected) ? selected : "all";
}

async function loadLibrary(push = true) {
  const params = new URLSearchParams({
    q: els.searchInput.value.trim(),
    status: els.statusFilter.value,
    genre: els.genreFilter.value,
    source: "all",
  });
  const data = await api(`/api/readings?${params}`);
  const type = els.typeFilter.value;
  state.library = type === "all" ? data.items : data.items.filter(item => item.tags?.includes(type));
  refreshGenreOptions(data.items);
  updateSummary(data.summary);
  renderLibrary();
  setPage("library");
  if (push) history.pushState({ view: "library" }, "", "#library");
}

function bindEvents() {
  els.menuBtn.addEventListener("click", toggleDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);
  document.querySelectorAll("input[name='studyOrder']").forEach((input) => {
    input.addEventListener("change", () => saveStudyOrder(input.value).catch((error) => window.alert(`保存设置失败：${error.message}`)));
  });
  els.backBtn.addEventListener("click", goBack);
  document.querySelectorAll("[data-action='pick-learn']").forEach((button) => button.addEventListener("click", () => pickReading("learn")));
  document.querySelectorAll("[data-action='pick-review']").forEach((button) => button.addEventListener("click", () => pickReading("review")));
  document.querySelectorAll("[data-view='library']").forEach((button) => button.addEventListener("click", () => loadLibrary()));
  els.readingStage.addEventListener("click", (event) => {
    if (event.target.closest("[data-toggle-ruby]")) {
      state.showRuby = !state.showRuby;
      renderReading();
      els.readingStage.querySelector("[data-toggle-ruby]").focus({ preventScroll: true });
      return;
    }
    if (event.target.closest("[data-start-sentences]")) startSentences();
    if (event.target.closest("[data-start-quiz]")) startQuiz();
    const mark = event.target.closest("[data-mark-reading]");
    if (mark) markReading(mark.dataset.markReading);
  });
  els.quizStage.addEventListener("click", (event) => {
    if (event.target.closest("[data-back-reading]")) {
      renderReading();
      setPage("reading");
      return;
    }
    const option = event.target.closest("[data-question-id]");
    if (option) answerQuestion(option.dataset.questionId, Number(option.dataset.optionIndex)).catch((error) => window.alert(`保存作答失败：${error.message}`));
  });
  els.sentenceStage.addEventListener("click", (event) => {
    if (event.target.closest("[data-toggle-translation]")) {
      state.answerVisible = !state.answerVisible;
      renderSentence();
    }
    const mark = event.target.closest("[data-mark-sentence]");
    if (mark) markSentence(mark.dataset.markSentence);
    const step = event.target.closest("[data-step-sentence]");
    if (step) stepSentence(Number(step.dataset.stepSentence));
  });
  els.libraryList.addEventListener("click", (event) => {
    const card = event.target.closest("[data-reading-id]");
    if (card) openReading(card.dataset.readingId);
  });
  [els.searchInput, els.typeFilter, els.statusFilter, els.genreFilter].forEach((el) => {
    el.addEventListener(el === els.searchInput ? "input" : "change", () => {
      window.clearTimeout(el._timer);
      el._timer = window.setTimeout(() => loadLibrary(false), 160);
    });
  });
  window.addEventListener("popstate", (event) => {
    const view = event.state?.view || "home";
    if (view === "home") setPage("home");
    else if (view === "library") loadLibrary(false);
    else if (event.state?.id) {
      api(`/api/readings/${encodeURIComponent(event.state.id)}`).then((data) => {
        state.reading = data.reading;
        state.returnView = event.state.returnView || "library";
        if (view === "quiz") {
          state.quizAnswers = {};
          renderQuiz();
          setPage("quiz");
        } else {
          renderReading();
          setPage("reading");
        }
      });
    }
  });
}

async function init() {
  bindEvents();
  await loadSettings();
  const data = await api("/api/readings");
  state.library = data.items;
  refreshGenreOptions(data.items);
  updateSummary(data.summary);
  history.replaceState({ view: "home" }, "", location.pathname);
  setPage("home");
}

init().catch((error) => {
  document.body.innerHTML = `<div class="phone-shell"><div class="empty-state">载入失败：${escapeHtml(error.message)}</div></div>`;
});
