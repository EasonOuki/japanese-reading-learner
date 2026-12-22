const fs = require("fs");
const path = require("path");

// Historical N2+ templates are for comparison only. Never replace the edited corpus.
const outputDir = path.join(__dirname, "..", "tmp");
fs.mkdirSync(outputDir, { recursive: true });
const outPath = path.join(outputDir, "legacy-readings.json");

const themes = [
  {
    title: "オンライン会議の増加",
    zh: "线上会议的增加",
    genre: "意見文",
    place: "会社",
    topic: "オンライン会議",
    benefit: "離れた場所にいる人ともすぐに話し合える",
    issue: "短い相談まで会議にしてしまい、自分で考える時間が減る",
    actor: "働く人",
    solution: "会議にする用件と文章で済ませる用件を分ける",
    value: "相手の時間も仕事の一部として扱う",
  },
  {
    title: "町の予約アプリ",
    zh: "城镇预约应用",
    genre: "说明文",
    place: "町",
    topic: "予約アプリ",
    benefit: "窓口に並ばなくても手続きができる",
    issue: "スマートフォンに慣れていない人が利用しにくい",
    actor: "利用者",
    solution: "図書館や会館で使い方を聞ける時間を作る",
    value: "新しい制度を誰でも使える形にする",
  },
  {
    title: "学習席の公平な使い方",
    zh: "学习座位的公平使用",
    genre: "说明文",
    place: "図書館",
    topic: "学習席の予約",
    benefit: "自分の予定に合わせて静かな席を確保できる",
    issue: "予約だけして来ない人がいると空席が使われない",
    actor: "勉強する人",
    solution: "予定が変わった時に取り消しやすい仕組みを作る",
    value: "限られた席を必要な人に回す",
  },
  {
    title: "雨の日の配達と安全",
    zh: "雨天配送与安全",
    genre: "意見文",
    place: "町",
    topic: "料理の配達",
    benefit: "外に出にくい日でも料理を受け取れる",
    issue: "配達員が滑りやすい道を急いで走らざるを得ない",
    actor: "配達員",
    solution: "天候によって到着時間が変わることを前もって知らせる",
    value: "速さだけでなく安全を優先する",
  },
  {
    title: "小さな映画館の役割",
    zh: "小电影院的作用",
    genre: "随筆",
    place: "町",
    topic: "小さな映画館",
    benefit: "ほかでは見られない作品に出会える",
    issue: "便利さだけを見ると価値が伝わりにくい",
    actor: "観客",
    solution: "上映後に感想を話す会を開き、聞くだけの参加も認める",
    value: "作品を通して人と人がつながる場所を残す",
  },
  {
    title: "メモを取る目的",
    zh: "记笔记的目的",
    genre: "说明文",
    place: "学校",
    topic: "メモの取り方",
    benefit: "後で内容を思い出しやすくなる",
    issue: "言葉を全部写そうとして話の流れを見落とす",
    actor: "聞く人",
    solution: "重要な言葉だけを目印として残す",
    value: "記録だけでなく理解を整理する",
  },
  {
    title: "学校の連絡アプリ",
    zh: "学校联络应用",
    genre: "说明文",
    place: "学校",
    topic: "連絡アプリ",
    benefit: "紙を配らなくても予定を早く知らせられる",
    issue: "通知が多すぎると大切な内容が埋もれる",
    actor: "家族",
    solution: "重要な連絡と普通の知らせを分けて出す",
    value: "伝える量を整理して確認しやすくする",
  },
  {
    title: "地域の清掃活動",
    zh: "地区清扫活动",
    genre: "意見文",
    place: "地域",
    topic: "清掃活動",
    benefit: "近くの人と顔を合わせる機会が増える",
    issue: "いつも同じ人だけが参加すると負担が偏る",
    actor: "参加者",
    solution: "短い時間でも参加できる回を作る",
    value: "熱心な人だけに頼らず長く続ける",
  },
  {
    title: "包装を減らす買い物",
    zh: "减少包装的购物",
    genre: "说明文",
    place: "店",
    topic: "包装を減らす取り組み",
    benefit: "家庭から出るごみを少なくできる",
    issue: "便利さに慣れた人には不便に感じられる",
    actor: "買い物をする人",
    solution: "必要な包装を選べるように説明を加える",
    value: "少しの手間で環境への負担を減らす",
  },
  {
    title: "駅前の案内表示",
    zh: "车站前指示牌",
    genre: "说明文",
    place: "駅前",
    topic: "案内表示",
    benefit: "初めて来た人も道を選びやすい",
    issue: "情報が多すぎるとかえって迷いやすい",
    actor: "町を訪れる人",
    solution: "目的地ごとに表示を分け、重要な情報を目立たせる",
    value: "全部を説明するより迷う時間を減らす",
  },
  {
    title: "仕事の引き継ぎ",
    zh: "工作交接",
    genre: "说明文",
    place: "会社",
    topic: "引き継ぎの記録",
    benefit: "担当者が変わっても仕事を続けやすい",
    issue: "細かい判断の理由までは文字にしにくい",
    actor: "次に担当する人",
    solution: "成功例だけでなく失敗例も残す",
    value: "後から読む人が判断の流れを追えるようにする",
  },
  {
    title: "学習会を続ける方法",
    zh: "持续学习会的方法",
    genre: "意見文",
    place: "図書館",
    topic: "学習会",
    benefit: "一人では続けにくい勉強を続けやすい",
    issue: "進度が合わないと参加が負担になる",
    actor: "参加者",
    solution: "自由に参加できる回と復習の時間を用意する",
    value: "同じ速さを求めず学ぶ気持ちを守る",
  },
  {
    title: "町の小さな店",
    zh: "城镇小店",
    genre: "随筆",
    place: "町",
    topic: "小さな店",
    benefit: "店の人と利用者の関係が深くなる",
    issue: "値段だけを見ると大型店に負けやすい",
    actor: "買い物をする人",
    solution: "店が町で果たしている役割を伝える",
    value: "物だけでなく町の記憶を受け取る",
  },
  {
    title: "通知との付き合い方",
    zh: "与通知相处的方法",
    genre: "意見文",
    place: "スマートフォン",
    topic: "通知の設定",
    benefit: "必要な連絡に早く気づける",
    issue: "通知が多いと集中する時間が切られる",
    actor: "利用者",
    solution: "通知の種類を分けて受け取る時間を決める",
    value: "速い反応より集中する時間を守る",
  },
  {
    title: "公園の使い方",
    zh: "公园的使用方式",
    genre: "说明文",
    place: "公園",
    topic: "共有スペース",
    benefit: "子どもから高齢者まで自由に過ごせる",
    issue: "使い方が違う人同士で不満が生まれやすい",
    actor: "地域の人",
    solution: "禁止だけでなく時間帯ごとの使い方を示す",
    value: "同じ場所を分け合う意識を育てる",
  },
  {
    title: "古い建物の保存",
    zh: "旧建筑的保存",
    genre: "意見文",
    place: "町",
    topic: "古い建物",
    benefit: "町の歴史を目に見える形で残せる",
    issue: "修理に費用がかかり使い道も限られる",
    actor: "住民",
    solution: "見学だけでなく学習や交流の場として使う",
    value: "過去の記憶を今の生活につなげる",
  },
];

const views = ["利用者", "働く人", "地域", "制度", "時間"];

function part(label, text, color) {
  return { label, text, color };
}

function gp(grammar, meaning, parts, note = "") {
  return { grammar, meaning, parts, note };
}

function s(id, text, translation, grammarPoints) {
  return { id, text, translation, grammarPoints };
}

function option(text, zh) {
  return { text, zh };
}

function makeArticle(index) {
  const theme = themes[(index - 1) % themes.length];
  const view = views[Math.floor((index - 1) / themes.length) % views.length];
  const id = `n2-original-${String(index).padStart(3, "0")}`;
  const title = `${theme.title}と${view}の視点`;
  const zhTitle = `${theme.zh}与${view}视角`;
  const sentences = [];
  sentences.push(s("s1", `最近、${theme.place}では、${theme.topic}をめぐって新しい仕組みを作る動きが広がっている。`, `最近，在${theme.place}，围绕${theme.zh}建立新机制的动向正在扩大。`, [
    gp("〜をめぐって", "围绕……，以……为中心。", [part("话题", theme.topic, "c1"), part("语法", "をめぐって", "c2"), part("后项", "新しい仕組みを作る動き", "c3")], "未收录"),
  ]));
  sentences.push(s("s2", `この変化は、便利さを高めるためだけでなく、これまで見えにくかった問題を表に出すきっかけにもなっている。`, `这种变化不仅是为了提高便利性，也成为让过去不容易看见的问题浮现出来的契机。`, [
    gp("〜だけでなく", "不仅……而且……。", [part("前项", "便利さを高めるため", "c1"), part("语法", "だけでなく", "c2"), part("后项", "問題を表に出すきっかけ", "c3")], "未收录"),
    gp("〜きっかけ", "契机，开端。", [part("变化", "問題を表に出す", "c1"), part("语法", "きっかけ", "c2")]),
  ]));
  sentences.push(s("s3", `たしかに、この仕組みのおかげで、利用者は${theme.benefit}ようになった。`, `确实，多亏这个机制，使用者变得可以${theme.benefit}。`, [
    gp("〜おかげで", "由于某种好的原因而得到好结果。", [part("原因", "この仕組み", "c1"), part("语法", "のおかげで", "c2"), part("好结果", `${theme.benefit}ようになった`, "c3")]),
  ]));
  sentences.push(s("s4", `一方で、${theme.issue}という不安も残っている。`, `另一方面，也仍然存在这样的担忧：${theme.issue}。`, [
    gp("〜一方で", "表示对比或并列。", [part("对比", "一方で", "c1"), part("问题", theme.issue, "c2")]),
    gp("〜という", "表示引用或内容说明。", [part("内容", theme.issue, "c1"), part("语法", "という", "c2"), part("后项", "不安", "c3")], "未收录"),
  ]));
  sentences.push(s("s5", `便利になったからといって、関わる人の負担が自然に消えるわけではない。`, `不能因为变方便了，就认为相关人员的负担会自然消失。`, [
    gp("〜からといって", "虽说因为……但并不一定……。", [part("理由", "便利になった", "c1"), part("语法", "からといって", "c2"), part("否定", "自然に消えるわけではない", "c3")], "未收录"),
    gp("〜わけではない", "并不是……。", [part("被否定内容", "自然に消える", "c1"), part("语法", "わけではない", "c2")], "未收录"),
  ]));
  sentences.push(s("s6", `${theme.actor}からいうと、少しの手間や待ち時間でも、毎日続けば大きな負担になりかねない。`, `从${theme.actor}的角度来说，即使只是稍微费事或等待，如果每天持续，也可能变成很大的负担。`, [
    gp("〜からいうと", "从某个立场、角度来看。", [part("角度", theme.actor, "c1"), part("语法", "からいうと", "c2"), part("判断", "大きな負担になりかねない", "c3")]),
    gp("〜かねない", "有可能发生不好的事情。", [part("不良结果", "大きな負担になる", "c1"), part("语法", "かねない", "c2")], "未收录"),
  ]));
  sentences.push(s("s7", `また、仕組みを作った側は、利用する人が説明を読めば分かるはずだと思いがちである。`, `另外，制定机制的一方容易认为，只要使用者阅读说明就应该能明白。`, [
    gp("〜はずだ", "按道理应该……。", [part("依据", "説明を読めば", "c1"), part("语法", "分かるはずだ", "c2")], "未收录"),
    gp("〜がちだ", "容易出现某种倾向，多用于不太好的情况。", [part("倾向", "思い", "c1"), part("语法", "がちである", "c2")]),
  ]));
  sentences.push(s("s8", `しかし、説明が正しくても、必要な時に必要な形で届かなければ、役に立つとは限らない。`, `但是，即使说明是正确的，如果没有在需要的时候以需要的形式传达到，也未必有用。`, [
    gp("〜ても", "即使……也……。", [part("让步", "説明が正しくても", "c1"), part("结果", "役に立つとは限らない", "c2")], "未收录"),
    gp("〜とは限らない", "未必……，不一定……。", [part("判断", "役に立つ", "c1"), part("语法", "とは限らない", "c2")], "未收录"),
  ]));
  sentences.push(s("s9", `そこで重要になるのは、${theme.solution}ことだ。`, `因此，变得重要的是${theme.solution}。`, [
    gp("〜ことだ", "表示建议、主张或应做之事。", [part("重点", theme.solution, "c1"), part("语法", "ことだ", "c2")], "未收录"),
  ]));
  sentences.push(s("s10", `この工夫があれば、仕組みを使う人だけでなく、それを支える人も状況を判断しやすくなる。`, `如果有这种做法，不仅使用机制的人，支撑它的人也会更容易判断状况。`, [
    gp("〜だけでなく", "不仅……而且……。", [part("前项", "仕組みを使う人", "c1"), part("语法", "だけでなく", "c2"), part("后项", "それを支える人", "c3")], "未收录"),
  ]));
  sentences.push(s("s11", `もちろん、すべての人にとって分かりやすい制度を一度で作ることは難しい。`, `当然，要一次性做出对所有人来说都容易理解的制度是很难的。`, [
    gp("〜にとって", "对……来说。", [part("对象", "すべての人", "c1"), part("语法", "にとって", "c2"), part("评价", "分かりやすい制度", "c3")], "未收录"),
  ]));
  sentences.push(s("s12", `だからこそ、始めた後で意見を集め、必要に応じて変えていく姿勢が求められる。`, `正因为如此，开始之后收集意见，并根据需要不断调整的态度是必要的。`, [
    gp("〜からこそ", "正因为……才……。", [part("强调理由", "だから", "c1"), part("语法", "こそ", "c2"), part("结论", "姿勢が求められる", "c3")]),
    gp("〜に応じて", "根据……，按照……。", [part("依据", "必要", "c1"), part("语法", "に応じて", "c2"), part("动作", "変えていく", "c3")], "未收录"),
  ]));
  sentences.push(s("s13", `特に${view}の視点から見ると、表面上の便利さより、無理なく続けられるかどうかが大切になる。`, `特别是从${view}的视角来看，比起表面上的便利，更重要的是能否不过度勉强地持续下去。`, [
    gp("〜から見ると", "从……来看。", [part("角度", `${view}の視点`, "c1"), part("语法", "から見ると", "c2"), part("判断", "続けられるかどうか", "c3")]),
    gp("〜かどうか", "是否……。", [part("内容", "続けられる", "c1"), part("语法", "かどうか", "c2")], "未收录"),
  ]));
  sentences.push(s("s14", `たとえ効果がすぐに数字で表れなくても、小さな不満を早めに直すことには意味がある。`, `即使效果不能马上用数字表现出来，尽早修正小的不满也有意义。`, [
    gp("たとえ〜ても", "即使……也……。", [part("让步", "たとえ効果がすぐに数字で表れなくても", "c1"), part("主张", "意味がある", "c2")]),
    gp("〜ことには意味がある", "做某事有意义。", [part("行为", "小さな不満を早めに直す", "c1"), part("评价", "意味がある", "c2")], "未收录"),
  ]));
  sentences.push(s("s15", `逆に、問題を小さいものとして扱い続けると、利用者の信頼は少しずつ失われていく。`, `相反，如果持续把问题当成小事来处理，使用者的信赖会一点点失去。`, [
    gp("〜として", "作为……，当作……。", [part("看法", "問題を小さいもの", "c1"), part("语法", "として", "c2"), part("动作", "扱い続ける", "c3")], "未收录"),
    gp("〜ていく", "表示变化持续向前发展。", [part("变化", "失われ", "c1"), part("语法", "ていく", "c2")], "未收录"),
  ]));
  sentences.push(s("s16", `信頼を守るためには、よい点を広げる一方で、使いにくい点を認める勇気も必要だ。`, `为了守住信赖，一方面要扩大优点，另一方面也需要承认难用之处的勇气。`, [
    gp("〜ためには", "为了……，要……的话。", [part("目的", "信頼を守る", "c1"), part("语法", "ためには", "c2"), part("必要", "勇気も必要だ", "c3")], "未收录"),
    gp("〜一方で", "表示一方面……另一方面……。", [part("一方面", "よい点を広げる", "c1"), part("语法", "一方で", "c2"), part("另一方面", "使いにくい点を認める", "c3")]),
  ]));
  sentences.push(s("s17", `このように考えると、${theme.topic}は単なる便利な道具ではなく、関わる人の関係を映す鏡でもある。`, `这样想的话，${theme.zh}并不仅仅是方便的工具，也是一面映照相关人员关系的镜子。`, [
    gp("〜ではなく", "不是……而是……。", [part("否定对象", "単なる便利な道具", "c1"), part("语法", "ではなく", "c2"), part("真正含义", "関わる人の関係を映す鏡", "c3")], "未收录"),
  ]));
  sentences.push(s("s18", `最後に大切なのは、${theme.value}という考え方を共有することではないだろうか。`, `最后重要的，难道不是共享“${theme.value}”这种想法吗？`, [
    gp("〜という", "表示内容说明。", [part("内容", theme.value, "c1"), part("语法", "という", "c2"), part("后项", "考え方", "c3")], "未收录"),
    gp("〜ではないだろうか", "委婉表达自己的判断或主张。", [part("判断", "共有すること", "c1"), part("语法", "ではないだろうか", "c2")], "未收录"),
  ]));

  while (sentences.map((item) => item.text).join("").length < 900) {
    const num = sentences.length + 1;
    sentences.push(s(`s${num}`, `この視点を持つことによって、${theme.topic}は一時的な流行ではなく、長く使える仕組みに近づいていく。`, `通过拥有这种视角，${theme.zh}就不会只是暂时的流行，而会逐渐接近能够长期使用的机制。`, [
      gp("〜ことによって", "通过……，由于……。", [part("方法", "この視点を持つ", "c1"), part("语法", "ことによって", "c2"), part("结果", "長く使える仕組みに近づいていく", "c3")], "未收录"),
      gp("〜ではなく", "不是……而是……。", [part("否定对象", "一時的な流行", "c1"), part("语法", "ではなく", "c2"), part("真正方向", "長く使える仕組み", "c3")], "未收录"),
    ]));
  }

  const questions = [
    {
      id: "q1",
      prompt: "この文章で述べられている利点は何か。",
      options: [
        option(theme.benefit + "こと", `可以${theme.benefit}。`),
        option(theme.issue + "こと", `${theme.issue}。`),
        option("説明を読まなくてもよいこと", "不用阅读说明。"),
        option("関わる人を減らせること", "可以减少相关人员。"),
      ],
      answer: 0,
      evidenceSentence: sentences[2],
    },
    {
      id: "q2",
      prompt: "筆者が問題として見ていることは何か。",
      options: [
        option("仕組みをすぐにやめるべきだということ", "应该立刻停止这个机制。"),
        option(theme.issue + "こと", `${theme.issue}。`),
        option("便利さがまったくないこと", "完全没有便利性。"),
        option("利用者が増えないこと", "使用者不会增加。"),
      ],
      answer: 1,
      evidenceSentence: sentences[3],
    },
    {
      id: "q3",
      prompt: "筆者が必要だと考えている工夫はどれか。",
      options: [
        option("数字で効果が出るまで何もしないこと", "在数字体现效果之前什么都不做。"),
        option("問題を小さいものとして扱い続けること", "持续把问题当成小事处理。"),
        option(theme.solution + "こと", `${theme.solution}。`),
        option("便利さだけを強調すること", "只强调便利性。"),
      ],
      answer: 2,
      evidenceSentence: sentences[8],
    },
    {
      id: "q4",
      prompt: "文章全体の主張に最も近いものはどれか。",
      options: [
        option("新しい仕組みは便利ならそれだけで十分である", "新的机制只要方便就足够了。"),
        option("不満が出た仕組みはすぐにやめるべきである", "出现不满的机制应该马上停止。"),
        option("説明を長くすれば全員が必ず理解できる", "只要说明写得长，所有人一定能理解。"),
        option(theme.value + "ことが大切である", `重要的是${theme.value}。`),
      ],
      answer: 3,
      evidenceSentence: sentences[sentences.length - 1],
    },
  ].map((q) => ({
    id: q.id,
    prompt: q.prompt,
    options: q.options.map((item) => item.text),
    answer: q.answer,
    answerTranslation: q.options[q.answer].zh,
    evidence: q.evidenceSentence.text,
    evidenceTranslation: q.evidenceSentence.translation,
    explanation: "",
  }));

  return {
    id,
    title,
    level: "N2+",
    genre: theme.genre,
    length: "長",
    sourceType: "项目原创",
    sourceNote: "本项目自制 N2 偏难长文，不引用、不改写、不收录 JLPT 或第三方文章，避免版权风险。",
    examTag: "N2偏难原创・长文训练・非真题",
    tags: [theme.zh, view, "长文"],
    sentences,
    questions,
  };
}

const readings = Array.from({ length: 80 }, (_, index) => makeArticle(index + 1));
fs.writeFileSync(outPath, JSON.stringify(readings, null, 2), "utf8");

const lengths = readings.map((item) => item.sentences.map((sentence) => sentence.text).join("").length);
console.log(`wrote ${readings.length} legacy examples to ${outPath}`);
console.log(`min chars ${Math.min(...lengths)}, max chars ${Math.max(...lengths)}`);
