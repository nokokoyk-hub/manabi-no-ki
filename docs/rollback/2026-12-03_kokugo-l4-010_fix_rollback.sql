-- ↩️ もどし用：docs/sql/2026-12-03_kokugo-l4-010_fix.sql を 入れる 前に もどす（2026-12-03）
-- （もとの データは 選択肢が かぶっている ので、ふつうは もどさない）
update public.questions
set options = '["びんり", "べんり", "たより", "びんり"]'::jsonb,
    options_advanced = '["びんり", "べんり", "たより", "びんり"]'::jsonb,
    hint = null
where question_id = 'kokugo-l4-010'
  and options = '["びんり", "べんり", "たより", "ふべん"]'::jsonb;
