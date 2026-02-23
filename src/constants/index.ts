// ─────────────────────────────────────────────────────
// India National Immunization Schedule – Vaccine Data
// ─────────────────────────────────────────────────────

export interface VaccineScheduleEntry {
  id: string;
  name: string;
  fullName: string;
  recommendedAgeWeeks: number; // age in weeks from birth
  recommendedAgeLabel: string;
  description: string;
  diseasePrevented: string[];
  doseNumber: number;
  category: string;
  color: string;
}

export const VACCINE_SCHEDULE: VaccineScheduleEntry[] = [
  // At Birth
  {
    id: 'bcg',
    name: 'BCG',
    fullName: 'Bacillus Calmette-Guérin',
    recommendedAgeWeeks: 0,
    recommendedAgeLabel: 'At Birth',
    description: 'Protects against tuberculosis (TB), the most common infectious disease in India.',
    diseasePrevented: ['Tuberculosis'],
    doseNumber: 1,
    category: 'At Birth',
    color: '#0EA5E9',
  },
  {
    id: 'opv_0',
    name: 'OPV-0',
    fullName: 'Oral Polio Vaccine (Birth Dose)',
    recommendedAgeWeeks: 0,
    recommendedAgeLabel: 'At Birth',
    description: 'Birth dose to protect against Poliomyelitis.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 1,
    category: 'At Birth',
    color: '#10B981',
  },
  {
    id: 'hepb_0',
    name: 'Hep B-0',
    fullName: 'Hepatitis B (Birth Dose)',
    recommendedAgeWeeks: 0,
    recommendedAgeLabel: 'At Birth',
    description: 'Prevents chronic Hepatitis B infection.',
    diseasePrevented: ['Hepatitis B'],
    doseNumber: 1,
    category: 'At Birth',
    color: '#F59E0B',
  },

  // 6 Weeks
  {
    id: 'dtpolio_1',
    name: 'Pentavalent-1',
    fullName: 'Pentavalent Vaccine Dose 1',
    recommendedAgeWeeks: 6,
    recommendedAgeLabel: '6 Weeks',
    description: 'Protects against 5 diseases: Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib.',
    diseasePrevented: ['Diphtheria', 'Pertussis', 'Tetanus', 'Hepatitis B', 'Hib'],
    doseNumber: 1,
    category: '6 Weeks',
    color: '#8B5CF6',
  },
  {
    id: 'opv_1',
    name: 'OPV-1',
    fullName: 'Oral Polio Vaccine Dose 1',
    recommendedAgeWeeks: 6,
    recommendedAgeLabel: '6 Weeks',
    description: 'First dose of Oral Polio Vaccine.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 2,
    category: '6 Weeks',
    color: '#10B981',
  },
  {
    id: 'rota_1',
    name: 'Rotavirus-1',
    fullName: 'Rotavirus Vaccine Dose 1',
    recommendedAgeWeeks: 6,
    recommendedAgeLabel: '6 Weeks',
    description: 'Protects against Rotavirus diarrhoea.',
    diseasePrevented: ['Rotavirus Diarrhoea'],
    doseNumber: 1,
    category: '6 Weeks',
    color: '#EC4899',
  },
  {
    id: 'pcv_1',
    name: 'PCV-1',
    fullName: 'Pneumococcal Conjugate Vaccine Dose 1',
    recommendedAgeWeeks: 6,
    recommendedAgeLabel: '6 Weeks',
    description: 'Protects against pneumococcal diseases.',
    diseasePrevented: ['Pneumonia', 'Meningitis'],
    doseNumber: 1,
    category: '6 Weeks',
    color: '#F97316',
  },

  // 10 Weeks
  {
    id: 'dtpolio_2',
    name: 'Pentavalent-2',
    fullName: 'Pentavalent Vaccine Dose 2',
    recommendedAgeWeeks: 10,
    recommendedAgeLabel: '10 Weeks',
    description: 'Second dose of Pentavalent Vaccine.',
    diseasePrevented: ['Diphtheria', 'Pertussis', 'Tetanus', 'Hepatitis B', 'Hib'],
    doseNumber: 2,
    category: '10 Weeks',
    color: '#8B5CF6',
  },
  {
    id: 'opv_2',
    name: 'OPV-2',
    fullName: 'Oral Polio Vaccine Dose 2',
    recommendedAgeWeeks: 10,
    recommendedAgeLabel: '10 Weeks',
    description: 'Second dose of Oral Polio Vaccine.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 3,
    category: '10 Weeks',
    color: '#10B981',
  },
  {
    id: 'rota_2',
    name: 'Rotavirus-2',
    fullName: 'Rotavirus Vaccine Dose 2',
    recommendedAgeWeeks: 10,
    recommendedAgeLabel: '10 Weeks',
    description: 'Second dose of Rotavirus Vaccine.',
    diseasePrevented: ['Rotavirus Diarrhoea'],
    doseNumber: 2,
    category: '10 Weeks',
    color: '#EC4899',
  },

  // 14 Weeks
  {
    id: 'dtpolio_3',
    name: 'Pentavalent-3',
    fullName: 'Pentavalent Vaccine Dose 3',
    recommendedAgeWeeks: 14,
    recommendedAgeLabel: '14 Weeks',
    description: 'Third dose of Pentavalent Vaccine.',
    diseasePrevented: ['Diphtheria', 'Pertussis', 'Tetanus', 'Hepatitis B', 'Hib'],
    doseNumber: 3,
    category: '14 Weeks',
    color: '#8B5CF6',
  },
  {
    id: 'opv_3',
    name: 'OPV-3',
    fullName: 'Oral Polio Vaccine Dose 3',
    recommendedAgeWeeks: 14,
    recommendedAgeLabel: '14 Weeks',
    description: 'Third dose of Oral Polio Vaccine.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 4,
    category: '14 Weeks',
    color: '#10B981',
  },
  {
    id: 'rota_3',
    name: 'Rotavirus-3',
    fullName: 'Rotavirus Vaccine Dose 3',
    recommendedAgeWeeks: 14,
    recommendedAgeLabel: '14 Weeks',
    description: 'Third dose of Rotavirus Vaccine.',
    diseasePrevented: ['Rotavirus Diarrhoea'],
    doseNumber: 3,
    category: '14 Weeks',
    color: '#EC4899',
  },
  {
    id: 'pcv_2',
    name: 'PCV-2',
    fullName: 'Pneumococcal Conjugate Vaccine Dose 2',
    recommendedAgeWeeks: 14,
    recommendedAgeLabel: '14 Weeks',
    description: 'Second dose of PCV.',
    diseasePrevented: ['Pneumonia', 'Meningitis'],
    doseNumber: 2,
    category: '14 Weeks',
    color: '#F97316',
  },
  {
    id: 'ipv_1',
    name: 'IPV-1',
    fullName: 'Inactivated Polio Vaccine Dose 1',
    recommendedAgeWeeks: 14,
    recommendedAgeLabel: '14 Weeks',
    description: 'Injectable Polio Vaccine to boost immunity.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 1,
    category: '14 Weeks',
    color: '#06B6D4',
  },

  // 9 Months
  {
    id: 'measles_1',
    name: 'MR-1',
    fullName: 'Measles-Rubella Vaccine Dose 1',
    recommendedAgeWeeks: 39,
    recommendedAgeLabel: '9 Months',
    description: 'Protects against Measles and Rubella.',
    diseasePrevented: ['Measles', 'Rubella'],
    doseNumber: 1,
    category: '9 Months',
    color: '#EF4444',
  },
  {
    id: 'je_1',
    name: 'JE-1',
    fullName: 'Japanese Encephalitis Vaccine Dose 1',
    recommendedAgeWeeks: 39,
    recommendedAgeLabel: '9 Months',
    description: 'Protects against Japanese Encephalitis (in endemic areas).',
    diseasePrevented: ['Japanese Encephalitis'],
    doseNumber: 1,
    category: '9 Months',
    color: '#D97706',
  },
  {
    id: 'vitamin_a_1',
    name: 'Vitamin A',
    fullName: 'Vitamin A Supplementation 1st Dose',
    recommendedAgeWeeks: 39,
    recommendedAgeLabel: '9 Months',
    description: 'Prevents vitamin A deficiency, improves immunity.',
    diseasePrevented: ['Vitamin A Deficiency'],
    doseNumber: 1,
    category: '9 Months',
    color: '#F59E0B',
  },

  // 12 Months
  {
    id: 'pcv_booster',
    name: 'PCV-Booster',
    fullName: 'Pneumococcal Conjugate Vaccine Booster',
    recommendedAgeWeeks: 52,
    recommendedAgeLabel: '12 Months',
    description: 'Booster dose of PCV for lasting protection.',
    diseasePrevented: ['Pneumonia', 'Meningitis'],
    doseNumber: 3,
    category: '12 Months',
    color: '#F97316',
  },

  // 16-24 Months
  {
    id: 'dpt_booster',
    name: 'DPT-Booster',
    fullName: 'DPT Booster Dose',
    recommendedAgeWeeks: 78,
    recommendedAgeLabel: '16-24 Months',
    description: 'Booster dose for Diphtheria, Pertussis, and Tetanus.',
    diseasePrevented: ['Diphtheria', 'Pertussis', 'Tetanus'],
    doseNumber: 4,
    category: '16-24 Months',
    color: '#7C3AED',
  },
  {
    id: 'opv_booster',
    name: 'OPV-Booster',
    fullName: 'Oral Polio Vaccine Booster',
    recommendedAgeWeeks: 78,
    recommendedAgeLabel: '16-24 Months',
    description: 'Booster dose of OPV.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 5,
    category: '16-24 Months',
    color: '#10B981',
  },
  {
    id: 'measles_2',
    name: 'MR-2',
    fullName: 'Measles-Rubella Vaccine Dose 2',
    recommendedAgeWeeks: 78,
    recommendedAgeLabel: '16-24 Months',
    description: 'Second dose for comprehensive Measles-Rubella immunity.',
    diseasePrevented: ['Measles', 'Rubella'],
    doseNumber: 2,
    category: '16-24 Months',
    color: '#EF4444',
  },
  {
    id: 'je_2',
    name: 'JE-2',
    fullName: 'Japanese Encephalitis Vaccine Dose 2',
    recommendedAgeWeeks: 78,
    recommendedAgeLabel: '16-24 Months',
    description: 'Second dose of JE vaccine.',
    diseasePrevented: ['Japanese Encephalitis'],
    doseNumber: 2,
    category: '16-24 Months',
    color: '#D97706',
  },

  // 5-6 Years
  {
    id: 'dpt_2nd_booster',
    name: 'DPT-2nd Booster',
    fullName: 'DPT Second Booster',
    recommendedAgeWeeks: 260,
    recommendedAgeLabel: '5-6 Years',
    description: 'Second booster for school-age children.',
    diseasePrevented: ['Diphtheria', 'Pertussis', 'Tetanus'],
    doseNumber: 5,
    category: '5-6 Years',
    color: '#7C3AED',
  },
  {
    id: 'opv_2nd_booster',
    name: 'OPV-2nd Booster',
    fullName: 'Oral Polio Vaccine 2nd Booster',
    recommendedAgeWeeks: 260,
    recommendedAgeLabel: '5-6 Years',
    description: 'Second booster of OPV.',
    diseasePrevented: ['Poliomyelitis'],
    doseNumber: 6,
    category: '5-6 Years',
    color: '#10B981',
  },
];

export interface AwarenessArticle {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  content: string | Array<{ heading?: string; text: string }>;
  category: string;
  icon: string;
  emoji: string;
  color: string;
  readTime: string;
  keyFacts: string[];
  source: string;
}

export const AWARENESS_ARTICLES: AwarenessArticle[] = [
  {
    id: 'art1',
    title: 'Why Vaccination Matters',
    subtitle: 'Importance of immunization for your child',
    summary: 'Vaccination is the most effective way to protect children from serious, life-threatening diseases.',
    content: `Vaccination is one of the safest, most effective ways to protect children from serious diseases. Vaccines work by teaching your child's immune system to recognize and fight specific viruses and bacteria.\n\nWhen enough people in a community are vaccinated, it creates "herd immunity" – protecting even those who cannot be vaccinated due to age or health conditions.\n\nAccording to WHO, vaccines prevent 2–3 million deaths every year worldwide. Vaccinating your child not only protects them but also helps protect the community.`,
    category: 'Importance',
    icon: '💉',
    emoji: '💉',
    color: '#0EA5E9',
    readTime: '3 min',
    keyFacts: [
      'Vaccines prevent 2-3 million deaths annually.',
      'Immunization is a key component of primary health care.',
      'Herd immunity protects those who cannot be vaccinated.'
    ],
    source: 'World Health Organization (WHO)'
  },
  {
    id: 'art2',
    title: 'Measles: Know the Facts',
    subtitle: 'Understanding measles and its prevention',
    summary: 'Measles is a highly contagious viral disease that can lead to serious health complications.',
    content: `Measles is a highly contagious viral disease that primarily affects children. It can lead to serious complications including blindness, encephalitis, severe diarrhea, and pneumonia.\n\nThe MR (Measles-Rubella) vaccine is safe and highly effective. Two doses provide ~97% protection.\n\nSymptoms: High fever, runny nose, red eyes, white spots inside mouth, followed by a skin rash.\n\nPrevention: Ensure your child receives both doses of the MR vaccine at 9 months and 16-24 months.`,
    category: 'Diseases',
    icon: '🦠',
    emoji: '🦠',
    color: '#EF4444',
    readTime: '4 min',
    keyFacts: [
      'Highly contagious viral disease.',
      'Two doses of MR vaccine provide 97% protection.',
      'Common symptoms include high fever and skin rash.'
    ],
    source: 'Ministry of Health & Family Welfare, India'
  },
  {
    id: 'art3',
    title: 'Polio Eradication Journey',
    subtitle: 'Understanding polio and India\'s success story',
    summary: 'India’s successful eradication of polio is a landmark public health achievement.',
    content: `Poliomyelitis (Polio) is a crippling and potentially fatal infectious disease caused by the poliovirus. It mainly affects children under 5 years of age.\n\nIndia was declared polio-free by WHO in 2014 after no cases were reported for 3 consecutive years – a remarkable public health achievement.\n\nOPV (Oral Polio Vaccine) is given multiple times to ensure complete protection. IPV (Injectable) is also part of the schedule.\n\nDo not stop vaccinating – international travel and migration can reintroduce the virus. Keep your child protected.`,
    category: 'Diseases',
    icon: '🚫',
    emoji: '🚫',
    color: '#10B981',
    readTime: '3 min',
    keyFacts: [
      'India declared polio-free in 2014.',
      'Repeated OPV doses are essential for immunity.',
      'Global travel risks reintroduction of the virus.'
    ],
    source: 'Global Polio Eradication Initiative'
  },
  {
    id: 'art4',
    title: 'Hepatitis B in Children',
    subtitle: 'Protecting your child from Hepatitis B',
    summary: 'Hepatitis B is a viral liver infection that can become chronic if contracted in childhood.',
    content: `Hepatitis B is a viral infection that attacks the liver. In newborns, the virus is most likely to become a chronic (lifelong) infection.\n\nThe Hepatitis B vaccine is one of the safest and most effective vaccines ever developed. The birth dose, given within 24 hours of birth, is crucial.\n\nChildren who develop chronic Hepatitis B are at risk for cirrhosis and liver cancer later in life.\n\nVaccination Series: Birth dose + Pentavalent vaccines at 6, 10, and 14 weeks provide complete protection.`,
    category: 'Diseases',
    icon: '🫀',
    emoji: '🫀',
    color: '#F59E0B',
    readTime: '4 min',
    keyFacts: [
      'Birth dose within 24 hours is critical.',
      'Chronic infection risk is highest for infants.',
      'Pentavalent vaccine covers Hepatitis B.'
    ],
    source: 'CDC (Centers for Disease Control and Prevention)'
  },
  {
    id: 'art5',
    title: 'Vaccine Myths Debunked',
    subtitle: 'Common myths and the scientific truth',
    summary: 'Clearing up misconceptions about vaccination with scientific evidence.',
    content: `MYTH: Vaccines cause autism.\nFACT: Multiple large studies involving millions of children have found NO link between vaccines and autism.\n\nMYTH: Too many vaccines overwhelm the immune system.\nFACT: Your child's immune system handles thousands of antigens each day. Vaccines add only a fraction.\n\nMYTH: Natural infection is better than vaccination.\nFACT: Natural infection can cause severe complications. Vaccination provides protection without the risk of disease.\n\nMYTH: Vaccines contain harmful toxins.\nFACT: Vaccine ingredients are all in amounts far too small to cause harm.\n\nAlways consult your doctor for vaccination decisions.`,
    category: 'Myths',
    icon: '❌',
    emoji: '❌',
    color: '#8B5CF6',
    readTime: '5 min',
    keyFacts: [
      'No link between vaccines and autism.',
      'Immune systems can handle the vaccine schedule.',
      'Vaccination is safer than natural infection.'
    ],
    source: 'American Academy of Pediatrics'
  },
  {
    id: 'art6',
    title: 'Benefits of On-Time Vaccination',
    subtitle: 'Why timing matters for vaccines',
    summary: 'Sticking to the vaccination schedule ensures maximum protection for your child.',
    content: `The vaccination schedule is carefully designed based on when your child is most vulnerable to diseases and when the vaccine will be most effective.\n\nDelaying vaccines leaves children vulnerable during the periods they are at highest risk.\n\nBenefits of on-time vaccination:\n• Maximum protection when most needed\n• Prevents disease transmission to younger siblings\n• Reduces healthcare costs from preventable diseases\n• Protects children before school exposure\n• Maintains community herd immunity\n\nMissed a vaccine? It's never too late. Catch-up vaccinations are available.`,
    category: 'Schedule',
    icon: '⏰',
    emoji: '⏰',
    color: '#EC4899',
    readTime: '3 min',
    keyFacts: [
      'Maximum protection when vulnerable.',
      'Reduces community spread.',
      'Catch-up vaccines are always possible.'
    ],
    source: 'Indian Academy of Pediatrics (IAP)'
  },
  {
    id: 'art7',
    title: 'Diphtheria & Tetanus',
    subtitle: 'Understanding DPT vaccine protection',
    summary: 'Diphtheria and Tetanus are serious bacterial conditions prevented by the DPT vaccine.',
    content: `Diphtheria is a serious bacterial infection affecting the throat and airways, causing breathing difficulties and heart damage.\n\nTetanus (lockjaw) is caused by bacterial toxins. Even minor wounds can be entry points. It causes severe muscle stiffness and spasms.\n\nPertussis (Whooping Cough) is highly contagious and most dangerous for infants. It causes violent coughing fits.\n\nThe Pentavalent and DPT vaccines protect against all three. Multiple doses are needed to build and maintain immunity. Booster doses at 16-24 months and 5-6 years extend protection.`,
    category: 'Diseases',
    icon: '💊',
    emoji: '💊',
    color: '#F97316',
    readTime: '4 min',
    keyFacts: [
      'Tetanus can enter through even minor wounds.',
      'Pertussis is most dangerous for infants.',
      'Booster doses are vital for sustained immunity.'
    ],
    source: 'National Health Portal, India'
  },
  {
    id: 'art8',
    title: 'Preparing Your Child for Vaccination',
    subtitle: 'Tips to make vaccination stress-free',
    summary: 'Practical tips to help parents and children manage vaccination appointments.',
    content: `Before vaccination:\n• Stay calm – children sense parental anxiety\n• Bring your vaccination card/records\n• Feed your child before the appointment\n• Wear loose, comfortable clothing\n\nDuring vaccination:\n• Hold your child securely\n• Distract with a toy, phone, or song\n• Maintain eye contact and speak soothingly\n\nAfter vaccination:\n• Mild fever and soreness are normal\n• Give paracetamol if fever exceeds 38.5°C\n• Apply a cool cloth to the injection site\n• Watch for severe reactions (rare): difficulty breathing, extreme sleepiness`,
    category: 'Tips',
    icon: '👶',
    emoji: '👶',
    color: '#06B6D4',
    readTime: '3 min',
    keyFacts: [
      'Parental calmness helps soothe the child.',
      'Mild fever after vaccination is common and normal.',
      'Distraction during the shot reduces stress.'
    ],
    source: 'UNICEF India'
  },
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

export const REMINDER_INTERVALS = [
  { label: '7 days before', value: 7 },
  { label: '3 days before', value: 3 },
  { label: '1 day before', value: 1 },
  { label: 'On due date', value: 0 },
];

export const APP_NAME = 'Child Vaccination Reminder';
export const APP_VERSION = '1.0.0';
