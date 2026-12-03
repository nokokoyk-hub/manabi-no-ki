-- ============================================
-- 🔍 こたえの 場所の かたより チェック（よみとり専用。データは かえない）2026-12-03
--
-- つかいかた：Supabase の SQL Editor で そのまま 実行する（または ちゃぴが execute_sql で 実行）
-- 見かた：
--   kind = 'text'    … ことばの 選択肢。アプリが 出題ごとに まぜるので、画面では かたよらない。
--                       ただし 1つの 場所が 6わりを こえていたら、つぎの 手入れで DBの ならびも ちらす
--   kind = 'numeric' … 数字で はじまる 選択肢。アプリは まぜずに「小さい順」に ならべる。
--                       shown_pos（小さい順に ならべた あとの 場所）が まんなか（2・3ばんめ）に
--                       かたよっていたら、まちがいの 数の えらびかたを 見なおす
--
-- 2026-12-03 時点：text 595問（DBの 2ばんめ 327問 = 55%。どうとくは 120問中107問）
--                  numeric 288問（小さい順で まんなか＝2・3ばんめ 235問 = 82%）→ つぎの 手入れ候補
-- ============================================
with q as (
  select subject, correct, options,
    not exists (
      select 1 from jsonb_array_elements_text(options) o
      where o !~ '^\s*[-−]?[0-9０-９]'
    ) as is_numeric
  from public.questions
  where active
),
numbered as (
  select subject, correct, is_numeric,
    -- 数字の 選択肢は、小さい順に ならべた ときの こたえの 場所（1〜4）
    -- （おなじ 数どうしは もとの じゅんばん。アプリの lib/optionOrder.js と おなじ きまり）
    case when is_numeric then (
      select count(*) + 1
      from jsonb_array_elements_text(options) with ordinality x(o, ord),
        lateral (select
          nullif(substring(translate(x.o, '０１２３４５６７８９', '0123456789') from '^\s*([0-9]+(\.[0-9]+)?)'), '')::numeric as v,
          nullif(substring(translate(options ->> correct, '０１２３４５６７８９', '0123456789') from '^\s*([0-9]+(\.[0-9]+)?)'), '')::numeric as c) n
      where n.v < n.c or (n.v = n.c and x.ord - 1 < correct)
    ) end as shown_pos
  from q
)
select subject,
  case when is_numeric then 'numeric' else 'text' end as kind,
  count(*) as n,
  count(*) filter (where coalesce(shown_pos, correct + 1) = 1) as pos1,
  count(*) filter (where coalesce(shown_pos, correct + 1) = 2) as pos2,
  count(*) filter (where coalesce(shown_pos, correct + 1) = 3) as pos3,
  count(*) filter (where coalesce(shown_pos, correct + 1) = 4) as pos4
from numbered
group by subject, is_numeric
order by kind, subject;
