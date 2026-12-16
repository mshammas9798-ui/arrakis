/* ==========================================================================
   ARRAKIS — Official Management Fest Events & Guidelines Configuration
   Presented by Department of Management Studies
   ========================================================================== */

window.FEST_DATA = {
  meta: {
    title: 'ARRAKIS',
    subtitle: 'PRESENTED BY DEPARTMENT OF MANAGEMENT STUDIES',
    edition: 'Presented by Department of Management Studies',
    targetDate: '2027-01-12T09:00:00+05:30',
    dateLabel: '12 – 14 Jan 27'
  },

  paletteTones: [
    { name: 'Desert Gold', hex: '#E5B45F' },
    { name: 'Sandstorm Amber', hex: '#DE945B' },
    { name: 'Terracotta Rust', hex: '#B45836' },
    { name: 'Desert Dusk Haze', hex: '#D8B298' },
    { name: 'Storm Violet', hex: '#523450' },
    { name: 'Obsidian Night', hex: '#211622' }
  ],

  events: [
    {
      id: 'best-manager',
      code: 'EVENT 01',
      title: 'Best Manager',
      domain: 'The Ultimate Business Challenge • Flagship',
      category: 'flagship',
      flagship: true,
      teamSize: 'Individual (1)',
      minMembers: 1,
      maxMembers: 1,
      fee: '₹ 100',
      registrationMode: 'Online / On the Spot',
      eligibility: 'College & Prof. Inst.',
      summary:
        'An individual executive endurance trial testing sharp decision-making, adaptability, and business acumen across unannounced on-the-spot rounds.',
      highlights: [
        'Formal attire mandatory',
        'Bring laptop or phone, internet & USB cable',
        'AI tools strictly prohibited',
        'Any number of individuals per college'
      ],
      rules: [
        'This is an individual event.',
        'Registration fee: Rs. 100.',
        'Participants can register online or on the spot.',
        'No replacement after spot registration.',
        'Registration fee is non-refundable.',
        'Participants are allowed from college.',
        'Any number of individuals from a college or professional institution can participate.',
        'All participants must be in formal attire.',
        'Participants should bring laptops or mobile phones, an internet connection, and a USB cable.',
        'Report on time; failure will lead to disqualification.',
        'Specific rules for each round will be informed on the spot.',
        'Follow instructions of volunteers for smooth functioning.',
        'Any malpractice will lead to disqualification.',
        'Use of AI tools is strictly prohibited unless permitted by the coordinator.',
        'Use of offensive language is strictly prohibited and will lead to disqualification.',
        'Maintain campus decorum; any illicit activities will lead to disqualification.',
        'Decisions of the jury and event coordinators will be final.'
      ]
    },
    {
      id: 'best-management-team',
      code: 'EVENT 02',
      title: 'Best Management Team',
      domain: 'Teamwork • Creativity • Strategy • Leadership',
      category: 'management',
      flagship: false,
      teamSize: '4 Members (Same Dept)',
      minMembers: 4,
      maxMembers: 4,
      fee: '₹ 100 / Team',
      registrationMode: 'Pre-Registration',
      eligibility: 'Same Department',
      summary:
        'Unite four minds from one department to conquer timed strategic, creative, and leadership challenges under strict venue discipline.',
      highlights: [
        '4 members from the same department',
        'Full uniform mandatory throughout',
        'Valid college ID mandatory • Report 15 mins early',
        'No limit on teams per department'
      ],
      rules: [
        'Each team must consist of four members, all belonging to the same department. There is no restriction on the number of teams that may register from a single department.',
        'The registration fee is ₹100 per team. The fee is non-refundable once payment has been made, irrespective of whether the registered participants take part in the event or not.',
        'All participants must carry their valid college ID cards and report at least 15 minutes before the scheduled commencement of the event. Late entry will not be permitted.',
        'Participants are required to maintain a full uniform throughout the event.',
        'All registered team members are expected to actively participate in the competition. Replacement of team members will not be permitted without prior approval from the organisers.',
        'Each round will have specific rules, instructions and time limits. Strict adherence to the prescribed time limits and submission deadlines is mandatory. Late submissions may not be accepted.',
        'Each round will be conducted at the same venue, and participants must reach the designated venue on time. All participants are expected to maintain proper decorum and professional conduct. Misconduct, misbehaviour, arguments with judges or organisers, or inappropriate language will result in immediate disqualification.',
        'The organising committee reserves the right to modify the event rules whenever necessary. The decisions made by the judges and organisers shall be final and binding. No disputes or appeals regarding their decisions will be entertained.',
        'Any queries or requests for clarification must be raised with the organisers before the commencement of the respective round.',
        'All participants are required to abide by the general guidelines.'
      ]
    },
    {
      id: 'hr-game',
      code: 'EVENT 03',
      title: 'HR Game',
      domain: 'The Ultimate Management Team • People Ops',
      category: 'management',
      flagship: false,
      teamSize: '3 Members',
      minMembers: 3,
      maxMembers: 3,
      fee: '₹ 100 / Head',
      registrationMode: 'Online / On the Spot',
      eligibility: 'College Depts (ID Req.)',
      summary:
        'Step into high-pressure human resource dilemmas, talent negotiations, and workplace crisis simulations across teams of three.',
      highlights: [
        '3 members per team required',
        'Full uniform & College ID mandatory',
        'Bring charged mobile phone & internet',
        'AI assistance & digital support prohibited'
      ],
      rules: [
        'The registration fee is Rs. 100 per head.',
        'Each team must consist of 3 members. Teams that fail to meet this requirement will be disqualified.',
        'Participants are allowed from departments.',
        'Any number of teams from different departments may participate.',
        'Participants can register online or on the spot.',
        'The registration fee is non-refundable once registration is completed.',
        'College ID is mandatory.',
        'All participants must be in uniform.',
        'Participants must report to the respective venue on time; failure to do so will lead to disqualification.',
        'Participants should equip themselves with mobile phones and an internet connection.',
        'Participants are responsible for ensuring that their devices are fully charged and operational before commencement of the event.',
        'No replacement of participants will be permitted, irrespective of the mode of registration.',
        'Specific rules and regulations for each round will be informed on the spot.',
        'Follow the instructions of the volunteers for the smooth functioning of the event.',
        'The use of AI assistance, online resources or any external digital support is strictly prohibited; violation will result in disqualification.',
        'Any kind of malpractice will result in disqualification from the event.',
        'The use of offensive language is strictly prohibited and will lead to disqualification.',
        'Participants are expected to maintain campus decorum, and any illicit activities will result in disqualification.',
        'The committee reserves the right to modify, amend, or cancel any rounds or the mode of conduct of the events if the situation demands.',
        'In case of unforeseen circumstances, the committee holds the sole authority to make decisions.',
        'The decisions of the jury and the event coordinators will be final.'
      ]
    },
    {
      id: 'marketing-game',
      code: 'EVENT 04',
      title: 'Marketing Game',
      domain: 'Brand Strategy & Persuasion',
      category: 'management',
      flagship: false,
      teamSize: '2 Members',
      minMembers: 2,
      maxMembers: 2,
      fee: '₹ 100 / Participant',
      registrationMode: 'Online / On the Spot',
      eligibility: 'College Only • Max 2/Dept',
      summary:
        'Pitch bold campaigns, outthink rival teams, and prove your commercial instincts across surprise on-the-spot marketing rounds.',
      highlights: [
        '2 members per team • Max 2 teams per dept',
        'College students only (no outsiders)',
        'College ID mandatory • No replacement',
        'AI & external digital resources prohibited'
      ],
      rules: [
        'The registration fee is Rs. 100 per participant.',
        'Participants can register online or on the spot.',
        'Each team must consist of 2 members.',
        'The registration fee is non-refundable once registration is completed.',
        'Participants are only allowed from college (outsiders not allowed).',
        'Maximum two teams allowed from a department.',
        'College ID is mandatory for all participants.',
        'Participants must report to the respective venue on time; failure to do so will lead to disqualification.',
        'No replacement of team members will be permitted.',
        'The use of AI assistance, online resources or any external digital support is strictly prohibited; violation will result in disqualification.',
        'Specific rules and regulations for each round will be informed on the spot.',
        'Participants are requested to follow the instructions of the event coordinators and volunteers for the smooth functioning of the event.',
        'Any kind of malpractice will result in disqualification from the event.',
        'In case of unforeseen circumstances, the committee holds the sole authority to make decisions.',
        'Participants are expected to maintain campus decorum, and any illicit activities will result in disqualification.',
        'The committee reserves the right to modify, amend, or cancel any rounds or the mode of conduct of the events if the situation demands.',
        'The decisions of the jury and the event coordinators will be final.'
      ]
    },
    {
      id: 'business-quiz',
      code: 'EVENT 05',
      title: 'Business Quiz',
      domain: 'Corporate • Finance • Economics • Current Affairs',
      category: 'management',
      flagship: false,
      teamSize: '2 Members',
      minMembers: 2,
      maxMembers: 2,
      fee: 'Registration Desk',
      registrationMode: 'Pre-Registration / Desk',
      eligibility: 'All Departments',
      summary:
        'Test rapid recall and commercial awareness across business, marketing, finance, economics, and global current affairs over multiple rounds.',
      highlights: [
        '2 members per team • Different depts allowed',
        'Mobile phones & external aid prohibited',
        'Valid college ID mandatory',
        'Multiple timed elimination & final rounds'
      ],
      rules: [
        'Each team must consist of 2 members.',
        'Participants from different departments are allowed.',
        'Registration fee is non-refundable.',
        'Valid college ID card is mandatory.',
        'Participants must report to the venue on time.',
        'The quiz will consist of multiple rounds.',
        'Topics include business, marketing, finance, economics and current affairs.',
        'Mobile phones and external assistance are strictly prohibited.',
        'Teams must answer within the allotted time.',
        'Any malpractice will lead to disqualification.',
        'The quizmaster’s decision will be final.'
      ]
    },
    {
      id: 'treasure-hunt',
      code: 'EVENT 06',
      title: 'Treasure Hunt',
      domain: 'Inter-Department Competition',
      category: 'campus',
      flagship: false,
      teamSize: '5 Members (1 Team/Dept)',
      minMembers: 5,
      maxMembers: 5,
      fee: 'Inter-Dept Entry',
      registrationMode: 'Pre-Event Venue Reg.',
      eligibility: '1 Team of 5 per Dept',
      summary:
        'Think smart, work together, follow sequential clues, and survive the campus hunt as a tight-knit 5-member departmental squad.',
      highlights: [
        'Exactly 5 members • 1 team per department',
        'Stay together — splitting team prohibited',
        'Mobile phones ALLOWED for clues & tasks',
        'No running, pushing, or hiding clues'
      ],
      rules: [
        'Each department can participate with one team consisting of exactly five members. All five members must belong to the same department.',
        'All team members must stay together throughout the competition. Splitting the team or participating individually is not allowed.',
        'Participants must report to the event venue on time and complete their team registration before the competition begins.',
        'The game consists of a series of clues and challenges. Teams must solve the clues in the given sequence to reach the final treasure.',
        'Teams must carefully read and follow each clue. Skipping clues or checkpoints is strictly prohibited.',
        'Mobile phones are allowed during the competition and may be used for solving clues or completing tasks wherever required.',
        'Contacting outsiders, seeking assistance from other teams or using unfair means to gain an advantage is strictly prohibited.',
        'All team members must actively participate and cooperate with one another throughout the game.',
        'Running, pushing, disturbing other teams, damaging college property or hiding clues is strictly prohibited.',
        'Participants must not enter restricted areas and must follow the instructions given by the event coordinators.',
        'The competition must be completed within the allotted time. Teams failing to complete the hunt within the time limit may face penalties.',
        'The team that successfully finds the treasure first will be given priority in determining the winner. Accuracy, successful completion of clues and overall performance may also be considered in case of a tie.',
        'Any team involved in misconduct, rule violations or unfair practices may be disqualified.',
        'The decision of the event coordinators and organising committee will be final and binding on all participating teams.'
      ]
    },
    {
      id: 'mehandi-fest',
      code: 'EVENT 07',
      title: 'Mehandi Fest',
      domain: 'Artistry & Design • Campus Showcase',
      category: 'campus',
      flagship: false,
      teamSize: 'Pair (2 • Same Dept)',
      minMembers: 2,
      maxMembers: 2,
      fee: 'Online / On the Spot',
      registrationMode: 'Online / On the Spot',
      eligibility: 'Same Dept Pair',
      summary:
        'Showcase intricate hand artistry with your departmental partner in an authentic, phone-free creative competition.',
      highlights: [
        'Bring a pair (for hands) from same dept',
        'Bring your own mehandi cones & tools',
        'Mobile phones & references not allowed',
        'No limit on entries per department'
      ],
      rules: [
        'Any number of participants can participate from each department.',
        'Every participant should bring their pair (for hands); the pair must be from the same department.',
        'Registration is available online or on the spot.',
        'Participants should bring their own tools (mehandi cones).',
        'Mobile phones and references are not allowed.'
      ]
    },
    {
      id: 'shootout-of-3s',
      code: 'EVENT 08',
      title: 'Shootout of 3s',
      domain: 'Football Penalty Knockout',
      category: 'sports',
      flagship: false,
      teamSize: 'Individual (1)',
      minMembers: 1,
      maxMembers: 1,
      fee: '₹ 10 / Participant',
      registrationMode: 'Spot Available',
      eligibility: 'All Departments',
      summary:
        'Step up to the spot under pressure—three penalty kicks in pure knockout action with sudden-death tiebreakers.',
      highlights: [
        'Registration fee: ₹10 per participant',
        'Knockout format • 3 penalty kicks each',
        'Sudden-death penalty for ties',
        'Spot registration available'
      ],
      rules: [
        'Participants from any department can participate.',
        'Spot registration is available.',
        'Registration fee is ₹10 per participant.',
        'The competition will follow a Knockout Format.',
        'Each participant gets 3 penalty kicks.',
        'The participant scoring the highest number of goals qualifies for the next round.',
        'If there is a tie, a sudden-death penalty will decide the winner.',
        'Participants must follow the referee’s instructions.',
        'Referee’s decision will be final.'
      ]
    },
    {
      id: 'chess-competition',
      code: 'EVENT 09',
      title: 'Chess Competition',
      domain: 'Strategic Board Warfare',
      category: 'sports',
      flagship: false,
      teamSize: 'Individual (1)',
      minMembers: 1,
      maxMembers: 1,
      fee: '₹ 30 / Participant',
      registrationMode: 'Open Entry',
      eligibility: 'All Departments',
      summary:
        'Outcalculate opponents across the sixty-four squares under official chess rules, pure focus, and arbiter supervision.',
      highlights: [
        'Registration fee: ₹30 per participant',
        'No limit on number of participants',
        'Official rules of chess apply',
        'Mobile phones strictly prohibited'
      ],
      rules: [
        'There is no limit on the number of participants.',
        'Registration fee is ₹30 per participant.',
        'Participants from all departments are welcome.',
        'Participants must report to the venue on time.',
        'Participants must follow the official rules of chess.',
        'Mobile phones and external assistance are strictly prohibited during the match.',
        'Any form of malpractice will lead to disqualification.',
        'Participants must maintain discipline and sportsmanship.',
        'The decisions of the organisers and arbiters will be final.'
      ]
    }
  ]
};
