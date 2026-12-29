-- ↩️ もどし用：docs/sql/2026-12-29_fix_double_answers.sql を 入れる 前に もどす
update public.questions as q
set question = coalesce(v.question, q.question), question_advanced = coalesce(v.question_advanced, q.question_advanced),
    options = v.options, options_advanced = v.options_advanced, correct = v.correct,
    explanation = coalesce(v.explanation, q.explanation), explanation_advanced = coalesce(v.explanation_advanced, q.explanation_advanced)
from jsonb_to_recordset($fix$[
  {"id": "math-l4-009", "options": ["1/4", "2/4", "3/4", "1/2"], "options_advanced": null, "correct": 1, "before_options": ["1/4", "2/4", "3/4", "4/4"], "before_correct": 1},
  {"id": "math-l5-005", "options": ["1/6", "1/3", "1/0", "2/6"], "options_advanced": null, "correct": 1, "before_options": ["1/6", "1/3", "3/6", "3/3"], "before_correct": 1},
  {"id": "math-l6-002", "options": ["5/7", "6/12", "1/2", "2/4"], "options_advanced": null, "correct": 2, "before_options": ["5/12", "1/2", "5/7", "8/9"], "before_correct": 1},
  {"id": "math-l6-006", "options": ["3/8", "3/2", "6/4", "1"], "options_advanced": null, "correct": 1, "before_options": ["3/8", "1", "5/4", "3/2"], "before_correct": 3},
  {"id": "math-l6-014", "options": ["5/18", "5/2", "15/6", "6/5"], "options_advanced": null, "correct": 1, "before_options": ["5/18", "7/6", "6/5", "5/2"], "before_correct": 3},
  {"id": "clock-l5-001", "question": "でんしゃが 9じ15ふんに でて 10じ48ふんに つきました。なんぷん のった？", "question_advanced": "電車が 9時15分に 出て 10時48分に 着きました。何分 乗った？", "options": ["1じかん23ぷん", "1じかん33ぷん", "1じかん43ぷん", "93ぷん"], "options_advanced": ["1時間23分", "1時間33分", "1時間43分", "93分"], "correct": 1, "before_options": ["1じかん23ぷん", "1じかん33ぷん", "1じかん43ぷん", "133ぷん"], "before_correct": 1},
  {"id": "okuri_lv3_01", "options": ["届る", "届ける", "届す", "届く"], "options_advanced": null, "correct": 1, "before_options": ["届る", "届ける", "届す", "届む"], "before_correct": 1},
  {"id": "okuri_lv5_01", "options": ["現る", "現れる", "現す", "現く"], "options_advanced": null, "correct": 1, "explanation": "「現」は「現（あら）れる」と おくりがなをつけるよ！「れる」が おくりがなだよ。「現る」「現す」は まちがいだよ👁️", "explanation_advanced": "「現」は「現（あら）れる」と 送り仮名をつけるよ！「れる」が 送り仮名だよ。「現る」「現す」は まちがいだよ👁️", "before_options": ["現る", "現れる", "現い", "現く"], "before_correct": 1},
  {"id": "okuri_lv5_10", "options": ["移す", "移る", "移く", "移める"], "options_advanced": null, "correct": 0, "explanation": "「移」は「移（うつ）す」と おくりがなをつけるよ！「す」が おくりがなだよ。「移る（うつる）」と まちがえないように してね🚚", "explanation_advanced": "「移」は「移（うつ）す」と 送り仮名をつけるよ！「す」が 送り仮名だよ。「移る（うつる）」と まちがえないように してね🚚", "before_options": ["移す", "移む", "移く", "移める"], "before_correct": 0},
  {"id": "kokugo-l3-004", "options": ["りょくしょく", "みどりいろ", "あおいろ", "りょくいろ"], "options_advanced": null, "correct": 1, "before_options": ["みどりしょく", "みどりいろ", "あおいろ", "りょくいろ"], "before_correct": 1},
  {"id": "kagaku-l1-004", "options": ["さんそ", "ちっそ", "ヘリウム", "すいそ"], "options_advanced": ["酸素", "窒素", "ヘリウム", "水素"], "correct": 2, "before_options": ["さんそ", "ちっそ", "ヘリウム", "にさんかたんそ"], "before_correct": 2},
  {"id": "shakai_lv1_015", "options": ["ゆうびんきょく", "ぎんこう", "こうえん", "えき"], "options_advanced": ["郵便局", "銀行", "公園", "駅"], "correct": 1, "before_options": ["としょかん", "ぎんこう", "こうえん", "えき"], "before_correct": 1},
  {"id": "kagaku-l1-015", "options": ["き", "ゴム", "てつ", "かみ"], "options_advanced": ["木", "鉄くぎ", "プラスチック", "ゴム"], "correct": 2, "before_options": ["き", "ゴム", "てつ", "かみ"], "before_correct": 2},
  {"id": "kagaku-l2-001", "options": ["S", "N", "O", "H"], "options_advanced": ["O", "H", "N", "He"], "correct": 2, "before_options": ["S", "N", "O", "H"], "before_correct": 2},
  {"id": "kagaku-l2-004", "options": ["Ki", "Go", "Ag", "Au"], "options_advanced": ["Ag", "Fe", "Au", "Cu"], "correct": 3, "before_options": ["Ki", "Go", "Ag", "Au"], "before_correct": 3},
  {"id": "clock-l5-006", "options": ["ごぜん0じ", "ごご12じ", "ごぜん12じ", "ごご0じ"], "options_advanced": ["午前0時", "午後12時", "午前12時", "午後0時"], "correct": 2, "explanation": "0じ（れいじ）は よなかの 12じのこと。12じかんせいでは ごぜん12じ と あらわすよ🕛", "explanation_advanced": "0時（零時）は 夜中の 12時のこと。12時間制では 午前12時 と あらわすよ🕛", "before_options": ["ごぜん0じ", "ごぜん1じ", "ごご0じ", "ごご1じ"], "before_correct": 0},
  {"id": "okuri_lv6_02", "options": ["著る", "著す", "著い", "著しい"], "options_advanced": null, "correct": 3, "before_options": ["著る", "著む", "著い", "著しい"], "before_correct": 3},
  {"id": "okuri_lv6_04", "options": ["難い", "難す", "難しい", "難る"], "options_advanced": null, "correct": 2, "explanation": "「難」は「難（むずか）しい」と おくりがなをつけるよ！「しい」の 2もじが おくりがなだよ。「難い」だけでは まちがいだよ😤", "explanation_advanced": "「難」は「難（むずか）しい」と 送り仮名をつけるよ！「しい」の 2文字が 送り仮名だよ。「難い」だけでは まちがいだよ😤", "before_options": ["難む", "難す", "難しい", "難る"], "before_correct": 2},
  {"id": "okuri-006", "options": ["食く", "食す", "食る", "食べる"], "options_advanced": null, "correct": 3, "before_options": ["食く", "食つ", "食る", "食べる"], "before_correct": 3},
  {"id": "okuri_lv4_03", "options": ["決る", "決す", "決く", "決める"], "options_advanced": null, "correct": 3, "explanation": "「決」は「決（き）める」と おくりがなをつけるよ！「める」が おくりがなだよ。「決る」「決す」は まちがいだよ⚖️", "explanation_advanced": "「決」は「決（き）める」と 送り仮名をつけるよ！「める」が 送り仮名だよ。「決る」「決す」は まちがいだよ⚖️", "before_options": ["決る", "決い", "決く", "決める"], "before_correct": 3},
  {"id": "okuri_lv4_07", "options": ["付る", "付す", "付ける", "付む"], "options_advanced": null, "correct": 2, "explanation": "「付」は「付（つ）ける」と おくりがなをつけるよ！「ける」が おくりがなだよ。「付る」「付す」は まちがいだよ📎", "explanation_advanced": "「付」は「付（つ）ける」と 送り仮名をつけるよ！「ける」が 送り仮名だよ。「付る」「付す」は まちがいだよ📎", "before_options": ["付る", "付ぐ", "付ける", "付む"], "before_correct": 2},
  {"id": "okuri_lv3_02", "options": ["苦る", "苦す", "苦しい", "苦く"], "options_advanced": null, "correct": 2, "before_options": ["苦る", "苦す", "苦しい", "苦む"], "before_correct": 2},
  {"id": "okuri_lv3_04", "options": ["重い", "重る", "重す", "重く"], "options_advanced": null, "correct": 0, "before_options": ["重い", "重る", "重す", "重む"], "before_correct": 0},
  {"id": "okuri_lv3_07", "options": ["寒い", "寒る", "寒す", "寒く"], "options_advanced": null, "correct": 0, "before_options": ["寒い", "寒る", "寒す", "寒む"], "before_correct": 0},
  {"id": "okuri_lv4_10", "options": ["深る", "深す", "深い", "深く"], "options_advanced": null, "correct": 2, "before_options": ["深る", "深す", "深い", "深える"], "before_correct": 2},
  {"id": "okuri_lv6_10", "options": ["潔る", "潔い", "潔す", "潔く"], "options_advanced": null, "correct": 1, "before_options": ["潔る", "潔い", "潔す", "潔む"], "before_correct": 1},
  {"id": "kagaku-l1-014", "options": ["3しょく", "5しょく", "7しょく", "10しょく"], "options_advanced": ["5色", "6色", "7色", "8色"], "correct": 2, "before_options": ["3しょく", "5しょく", "7しょく", "10しょく"], "before_correct": 2},
  {"id": "kagaku-l1-016", "options": ["いわ", "みず", "ガス", "すな"], "options_advanced": ["鉄", "酸素", "水素", "金"], "correct": 2, "before_options": ["いわ", "みず", "ガス", "すな"], "before_correct": 2},
  {"id": "kagaku-l2-002", "options": ["He", "O", "N", "H"], "options_advanced": ["O", "He", "N", "H"], "correct": 3, "before_options": ["He", "O", "N", "H"], "before_correct": 3},
  {"id": "kagaku-l2-003", "options": ["Ca", "Co", "C", "Cu"], "options_advanced": ["O", "N", "C", "H"], "correct": 2, "before_options": ["Ca", "Co", "C", "Cu"], "before_correct": 2}
]$fix$::jsonb) as v(id text, question text, question_advanced text, options jsonb, options_advanced jsonb, correct int, explanation text, explanation_advanced text, before_options jsonb, before_correct int)
where q.question_id = v.id
  and q.options = v.before_options
  and q.correct = v.before_correct;
-- 期待：30行
