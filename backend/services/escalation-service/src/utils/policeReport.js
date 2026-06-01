'use strict';

/**
 * Build a formatted non-compliance police report body for an escalation case.
 * Returns plain text suitable for filing / download.
 */
function buildPoliceReport(caseRow) {
  const now = new Date().toISOString().slice(0, 10);
  const ref = caseRow.policeReportRef || `FEMS-PR-${caseRow.caseNumber}`;
  return `FIRE SAFETY NON-COMPLIANCE REPORT
=====================================

Report Reference : ${ref}
Date Filed       : ${now}
Filed By         : FEMS — Fire Extinguisher Management System

CASE DETAILS
------------
Case Number      : ${caseRow.caseNumber}
Customer         : ${caseRow.customerName || caseRow.customerId}
Customer Email   : ${caseRow.customerEmail || 'N/A'}
Extinguisher     : ${caseRow.extinguisherSerial || 'Multiple / N/A'}
Ignored Reminders: ${caseRow.ignoredCount}

REASON FOR ESCALATION
---------------------
${caseRow.reason}

STATEMENT
---------
The above-named customer has repeatedly failed to act on fire-extinguisher
expiry and renewal notices issued by the operating company. Despite ${caseRow.ignoredCount}
reminder(s), the required maintenance/renewal has not been carried out, leaving
the premises in a state of fire-safety non-compliance.

This report is submitted for the attention of the relevant authorities for
appropriate follow-up action.

=====================================
Generated automatically by FEMS on ${now}.
`;
}

module.exports = { buildPoliceReport };
