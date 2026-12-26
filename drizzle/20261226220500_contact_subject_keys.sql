-- The subject keys were renamed in code while tickets 1 to 6 kept the old
-- ones, so the ticket page refused them (prod 2026-12-26 lCSL1KbBwFcNAvxw).
UPDATE "contact" SET "subject" = CASE "subject"
  WHEN 'app.api.contact.subject.helpSupport' THEN 'subject.helpSupport'
  WHEN '_components.contact.subjects.HELP_SUPPORT' THEN 'subject.helpSupport'
  WHEN '_components.contact.subjects.GENERAL_INQUIRY' THEN 'subject.generalInquiry'
  WHEN '_components.contact.subjects.OTHER' THEN 'subject.other'
END
WHERE "subject" IN (
  'app.api.contact.subject.helpSupport',
  '_components.contact.subjects.HELP_SUPPORT',
  '_components.contact.subjects.GENERAL_INQUIRY',
  '_components.contact.subjects.OTHER'
);
