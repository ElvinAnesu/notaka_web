import {
  AgentRow,
  ChartPoint,
  DashboardCard,
  LookupField,
  LookupValue,
  NotificationRow,
  SurveyDetail,
  SurveySectionDetail,
  SurveyRow,
  UserRow
} from "./types";

export const mockAuth = {
  admin: { email: "admin@notaka.local", password: "admin123" },
  analyst: { email: "analyst@notaka.local", password: "analyst123" }
};

export const dashboardCards: DashboardCard[] = [
  { label: "Total surveys submitted", value: "128", delta: "+12 this week" },
  { label: "Total agents", value: "18", delta: "+2 active" },
  { label: "Response rate", value: "84%", delta: "+3% month over month" },
  { label: "Active enumerations", value: "9", delta: "3 in progress" }
];

export const completionTrend: ChartPoint[] = [
  { label: "Mon", value: 12 },
  { label: "Tue", value: 18 },
  { label: "Wed", value: 20 },
  { label: "Thu", value: 16 },
  { label: "Fri", value: 24 },
  { label: "Sat", value: 14 },
  { label: "Sun", value: 18 }
];

export const genderSplit: ChartPoint[] = [
  { label: "Male", value: 58 },
  { label: "Female", value: 42 }
];

export const regionSplit: ChartPoint[] = [
  { label: "North", value: 34 },
  { label: "South", value: 26 },
  { label: "East", value: 18 },
  { label: "West", value: 20 }
];

export const ageDistribution: ChartPoint[] = [
  { label: "18-24", value: 10 },
  { label: "25-34", value: 26 },
  { label: "35-44", value: 31 },
  { label: "45-54", value: 22 },
  { label: "55+", value: 11 }
];

type SurveyProfile = {
  uuid: string;
  surveyCode: string;
  fullName: string;
  firstName: string;
  middleName: string;
  lastName: string;
  age: number;
  gender: string;
  nationality: string;
  agent: string;
  region: string;
  submittedAt: string;
  birthDate: string;
  originCountry: string;
  entryPoint: string;
  locality: string;
  householdSize: string;
  religion: string;
  educationLevel: string;
  occupation: string;
  income: string;
  skills: string;
  phone: string;
  idType: string;
  idNumber: string;
  languages: string;
  migrantStatus: string;
  disabilityType: string;
  climateNote: string;
  weatherNote: string;
  hostWeatherNote: string;
  homeHazard: string;
  hostHazard: string;
  homeHazardFrequency: string;
  hostHazardFrequency: string;
  livelihoodImpact: string;
  crops: string;
  possibleMove: string;
  likelihood: string;
  conflictType: string;
  resolution: string;
  govResponseHome: string;
  govResponseHost: string;
  policyIssue: string;
};

const surveyProfiles: SurveyProfile[] = [
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d01",
    surveyCode: "SV-1001",
    fullName: "Amina Noor",
    firstName: "Amina",
    middleName: "Hassan",
    lastName: "Noor",
    age: 29,
    gender: "Female",
    nationality: "Kenyan",
    agent: "John Kamau",
    region: "North",
    submittedAt: "2026-06-28 09:15",
    birthDate: "1997-04-12",
    originCountry: "Kenya",
    entryPoint: "Busia",
    locality: "Kakuma settlement",
    householdSize: "5",
    religion: "Islam",
    educationLevel: "Secondary",
    occupation: "Tailor",
    income: "KES 10,000 - 20,000",
    skills: "Tailoring, food vending",
    phone: "+254 712 345 001",
    idType: "National ID",
    idNumber: "A10234567",
    languages: "Swahili, English",
    migrantStatus: "Yes",
    disabilityType: "None",
    climateNote: "Learnt about changing rainfall patterns during community meetings.",
    weatherNote: "Long dry spells and shorter rainy seasons over the last 3 years.",
    hostWeatherNote: "Higher temperatures and stronger winds in the host area.",
    homeHazard: "Drought",
    hostHazard: "Flood",
    homeHazardFrequency: "4",
    hostHazardFrequency: "3",
    livelihoodImpact: "Reduced farm output and higher food prices.",
    crops: "Maize, Sorghum",
    possibleMove: "Rural return area",
    likelihood: "7",
    conflictType: "Resource access conflict",
    resolution: "Local mediation committees are active.",
    govResponseHome: "5",
    govResponseHost: "6",
    policyIssue: "Community meetings and public forums"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d02",
    surveyCode: "SV-1002",
    fullName: "Peter Otieno",
    firstName: "Peter",
    middleName: "Otieno",
    lastName: "Otieno",
    age: 35,
    gender: "Male",
    nationality: "Ugandan",
    agent: "Grace Achieng",
    region: "South",
    submittedAt: "2026-06-29 14:40",
    birthDate: "1991-11-03",
    originCountry: "Uganda",
    entryPoint: "Malaba",
    locality: "Nakuru settlement",
    householdSize: "6",
    religion: "Christianity",
    educationLevel: "Primary",
    occupation: "Farm laborer",
    income: "KES 5,000 - 10,000",
    skills: "Brick making, casual labor",
    phone: "+254 712 345 002",
    idType: "National ID",
    idNumber: "B20345678",
    languages: "Swahili, English",
    migrantStatus: "Yes",
    disabilityType: "Physical mobility support",
    climateNote: "Observed rising heat and less predictable rain during migration.",
    weatherNote: "Flooding now arrives more quickly after heavy storms.",
    hostWeatherNote: "Dry winds and sudden downpours are affecting shelters.",
    homeHazard: "Flood",
    hostHazard: "Windstorm",
    homeHazardFrequency: "3",
    hostHazardFrequency: "4",
    livelihoodImpact: "House repairs and lost work days after storms.",
    crops: "Beans, Cassava",
    possibleMove: "Town periphery",
    likelihood: "6",
    conflictType: "Land boundary conflict",
    resolution: "Village elders handled most disputes.",
    govResponseHome: "6",
    govResponseHost: "5",
    policyIssue: "Radio programs and local barazas"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d03",
    surveyCode: "SV-1003",
    fullName: "Moses Wekesa",
    firstName: "Moses",
    middleName: "Wekesa",
    lastName: "Wekesa",
    age: 41,
    gender: "Male",
    nationality: "Tanzanian",
    agent: "John Kamau",
    region: "East",
    submittedAt: "2026-06-30 11:05",
    birthDate: "1985-02-21",
    originCountry: "Tanzania",
    entryPoint: "Namanga",
    locality: "Eldoret settlement",
    householdSize: "7",
    religion: "Christianity",
    educationLevel: "Secondary",
    occupation: "Smallholder farmer",
    income: "KES 20,000 - 30,000",
    skills: "Crop management, livestock care",
    phone: "+254 712 345 003",
    idType: "Passport",
    idNumber: "P3456789",
    languages: "Swahili, English",
    migrantStatus: "No",
    disabilityType: "Hearing assistance",
    climateNote: "The respondent linked crop stress to delayed rainfall and hotter seasons.",
    weatherNote: "Soils dry out earlier and planting windows are shorter.",
    hostWeatherNote: "Wind and dust reduce the time spent outdoors.",
    homeHazard: "Drought",
    hostHazard: "Dust storm",
    homeHazardFrequency: "5",
    hostHazardFrequency: "3",
    livelihoodImpact: "Lower milk yield and reduced harvests.",
    crops: "Maize, Beans",
    possibleMove: "Nearby trading centre",
    likelihood: "5",
    conflictType: "Water access conflict",
    resolution: "Community water user groups mediate access.",
    govResponseHome: "4",
    govResponseHost: "5",
    policyIssue: "Ward meetings and extension officers"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d04",
    surveyCode: "SV-1004",
    fullName: "Faith Njeri",
    firstName: "Faith",
    middleName: "Njeri",
    lastName: "Njeri",
    age: 24,
    gender: "Female",
    nationality: "Rwandan",
    agent: "Grace Achieng",
    region: "West",
    submittedAt: "2026-07-01 08:22",
    birthDate: "2002-08-09",
    originCountry: "Rwanda",
    entryPoint: "Holili",
    locality: "Meru settlement",
    householdSize: "4",
    religion: "Catholic",
    educationLevel: "Diploma",
    occupation: "Community organizer",
    income: "KES 15,000 - 25,000",
    skills: "Data collection, facilitation",
    phone: "+254 712 345 004",
    idType: "National ID",
    idNumber: "R45678901",
    languages: "Kinyarwanda, Swahili, English",
    migrantStatus: "Yes",
    disabilityType: "None",
    climateNote: "Community leaders discussed changing weather and its effect on household planning.",
    weatherNote: "Rain now comes in shorter bursts followed by longer dry periods.",
    hostWeatherNote: "Heat and dust affect market work and walking distances.",
    homeHazard: "Flood",
    hostHazard: "Heatwave",
    homeHazardFrequency: "2",
    hostHazardFrequency: "4",
    livelihoodImpact: "Household expenses rise when flooding damages roads.",
    crops: "Bananas, Sweet potatoes",
    possibleMove: "Urban edge settlement",
    likelihood: "8",
    conflictType: "Market access dispute",
    resolution: "Community leaders and traders meet monthly.",
    govResponseHome: "6",
    govResponseHost: "7",
    policyIssue: "Town hall forums and social media updates"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d05",
    surveyCode: "SV-1005",
    fullName: "Salim Hassan",
    firstName: "Salim",
    middleName: "Abdi",
    lastName: "Hassan",
    age: 32,
    gender: "Male",
    nationality: "Somali",
    agent: "John Kamau",
    region: "North",
    submittedAt: "2026-07-01 16:10",
    birthDate: "1994-12-15",
    originCountry: "Somalia",
    entryPoint: "Moyale",
    locality: "Marsabit town",
    householdSize: "8",
    religion: "Islam",
    educationLevel: "Secondary",
    occupation: "Pastoralist",
    income: "KES 8,000 - 16,000",
    skills: "Herding, negotiation",
    phone: "+254 712 345 005",
    idType: "Passport",
    idNumber: "S56789012",
    languages: "Somali, Swahili, English",
    migrantStatus: "Yes",
    disabilityType: "None",
    climateNote: "He described climate change as a daily issue affecting grazing routes.",
    weatherNote: "The dry season now lasts longer than it did five years ago.",
    hostWeatherNote: "Sudden storms interrupt travel and livestock movement.",
    homeHazard: "Drought",
    hostHazard: "Windstorm",
    homeHazardFrequency: "5",
    hostHazardFrequency: "4",
    livelihoodImpact: "Livestock lose weight and water costs increase.",
    crops: "Not applicable, livestock only",
    possibleMove: "Grazing corridor",
    likelihood: "6",
    conflictType: "Pasture access conflict",
    resolution: "Clan elders and local officers mediate.",
    govResponseHome: "4",
    govResponseHost: "5",
    policyIssue: "Community barazas and mobile outreach"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d06",
    surveyCode: "SV-1006",
    fullName: "Janet Wambui",
    firstName: "Janet",
    middleName: "Wambui",
    lastName: "Wambui",
    age: 27,
    gender: "Female",
    nationality: "Burundian",
    agent: "Grace Achieng",
    region: "South",
    submittedAt: "2026-07-02 09:05",
    birthDate: "1999-05-30",
    originCountry: "Burundi",
    entryPoint: "Isibania",
    locality: "Eldoret settlement",
    householdSize: "5",
    religion: "Christianity",
    educationLevel: "Tertiary",
    occupation: "Health volunteer",
    income: "KES 25,000 - 35,000",
    skills: "Community outreach, first aid",
    phone: "+254 712 345 006",
    idType: "National ID",
    idNumber: "B67890123",
    languages: "Kirundi, Swahili, English",
    migrantStatus: "No",
    disabilityType: "Visual assistance",
    climateNote: "Climate meetings emphasized changing rainfall and health risks.",
    weatherNote: "Flooding blocks roads and makes clinic visits harder.",
    hostWeatherNote: "Hot afternoons increase fatigue for outdoor work.",
    homeHazard: "Flood",
    hostHazard: "Heatwave",
    homeHazardFrequency: "3",
    hostHazardFrequency: "2",
    livelihoodImpact: "Transport costs increase when roads wash out.",
    crops: "Beans, Vegetables",
    possibleMove: "Health centre catchment area",
    likelihood: "7",
    conflictType: "Aid distribution dispute",
    resolution: "Committee notes and beneficiary meetings.",
    govResponseHome: "7",
    govResponseHost: "6",
    policyIssue: "Clinic posters and door-to-door visits"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d07",
    surveyCode: "SV-1007",
    fullName: "Ibrahim Khalid",
    firstName: "Ibrahim",
    middleName: "Khalid",
    lastName: "Khalid",
    age: 38,
    gender: "Male",
    nationality: "Ethiopian",
    agent: "John Kamau",
    region: "East",
    submittedAt: "2026-07-02 13:45",
    birthDate: "1988-07-19",
    originCountry: "Ethiopia",
    entryPoint: "Lunga Lunga",
    locality: "Nakuru settlement",
    householdSize: "6",
    religion: "Islam",
    educationLevel: "Secondary",
    occupation: "Motorcycle mechanic",
    income: "KES 12,000 - 22,000",
    skills: "Repair work, logistics",
    phone: "+254 712 345 007",
    idType: "Passport",
    idNumber: "E78901234",
    languages: "Amharic, Swahili, English",
    migrantStatus: "Yes",
    disabilityType: "None",
    climateNote: "He linked weather shifts to unstable work schedules and fuel costs.",
    weatherNote: "Dust and strong wind make roadside repairs more difficult.",
    hostWeatherNote: "Heat on the road limits the number of jobs completed each day.",
    homeHazard: "Windstorm",
    hostHazard: "Dust storm",
    homeHazardFrequency: "4",
    hostHazardFrequency: "3",
    livelihoodImpact: "Clients reduce travel during bad weather and income falls.",
    crops: "Not applicable, service work",
    possibleMove: "Workshop cluster",
    likelihood: "5",
    conflictType: "Transport access conflict",
    resolution: "Workgroup leaders negotiate parking access.",
    govResponseHome: "5",
    govResponseHost: "5",
    policyIssue: "Mobile phone alerts and trade group notices"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d08",
    surveyCode: "SV-1008",
    fullName: "Naomi Cheruiyot",
    firstName: "Naomi",
    middleName: "Cheruiyot",
    lastName: "Cheruiyot",
    age: 30,
    gender: "Female",
    nationality: "South Sudanese",
    agent: "Grace Achieng",
    region: "West",
    submittedAt: "2026-07-02 18:20",
    birthDate: "1996-10-04",
    originCountry: "South Sudan",
    entryPoint: "Busia",
    locality: "Kakamega",
    householdSize: "3",
    religion: "Christianity",
    educationLevel: "Diploma",
    occupation: "Teacher",
    income: "KES 18,000 - 28,000",
    skills: "Teaching, report writing",
    phone: "+254 712 345 008",
    idType: "National ID",
    idNumber: "SS89012345",
    languages: "English, Swahili",
    migrantStatus: "Yes",
    disabilityType: "None",
    climateNote: "She noted that climate lessons are now part of school conversations.",
    weatherNote: "Unexpected storms have delayed lessons and school travel.",
    hostWeatherNote: "Hot days increase water use and classroom fatigue.",
    homeHazard: "Flood",
    hostHazard: "Heatwave",
    homeHazardFrequency: "2",
    hostHazardFrequency: "3",
    livelihoodImpact: "School attendance drops after heavy rain.",
    crops: "Vegetables, Beans",
    possibleMove: "School compound housing",
    likelihood: "6",
    conflictType: "School resource conflict",
    resolution: "Parent meetings and head teacher mediation.",
    govResponseHome: "6",
    govResponseHost: "7",
    policyIssue: "School assemblies and newsletters"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d09",
    surveyCode: "SV-1009",
    fullName: "Abdul Rahman",
    firstName: "Abdul",
    middleName: "Rahman",
    lastName: "Rahman",
    age: 34,
    gender: "Male",
    nationality: "Congolese",
    agent: "John Kamau",
    region: "North",
    submittedAt: "2026-07-03 07:55",
    birthDate: "1992-03-27",
    originCountry: "DRC",
    entryPoint: "Malaba",
    locality: "Kakuma",
    householdSize: "5",
    religion: "Islam",
    educationLevel: "Secondary",
    occupation: "Carpenter",
    income: "KES 10,000 - 18,000",
    skills: "Carpentry, budgeting",
    phone: "+254 712 345 009",
    idType: "Passport",
    idNumber: "D90123456",
    languages: "French, Swahili, English",
    migrantStatus: "No",
    disabilityType: "None",
    climateNote: "He said the weather has become more erratic since arrival.",
    weatherNote: "Sudden rain interrupts work at construction sites.",
    hostWeatherNote: "Heat affects wood storage and outdoor labour.",
    homeHazard: "Drought",
    hostHazard: "Flood",
    homeHazardFrequency: "4",
    hostHazardFrequency: "3",
    livelihoodImpact: "Construction work pauses during storms and income drops.",
    crops: "Not applicable, construction work",
    possibleMove: "Workshop with covered storage",
    likelihood: "7",
    conflictType: "Housing access conflict",
    resolution: "Landlord and tenant talks.",
    govResponseHome: "5",
    govResponseHost: "4",
    policyIssue: "Worksite briefings and local noticeboards"
  },
  {
    uuid: "b3b7a5f4-61b2-4c35-9c21-8f3c7d7d4d10",
    surveyCode: "SV-1010",
    fullName: "Esther Achieng",
    firstName: "Esther",
    middleName: "Achieng",
    lastName: "Achieng",
    age: 26,
    gender: "Female",
    nationality: "Eritrean",
    agent: "Grace Achieng",
    region: "South",
    submittedAt: "2026-07-03 12:30",
    birthDate: "2000-01-11",
    originCountry: "Eritrea",
    entryPoint: "Namanga",
    locality: "Naivasha",
    householdSize: "4",
    religion: "Christianity",
    educationLevel: "Tertiary",
    occupation: "Social worker",
    income: "KES 20,000 - 32,000",
    skills: "Counseling, report writing",
    phone: "+254 712 345 010",
    idType: "National ID",
    idNumber: "ER01234567",
    languages: "Tigrinya, Swahili, English",
    migrantStatus: "Yes",
    disabilityType: "Mobility support",
    climateNote: "She linked climate discussions to community support services.",
    weatherNote: "Rainfall changes affect meeting schedules and travel plans.",
    hostWeatherNote: "Warm afternoons make outreach work more tiring.",
    homeHazard: "Heatwave",
    hostHazard: "Windstorm",
    homeHazardFrequency: "3",
    hostHazardFrequency: "4",
    livelihoodImpact: "Field visits take longer during extreme heat.",
    crops: "Maize, Beans, Vegetables",
    possibleMove: "Service centre",
    likelihood: "8",
    conflictType: "Community mediation dispute",
    resolution: "Structured dialogue sessions.",
    govResponseHome: "7",
    govResponseHost: "7",
    policyIssue: "Printed flyers and support group meetings"
  }
];

function buildSurveySections(profile: SurveyProfile, index: number): SurveySectionDetail[] {
  const surveyTag = profile.surveyCode.toLowerCase();
  const disability = index % 4 === 0 ? "Yes" : "No";
  const disabilityType = disability === "Yes" ? profile.disabilityType : "None";
  const smartDevice = index % 2 === 0 ? "Yes" : "No";
  const climateKnowledge = "Yes";
  const weatherChanges = "Yes";
  const hostWeatherChanges = index % 2 === 0 ? "Yes" : "No";
  const agricultureHome = index % 2 === 0 ? "Yes" : "No";
  const agricultureHost = index % 2 === 1 ? "Yes" : "No";
  const migrationFromHome = index % 3 !== 0 ? "Yes" : "No";
  const migrationFromHost = index % 4 === 0 ? "Yes" : "No";
  const gbv = index % 5 === 0 ? "Yes" : "No";
  const policyAwareness = index % 2 === 0 ? "Yes" : "No";
  const discussions = index % 3 === 0 ? "Yes" : "No";
  const futureConflict = index % 2 === 0 ? "Yes" : "No";

  return [
    {
      key: "bio",
      title: "Bio",
      fields: [
        { label: "Name", value: profile.fullName },
        { label: "Date of birth", value: profile.birthDate },
        { label: "Gender", value: profile.gender },
        { label: "Disability", value: disability },
        { label: "Form of disability", value: disabilityType },
        { label: "Phone number", value: profile.phone },
        { label: "Languages", value: profile.languages },
        { label: "Portrait", value: `portrait-${surveyTag}.jpg` },
        { label: "Id Type", value: profile.idType },
        { label: "Id Number", value: profile.idNumber },
        { label: "Id Image", value: `id-${surveyTag}.jpg` }
      ]
    },
    {
      key: "geography",
      title: "Geography",
      fields: [
        { label: "Migrant", value: profile.migrantStatus },
        { label: "Country of Origin", value: profile.originCountry },
        { label: "Point of Entry", value: profile.entryPoint },
        { label: "Address", value: `${profile.locality}, ${profile.region} region` },
        { label: "GPS Coordinates", value: `${1.1 + index * 0.17}, ${34.8 + index * 0.11}` }
      ]
    },
    {
      key: "socioeconomic",
      title: "Socioeconomic",
      fields: [
        { label: "Household size", value: profile.householdSize },
        { label: "Religion", value: profile.religion },
        { label: "Education Level", value: profile.educationLevel },
        { label: "Occupation", value: profile.occupation },
        { label: "Income", value: profile.income },
        { label: "Skills & Experties", value: profile.skills },
        { label: "Access to smart device", value: smartDevice }
      ]
    },
    {
      key: "climate",
      title: "Climate",
      fields: [
        { label: "Know of Climate Change", value: climateKnowledge },
        { label: "Expand on climate change knowledge", value: profile.climateNote },
        { label: "Experienced weather pattern changes", value: weatherChanges },
        { label: "Expand on weather pattern changes", value: profile.weatherNote },
        { label: "Experienced weather pattern changes - host country", value: hostWeatherChanges },
        { label: "Expand on weather pattern changes - host country", value: profile.hostWeatherNote }
      ]
    },
    {
      key: "hazards",
      title: "Hazards",
      fields: [
        { label: "Hazards experienced in home country", value: profile.homeHazard },
        { label: "Hazards experienced in host country", value: profile.hostHazard },
        { label: "Frequency of harzards in home country", value: profile.homeHazardFrequency },
        { label: "Frequency of harzards in host country", value: profile.hostHazardFrequency },
        { label: "How hazards have affected your livelihood", value: profile.livelihoodImpact }
      ]
    },
    {
      key: "agriculture",
      title: "Agriculture",
      fields: [
        { label: "Do you take part in agricultural activities", value: agricultureHome },
        { label: "Farmer - Have your activities been impacted by climate hazards?", value: agricultureHome },
        { label: "Name the hazard", value: profile.homeHazard },
        { label: "Impact of hazard on level of produce", value: profile.livelihoodImpact },
        { label: "Do you take part in agricultural activities in home country", value: agricultureHost },
        { label: "Farmer - Have your activities been impacted by climate hazards?", value: agricultureHost },
        { label: "Name the hazard", value: profile.hostHazard },
        { label: "Impact of hazard on level of produced", value: `${profile.homeHazard} and ${profile.hostHazard} have lowered output.` },
        { label: "Crop(s)", value: profile.crops }
      ]
    },
    {
      key: "migration",
      title: "Migration",
      fields: [
        { label: "Hazards cause of move from home country", value: migrationFromHome },
        { label: "Hazards possible reason of move from current host country", value: migrationFromHost },
        { label: "Possible location if you're to move", value: profile.possibleMove },
        { label: "Likelihood of moving", value: profile.likelihood }
      ]
    },
    {
      key: "conflict",
      title: "Conflict",
      fields: [
        { label: "Exposure to conflict due to climate change", value: futureConflict },
        { label: "Type of conflict", value: profile.conflictType },
        { label: "Exposure to GBV", value: gbv },
        { label: "How reselient is your community to climate change", value: String(5 + (index % 4)) },
        { label: "Do you believe that climate change will exacerbate conflicts in your region in the future?", value: futureConflict },
        { label: "Conflict resolution mechanisms - are there any set up?", value: profile.resolution }
      ]
    },
    {
      key: "policy",
      title: "Policy",
      fields: [
        { label: "Rate Government's response to climate change in your area - host", value: profile.govResponseHost },
        { label: "Rate Government's response to climate change in your area - home", value: profile.govResponseHome },
        { label: "Taken part in any climate change discussions with government leaders", value: discussions },
        { label: "How reselient is your community to climate change", value: String(6 + (index % 3)) },
        { label: "Awareness of policies put in place by government for climate change", value: policyAwareness },
        { label: "How do you address/raise climate change issues in your area", value: profile.policyIssue }
      ]
    }
  ];
}

export const surveyRows: SurveyRow[] = surveyProfiles.map((profile) => ({
  uuid: profile.uuid,
  surveyCode: profile.surveyCode,
  name: profile.fullName,
  gender: profile.gender,
  age: profile.age,
  nationality: profile.nationality,
  agent: profile.agent,
  submittedAt: profile.submittedAt,
  status: "submitted",
  region: profile.region
}));

export const surveyDetails: SurveyDetail[] = surveyProfiles.map((profile, index) => ({
  uuid: profile.uuid,
  surveyCode: profile.surveyCode,
  title: `${profile.fullName} report`,
  status: "submitted",
  submittedAt: profile.submittedAt,
  agent: profile.agent,
  sections: buildSurveySections(profile, index)
}));

export const agents: AgentRow[] = [
  { uuid: "c5d8d3d1-2f7a-47d9-8c2d-4f8a2d8b0001", id: "AG-01", name: "John Kamau", email: "john@notaka.local", submittedSurveys: 24, status: "active" },
  { uuid: "c5d8d3d1-2f7a-47d9-8c2d-4f8a2d8b0002", id: "AG-02", name: "Grace Achieng", email: "grace@notaka.local", submittedSurveys: 18, status: "active" },
  { uuid: "c5d8d3d1-2f7a-47d9-8c2d-4f8a2d8b0003", id: "AG-03", name: "Ibrahim Hassan", email: "ibrahim@notaka.local", submittedSurveys: 11, status: "suspended" }
];

export const lookupFields: LookupField[] = [
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000001", field: "Conflict Types", description: "Conflict and dispute categories" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000002", field: "Livelihood Types", description: "Work and livelihood labels" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000003", field: "Education Levels", description: "Formal education options" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000004", field: "Gender Types", description: "Gender lookup values" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000005", field: "Relationship Types", description: "Relationship lookup values" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000006", field: "Household Types", description: "Household categorization values" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000007", field: "Disability Types", description: "Disability lookup values" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000008", field: "Migration Reasons", description: "Migration reason values" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000009", field: "Income Sources", description: "Income source categories" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000010", field: "Occupation Types", description: "Occupation labels" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000011", field: "Languages", description: "Language lookup values" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000012", field: "Religion", description: "Religion categories" },
  { uuid: "d1b4c8e1-3ef3-4dc9-b4b4-000000000013", field: "Ethnicity", description: "Ethnicity lookup values" }
];

export const lookupValues: Record<string, LookupValue[]> = {
  "Conflict Types": [
    { uuid: "e2a1a000-0000-4000-8000-000000000001", id: "1", value: "Community dispute", active: true },
    { uuid: "e2a1a000-0000-4000-8000-000000000002", id: "2", value: "Resource access conflict", active: true },
    { uuid: "e2a1a000-0000-4000-8000-000000000003", id: "3", value: "Political unrest", active: false }
  ],
  "Education Levels": [
    { uuid: "e2a1a000-0000-4000-8000-000000000004", id: "1", value: "Primary", active: true },
    { uuid: "e2a1a000-0000-4000-8000-000000000005", id: "2", value: "Secondary", active: true },
    { uuid: "e2a1a000-0000-4000-8000-000000000006", id: "3", value: "Tertiary", active: true }
  ],
  "Languages": [
    { uuid: "e2a1a000-0000-4000-8000-000000000007", id: "1", value: "English", active: true },
    { uuid: "e2a1a000-0000-4000-8000-000000000008", id: "2", value: "Swahili", active: true },
    { uuid: "e2a1a000-0000-4000-8000-000000000009", id: "3", value: "French", active: false }
  ]
};

export const notifications: NotificationRow[] = [
  { uuid: "f3d20000-0000-4000-8000-000000000001", id: "NT-1", message: "Survey SV-1002 was saved as a draft.", createdAt: "2026-07-01 07:10", unread: true },
  { uuid: "f3d20000-0000-4000-8000-000000000002", id: "NT-2", message: "New enumerator account created.", createdAt: "2026-07-01 09:35", unread: false },
  { uuid: "f3d20000-0000-4000-8000-000000000003", id: "NT-3", message: "Lookup updates were applied successfully.", createdAt: "2026-07-02 13:20", unread: true }
];

export const users: UserRow[] = [
  { uuid: "a4e30000-0000-4000-8000-000000000001", id: "US-1", fullName: "Miriam Okello", email: "miriam@notaka.local", role: "admin", status: "active" },
  { uuid: "a4e30000-0000-4000-8000-000000000002", id: "US-2", fullName: "Daniel Omondi", email: "daniel@notaka.local", role: "analyst", status: "active" },
  { uuid: "a4e30000-0000-4000-8000-000000000003", id: "US-3", fullName: "Ruth Atieno", email: "ruth@notaka.local", role: "analyst", status: "suspended" }
];
