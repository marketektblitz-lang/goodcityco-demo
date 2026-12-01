export const SERVICE_AREAS = [
  { slug: 'planning', name: 'Planning', icon: 'building', tag: 'Current and long-range planning, on call.', intro: 'From the front counter to the specific plan, we deliver planning work that moves projects forward and holds up in front of councils, commissions and the state.', items: [
    ['Policy planning & implementation', 'We write, facilitate and track the policy documents that guide your community, then turn them into programs and code that staff can actually run.'],
    ['Major project management', 'Complex review for corporate campuses, life-science and office projects and large mixed-use or multifamily developments, including management and review of CEQA consultants and documents.'],
    ['In-house staffing', 'Experienced planners embedded with your team: development application project management, front counter coverage, staff reports and presentations to councils, boards and commissions.'],
    ['Community engagement & outreach', 'Workshops, surveys and open houses that reach people who do not usually come to meetings, with clear summaries you can put in the record.'],
  ] },
  { slug: 'housing', name: 'Housing', icon: 'home', tag: 'Housing plans that get certified, and programs that run.', intro: 'We help cities and counties plan for housing, comply with fast-changing state law, and operate affordable housing programs day to day.', items: [
    ['Housing Element updates & implementation', 'Comprehensive community consultation, housing plans, goals, policies and programs, with a focus on turning policy into action after certification.'],
    ['Affordable housing strategy', 'Practical strategies for funding, incentives and partnerships that fit your market and your capacity.'],
    ['State law guidance', 'We review policy documents and local regulations for consistency with state law and recommend the amendments you need.'],
    ['BMR program administration', 'Unit compliance monitoring, waitlist management, applicant underwriting and annual reporting for below-market-rate programs.'],
  ] },
  { slug: 'economic-development', name: 'Economic Development', icon: 'chart', tag: 'Strategies that small businesses and downtowns can feel.', intro: 'We prepare economic development strategies and then stay to help run the programs that bring them to life.', items: [
    ['Economic development strategy plans', 'Market analysis, stakeholder input and a prioritized roadmap tied to budgets and staff.'],
    ['Program management & implementation', 'Small business assistance, advocacy, training, outreach and business recruitment, managed by people who have done it for cities.'],
    ['Placemaking & community amenities', 'Best-practice advice and program implementation for public spaces, events and downtown vitality.'],
  ] },
  { slug: 'executive-services', name: 'City Manager & Executive Services', icon: 'users', tag: 'Extra capacity for the manager\u2019s office.', intro: 'We lead special projects and give executive teams the capacity to set priorities and get big efforts across the finish line.', items: [
    ['Special projects lead', 'We lead and manage projects for city and county manager\u2019s offices, parks departments and other public agencies.'],
    ['Priority setting & retreats', 'Facilitated goal-setting and priority-setting processes with a clear written outcome.'],
    ['Organizational assessments', 'Independent reviews of workflows, staffing and service levels, with recommendations leadership can act on.'],
    ['RFP facilitation', 'We prepare requests for proposals and manage the selection process from release to recommendation.'],
    ['Communications', 'Informational videos, graphics and campaign strategies that explain public projects in plain language.'],
  ] },
] as const

export const WORK_CATS = ['Current Planning', 'Long Range', 'Housing', 'Economic Development', 'Executive Projects'] as const
export const WORK = [
  { id: 'w1', cat: 'Current Planning', title: '188-room boutique hotel', stat: '136,000 sq ft', blurb: 'Principal planner services, community benefits negotiation and day-to-day project management for a downtown hotel.', did: ['Served as the city\u2019s principal planner for the application', 'Negotiated a community benefits package', 'Managed the schedule through hearings'] },
  { id: 'w2', cat: 'Current Planning', title: 'Life science, office and hotel redevelopment', stat: '1.3 million sq ft', blurb: 'EIR management, public outreach and multi-agency coordination for a major campus redevelopment.', did: ['Managed the EIR consultant and technical studies', 'Ran public outreach', 'Coordinated multiple agencies'] },
  { id: 'w3', cat: 'Current Planning', title: 'Twin office tower project', stat: '542,000 sq ft', blurb: 'Planned development, rezoning and other entitlements for a twin-tower office project.', did: ['Processed planned development and rezoning', 'Coordinated technical review', 'Prepared hearing materials'] },
  { id: 'w4', cat: 'Current Planning', title: 'Builder\u2019s Remedy townhome subdivision', stat: '8 for-sale units', blurb: 'Entitlements under Builder\u2019s Remedy, State Density Bonus and AB 130 for an eight-unit townhome subdivision.', did: ['Applied state housing law to the application', 'Prepared findings and conditions', 'Supported the applicant through approval'] },
  { id: 'w5', cat: 'Housing', title: 'Affordable senior housing', stat: '79 units, five stories', blurb: 'Entitlements under SB 330, State Density Bonus and AB 130 CEQA streamlining for an affordable senior community.', did: ['Guided the project through SB 330 vesting', 'Analyzed density bonus waivers', 'Supported CEQA streamlining'] },
  { id: 'w6', cat: 'Housing', title: 'HCD-certified Housing Element update', stat: 'Certified by the state', blurb: 'Site inventory analysis, fair housing programs and a citywide rezoning program for a certified Housing Element.', did: ['Built the sites inventory', 'Developed fair housing programs', 'Led the citywide rezoning program'] },
  { id: 'w7', cat: 'Housing', title: 'Citywide BMR housing program administration', stat: 'Ongoing program', blurb: 'Unit compliance monitoring, waitlist management and applicant underwriting for a citywide below-market-rate program.', did: ['Monitored unit compliance', 'Managed the waitlist', 'Underwrote applicants'] },
  { id: 'w8', cat: 'Long Range', title: 'Town Center Specific Plan update', stat: '58 acres', blurb: 'Urban form standards, objective design standards and housing capacity aligned to the regional housing need.', did: ['Updated urban form standards', 'Wrote objective design standards', 'Planned capacity for housing'] },
  { id: 'w9', cat: 'Long Range', title: 'Citywide zoning ordinance update', stat: 'Citywide', blurb: 'Airport Land Use Compatibility Plan conformance and a development review checklist.', did: ['Aligned zoning with the ALUCP', 'Built a development review checklist', 'Supported adoption'] },
  { id: 'w10', cat: 'Long Range', title: 'Sea level rise and climate resilience policy guide', stat: 'Policy guide', blurb: 'Model zoning language, GIS risk analysis and a project review checklist for climate resilience.', did: ['Produced model zoning language', 'Completed GIS risk analysis', 'Built a project review checklist'] },
  { id: 'w11', cat: 'Economic Development', title: 'Downtown economic advisory engagement', stat: 'Downtown', blurb: 'Development code review, market analysis and permitting streamlining recommendations.', did: ['Reviewed the development code', 'Analyzed the market', 'Recommended permitting streamlining'] },
  { id: 'w12', cat: 'Executive Projects', title: 'Citywide tobacco retailer ordinance update', stat: 'Citywide', blurb: 'Existing conditions report, community workshops and ordinance drafting.', did: ['Prepared an existing conditions report', 'Held community workshops', 'Drafted the ordinance'] },
] as const

export const BIOS: Record<string, string> = {
  s1: 'Alex leads the firm\u2019s major project and executive services work, with more than two decades in California local government.',
  s2: 'Priya manages planning teams and complex entitlements and presents regularly to councils and commissions.',
  s3: 'Marcus staffs city counters and manages development applications from pre-application to permit.',
  s4: 'Elena specializes in CEQA coordination and large mixed-use and campus projects.',
  s5: 'Tom supports entitlement review, GIS mapping and community outreach.',
  s6: 'Hannah supports application intake, research and public notices.',
  s7: 'Devon runs BMR program compliance, waitlists and applicant underwriting.',
  s8: 'Rosa leads economic development strategies and small business programs.',
  s9: 'Sam leads policy research and ordinance drafting for long-range and executive projects.',
  s10: 'Jade supports GIS mapping, exhibits and data for project teams.',
}
