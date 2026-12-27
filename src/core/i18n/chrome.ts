export type Lang = "en" | "fil";

export type ChromeParams = Record<string, string | number>;

const enMessages = {
  "site.skipToContent": "Skip to main content",
  "site.language": "Language",
  "site.languageEn": "English",
  "site.languageFil": "Filipino",
  "site.independentNotice":
    "An independent, volunteer-run portal for {municipality}, {province}. Not an official government website.",
  "site.volunteerRun": "Independent and volunteer-run",
  "site.officialSite": "Official LGU website",
  "site.betterGovNetwork": "Part of BetterGov.ph",
  "theme.toDark": "Switch to dark theme",
  "theme.toLight": "Switch to light theme",

  "nav.home": "Home",
  "nav.services": "Services",
  "nav.government": "Government",
  "nav.budget": "Budget",
  "nav.budgetOverview": "Budget overview",
  "nav.publicRecord": "Public record",
  "nav.statistics": "Statistics",
  "nav.legislative": "Legislative",
  "nav.news": "News",
  "nav.transparency": "Transparency",
  "nav.dataSources": "Data sources",
  "nav.contact": "Contact",
  "nav.faq": "FAQ",
  "nav.sitemap": "Sitemap",
  "nav.menu": "Menu",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",

  "hotline.emergency": "Emergency: {number}",
  "hotline.redCross": "Red Cross: {number}",
  "hotline.call": "Call {number}",
  "hotline.notice":
    "Independent volunteer-run portal — not an official LGU website.",

  "footer.about":
    "An independent, volunteer-run guide to public services and records of {municipality}, {province}.",
  "footer.codeLicense": "Source code: MIT",
  "footer.contentLicense": "Civic content & data: Public Domain (CC0 1.0)",
  "footer.thirdPartyRights":
    "Third-party documents and marks retain their owners' rights.",
  "footer.volunteerInbox": "Volunteer inbox: {email}",
  "footer.volunteerInboxLabel": "Volunteer inbox",
  "footer.emailLabel": "Email",
  "footer.municipalityAttribution":
    "LGU contact channels belong to the Municipality of {municipality}.",
  "footer.legal": "Legal & privacy",
  "footer.quickLinks": "Quick links",
  "footer.municipalityChannels": "Municipality contact channels",
  "footer.licenses": "Licenses",
  "footer.dataSources": "Data sources",
  "footer.accessibility": "Accessibility",
  "footer.terms": "Terms",
  "footer.privacy": "Privacy",
  "footer.noAnalytics": "No analytics or tracking.",
  "footer.copyright": "{siteName} · {year}",
  "footer.legalSummary": "MIT code · CC0 1.0 content · No analytics",

  "wiki.read": "Read",
  "wiki.edit": "Edit this page",
  "wiki.history": "View history",
  "wiki.report": "Report issue",
  "wiki.contribute": "Contribute",
  "wiki.editOnGitHub": "Edit on GitHub",
  "wiki.viewHistoryOnGitHub": "View history on GitHub",
  "wiki.reportOnGitHub": "Report an issue on GitHub",
  "wiki.sourceFile": "Source file: {path}",

  "civicFact.source": "Source",
  "civicFact.sourcePending": "Source pending verification",
  "civicFact.retrieved": "Retrieved {date}",
  "civicFact.noDate": "Date not recorded",
  "civicFact.verifySource": "Verify original source",
  "civicFact.contributeToggle": "Suggest a correction / Contribute",
  "civicFact.reportIssue": "Report issue",
  "civicFact.editSource": "Edit source file",
  "civicFact.viewHistory": "View history",
  "civicFact.copyCitation": "Copy citation",
  "civicFact.copied": "Citation copied",
  "civicFact.copyFailed": "Could not copy citation",
  "civicFact.emailFallback": "Email {email}",
  "civicFact.emailFallbackHint":
    "No GitHub account? Email the volunteers at {email}.",
  "civicFact.contributeTranslation": "Contribute Filipino translation",
  "civicFact.translationMissing":
    "Filipino translation missing — showing English copy",
  "civicFact.recordId": "Record ID",
  "civicFact.tier.primary-official": "Primary Official",
  "civicFact.tier.official-social": "Official Social",
  "civicFact.tier.news-civic": "News & Civic",
  "civicFact.tier.folklore-historical": "Folklore & Historical",
  "civicFact.tier.unverified-legacy": "Unverified Legacy",

  "search.title": "Search services",
  "search.placeholder": "Search services, e.g. certificate or amilyar",
  "search.ariaLabel": "Search services",
  "search.open": "Search",
  "search.close": "Close search",
  "search.clear": "Clear search",
  "search.allCategories": "All categories",
  "search.categoryFilter": "Filter by category",
  "search.results": "{count} results",
  "search.resultsFor": "Results for “{query}”",
  "search.noResults": "No matching services found",
  "search.noResultsHint":
    "Try another keyword or browse the service directory.",
  "search.hint": "Press / to search",
  "search.externalLabel": "Opens an external site in a new tab",
  "search.online": "Online",
  "search.external": "External",
  "search.viewService": "View service",
  "search.recent": "Recent searches",
  "search.clearRecent": "Clear",
  "search.popular": "Popular searches",
  "search.didYouMean": "Did you mean?",
  "search.fast": "Fast",
  "search.resultsOne": "{count} service found",
  "search.resultsOther": "{count} services found",
  "search.keyNavigate": "Navigate",
  "search.keySelect": "Select",
  "search.keyClose": "Close",

  "dpwh.title": "DPWH Infrastructure Projects",
  "dpwh.searchPlaceholder": "Filter projects...",
  "dpwh.searchLabel": "Filter projects",
  "dpwh.tab.all": "All",
  "dpwh.tab.roads": "Roads & Bridges",
  "dpwh.tab.floodControl": "Flood Control",
  "dpwh.tab.buildings": "Buildings",
  "dpwh.tab.water": "Water Supply",
  "dpwh.column.project": "Project",
  "dpwh.column.location": "Location",
  "dpwh.column.contractor": "Contractor",
  "dpwh.column.cost": "Cost",
  "dpwh.column.status": "Status",
  "dpwh.column.date": "Date",
  "dpwh.status.completed": "Completed",
  "dpwh.status.ongoing": "Ongoing",
  "dpwh.status.forProcurement": "For Procurement",
  "dpwh.status.unknown": "Status unavailable",
  "dpwh.loadMore": "Load more",
  "dpwh.showAll": "Show all",
  "dpwh.showing": "Showing {shown} of {total}",
  "dpwh.empty": "No projects match your filter.",
  "dpwh.summary": "{count} projects",
  "dpwh.notListed": "Not listed",
  "dpwh.pending": "Pending",

  "live.title": "Live conditions",
  "live.weather": "Weather",
  "live.currency": "Exchange rate",
  "live.live": "Live",
  "live.fetching": "Fetching…",
  "live.loading": "Loading…",
  "live.unavailable": "Unavailable",
  "live.retry": "Retry",
  "live.updatedAt": "Updated {time}",
  "live.observedAt": "Observed {time}",
  "live.weatherError": "Weather data unavailable right now.",
  "live.currencyError": "Exchange rate data unavailable right now.",
  "live.temperature": "{temp}°C",
  "live.rate": "₱{rate} per USD",
  "live.fetchedAt": "Fetched {time}",
  "live.notice":
    "Live data comes from public APIs and may be delayed or unavailable.",
  "live.offline":
    "Live data unavailable. Values are not shown when unavailable.",

  "locator.headerIdle": "Check barangay",
  "locator.headerChecking": "Checking…",
  "locator.headerIn": "Brgy. {barangay}, {municipality}",
  "locator.headerOutside": "Outside {municipality}",
  "locator.headerDenied": "Location denied",
  "locator.headerUnavailable": "Location unavailable",
  "locator.stripPrompt":
    "Check if you are in {municipality} and which barangay.",
  "locator.stripPromptShort": "Check your barangay",
  "locator.checkButton": "Check my barangay",
  "locator.checkAgain": "Check again",
  "locator.checking": "Checking location…",
  "locator.privacyHint":
    "Uses your browser location only when clicked. Coordinates are never stored.",
  "locator.inMunicipality": "You are in {municipality} — Brgy. {barangay}",
  "locator.outsideMunicipality": "You are outside {municipality} ({location})",
  "locator.outsideCountry":
    "You are outside {municipality} (outside mapped barangays)",
  "locator.permissionDenied":
    "Location access was denied. Allow location access in your browser to check.",
  "locator.unsupported": "Your browser does not support location checks.",
  "locator.unavailable": "Location check is unavailable right now.",

  "breadcrumb.label": "Breadcrumb",
  "breadcrumb.home": "Home",

  "home.eyebrow": "Independent civic guide · {municipality}, {province}",
  "home.heroTitle": "Welcome to {siteName}",
  "home.heroSubtitle":
    "An independent, volunteer-run index of government services, records, and statistics for {municipality}, {province} — compiled from publicly available sources online.",
  "home.quickErrands": "Quick errands",
  "home.ledgerEyebrow": "Verified public figures",
  "home.ledgerTitle": "Civic Ledger",
  "home.population": "Population",
  "home.fyRevenue": "FY {year} Revenue",
  "home.dpwhContracts": "DPWH Contracts",
  "home.tenDoorsTitle": "Ten Doors Service Directory",
  "home.tenDoorsIntro":
    "Ten categories cover every municipal service and online payment window.",
  "home.discoverTitle": "Discover {municipality}",
  "home.discoverIntro":
    "Places, heritage, and barangays across {municipality}, {province}.",
  "home.barangaysJumpTitle": "Barangays of {municipality} ({count})",
  "home.barangaysViewAll": "Full barangay directory",
  "home.photoCredit": "Photo: {credit} ({license})",
  "home.latestUpdates": "Latest Updates",
  "home.latestUpdatesLink": "All updates",
  "home.noUpdates": "No updates yet.",
  "home.historyTitle": "History & Origin",
  "home.locationTitle": "Visit the Municipal Hall",
  "home.locationIntro":
    "The Municipal Hall serves residents during official LGU office hours.",
  "home.mapTitle": "Map of {place}",
  "home.hallAttribution":
    "Municipal Hall address · Municipality of {municipality}, {province}",
  "home.viewOnOsm": "Open larger map",
  "home.loadMap": "Load interactive map",
  "home.mapPrivacyHint":
    "External OpenStreetMap tiles load only when requested.",
  "home.officeHoursLabel": "Office hours",

  "services.eyebrow": "Municipal service directory",
  "services.title": "Services",
  "services.intro":
    "Browse all ten categories or search for the errand you need.",
  "services.categoryEyebrow": "Service category",
  "services.count": "{count} services",
  "services.onlineTitle": "Online / Filipizen",
  "services.onlineIntro":
    "Pay and file online through the Municipality's Filipizen partner pages. Each link opens an external website in a new tab.",

  "service.quickStats": "Quick facts",
  "service.steps": "Steps",
  "service.requirements": "Requirements",
  "service.faq": "Frequently asked questions",
  "service.office": "Office",
  "service.location": "Location",
  "service.hours": "Office hours",
  "service.fee": "Fee",
  "service.processingTime": "Processing time",
  "service.online": "Online / Filipizen",
  "service.externalLink": "Open online service",
  "service.externalNote": "Opens an external website in a new tab.",
  "service.related": "Related services",
  "service.backToServices": "Back to services",
  "service.browseCategory": "Browse category",
  "service.partialTitle": "Partial information",
  "service.partialHeading": "Still documenting",
  "service.partialFields": "Details on file",
  "service.trunkline": "LGU trunkline",
  "service.officeAttribution":
    "Contact details belong to the Municipality of {municipality}, {province}.",
  "service.finalStep": "Final step",
  "service.partialBadge": "Partial",
  "service.partialNotice":
    "This page shows only the verified details we hold so far. Missing steps, fees, or requirements are not invented — please confirm with the office.",
  "service.partialContribute": "Help complete this page on GitHub",
  "service.notFound": "Service not found",
  "service.notFoundBody": "We could not find this service.",
  "service.translationMissing":
    "Filipino translation is not yet available; showing English copy.",
  "service.officeHoursConfirm":
    "Confirm office hours with the LGU before visiting.",
  "service.faqOpen": "Show answer",
  "service.noSteps": "No verified steps recorded yet.",
  "service.noRequirements": "No verified requirements recorded yet.",
  "service.noFaqs": "No FAQs recorded yet.",
  "service.category": "Category",

  "dataSources.title": "Data Sources & Provenance",
  "dataSources.intro":
    "How civic records on {siteName} are gathered, checked, and published.",
  "dataSources.methodology": "Verification methodology",
  "dataSources.stage.discover": "Discover",
  "dataSources.stage.discoverDesc":
    "Find civic facts from credible public sources.",
  "dataSources.stage.stage": "Stage",
  "dataSources.stage.stageDesc":
    "Draft records with source tier, URL, retrieval date, and excerpt.",
  "dataSources.stage.review": "Human Check",
  "dataSources.stage.reviewDesc":
    "A volunteer reviews the source and record before publishing.",
  "dataSources.stage.publish": "Publish",
  "dataSources.stage.publishDesc":
    "Publish the verified record with inline provenance.",
  "dataSources.ledger": "Provenance ledger",
  "dataSources.total": "Total records",
  "dataSources.verified": "Verified records",
  "dataSources.unverified": "Unverified legacy",
  "dataSources.partial": "Partial records",
  "dataSources.latestRetrieval": "Latest retrieval",
  "dataSources.tiers": "Source tiers",
  "dataSources.datasets": "Datasets",
  "dataSources.dataset": "Dataset",
  "dataSources.records": "Records",
  "dataSources.lastUpdated": "Last retrieved",
  "dataSources.source": "Primary source",
  "dataSources.history": "View history",
  "dataSources.empty": "No records yet.",
  "dataSources.unknownDate": "—",
  "dataSources.tierHint":
    "Legacy records marked unverified await primary-source confirmation.",

  "legal.englishOnlyNotice":
    "This legal text is currently available in English only. A verified Filipino translation is pending.",
  "legal.lastUpdated": "Last updated: {date}",
  "license.code": "Source code: MIT",
  "license.content": "Civic content & data: Public Domain (CC0 1.0)",
  "license.thirdParty":
    "Third-party PDFs and marks retain their owners' rights.",

  "accessibility.workingToward":
    "We are working toward WCAG 2.1 Level AA conformance.",
  "accessibility.feedback": "Found an accessibility barrier? Email {email}.",
  "privacy.noAnalytics": "This site does not use analytics or tracking.",

  "common.openInNewTab": "Opens in a new tab",
  "common.loading": "Loading…",
  "common.retry": "Retry",
  "common.close": "Close",
  "common.external": "External link",
  "common.yes": "Yes",
  "common.no": "No",
  "common.github": "GitHub",
  "common.updated": "Updated",
  "common.source": "Source",
  "common.dataSources": "Data sources",
  "common.lastUpdated": "Last updated",
  "common.notFound": "Page not found",
  "common.notFoundBody": "We could not find the page you requested.",
  "common.backHome": "Back to home",
  "budget.title": "Budget & Public Funds",
  "budget.description":
    "Verified municipal receipts, expenditure, and DPWH infrastructure contracts for {municipality}.",
  "budget.eyebrow": "FY {year} Statement of Receipts and Expenditures",
  "budget.sreTitle": "FY {year} Financial Summary",
  "budget.sreIntro":
    "Figures are from the Bureau of Local Government Finance (BLGF) Statement of Receipts and Expenditures.",
  "budget.metric.totalReceipts": "Total receipts",
  "budget.metric.localReceipts": "Local receipts",
  "budget.metric.externalReceipts": "External receipts",
  "budget.metric.expenditure": "Total expenditure",
  "budget.metric.netOperating": "Net operating result",
  "budget.dpwhTitle": "DPWH Infrastructure Contracts",
  "budget.dpwhNote":
    "The {count} DPWH rows below are national public-works contracts published by the Department of Public Works and Highways. They are separate from the Municipality's FY 2027 appropriations, which are published on the public record portal.",
  "budget.publicRecordLink": "Open the public record portal",
  "budget.dpwhTotalCost": "Total contract cost",

  "statistics.title": "Statistics & Indicators",
  "statistics.description":
    "Population, barangays, poverty estimates, local economy, CMCI pillar scores, and finance data for {municipality}.",
  "statistics.financeTitle": "FY {year} Finance Snapshot",
  "statistics.financeIntro":
    "Municipal receipts and expenditure from the same BLGF collection used on the Budget page.",
  "statistics.populationTitle": "Population & Barangays",
  "statistics.populationMetric": "Population ({year})",
  "statistics.populationMetricNoYear": "Population",
  "statistics.area": "Land area",
  "statistics.incomeClass": "Income class",
  "statistics.barangaysCount": "Barangays",
  "statistics.povertyTitle": "Poverty Estimates",
  "statistics.povertyIntro":
    "Small area estimates published by the Philippine Statistics Authority.",
  "statistics.povertyYear": "Year",
  "statistics.povertyRate": "Poverty rate",
  "statistics.povertySource": "Source",
  "statistics.economyTitle": "Local Economy Profile",
  "statistics.economyIntro":
    "Agriculture and fisheries indicators recorded for the municipality.",
  "statistics.economy.agriLand": "Agricultural land",
  "statistics.economy.rice": "Rice production",
  "statistics.economy.fish": "Fish catch",
  "statistics.economy.km2": "{value} km²",
  "statistics.economy.mt": "{value} MT",
  "statistics.cmciTitle": "CMCI Pillar Scores ({start}–{end})",
  "statistics.cmciIntro":
    "Cities and Municipalities Competitiveness Index pillar scores and ranks.",
  "statistics.cmciPillar": "Pillar",
  "statistics.cmciScore": "2024 score",
  "statistics.cmciRank": "2024 rank",
  "statistics.cmciOverall": "Overall score and rank",
  "statistics.cmciNote": "Note",
  "statistics.chartsTitle": "Charts",
  "statistics.chartsIntro":
    "Interactive charts render when visible; text summaries remain available for assistive technology.",
  "statistics.barangayPopulation": "Barangay population",

  "government.title": "Government Directory",
  "government.description":
    "Municipal officials, offices, and the {count} barangays of {municipality}, {province}.",
  "government.officialsTitle": "Municipal Officials",
  "government.officialsCount": "{count} officials",
  "government.executiveTitle": "Executive Branch",
  "government.legislativeTitle": "Sangguniang Bayan",
  "government.committee": "Committee",
  "government.officesTitle": "Municipal Offices",
  "government.officesIntro":
    "Some offices have dedicated service pages with recorded steps, fees, and requirements.",
  "government.viewService": "View service",
  "government.barangaysTitle": "Barangays",
  "government.barangaysCount": "{count} barangays",
  "government.captain": "Barangay Captain",
  "government.phone": "Phone",
  "government.email": "Email",
  "government.hours": "Hours",

  "legislative.title": "Legislative Records",
  "legislative.description":
    "Verified ordinances and resolutions of the Sangguniang Bayan of {municipality}, with framework guides and source links.",
  "legislative.frameworksTitle": "Framework Guides",
  "legislative.frameworksIntro":
    "Understand the difference between ordinances and resolutions and where certified copies are issued.",
  "legislative.ordinanceFrameworkTitle": "Ordinance Framework",
  "legislative.ordinanceFrameworkDesc":
    "Municipal ordinances enacted by the Sangguniang Bayan are local laws that govern the municipality and its residents.",
  "legislative.resolutionFrameworkTitle": "Resolution Framework",
  "legislative.resolutionFrameworkDesc":
    "Resolutions express the will or opinion of the Sangguniang Bayan on specific matters.",
  "legislative.browseOrdinances": "Browse ordinances",
  "legislative.browseResolutions": "Browse resolutions",
  "legislative.ordinancesTitle": "Ordinances",
  "legislative.resolutionsTitle": "Resolutions",
  "legislative.kind.ordinance": "Ordinance",
  "legislative.kind.resolution": "Resolution",
  "legislative.subject": "Subject",
  "legislative.year": "Year",
  "legislative.status": "Status",
  "legislative.sourceLink": "View published source",
  "legislative.emptyTitle": "No verified records yet",
  "legislative.emptyBody":
    "This list stays empty rather than presenting unverified records as confirmed.",
  "legislative.emptyOrdinances":
    "No verified ordinances have been recorded yet. Certified copies are issued by the Sangguniang Bayan Secretariat.",
  "legislative.emptyResolutions":
    "No verified resolutions are published online yet. Sangguniang Bayan resolutions still exist, but certified copies must be requested from the Secretariat.",
  "legislative.visitSb": "Visit the Sangguniang Bayan",
  "legislative.transparencySeal": "Transparency Seal",
  "legislative.requestFoi": "Request via FOI",
  "legislative.backToLegislative": "Back to legislative records",
  "legislative.ordWhatTitle": "What is an ordinance?",
  "legislative.ordWhatBody":
    "A municipal ordinance is a local law enacted by the Sangguniang Bayan that governs the municipality and its residents. Ordinances may cover taxation, business regulation, public safety, environmental protection, traffic management, and zoning.",
  "legislative.ordWhereTitle": "Where to find enacted ordinances",
  "legislative.ordWhereBody":
    "Certified copies of enacted ordinances are available from the Sangguniang Bayan Secretariat at the {municipality} Municipal Hall during office hours. Requests may be made in person, in writing, or through the national Freedom of Information portal. This portal lists only measures confirmed by a published source and does not reproduce full ordinance text.",
  "legislative.resWhatTitle": "What is a resolution?",
  "legislative.resWhatBody":
    "A resolution is a formal expression of the opinion or will of the Sangguniang Bayan. Unlike an ordinance, a resolution does not have the force and effect of law, but it records the official position of the legislative body on a specific matter.",
  "legislative.resWhereTitle": "Where to find passed resolutions",
  "legislative.resWhereBody":
    "Copies of resolutions are available from the Sangguniang Bayan Secretariat at the {municipality} Municipal Hall during office hours. Requests may be made in person, in writing, or through the national Freedom of Information portal. This portal lists only measures confirmed by a published source.",
  "legislative.frameworkNote":
    "These guides describe the general framework and are not legal advice.",

  "news.title": "News & Updates",
  "news.description":
    "Announcements and community updates recorded for {municipality}.",
  "news.empty": "No news items recorded yet.",
  "news.readFull": "Read full update",
  "news.backToList": "All news",
  "news.summaryOnly": "Only a summary is available for this item.",
  "news.externalSource": "Open the published source",

  "dataSources.description":
    "Read-only provenance ledger for every civic dataset on {siteName}, with source tiers, retrieval dates, methodology, and GitHub history links.",
  "dataSources.dataset.categories": "Service Categories",
  "dataSources.dataset.services": "Municipal Services",
  "dataSources.dataset.finance": "Municipal Finance (SRE)",
  "dataSources.dataset.dpwh": "DPWH Infrastructure Projects",
  "dataSources.dataset.statistics": "Statistics & Indicators",
  "dataSources.dataset.legislative": "Legislative Records",
  "dataSources.dataset.news": "News & Updates",
  "dataSources.dataset.government": "Government Directory",
  "dataSources.dataset.history": "History & Origin",
  "dataSources.methodologyIntro":
    "Every civic record follows four stages before publication.",
  "dataSources.methodologyNote":
    "Records that lack a primary source are labelled unverified legacy and are never presented as confirmed.",
  "dataSources.summaryTitle": "Ledger Summary",
  "dataSources.readOnly":
    "This ledger is generated from the content collections at build time and is read-only.",
  "dataSources.repoLink": "Browse the repository",
  "dataSources.sourcePath": "Source files",
  "dataSources.tierLegend": "Source tier legend",
  "dataSources.tierCount": "{tier}: {count}",

  "faq.title": "Frequently Asked Questions",
  "faq.description":
    "Resident questions about municipal services, permits, payments, offices, and this independent portal.",
  "faq.intro":
    "Answers collected from the verified service catalog and the Municipality's published channels. Confirm urgent or legal matters directly with the LGU.",
  "faq.q1": "What are the office hours of the Municipal Hall?",
  "faq.a1":
    "The Municipal Hall is open {hours}, with a lunch break from {lunch}. It is closed on weekends and national or local holidays.",
  "faq.q2": "How can I contact a specific municipal office?",
  "faq.a2":
    "Visit the Government page on this site for officials, offices, barangays, and service links. For permits or transactions, contact the Municipal Hall using the channels published by the Municipality.",
  "faq.q3": "Can I request services online?",
  "faq.a3":
    "Most services still require an in-person application. Selected business and tax payments can be filed online through the Municipality's Filipizen partner pages, which open on an external site in a new tab.",
  "faq.q4": "How long does it take to get a birth certificate?",
  "faq.a4":
    "For birth certificates registered in {municipality}, the Civil Registrar's Office processes local copies. Check the Birth Certificate service page for the recorded fee, requirements, and processing time.",
  "faq.q5": "Can someone else request my certificate for me?",
  "faq.a5":
    "Yes, with an authorization letter signed by the owner and valid IDs of both the owner and the representative. Requirements can vary by office; see the relevant service page.",
  "faq.q6":
    "What is the difference between PSA and local civil registrar certificates?",
  "faq.a6":
    "Both are certified true copies. PSA certificates are the nationally recognized version often required for passport and visa applications. Local civil registrar certificates are accepted for many local transactions and are often processed faster.",
  "faq.q7": "When should I renew my business permit?",
  "faq.a7":
    "Business permits are renewed annually, preferably in January. The penalty-free renewal deadline is typically January 20 of each year; confirm with the Business Permits and Licensing Office.",
  "faq.q8": "What do I need to start a new business in {municipality}?",
  "faq.a8":
    "Typical requirements include DTI registration for sole proprietors or SEC registration for corporations, Barangay Clearance, Community Tax Certificate (Cedula), a location sketch or map, and a contract of lease if renting. Visit the Business category on the Services page for details.",
  "faq.q9": "What payment methods are accepted?",
  "faq.a9":
    "Cash payments are received at the Municipal Treasurer's Office. Selected taxes and fees can also be paid online through the Municipality's Filipizen partner pages; check each service page.",
  "faq.q10": "How can I pay my real property tax?",
  "faq.a10":
    "Visit the Municipal Treasurer's Office with your Tax Declaration or latest Official Receipt, or use the real property tax online billing page. Property taxes are due quarterly, and annual payment may qualify for discounts; confirm current rules with the Treasurer's Office.",
  "faq.q11": "How do I apply for a Senior Citizen ID?",
  "faq.a11":
    "Go to the Municipal Social Welfare and Development Office with a birth certificate or valid ID showing your age, a 1x1 ID photo, and a barangay residence certificate. The ID is issued free of charge.",
  "faq.q12": "What benefits do senior citizens receive?",
  "faq.a12":
    "Seniors enjoy a 20% discount and VAT exemption on qualifying purchases, priority lanes, and access to special municipal programs and medical assistance.",
  "faq.q13":
    "I found a broken link or error on this website. How do I report it?",
  "faq.a13":
    "Email {email} with the page URL and a short description, or use the GitHub issue links on the Contact page.",
  "faq.q14": "Is this website mobile-friendly?",
  "faq.a14":
    "Yes. {siteName} is a responsive static site for phones, tablets, and desktop computers.",
  "faq.q15": "Who runs {siteName}?",
  "faq.a15":
    "{siteName} is maintained by independent volunteers. It is not an official government website. Source code is MIT-licensed, and compiled civic content and data are Public Domain (CC0 1.0).",
  "faq.stillQuestions": "Still have questions?",
  "faq.browseServices": "Browse services",
  "faq.governmentLink": "Government directory",
  "faq.contactLink": "Contact the volunteers",

  "contact.title": "Contact",
  "contact.description":
    "Municipality-published LGU channels, the independent volunteer project inbox, and GitHub issue links for {siteName}.",
  "contact.lguTitle": "Municipality-published channels",
  "contact.lguIntro":
    "These channels belong to the Municipality of {municipality}, {province}. This independent portal does not operate them and cannot process transactions or approvals.",
  "contact.lguPhone": "Municipal Hall trunkline",
  "contact.lguMobile": "Municipal mobile",
  "contact.lguEmail": "Municipal email",
  "contact.lguAddress": "Municipal Hall address",
  "contact.lguHours": "Office hours",
  "contact.lguLinks": "Official LGU links",
  "contact.officialPortal": "Official LGU website",
  "contact.facebook": "Official Facebook page",
  "contact.contactUs": "LGU contact page",
  "contact.projectTitle": "Independent project inbox",
  "contact.projectIntro":
    "For corrections, missing service information, Filipino translation help, accessibility issues, or website bugs, email the volunteers. This is not an official LGU channel.",
  "contact.projectEmail": "Volunteer inbox",
  "contact.projectEmailNote":
    "We are volunteers, so replies can take a few days.",
  "contact.githubTitle": "GitHub issues and contributions",
  "contact.githubIntro":
    "Public corrections and suggestions can be filed on GitHub. No GitHub account? Email the volunteer inbox instead.",
  "contact.issueDataCorrection": "Report a data correction",
  "contact.issueMissingService": "Request missing service info",
  "contact.issueTranslation": "Contribute a Filipino translation",
  "contact.githubIssues": "Open GitHub issues",
  "contact.transactionsNote":
    "For permits, certificates, and payments, transact with the Municipality through its published channels. This project cannot process transactions.",

  "terms.title": "Terms of Use",
  "terms.description":
    "License terms, disclaimers, and volunteer-run notice for {siteName}.",
  "privacy.title": "Privacy",
  "privacy.description":
    "How {siteName} handles information: no analytics, no tracking, and no accounts.",

  "accessibility.title": "Accessibility",
  "accessibility.description":
    "Our ongoing accessibility effort, known third-party limitations, and how to request alternative access to {siteName}.",
  "accessibility.intro":
    "This statement covers this website only, not the Municipality's own offices, documents, or services.",
  "accessibility.status": "Ongoing effort — not a certification",
  "accessibility.whatWeDoTitle": "What we do",
  "accessibility.whatWeDoBody":
    "We use semantic HTML headings, a skip-to-content link, visible keyboard focus styles, plain static reading pages with selective JavaScript islands, and table headers. We review keyboard and screen-reader behavior as we build new pages.",
  "accessibility.limitationsTitle": "Known third-party limitations",
  "accessibility.limit.pdf":
    "Third-party PDFs and documents linked from official sources may not be tagged or readable by screen readers.",
  "accessibility.limit.map":
    "The embedded OpenStreetMap map on the homepage is provided by a third party and depends on that service's accessibility.",
  "accessibility.limit.external":
    "External websites such as Filipizen, official LGU pages, and GitHub have their own accessibility practices outside our control.",
  "accessibility.alternativeTitle": "Alternative access and feedback",
  "accessibility.alternativeBody":
    "If any content is difficult to use, email {email} with the page URL and what you need. We can provide the information in an alternative format. For official LGU records and transactions, contact the Municipality's published channels directly.",
  "accessibility.officialNote":
    "Volunteers cannot issue certificates or process municipal transactions.",

  "sitemap.description":
    "Every page and real route on {siteName}, grouped for quick navigation.",
  "sitemap.mainTitle": "Main pages",
  "sitemap.categoriesTitle": "Service categories",
  "sitemap.servicesTitle": "All service pages",
  "sitemap.serviceCount": "{count} service pages",

  "notFound.description":
    "The page may have moved, or the link may be outdated. Try one of these starting points.",
  "notFound.browseServices": "Browse services",

  "common.published": "Published",
} as const satisfies Record<string, string>;

export type ChromeKey = keyof typeof enMessages;

const filMessages = {
  "site.skipToContent": "Lumaktaw sa pangunahing nilalaman",
  "site.language": "Wika",
  "site.languageEn": "Ingles",
  "site.languageFil": "Filipino",
  "site.independentNotice":
    "Isang malayang portal na pinapatakbo ng mga boluntaryo para sa {municipality}, {province}. Hindi ito opisyal na website ng pamahalaan.",
  "site.volunteerRun": "Malaya at pinapatakbo ng mga boluntaryo",
  "site.officialSite": "Opisyal na website ng LGU",
  "site.betterGovNetwork": "Bahagi ng BetterGov.ph",
  "theme.toDark": "Lumipat sa madilim na tema",
  "theme.toLight": "Lumipat sa maliwanag na tema",

  "nav.home": "Tahanan",
  "nav.services": "Mga Serbisyo",
  "nav.government": "Pamahalaan",
  "nav.budget": "Badyet",
  "nav.budgetOverview": "Pangkalahatang-tanaw ng badyet",
  "nav.publicRecord": "Pampublikong talaan",
  "nav.statistics": "Estadistika",
  "nav.legislative": "Lehislatibo",
  "nav.news": "Balita",
  "nav.transparency": "Transparensiya",
  "nav.dataSources": "Pinagmulan",
  "nav.contact": "Makipag-ugnayan",
  "nav.faq": "Mga Karaniwang Tanong",
  "nav.sitemap": "Mapa ng Site",
  "nav.menu": "Menu",
  "nav.openMenu": "Buksan ang menu",
  "nav.closeMenu": "Isara ang menu",

  "hotline.emergency": "Emerhensiya: {number}",
  "hotline.redCross": "Red Cross: {number}",
  "hotline.call": "Tumawag sa {number}",
  "hotline.notice":
    "Malayang portal na pinapatakbo ng mga boluntaryo — hindi opisyal na website ng LGU.",

  "footer.about":
    "Isang malayang gabay na pinapatakbo ng mga boluntaryo sa mga pampublikong serbisyo at talaan ng {municipality}, {province}.",
  "footer.codeLicense": "Source code: MIT",
  "footer.contentLicense": "Civic content at data: Public Domain (CC0 1.0)",
  "footer.thirdPartyRights":
    "Ang mga third-party na dokumento at marka ay pinananatili ang karapatan ng kanilang mga may-ari.",
  "footer.volunteerInbox": "Volunteer inbox: {email}",
  "footer.volunteerInboxLabel": "Inbox ng mga boluntaryo",
  "footer.emailLabel": "Email",
  "footer.municipalityAttribution":
    "Ang mga channel ng ugnayan ng LGU ay pag-aari ng Munisipalidad ng {municipality}.",
  "footer.legal": "Legal at privacy",
  "footer.quickLinks": "Mabilisang link",
  "footer.municipalityChannels": "Mga channel ng ugnayan ng Munisipalidad",
  "footer.licenses": "Mga lisensya",
  "footer.dataSources": "Mga pinagmulan ng datos",
  "footer.accessibility": "Accessibility",
  "footer.terms": "Mga Tuntunin",
  "footer.privacy": "Privacy",
  "footer.noAnalytics": "Walang analytics o tracking.",
  "footer.copyright": "{siteName} · {year}",
  "footer.legalSummary":
    "MIT na code · CC0 1.0 na nilalaman · Walang analytics",

  "wiki.read": "Basahin",
  "wiki.edit": "I-edit ang pahinang ito",
  "wiki.history": "Tingnan ang kasaysayan",
  "wiki.report": "Mag-ulat ng isyu",
  "wiki.contribute": "Mag-ambag",
  "wiki.editOnGitHub": "I-edit sa GitHub",
  "wiki.viewHistoryOnGitHub": "Tingnan ang kasaysayan sa GitHub",
  "wiki.reportOnGitHub": "Mag-ulat ng isyu sa GitHub",
  "wiki.sourceFile": "File ng pinagmulan: {path}",

  "civicFact.source": "Pinagmulan",
  "civicFact.sourcePending": "Hinihintay ang pagpapatunay ng pinagmulan",
  "civicFact.retrieved": "Nakuha noong {date}",
  "civicFact.noDate": "Walang naitalang petsa",
  "civicFact.verifySource": "I-verify ang orihinal na pinagmulan",
  "civicFact.contributeToggle": "Magmungkahi ng pagwawasto / Mag-ambag",
  "civicFact.reportIssue": "Mag-ulat ng isyu",
  "civicFact.editSource": "I-edit ang file ng pinagmulan",
  "civicFact.viewHistory": "Tingnan ang kasaysayan",
  "civicFact.copyCitation": "Kopyahin ang pagsipi",
  "civicFact.copied": "Nakopya ang pagsipi",
  "civicFact.copyFailed": "Hindi nakopya ang pagsipi",
  "civicFact.emailFallback": "I-email ang {email}",
  "civicFact.emailFallbackHint":
    "Walang GitHub account? I-email ang mga boluntaryo sa {email}.",
  "civicFact.contributeTranslation": "Mag-ambag ng salin sa Filipino",
  "civicFact.translationMissing":
    "Kulang ang salin sa Filipino — ipinapakita ang tekstong Ingles",
  "civicFact.recordId": "ID ng tala",
  "civicFact.tier.primary-official": "Pangunahing Opisyal",
  "civicFact.tier.official-social": "Opisyal na Social",
  "civicFact.tier.news-civic": "Balita at Sibiko",
  "civicFact.tier.folklore-historical": "Alamat at Kasaysayan",
  "civicFact.tier.unverified-legacy": "Hindi Pa Naipapatunay na Lumang Tala",

  "search.title": "Maghanap ng serbisyo",
  "search.placeholder": "Maghanap ng serbisyo, hal. sertipiko o amilyar",
  "search.ariaLabel": "Maghanap ng serbisyo",
  "search.open": "Maghanap",
  "search.close": "Isara ang paghahanap",
  "search.clear": "I-clear ang paghahanap",
  "search.allCategories": "Lahat ng kategorya",
  "search.categoryFilter": "I-filter ayon sa kategorya",
  "search.results": "{count} resulta",
  "search.resultsFor": "Mga resulta para sa “{query}”",
  "search.noResults": "Walang nahanap na katugmang serbisyo",
  "search.noResultsHint":
    "Subukan ang ibang keyword o tingnan ang direktoryo ng serbisyo.",
  "search.hint": "Pindutin ang / upang maghanap",
  "search.externalLabel": "Magbubukas ng panlabas na site sa bagong tab",
  "search.online": "Online",
  "search.external": "Panlabas",
  "search.viewService": "Tingnan ang serbisyo",
  "search.recent": "Mga kamakailang paghahanap",
  "search.clearRecent": "Burahin",
  "search.popular": "Mga sikat na paghahanap",
  "search.didYouMean": "Ito ba ang ibig mong sabihin?",
  "search.fast": "Mabilis",
  "search.resultsOne": "{count} serbisyo ang nahanap",
  "search.resultsOther": "{count} serbisyo ang nahanap",
  "search.keyNavigate": "Mag-navigate",
  "search.keySelect": "Piliin",
  "search.keyClose": "Isara",

  "dpwh.title": "Mga Proyektong Imprastruktura ng DPWH",
  "dpwh.searchPlaceholder": "I-filter ang mga proyekto...",
  "dpwh.searchLabel": "I-filter ang mga proyekto",
  "dpwh.tab.all": "Lahat",
  "dpwh.tab.roads": "Kalsada at Tulay",
  "dpwh.tab.floodControl": "Kontrol sa Baha",
  "dpwh.tab.buildings": "Mga Gusali",
  "dpwh.tab.water": "Suplay ng Tubig",
  "dpwh.column.project": "Proyekto",
  "dpwh.column.location": "Lokasyon",
  "dpwh.column.contractor": "Kontratista",
  "dpwh.column.cost": "Halaga",
  "dpwh.column.status": "Katayuan",
  "dpwh.column.date": "Petsa",
  "dpwh.status.completed": "Natapos",
  "dpwh.status.ongoing": "Patuloy",
  "dpwh.status.forProcurement": "Para sa Procurement",
  "dpwh.status.unknown": "Hindi available ang katayuan",
  "dpwh.loadMore": "Mag-load pa",
  "dpwh.showAll": "Ipakita lahat",
  "dpwh.showing": "Ipinapakita ang {shown} sa {total}",
  "dpwh.empty": "Walang proyektong tumutugma sa iyong filter.",
  "dpwh.summary": "{count} proyekto",
  "dpwh.notListed": "Hindi nakalista",
  "dpwh.pending": "Nakabinbin",

  "live.title": "Mga live na kondisyon",
  "live.weather": "Panahon",
  "live.currency": "Palitan ng pera",
  "live.live": "Live",
  "live.fetching": "Kinukuha…",
  "live.loading": "Naglo-load…",
  "live.unavailable": "Hindi available",
  "live.retry": "Subukang muli",
  "live.updatedAt": "Na-update {time}",
  "live.observedAt": "Naobserbahan {time}",
  "live.weatherError": "Hindi available ang datos ng panahon sa ngayon.",
  "live.currencyError":
    "Hindi available ang datos ng palitan ng pera sa ngayon.",
  "live.temperature": "{temp}°C",
  "live.rate": "₱{rate} bawat USD",
  "live.fetchedAt": "Nakuha {time}",
  "live.notice":
    "Ang live na datos ay mula sa mga pampublikong API at maaaring maantala o hindi available.",
  "live.offline":
    "Hindi available ang live na datos. Hindi ipinapakita ang mga halaga kapag hindi available.",

  "locator.headerIdle": "Suriin barangay",
  "locator.headerChecking": "Sinusuri…",
  "locator.headerIn": "Brgy. {barangay}, {municipality}",
  "locator.headerOutside": "Labas ng {municipality}",
  "locator.headerDenied": "Tinanggihan",
  "locator.headerUnavailable": "Hindi available",
  "locator.stripPrompt":
    "Suriin kung nasa {municipality} ka at kung saang barangay.",
  "locator.stripPromptShort": "Alamin ang barangay",
  "locator.checkButton": "Suriin ang aking barangay",
  "locator.checkAgain": "Suriin muli",
  "locator.checking": "Sinusuri ang lokasyon…",
  "locator.privacyHint":
    "Gagamitin lamang ang lokasyon ng iyong browser kapag pinindot. Hindi iniimbak ang koordinado.",
  "locator.inMunicipality": "Nasa {municipality} ka — Brgy. {barangay}",
  "locator.outsideMunicipality": "Wala ka sa {municipality} ({location})",
  "locator.outsideCountry":
    "Wala ka sa {municipality} (labas sa nakamapang barangay)",
  "locator.permissionDenied":
    "Tinanggihan ang pahintulot sa lokasyon. Payagan ito sa iyong browser upang masuri.",
  "locator.unsupported":
    "Hindi sinusuportahan ng iyong browser ang pagsusuri ng lokasyon.",
  "locator.unavailable": "Hindi available ang pagsusuri ng lokasyon sa ngayon.",

  "breadcrumb.label": "Breadcrumb",
  "breadcrumb.home": "Tahanan",

  "home.eyebrow": "Malayang gabay sibiko · {municipality}, {province}",
  "home.heroTitle": "Maligayang Pagdating sa {siteName}",
  "home.heroSubtitle":
    "Isang malaya at boluntaryong indeks ng mga serbisyo, talaan, at estadistika ng pamahalaan para sa {municipality}, {province} — hinango mula sa mga pampublikong mapagkukunan sa internet.",
  "home.quickErrands": "Mabilisang transaksyon",
  "home.ledgerEyebrow": "Mga na-verify na pampublikong numero",
  "home.ledgerTitle": "Talaang Sibiko",
  "home.population": "Populasyon",
  "home.fyRevenue": "Kita ng FY {year}",
  "home.dpwhContracts": "Mga Kontrata ng DPWH",
  "home.tenDoorsTitle": "Sampung Pinto na Direktoryo ng Serbisyo",
  "home.tenDoorsIntro":
    "Sampung kategorya ang sumasaklaw sa lahat ng serbisyo ng munisipalidad at online na bayaran.",
  "home.discoverTitle": "Tuklasin ang {municipality}",
  "home.discoverIntro":
    "Mga lugar, pamana, at barangay sa buong {municipality}, {province}.",
  "home.barangaysJumpTitle": "Mga Barangay ng {municipality} ({count})",
  "home.barangaysViewAll": "Buong direktoryo ng mga barangay",
  "home.photoCredit": "Larawan: {credit} ({license})",
  "home.latestUpdates": "Pinakabagong Balita",
  "home.latestUpdatesLink": "Lahat ng balita",
  "home.noUpdates": "Wala pang balita.",
  "home.historyTitle": "Kasaysayan at Pinagmulan",
  "home.locationTitle": "Bisitahin ang Munisipyo",
  "home.locationIntro":
    "Naglilingkod ang Munisipyo sa mga residente sa mga opisyal na oras ng tanggapan ng LGU.",
  "home.mapTitle": "Mapa ng {place}",
  "home.hallAttribution":
    "Tirahan ng Munisipyo · Munisipalidad ng {municipality}, {province}",
  "home.viewOnOsm": "Buksan ang mas malaking mapa",
  "home.loadMap": "I-load ang interaktibong mapa",
  "home.mapPrivacyHint":
    "Maglo-load lamang ang mapa ng OpenStreetMap kapag pinindot.",
  "home.officeHoursLabel": "Oras ng opisina",

  "services.eyebrow": "Direktoryo ng serbisyo ng munisipalidad",
  "services.title": "Mga Serbisyo",
  "services.intro":
    "Tingnan ang lahat ng sampung kategorya o hanapin ang transaksyong kailangan mo.",
  "services.categoryEyebrow": "Kategorya ng serbisyo",
  "services.count": "{count} serbisyo",
  "services.onlineTitle": "Online / Filipizen",
  "services.onlineIntro":
    "Magbayad at mag-file online sa pamamagitan ng mga pahina ng Filipizen ng Munisipalidad. Ang bawat link ay magbubukas ng panlabas na website sa bagong tab.",

  "service.quickStats": "Mabilisang detalye",
  "service.steps": "Mga Hakbang",
  "service.requirements": "Mga Kinakailangan",
  "service.faq": "Mga Karaniwang Tanong",
  "service.office": "Tanggapan",
  "service.location": "Lokasyon",
  "service.hours": "Oras ng opisina",
  "service.fee": "Bayad",
  "service.processingTime": "Tagal ng proseso",
  "service.online": "Online / Filipizen",
  "service.externalLink": "Buksan ang online na serbisyo",
  "service.externalNote": "Magbubukas ng panlabas na website sa bagong tab.",
  "service.related": "Kaugnay na serbisyo",
  "service.backToServices": "Bumalik sa mga serbisyo",
  "service.browseCategory": "Tingnan ang kategorya",
  "service.partialTitle": "Bahagyang impormasyon",
  "service.partialHeading": "Kasalukuyang idinodokumento",
  "service.partialFields": "Mga detalye sa tala",
  "service.trunkline": "Pangunahing linya ng LGU",
  "service.officeAttribution":
    "Ang mga detalye ng ugnayan ay pag-aari ng Munisipalidad ng {municipality}, {province}.",
  "service.finalStep": "Huling hakbang",
  "service.partialBadge": "Bahagya",
  "service.partialNotice":
    "Ang pahinang ito ay mayroon lamang ng mga na-verify na detalye na hawak namin sa ngayon. Hindi ginagawa o hinuhulaan ang mga kulang na hakbang, bayad, o kinakailangan — pakikumpirma sa tanggapan.",
  "service.partialContribute":
    "Tumulong na kumpletuhin ang pahinang ito sa GitHub",
  "service.notFound": "Hindi nahanap ang serbisyo",
  "service.notFoundBody": "Hindi namin makita ang serbisyong ito.",
  "service.translationMissing":
    "Hindi pa available ang salin sa Filipino; ipinapakita ang tekstong Ingles.",
  "service.officeHoursConfirm":
    "Kumpirmahin ang oras ng opisina sa LGU bago pumunta.",
  "service.faqOpen": "Ipakita ang sagot",
  "service.noSteps": "Wala pang na-verify na hakbang na naitala.",
  "service.noRequirements": "Wala pang na-verify na kinakailangan na naitala.",
  "service.noFaqs": "Wala pang naitalang FAQ.",
  "service.category": "Kategorya",

  "dataSources.title": "Mga Pinagmulan ng Datos at Provenance",
  "dataSources.intro":
    "Paano kinokolekta, sinusuri, at inilalathala ang mga talaang sibiko sa {siteName}.",
  "dataSources.methodology": "Paraan ng pag-verify",
  "dataSources.stage.discover": "Tuklasin",
  "dataSources.stage.discoverDesc":
    "Maghanap ng mga katotohanang sibiko mula sa mga kredibleng pampublikong pinagmulan.",
  "dataSources.stage.stage": "Ihanda",
  "dataSources.stage.stageDesc":
    "Ihanda ang mga tala na may tier ng pinagmulan, URL, petsa ng pagkuha, at excerpt.",
  "dataSources.stage.review": "Pagsusuri ng Tao",
  "dataSources.stage.reviewDesc":
    "Sinusuri ng boluntaryo ang pinagmulan at tala bago ilathala.",
  "dataSources.stage.publish": "Ilathala",
  "dataSources.stage.publishDesc":
    "Ilathala ang na-verify na tala kasama ang inline na provenance.",
  "dataSources.ledger": "Talaan ng provenance",
  "dataSources.total": "Kabuuang tala",
  "dataSources.verified": "Na-verify na tala",
  "dataSources.unverified": "Hindi pa na-verify na lumang tala",
  "dataSources.partial": "Bahagyang tala",
  "dataSources.latestRetrieval": "Pinakabagong pagkuha",
  "dataSources.tiers": "Mga tier ng pinagmulan",
  "dataSources.datasets": "Mga dataset",
  "dataSources.dataset": "Dataset",
  "dataSources.records": "Mga tala",
  "dataSources.lastUpdated": "Huling nakuha",
  "dataSources.source": "Pangunahing pinagmulan",
  "dataSources.history": "Tingnan ang kasaysayan",
  "dataSources.empty": "Wala pang tala.",
  "dataSources.unknownDate": "—",
  "dataSources.tierHint":
    "Ang mga lumang tala na minarkahang hindi pa na-verify ay hinihintay ang kumpirmasyon mula sa pangunahing pinagmulan.",

  "legal.englishOnlyNotice":
    "Ang legal na tekstong ito ay available lamang sa Ingles sa ngayon. Hinihintay pa ang na-verify na salin sa Filipino.",
  "legal.lastUpdated": "Huling na-update: {date}",
  "license.code": "Source code: MIT",
  "license.content": "Civic content at data: Public Domain (CC0 1.0)",
  "license.thirdParty":
    "Ang mga third-party na PDF at marka ay pinananatili ang karapatan ng kanilang mga may-ari.",

  "accessibility.workingToward":
    "Nagsisikap kaming maabot ang WCAG 2.1 Level AA.",
  "accessibility.feedback":
    "May naranasang hadlang sa accessibility? Mag-email sa {email}.",
  "privacy.noAnalytics":
    "Hindi gumagamit ng analytics o tracking ang site na ito.",

  "common.openInNewTab": "Magbubukas sa bagong tab",
  "common.loading": "Naglo-load…",
  "common.retry": "Subukang muli",
  "common.close": "Isara",
  "common.external": "Panlabas na link",
  "common.yes": "Oo",
  "common.no": "Hindi",
  "common.github": "GitHub",
  "common.updated": "Na-update",
  "common.source": "Pinagmulan",
  "common.dataSources": "Mga Pinagmulan ng Datos",
  "common.lastUpdated": "Huling na-update",
  "common.notFound": "Hindi nahanap ang pahina",
  "common.notFoundBody": "Hindi namin makita ang pahinang hinahanap mo.",
  "common.backHome": "Bumalik sa tahanan",
  "budget.title": "Badyet at Pampublikong Pondo",
  "budget.description":
    "Mga na-verify na kita, gastos, at kontrata ng imprastruktura ng DPWH para sa {municipality}.",
  "budget.eyebrow": "Pahayag ng mga Kinaita at Ginugol sa FY {year}",
  "budget.sreTitle": "Buod ng Pananalapi sa FY {year}",
  "budget.sreIntro":
    "Mula sa Bureau of Local Government Finance (BLGF) Statement of Receipts and Expenditures ang mga numerong ito.",
  "budget.metric.totalReceipts": "Kabuuang kita",
  "budget.metric.localReceipts": "Lokal na kita",
  "budget.metric.externalReceipts": "Panlabas na kita",
  "budget.metric.expenditure": "Kabuuang gastos",
  "budget.metric.netOperating": "Netong resulta ng operasyon",
  "budget.dpwhTitle": "Mga Kontrata ng Imprastruktura ng DPWH",
  "budget.dpwhNote":
    "Ang {count} hanay ng DPWH sa ibaba ay mga pambansang kontrata sa pampublikong gawa na inilathala ng Department of Public Works and Highways. Hiwalay ang mga ito sa FY 2027 appropriations ng Munisipalidad, na inilathala sa portal ng pampublikong talaan.",
  "budget.publicRecordLink": "Buksan ang portal ng pampublikong talaan",
  "budget.dpwhTotalCost": "Kabuuang halaga ng kontrata",

  "statistics.title": "Estadistika at Mga Tagapagpahiwatig",
  "statistics.description":
    "Populasyon, mga barangay, tantyang kahirapan, lokal na ekonomiya, puntos ng CMCI pillar, at datos ng pananalapi para sa {municipality}.",
  "statistics.financeTitle": "Mabilisang Tingin sa Pananalapi ng FY {year}",
  "statistics.financeIntro":
    "Mga kita at gastos ng Munisipalidad mula sa parehong koleksyon ng BLGF na ginagamit sa pahina ng Badyet.",
  "statistics.populationTitle": "Populasyon at mga Barangay",
  "statistics.populationMetric": "Populasyon ({year})",
  "statistics.populationMetricNoYear": "Populasyon",
  "statistics.area": "Lawak ng lupa",
  "statistics.incomeClass": "Uri ng kita",
  "statistics.barangaysCount": "Mga barangay",
  "statistics.povertyTitle": "Mga Tantyang Kahirapan",
  "statistics.povertyIntro":
    "Mga small area estimate na inilathala ng Philippine Statistics Authority.",
  "statistics.povertyYear": "Taon",
  "statistics.povertyRate": "Antas ng kahirapan",
  "statistics.povertySource": "Pinagmulan",
  "statistics.economyTitle": "Profil ng Lokal na Ekonomiya",
  "statistics.economyIntro":
    "Mga tagapagpahiwatig ng agrikultura at pangisdaan na naitala para sa munisipalidad.",
  "statistics.economy.agriLand": "Agrikultural na lupa",
  "statistics.economy.rice": "Produksyon ng palay",
  "statistics.economy.fish": "Huli ng isda",
  "statistics.economy.km2": "{value} km²",
  "statistics.economy.mt": "{value} MT",
  "statistics.cmciTitle": "Mga Puntos ng CMCI Pillar ({start}–{end})",
  "statistics.cmciIntro":
    "Mga puntos at ranggo ng Cities and Municipalities Competitiveness Index.",
  "statistics.cmciPillar": "Pillar",
  "statistics.cmciScore": "Puntos sa 2024",
  "statistics.cmciRank": "Ranggo sa 2024",
  "statistics.cmciOverall": "Kabuuang puntos at ranggo",
  "statistics.cmciNote": "Paalala",
  "statistics.chartsTitle": "Mga Tsart",
  "statistics.chartsIntro":
    "Lumalabas ang mga interactive na tsart kapag nakikita; nananatiling available ang buod ng teksto para sa assistive technology.",
  "statistics.barangayPopulation": "Populasyon ng barangay",

  "government.title": "Direktoryo ng Pamahalaan",
  "government.description":
    "Mga opisyal, tanggapan, at {count} barangay ng {municipality}, {province}.",
  "government.officialsTitle": "Mga Opisyal ng Munisipyo",
  "government.officialsCount": "{count} opisyal",
  "government.executiveTitle": "Sangay na Ehekutibo",
  "government.legislativeTitle": "Sangguniang Bayan",
  "government.committee": "Komite",
  "government.officesTitle": "Mga Tanggapan ng Munisipyo",
  "government.officesIntro":
    "Ang ilang tanggapan ay may nakatalang pahina ng serbisyo na may mga hakbang, bayad, at kinakailangan.",
  "government.viewService": "Tingnan ang serbisyo",
  "government.barangaysTitle": "Mga Barangay",
  "government.barangaysCount": "{count} barangay",
  "government.captain": "Punong Barangay",
  "government.phone": "Telepono",
  "government.email": "Email",
  "government.hours": "Oras",

  "legislative.title": "Mga Talaang Lehislatibo",
  "legislative.description":
    "Mga na-verify na ordinansa at resolusyon ng Sangguniang Bayan ng {municipality}, kasama ang mga gabay sa balangkas at link ng pinagmulan.",
  "legislative.frameworksTitle": "Mga Gabay sa Balangkas",
  "legislative.frameworksIntro":
    "Alamin ang pagkakaiba ng ordinansa at resolusyon at kung saan inilalabas ang mga sertipikadong kopya.",
  "legislative.ordinanceFrameworkTitle": "Balangkas ng Ordinansa",
  "legislative.ordinanceFrameworkDesc":
    "Ang mga ordinansang munisipal na pinagtibay ng Sangguniang Bayan ay mga lokal na batas na namamahala sa bayan at mga mamamayan nito.",
  "legislative.resolutionFrameworkTitle": "Balangkas ng Resolusyon",
  "legislative.resolutionFrameworkDesc":
    "Ang mga resolusyon ay nagpapahayag ng kalooban o opinyon ng Sangguniang Bayan sa mga tiyak na usapin.",
  "legislative.browseOrdinances": "Tingnan ang mga ordinansa",
  "legislative.browseResolutions": "Tingnan ang mga resolusyon",
  "legislative.ordinancesTitle": "Mga Ordinansa",
  "legislative.resolutionsTitle": "Mga Resolusyon",
  "legislative.kind.ordinance": "Ordinansa",
  "legislative.kind.resolution": "Resolusyon",
  "legislative.subject": "Paksa",
  "legislative.year": "Taon",
  "legislative.status": "Katayuan",
  "legislative.sourceLink": "Tingnan ang inilathalang pinagmulan",
  "legislative.emptyTitle": "Wala pang na-verify na tala",
  "legislative.emptyBody":
    "Nananatiling walang laman ang listahang ito kaysa ipakita ang mga hindi pa na-verify na tala bilang kumpirmado.",
  "legislative.emptyOrdinances":
    "Wala pang naitalang na-verify na ordinansa. Ang mga sertipikadong kopya ay inilalabas ng Secretariat ng Sangguniang Bayan.",
  "legislative.emptyResolutions":
    "Wala pang na-verify na resolusyon na nakalathala online. May mga resolusyon pa rin ang Sangguniang Bayan, ngunit kailangang humiling ng sertipikadong kopya sa Secretariat.",
  "legislative.visitSb": "Bisitahin ang Sangguniang Bayan",
  "legislative.transparencySeal": "Transparency Seal",
  "legislative.requestFoi": "Humiling sa pamamagitan ng FOI",
  "legislative.backToLegislative": "Bumalik sa mga talaang lehislatibo",
  "legislative.ordWhatTitle": "Ano ang ordinansa?",
  "legislative.ordWhatBody":
    "Ang ordinansang munisipal ay lokal na batas na pinagtitibay ng Sangguniang Bayan na namamahala sa bayan at mga mamamayan nito. Maaaring saklawin ng mga ordinansa ang pagbubuwis, regulasyon sa negosyo, kaligtasan ng publiko, pangangalaga sa kalikasan, pamamahala ng trapiko, at zoning.",
  "legislative.ordWhereTitle": "Saan mahahanap ang mga naipatibay na ordinansa",
  "legislative.ordWhereBody":
    "Ang mga sertipikadong kopya ng mga naipatibay na ordinansa ay makukuha sa Secretariat ng Sangguniang Bayan sa {municipality} Municipal Hall sa oras ng trabaho. Maaaring humiling nang personal, nakasulat, o sa pamamagitan ng pambansang portal ng Freedom of Information. Mga hakbang na nakumpirma ng nailathalang pinagmulan lamang ang nakalista sa portal na ito at hindi nito kinokopya ang buong teksto ng ordinansa.",
  "legislative.resWhatTitle": "Ano ang resolusyon?",
  "legislative.resWhatBody":
    "Ang resolusyon ay pormal na pagpapahayag ng opinyon o kalooban ng Sangguniang Bayan. Hindi tulad ng ordinansa, walang lakas at bisa ng batas ang resolusyon, ngunit nakatala rito ang opisyal na paninindigan ng sangay lehislatibo sa isang tiyak na usapin.",
  "legislative.resWhereTitle": "Saan mahahanap ang mga naipasang resolusyon",
  "legislative.resWhereBody":
    "Ang mga kopya ng resolusyon ay makukuha sa Secretariat ng Sangguniang Bayan sa {municipality} Municipal Hall sa oras ng trabaho. Maaaring humiling nang personal, nakasulat, o sa pamamagitan ng pambansang portal ng Freedom of Information. Mga hakbang na nakumpirma ng nailathalang pinagmulan lamang ang nakalista sa portal na ito.",
  "legislative.frameworkNote":
    "Inilalarawan ng mga gabay na ito ang pangkalahatang balangkas at hindi legal na payo.",

  "news.title": "Balita at Mga Update",
  "news.description":
    "Mga anunsyo at update sa komunidad na naitala para sa {municipality}.",
  "news.empty": "Wala pang naitalang balita.",
  "news.readFull": "Basahin ang buong balita",
  "news.backToList": "Lahat ng balita",
  "news.summaryOnly": "Buod lamang ang available para sa item na ito.",
  "news.externalSource": "Buksan ang inilathalang pinagmulan",

  "dataSources.description":
    "Read-only na talaan ng provenance para sa bawat dataset na sibiko sa {siteName}, kasama ang mga tier ng pinagmulan, petsa ng pagkuha, paraan, at link ng kasaysayan sa GitHub.",
  "dataSources.dataset.categories": "Mga Kategorya ng Serbisyo",
  "dataSources.dataset.services": "Mga Serbisyong Munisipal",
  "dataSources.dataset.finance": "Pananalapi ng Munisipyo (SRE)",
  "dataSources.dataset.dpwh": "Mga Proyektong Imprastruktura ng DPWH",
  "dataSources.dataset.statistics": "Estadistika at mga Tagapagpahiwatig",
  "dataSources.dataset.legislative": "Mga Talaang Lehislatibo",
  "dataSources.dataset.news": "Balita at Mga Update",
  "dataSources.dataset.government": "Direktoryo ng Pamahalaan",
  "dataSources.dataset.history": "Kasaysayan at Pinagmulan",
  "dataSources.methodologyIntro":
    "Bawat talaang sibiko ay dumadaan sa apat na yugto bago ilathala.",
  "dataSources.methodologyNote":
    "Ang mga tala na walang pangunahing pinagmulan ay minarkahang hindi pa na-verify na lumang tala at hindi kailanman ipinapakita bilang kumpirmado.",
  "dataSources.summaryTitle": "Buod ng Talaan",
  "dataSources.readOnly":
    "Ginagawa ang talaang ito mula sa mga content collection sa oras ng build at read-only ito.",
  "dataSources.repoLink": "Tingnan ang repository",
  "dataSources.sourcePath": "Mga file ng pinagmulan",
  "dataSources.tierLegend": "Gabay sa tier ng pinagmulan",
  "dataSources.tierCount": "{tier}: {count}",

  "faq.title": "Mga Karaniwang Tanong",
  "faq.description":
    "Mga tanong ng mga residente tungkol sa mga serbisyong munisipal, permit, bayad, tanggapan, at sa malayang portal na ito.",
  "faq.intro":
    "Mga sagot mula sa na-verify na katalogo ng serbisyo at sa mga nailathalang channel ng Munisipalidad. Kumpirmahin nang direkta sa LGU ang apurahan o legal na usapin.",
  "faq.q1": "Ano ang oras ng opisina ng Munisipyo?",
  "faq.a1":
    "Bukas ang Munisipyo {hours}, na may tanghalian mula {lunch}. Sarado ito tuwing Sabado, Linggo, at pambansa o lokal na holiday.",
  "faq.q2": "Paano ako makikipag-ugnayan sa isang partikular na opisina?",
  "faq.a2":
    "Bisitahin ang pahina ng Pamahalaan sa site na ito para sa mga opisyal, tanggapan, barangay, at link ng serbisyo. Para sa permit o transaksyon, makipag-ugnayan sa Munisipyo gamit ang mga channel na inilalathala ng Munisipalidad.",
  "faq.q3": "Maaari bang kumuha ng serbisyo online?",
  "faq.a3":
    "Kailangan pa rin ng personal na aplikasyon sa karamihan ng serbisyo. Ang ilang bayad sa negosyo at buwis ay maaaring i-file online sa pamamagitan ng mga pahina ng Filipizen ng Munisipalidad, na nagbubukas sa panlabas na site sa bagong tab.",
  "faq.q4": "Gaano katagal bago makuha ang sertipiko ng kapanganakan?",
  "faq.a4":
    "Para sa mga sertipiko ng kapanganakan na nakarehistro sa {municipality}, pinoproseso ng Opisina ng Civil Registrar ang mga lokal na kopya. Tingnan ang pahina ng serbisyo ng Sertipiko ng Kapanganakan para sa naitalang bayad, kinakailangan, at tagal ng proseso.",
  "faq.q5": "Maaari bang kumuha ng aking sertipiko ang ibang tao para sa akin?",
  "faq.a5":
    "Oo, sa pamamagitan ng liham ng pahintulot na nilagdaan ng may-ari at valid ID ng may-ari at ng kinatawan. Maaaring mag-iba ang kinakailangan ayon sa tanggapan; tingnan ang kaugnay na pahina ng serbisyo.",
  "faq.q6":
    "Ano ang pagkakaiba ng sertipiko mula sa PSA at sa lokal na civil registrar?",
  "faq.a6":
    "Pareho silang certified true copy. Ang sertipiko ng PSA ang kinikilala sa buong bansa at kadalasang kailangan para sa passport at visa. Ang sertipiko mula sa lokal na civil registrar ay tinatanggap sa maraming lokal na transaksyon at kadalasang mas mabilis ma-proseso.",
  "faq.q7": "Kailan ko dapat i-renew ang aking permit sa negosyo?",
  "faq.a7":
    "Taun-taon ang pag-renew ng permit sa negosyo, mas mabuti sa Enero. Ang huling araw ng walang multang renewal ay karaniwang ika-20 ng Enero bawat taon; kumpirmahin sa Opisina ng Business Permits and Licensing.",
  "faq.q8": "Ano ang kailangan para magsimula ng negosyo sa {municipality}?",
  "faq.a8":
    "Kabilang sa karaniwang kinakailangan ang rehistro sa DTI para sa sole proprietorship o SEC para sa korporasyon, Barangay Clearance, Community Tax Certificate (Cedula), sketch o mapa ng lokasyon, at kontrata ng pag-upa kung nagrerenta. Tingnan ang kategoryang Negosyo sa pahina ng Mga Serbisyo.",
  "faq.q9": "Anong mga paraan ng pagbabayad ang tinatanggap?",
  "faq.a9":
    "Tumatanggap ng bayad na cash sa Opisina ng Ingat-Yaman ng Munisipyo. Ang ilang buwis at bayad ay maaari ring bayaran online sa pamamagitan ng mga pahina ng Filipizen ng Munisipalidad; tingnan ang bawat pahina ng serbisyo.",
  "faq.q10": "Paano ako magbabayad ng buwis sa ari-arian?",
  "faq.a10":
    "Pumunta sa Opisina ng Ingat-Yaman ng Munisipyo dala ang Tax Declaration o pinakabagong Official Receipt, o gamitin ang online billing page ng buwis sa ari-arian. Kada quarter ang pagbabayad ng buwis sa ari-arian, at maaaring makakuha ng diskwento sa taunang bayad; kumpirmahin ang kasalukuyang patakaran sa Opisina ng Ingat-Yaman.",
  "faq.q11": "Paano ako mag-aplay para sa Senior Citizen ID?",
  "faq.a11":
    "Pumunta sa Municipal Social Welfare and Development Office dala ang sertipiko ng kapanganakan o valid ID na nagpapakita ng edad, 1x1 na litrato para sa ID, at barangay residence certificate. Libre ang pag-isyu ng ID.",
  "faq.q12": "Anong mga benepisyo ang natatanggap ng senior citizen?",
  "faq.a12":
    "May 20% diskwento at exemption sa VAT ang mga senior sa mga kuwalipikadong pagbili, priority lanes, at access sa mga espesyal na programa ng munisipalidad at tulong medikal.",
  "faq.q13":
    "May nakita akong sirang link o error sa website na ito. Paano ko ito iuulat?",
  "faq.a13":
    "Mag-email sa {email} kasama ang URL ng pahina at maikling paglalarawan, o gamitin ang mga link ng isyu sa GitHub sa pahina ng Makipag-ugnayan.",
  "faq.q14": "Mobile-friendly ba ang website na ito?",
  "faq.a14":
    "Oo. Ang {siteName} ay isang responsive na static site para sa mga telepono, tablet, at desktop computer.",
  "faq.q15": "Sino ang nagpapatakbo ng {siteName}?",
  "faq.a15":
    "Pinapatakbo ng mga malayang boluntaryo ang {siteName}. Hindi ito opisyal na website ng pamahalaan. Ang source code ay may lisensyang MIT, at ang compiled na nilalamang sibiko at datos ay Public Domain (CC0 1.0).",
  "faq.stillQuestions": "May iba pa bang tanong?",
  "faq.browseServices": "Tingnan ang mga serbisyo",
  "faq.governmentLink": "Direktoryo ng pamahalaan",
  "faq.contactLink": "Makipag-ugnayan sa mga boluntaryo",

  "contact.title": "Makipag-ugnayan",
  "contact.description":
    "Mga channel ng LGU na inilathala ng Munisipalidad, inbox ng malayang proyektong boluntaryo, at mga link ng isyu sa GitHub para sa {siteName}.",
  "contact.lguTitle": "Mga channel na inilathala ng Munisipalidad",
  "contact.lguIntro":
    "Pag-aari ng Munisipalidad ng {municipality}, {province} ang mga channel na ito. Hindi pinapatakbo ng malayang portal na ito ang mga ito at hindi ito makakapagproseso ng transaksyon o aprubasyon.",
  "contact.lguPhone": "Pangunahing linya ng Munisipyo",
  "contact.lguMobile": "Mobile ng Munisipyo",
  "contact.lguEmail": "Email ng Munisipyo",
  "contact.lguAddress": "Tirahan ng Munisipyo",
  "contact.lguHours": "Oras ng opisina",
  "contact.lguLinks": "Mga opisyal na link ng LGU",
  "contact.officialPortal": "Opisyal na website ng LGU",
  "contact.facebook": "Opisyal na pahina sa Facebook",
  "contact.contactUs": "Pahina ng ugnayan ng LGU",
  "contact.projectTitle": "Inbox ng malayang proyekto",
  "contact.projectIntro":
    "Para sa mga pagwawasto, kulang na impormasyon sa serbisyo, tulong sa salin sa Filipino, isyu sa accessibility, o bug sa website, mag-email sa mga boluntaryo. Hindi ito opisyal na channel ng LGU.",
  "contact.projectEmail": "Volunteer inbox",
  "contact.projectEmailNote":
    "Mga boluntaryo kami, kaya maaaring tumagal ng ilang araw ang tugon.",
  "contact.githubTitle": "Mga isyu at ambag sa GitHub",
  "contact.githubIntro":
    "Maaaring i-file sa GitHub ang mga pampublikong pagwawasto at suhestiyon. Walang GitHub account? Mag-email na lang sa volunteer inbox.",
  "contact.issueDataCorrection": "Mag-ulat ng pagwawasto sa datos",
  "contact.issueMissingService":
    "Humiling ng kulang na impormasyon sa serbisyo",
  "contact.issueTranslation": "Mag-ambag ng salin sa Filipino",
  "contact.githubIssues": "Buksan ang mga isyu sa GitHub",
  "contact.transactionsNote":
    "Para sa permit, sertipiko, at bayad, makipag-transaksyon sa Munisipalidad sa pamamagitan ng mga nailathalang channel nito. Hindi makakapagproseso ng transaksyon ang proyektong ito.",

  "terms.title": "Mga Tuntunin ng Paggamit",
  "terms.description":
    "Mga tuntunin sa lisensya, pagtanggi sa pananagutan, at paalala sa boluntaryong pagpapatakbo para sa {siteName}.",
  "privacy.title": "Privacy",
  "privacy.description":
    "Paano pinangangasiwaan ng {siteName} ang impormasyon: walang analytics, walang tracking, at walang account.",

  "accessibility.title": "Accessibility",
  "accessibility.description":
    "Ang aming patuloy na pagsisikap sa accessibility, mga alam na limitasyon ng third-party, at kung paano humiling ng alternatibong access sa {siteName}.",
  "accessibility.intro":
    "Saklaw ng pahayag na ito ang website na ito lamang, hindi ang mga tanggapan, dokumento, o serbisyo ng Munisipalidad.",
  "accessibility.status": "Patuloy na gawain — hindi sertipikasyon",
  "accessibility.whatWeDoTitle": "Ang ginagawa namin",
  "accessibility.whatWeDoBody":
    "Gumagamit kami ng semantic na HTML heading, skip-to-content na link, makikitang keyboard focus styles, simpleng static na pahina sa pagbabasa na may piling JavaScript islands, at table headers. Sinusuri namin ang keyboard at screen-reader na kilos kapag gumagawa ng bagong pahina.",
  "accessibility.limitationsTitle": "Mga alam na limitasyon ng third-party",
  "accessibility.limit.pdf":
    "Ang mga PDF at dokumentong third-party na naka-link mula sa opisyal na pinagmulan ay maaaring hindi naka-tag o mabasa ng screen reader.",
  "accessibility.limit.map":
    "Ang naka-embed na OpenStreetMap na mapa sa homepage ay mula sa third-party at nakadepende sa accessibility ng serbisyong iyon.",
  "accessibility.limit.external":
    "Ang mga panlabas na website tulad ng Filipizen, opisyal na pahina ng LGU, at GitHub ay may sariling paraan sa accessibility na wala sa aming kontrol.",
  "accessibility.alternativeTitle": "Alternatibong access at feedback",
  "accessibility.alternativeBody":
    "Kung mahirap gamitin ang anumang nilalaman, mag-email sa {email} kasama ang URL ng pahina at ang kailangan mo. Maaari naming ibigay ang impormasyon sa alternatibong format. Para sa opisyal na talaan at transaksyon ng LGU, makipag-ugnayan nang direkta sa mga nailathalang channel ng Munisipalidad.",
  "accessibility.officialNote":
    "Hindi makakapag-isyu ng sertipiko o magproseso ng transaksyong munisipal ang mga boluntaryo.",

  "sitemap.description":
    "Bawat pahina at totoong ruta sa {siteName}, pinangkat para sa mabilis na pag-navigate.",
  "sitemap.mainTitle": "Mga pangunahing pahina",
  "sitemap.categoriesTitle": "Mga kategorya ng serbisyo",
  "sitemap.servicesTitle": "Lahat ng pahina ng serbisyo",
  "sitemap.serviceCount": "{count} pahina ng serbisyo",

  "notFound.description":
    "Maaaring nailipat ang pahina, o luma na ang link. Subukan ang isa sa mga panimulang ito.",
  "notFound.browseServices": "Tingnan ang mga serbisyo",

  "common.published": "Nailathala",
} satisfies Record<ChromeKey, string>;

export const CHROME_MESSAGES: Record<Lang, Record<string, string>> = {
  en: enMessages,
  fil: filMessages,
};

export function tChrome(
  lang: Lang,
  key: string,
  params?: ChromeParams,
): string {
  const template =
    CHROME_MESSAGES[lang]?.[key] ?? CHROME_MESSAGES.en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}
