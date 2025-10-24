-- Update terms and conditions with LLC information
UPDATE terms_and_conditions 
SET content = REPLACE(
  content,
  'studyaismart',
  'StudyAISmart LLC'
);

-- Update signature line
UPDATE terms_and_conditions 
SET content = REPLACE(
  content,
  'Dan Pierangeli studyaismart',
  'Dan Pierangeli\nCEO, StudyAISmart LLC'
);