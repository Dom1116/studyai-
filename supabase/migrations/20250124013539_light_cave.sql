-- Update support email in terms and conditions
UPDATE terms_and_conditions 
SET content = REPLACE(
  content, 
  'support@studyaismart.com',
  'studyaismart.com@gmail.com'
)
WHERE version = 2;