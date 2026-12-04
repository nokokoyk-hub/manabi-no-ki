-- ============================================
-- 🔍 こたえの 場所の かたより チェック（よみとり専用。データは かえない）
-- 2026-12-03 作成 → 同日 v1.0.20 の ならべかたに あわせて 書きなおし
--
-- つかいかた：Supabase の SQL Editor で そのまま 実行する（または ちゃぴが execute_sql で 実行）
--
-- アプリの きまり（src/lib/optionOrder.js）と おなじ ように 分ける：
--   kind = 'numeric' … 数として 正しく くらべられる 選択肢（同じ単位の 数・分数・じこく・じかん・はんい）。
--                       アプリは まぜずに「小さい順」に ならべる。pos1〜pos4 は 小さい順に ならべた あとの
--                       こたえの 場所。まんなか（pos2・pos3）に かたよっていたら、まちがいの 数を 見なおす
--                       （めやす：どの 場所も 35% いか、pos1・pos4 も かならず つかう）
--   kind = 'text'    … それ いがい（ことば・単位が ちがう・おなじ 大きさが ある など）。
--                       アプリが 出題ごとに まぜるので 画面では かたよらない。pos1〜pos4 は DBの 場所（参考）
--
-- grade_level が 空の 行は その教科の 合計。
--
-- 2026-12-03 v1.0.20 時点：numeric 266問 → pos1 10 ／ pos2 98 ／ pos3 132 ／ pos4 26（まんなか 86%）
-- 2026-12-03 段階2のあと  ：numeric 266問 → pos1 32 ／ pos2 72 ／ pos3 117 ／ pos4 45（まんなか 71%）
--   さんすう・とけい Lv1・2 は どこも 30% いか。のこりの レベル・教科は 段階3で 作りなおす
-- 2026-12-04 段階3のあと  ：numeric 266問 → pos1 61 ／ pos2 66 ／ pos3 66 ／ pos4 73（まんなか 50%）
--   どの 教科・レベルも 1つの 場所は 33% いか。あたらしい 問題を 入れたら この SQLで また たしかめる
-- ============================================
with q as (
  select question_id, subject, grade_level, correct, options
  from public.questions
  where active
),
o as (
  -- くらべる ためだけに 書きかたの ゆれを そろえる（アプリの normalize と おなじ）
  select q.question_id, x.ord - 1 as idx,
    regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
      translate(x.o, '０１２３４５６７８９．−－～~', '0123456789.--〜〜'),
      '\s+', '', 'g'), 'ぷん', 'ふん', 'g'), '[ぽぼ]ん', 'ほん', 'g'), '[びぴ]き', 'ひき', 'g'),
      '[ばぱ]い', 'はい', 'g'), 'がい', 'かい', 'g') as s
  from q, jsonb_array_elements_text(q.options) with ordinality x(o, ord)
),
p as (
  select o.question_id, o.idx,
    case
      when s ~ '^\d{1,2}じ(はん|\d{1,2}ふん)?$' then 'clock'
      when s ~ '\d' and s ~ '^(\d+じかん)?(\d+ふん)?(\d+びょう)?$' then 'time'
      when s ~ '^\d+/0*[1-9]\d*$' then 'num:'
      when s ~ '^0*[1-9]\d*ぶんの\d+$' then 'num:'
      when s ~ '^-?\d+(\.\d+)?〜-?\d+(\.\d+)?\D*$' then 'range:' || (regexp_match(s, '^-?\d+(?:\.\d+)?〜-?\d+(?:\.\d+)?(\D*)$'))[1]
      when s ~ '^-?\d+(\.\d+)?\D*$' then 'num:' || (regexp_match(s, '^-?\d+(?:\.\d+)?(\D*)$'))[1]
    end as kind,
    case when s ~ '^\d{1,2}じ' then (regexp_match(s, '^(\d+)じ'))[1]::int end as hour,
    case
      when s ~ '^\d{1,2}じ(はん|\d{1,2}ふん)?$' then
        (regexp_match(s, '^(\d+)じ'))[1]::numeric * 60
        + case when s ~ 'はん$' then 30 else coalesce((regexp_match(s, 'じ(\d+)ふん'))[1]::numeric, 0) end
      when s ~ '\d' and s ~ '^(\d+じかん)?(\d+ふん)?(\d+びょう)?$' then
        (coalesce((regexp_match(s, '(\d+)じかん'))[1]::numeric, 0) * 60
         + coalesce((regexp_match(s, '(\d+)ふん'))[1]::numeric, 0)) * 60
        + coalesce((regexp_match(s, '(\d+)びょう'))[1]::numeric, 0)
      when s ~ '^\d+/0*[1-9]\d*$' then
        split_part(s, '/', 1)::numeric / split_part(s, '/', 2)::numeric
      when s ~ '^0*[1-9]\d*ぶんの\d+$' then
        (regexp_match(s, 'ぶんの(\d+)$'))[1]::numeric / (regexp_match(s, '^(\d+)ぶんの'))[1]::numeric
      when s ~ '^-?\d+(\.\d+)?' then (regexp_match(s, '^(-?\d+(?:\.\d+)?)'))[1]::numeric
    end as v,
    case when s ~ '^-?\d+(\.\d+)?〜-?\d+(\.\d+)?\D*$' then (regexp_match(s, '〜(-?\d+(?:\.\d+)?)'))[1]::numeric end as v2
  from o
),
judge as (
  -- 小さい順に ならべる 問題か（ぜんぶ よめて、なかまが おなじで、おなじ 大きさが ない）
  select question_id,
    bool_and(kind is not null) and count(distinct kind) = 1
      and count(distinct (v, coalesce(v2, -1e9))) = count(*) as sortable,
    min(kind) as kind,
    coalesce(max(hour), 0) > 12 as is24h,
    count(*) as n
  from p group by question_id
),
ranked as (
  select p.*, j.kind as qkind, j.is24h, j.n,
    row_number() over (partition by p.question_id order by p.v, p.v2, p.idx) - 1 as lin_rank,
    row_number() over (partition by p.question_id order by mod(p.v, 720), p.idx) - 1 as face_rank,
    mod(p.v, 720) as face
  from p join judge j using (question_id)
  where j.sortable
),
gaps as (
  -- じこく（12じかん）：文字盤の 上で となりとの すきまを はかる
  select r.question_id, r.face_rank,
    mod(coalesce(lead(r.face) over w, first_value(r.face) over w) - r.face + 720, 720) as gap
  from ranked r
  where r.qkind = 'clock' and not r.is24h
  window w as (partition by r.question_id order by r.face_rank rows between unbounded preceding and unbounded following)
),
widest as (
  select distinct on (question_id) question_id, gap, (face_rank + 1) as start_rank
  from gaps order by question_id, gap desc, face_rank
),
shown as (
  select q.question_id, q.subject, q.grade_level,
    case when j.sortable then 'numeric' else 'text' end as kind,
    case
      when not j.sortable then q.correct + 1
      when w.gap > 360 then mod(r.face_rank - w.start_rank + j.n, j.n) + 1
      else r.lin_rank + 1
    end as pos
  from q
  join judge j using (question_id)
  left join ranked r on r.question_id = q.question_id and r.idx = q.correct
  left join widest w on w.question_id = q.question_id
)
select subject, kind, grade_level, count(*) as n,
  count(*) filter (where pos = 1) as pos1,
  count(*) filter (where pos = 2) as pos2,
  count(*) filter (where pos = 3) as pos3,
  count(*) filter (where pos = 4) as pos4,
  round(100.0 * count(*) filter (where pos in (2, 3)) / count(*)) as middle_pct
from shown
group by grouping sets ((subject, kind), (subject, kind, grade_level))
order by kind, subject, grade_level nulls first;
