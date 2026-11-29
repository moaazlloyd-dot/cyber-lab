export const CASE_META = {
  phishing: {
    caseId: 'CASE-01',
    severity: 'CRITICAL',
    severityAr: 'حرج',
    tlp: 'TLP:RED',
    artifactCount: 2
  },
  password: {
    caseId: 'CASE-02',
    severity: 'HIGH',
    severityAr: 'عالي',
    tlp: 'TLP:AMBER',
    artifactCount: 4
  },
  network: {
    caseId: 'CASE-03',
    severity: 'CRITICAL',
    severityAr: 'حرج',
    tlp: 'TLP:RED',
    artifactCount: 4
  },
  logs: {
    caseId: 'CASE-04',
    severity: 'HIGH',
    severityAr: 'عالي',
    tlp: 'TLP:AMBER',
    artifactCount: 4
  },
  forensics: {
    caseId: 'CASE-05',
    severity: 'MEDIUM',
    severityAr: 'متوسط',
    tlp: 'TLP:GREEN',
    artifactCount: 3
  },
  ctf: {
    caseId: 'CASE-06',
    severity: 'HIGH',
    severityAr: 'سري / ميداني',
    tlp: 'TLP:AMBER',
    classifiedDefault: true,
    artifactCount: 3
  }
};

export function getCaseStatusStamp(caseId, completedLabs) {
  if (completedLabs.includes(caseId)) {
    return { code: 'SOLVED', variant: 'solved' };
  }
  if (CASE_META[caseId]?.classifiedDefault) {
    return { code: 'CLASSIFIED', variant: 'classified' };
  }
  return { code: 'OPEN', variant: 'open' };
}

export function getClearanceCode(points) {
  if (points >= 500) return 'CL-04';
  if (points >= 300) return 'CL-03';
  if (points >= 150) return 'CL-02';
  return 'CL-01';
}