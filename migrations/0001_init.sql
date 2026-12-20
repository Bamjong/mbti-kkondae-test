-- 꼰대력 감별소 랭킹 집계 D1 스키마 (SPEC §16.5)
-- 익명 집계 카운트만 저장한다. 개별 기록·시각·닉네임·IP 저장 없음.

CREATE TABLE IF NOT EXISTS score_buckets (
  mbti  TEXT    NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (mbti, score)
);

CREATE TABLE IF NOT EXISTS daily_counts (
  day       TEXT    NOT NULL,          -- UTC 'YYYY-MM-DD'
  mbti      TEXT    NOT NULL,
  count     INTEGER NOT NULL DEFAULT 0,
  sum_score INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, mbti)
);
