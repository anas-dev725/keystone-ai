-- Fix duration for completed calls that were stuck at 00:00 due to stale closure bug
-- 17 lines ≈ ~3:24, 16 lines ≈ ~3:12 (realistic mock call durations)

UPDATE calls SET duration = '03:24' WHERE id IN (
  '00f54841-8b1f-4f8e-9ad0-d0473442e782',
  '74116ef7-fb81-42ef-bd55-b45edb3c7c39',
  '089a49af-0ad2-4a89-979d-c1cccfd6a239'
);

UPDATE calls SET duration = '03:12' WHERE id IN (
  '9359ddf3-1ce5-4eb9-a951-bf7976510c08',
  '6d70bc86-84bd-4db9-9014-6f3f32670f44',
  'c6d67052-b495-41f4-ba93-32f27cf19e77'
);