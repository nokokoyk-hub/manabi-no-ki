-- ============================================
-- 🔍 「正しく こたえても ×」を さがす 点検（よみとり専用・2026-12-29）
-- K：こたえと おなじ 大きさの 選択肢が ほかにも ある（1/2 と 2/4、93ぷん と 1じかん33ぷん など）
-- L：漢字モードの こたえが ひらがなの こたえと ズレて いる（数字・英字・カタカナを くらべる）
-- 期待：0行。問題を 入れたり なおしたり したら かならず 実行する
-- みつけられない もの：ことばの 正解が 2つ ある（移す／移る など）→ 作問チェックリスト 8 で 人が 見る
-- のぞいて いる 6問：「4じ70ぷん」「4:6」の ように、書きなおす 前の 形を わざと まちがいに している 問題
-- ============================================
with o as (
  select question_id, correct, x.ord - 1 as idx, x.o as raw,
    replace(regexp_replace(x.o, '\s+', '', 'g'), 'ぷん', 'ふん') as s
  from public.questions, jsonb_array_elements_text(options) with ordinality x(o, ord)
  where active
),
v as (
  select *, case
    when s ~ '^\d+じ(はん|\d+ふん)?$' then 'c' || ((substring(s from '^(\d+)じ'))::int * 60
      + case when s ~ 'はん$' then 30 else coalesce((substring(s from 'じ(\d+)ふん'))::int, 0) end)
    when s ~ '\d' and s ~ '^(\d+じかん)?(\d+ふん)?(\d+びょう)?$' then 'd' || (coalesce((substring(s from '(\d+)じかん'))::int, 0) * 3600
      + coalesce((substring(s from '(\d+)ふん'))::int, 0) * 60 + coalesce((substring(s from '(\d+)びょう'))::int, 0))
    when s ~ '^\d+[/:]0*[1-9]\d*$' then 'n' || round((substring(s from '^\d+'))::numeric / (substring(s from '\d+$'))::numeric, 9)
    when s ~ '^-?\d+(\.\d+)?$' then 'n' || round(s::numeric, 9)
    when s ~ '^-?\d+(\.\d+)?\D+$' then substring(s from '\D+$') || round((substring(s from '^-?\d+(?:\.\d+)?'))::numeric, 9)
  end as size
  from o
),
k as (
  select 'K' as chk, a.question_id, a.raw as answer, string_agg(b.raw, ' / ') as problem
  from v a join v b on b.question_id = a.question_id and b.idx <> a.idx and b.size = a.size
  where a.idx = a.correct
    and a.question_id not in ('math-l6-018', 'clock_lv3_02', 'clock-l3-002', 'clock_lv4_06', 'clock-l4-007', 'clock_lv5_09')
  group by a.question_id, a.raw
),
pair as (
  select question_id, options ->> correct as h, options_advanced ->> correct as a,
    translate(options ->> correct, 'ァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロワヲンヴ',
      'ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろわをんゔ') as hk
  from public.questions where active and options_advanced is not null
),
l as (
  select distinct 'L', question_id, h, a from pair
  where regexp_replace(h, '[^0-9A-Za-z]', '', 'g') <> regexp_replace(a, '[^0-9A-Za-z]', '', 'g')
    or exists (select 1 from regexp_matches(h, '[ァ-ヴー]{2,}', 'g') m where position(m[1] in a) = 0)
    or exists (select 1 from regexp_matches(a, '[ァ-ヴー]{2,}', 'g') m
      where position(translate(m[1], 'ァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロワヲンヴ',
      'ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろわをんゔ') in hk) = 0)
)
select * from k union all select * from l order by 1, 2;
