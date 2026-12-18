export interface ClientHubFaqItem {
  id: string;
  sort_order: number;
  category: string;
  question: string;
  summary: string;
  video_url: string;
  duration_label: string;
  is_quick_answer?: boolean;
  enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ClientHubVideoItem {
  id: string;
  sort_order: number;
  title: string;
  status: string;
  coverage: string;
  video_url: string;
  duration_label: string;
  enabled: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ClientHubResourceSettings {
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  welcomeEyebrow: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  welcomeParagraphs: string[];
  welcomeClosing: string;
  quickAnswersTitle: string;
  quickAnswersSubtitle: string;
  journeyTitle: string;
  journeySubtitle: string;
  journeyImageUrl: string;
  journeyImageAlt: string;
  journeySteps: string[];
  videosTitle: string;
  videosSubtitle: string;
  faqsTitle: string;
  faqsSubtitle: string;
  supportEyebrow: string;
  supportTitle: string;
  supportDescription: string;
  supportButtonText: string;
  supportButtonUrl: string;
}

export const DEFAULT_RESOURCE_SETTINGS: ClientHubResourceSettings = {
  heroEyebrow: "SMG Client Hub Resource Center",
  heroTitle: "Client Hub Resources",
  heroDescription:
    "Your tax experience, simplified. Step-by-step video tutorials, quick answers, and 63 frequently asked questions to help you navigate your SMG Client Hub portal.",
  welcomeEyebrow: "Welcome to the SMG Client Hub Resource Center",
  welcomeTitle: "Your tax experience, simplified.",
  welcomeSubtitle:
    "Everything you need to navigate your tax engagement with confidence.",
  welcomeParagraphs: [
    "The SMG Client Hub is designed to make working with our team easier, more convenient and more secure. From uploading tax documents and completing questionnaires to reviewing and electronically signing your tax return, the Client Hub helps you manage your tax engagement in one convenient location.",
    "Our Resource Center provides step-by-step video tutorials, frequently asked questions and helpful guidance to support you throughout the process. Whether you are accessing your Client Hub for the first time or returning to complete your tax information, we are here to help you every step of the way.",
  ],
  welcomeClosing:
    "Less paperwork. Greater convenience. A more connected client experience.",
  quickAnswersTitle: "Quick Answers",
  quickAnswersSubtitle:
    "Jump straight to the most common questions about signing in, verification codes, uploading documents, signing, and checking your return status.",
  journeyTitle: "Tax Engagement Journey",
  journeySubtitle:
    "From your initial invitation to final filing — here is how your tax engagement moves through the SMG Client Hub.",
  journeyImageUrl: "",
  journeyImageAlt: "SMG Client Hub Tax Engagement Journey from invitation to filing",
  journeySteps: [
    "Receive invitation and sign in",
    "Sign engagement letter",
    "Complete questionnaire",
    "Upload tax documents",
    "Select Info Collection Complete",
    "SMG prepares and reviews; additional information may be requested",
    "Review completed return",
    "Sign e-file authorization",
    "SMG proceeds with filing once applicable requirements are met",
  ],
  videosTitle: "Video Tutorials",
  videosSubtitle:
    "Short 1–3 minute walkthroughs covering every step of your Client Hub experience.",
  faqsTitle: "Frequently Asked Questions",
  faqsSubtitle:
    "Browse all 63 questions across 9 categories, or search by keyword to find what you need.",
  supportEyebrow: "Still Need Assistance?",
  supportTitle: "Contact your SMG office for personalized support.",
  supportDescription:
    "If you have a question that isn't covered here or need help updating your registered email address, our team is ready to assist.",
  supportButtonText: "Contact SMG Support",
  supportButtonUrl: "/contact",
};

export const DEFAULT_CLIENT_HUB_FAQS: ClientHubFaqItem[] = [
  // 01 / Getting started & access (6)
  {
    id: "faq-01-01",
    sort_order: 1,
    category: "01 / Getting started & access",
    question: "What is the SMG Client Hub?",
    summary:
      "Your secure online platform for providing tax information, uploading documents, completing questionnaires, signing documents and accessing available tax returns.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-01-02",
    sort_order: 2,
    category: "01 / Getting started & access",
    question: "How do I access my Client Hub for the first time?",
    summary:
      "Look for your SMG ABA invitation email, follow the link and sign in using the email address we have on file for you.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-01-03",
    sort_order: 3,
    category: "01 / Getting started & access",
    question: "Do I need to create an account or password?",
    summary:
      "No Hub password is required. A one-time verification code is sent to your registered email address when you sign in.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-01-04",
    sort_order: 4,
    category: "01 / Getting started & access",
    question: "What if I never received my invitation?",
    summary:
      "Check your spam and junk folders. If you cannot locate the invitation, contact our team.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-01-05",
    sort_order: 5,
    category: "01 / Getting started & access",
    question: "Can I access the Hub from my phone or tablet?",
    summary:
      "Yes. You can use a mobile device, including taking photos of tax documents for upload.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-01-06",
    sort_order: 6,
    category: "01 / Getting started & access",
    question: "Do I need to download an app?",
    summary: "No. The Hub is accessible through your web browser.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 02 / Account security & troubleshooting (6)
  {
    id: "faq-02-01",
    sort_order: 7,
    category: "02 / Account security & troubleshooting",
    question: "What if I am not receiving my verification code?",
    summary:
      "Confirm your registered email address, check spam and junk folders and request a new code if necessary.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-02-02",
    sort_order: 8,
    category: "02 / Account security & troubleshooting",
    question: "What if my email address has changed?",
    summary:
      "Contact SMG so we can verify your information and assist with updating your access.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-02-03",
    sort_order: 9,
    category: "02 / Account security & troubleshooting",
    question: "Why am I seeing Wolters Kluwer or CCH when signing in?",
    summary:
      "The SMG Client Hub is powered by CCH Client Collaboration, a Wolters Kluwer platform.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-02-04",
    sort_order: 10,
    category: "02 / Account security & troubleshooting",
    question: "Is my information secure?",
    summary:
      "The Hub uses verification procedures to help protect access. Please upload sensitive documents through the designated platform rather than regular email.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-02-05",
    sort_order: 11,
    category: "02 / Account security & troubleshooting",
    question: "How do I know if an email is legitimate?",
    summary:
      "If unsure, access the Hub through the SMG website or contact our office before clicking links. Never share verification codes.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-02-06",
    sort_order: 12,
    category: "02 / Account security & troubleshooting",
    question: "What if I am having technical difficulties?",
    summary:
      "Contact our team with a description and, if possible, a screenshot that does not contain confidential information.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },

  // 03 / Individual & business accounts (5)
  {
    id: "faq-03-01",
    sort_order: 13,
    category: "03 / Individual & business accounts",
    question: "Can I access personal and business tax engagements from the same Hub?",
    summary:
      "Use the upper-right drop-down menu to switch between available engagements linked to your account.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-03-02",
    sort_order: 14,
    category: "03 / Individual & business accounts",
    question: "I have multiple businesses. How do I switch between them?",
    summary:
      "Select the appropriate business or engagement before uploading documents or completing information.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-03-03",
    sort_order: 15,
    category: "03 / Individual & business accounts",
    question: "Why do I not see all my businesses or returns?",
    summary:
      "Contact our team to confirm the appropriate engagements are linked to your email address.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-03-04",
    sort_order: 16,
    category: "03 / Individual & business accounts",
    question: "Can my spouse access the Hub?",
    summary:
      "Contact our team to confirm appropriate access and signing arrangements for your joint return.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-03-05",
    sort_order: 17,
    category: "03 / Individual & business accounts",
    question: "Can my bookkeeper, controller or business partner upload on my behalf?",
    summary: "Contact SMG to discuss authorized access arrangements.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 04 / Engagement letters & questionnaires (7)
  {
    id: "faq-04-01",
    sort_order: 18,
    category: "04 / Engagement letters & questionnaires",
    question: "What is an engagement letter and why must I sign it?",
    summary:
      "It outlines the services SMG will provide and the terms of our engagement. Review and sign it before proceeding.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-04-02",
    sort_order: 19,
    category: "04 / Engagement letters & questionnaires",
    question: "How do I sign my engagement letter?",
    summary:
      "Sign in, select Let's Get Started, review the letter and follow the electronic signature prompts.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-04-03",
    sort_order: 20,
    category: "04 / Engagement letters & questionnaires",
    question: "Why complete a questionnaire every year?",
    summary:
      "It helps us identify changes in your personal, financial or business circumstances that may affect your return.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-04-04",
    sort_order: 21,
    category: "04 / Engagement letters & questionnaires",
    question: "Why is some information already filled in?",
    summary:
      "Prior-year information may be populated for convenience. Review it carefully and update anything that has changed.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-04-05",
    sort_order: 22,
    category: "04 / Engagement letters & questionnaires",
    question: "What if nothing has changed?",
    summary:
      "Review and confirm each applicable section to ensure the information remains accurate.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-04-06",
    sort_order: 23,
    category: "04 / Engagement letters & questionnaires",
    question: "Do I have to finish in one sitting?",
    summary: "Save and confirm each section as you complete it before exiting.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-04-07",
    sort_order: 24,
    category: "04 / Engagement letters & questionnaires",
    question: "What if I make a mistake after submitting?",
    summary:
      "Contact our team so we can ensure corrected information is considered.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 05 / Documents & information collection (12)
  {
    id: "faq-05-01",
    sort_order: 25,
    category: "05 / Documents & information collection",
    question: "How do I know which documents to provide?",
    summary:
      "Your Hub contains a document request list. Please also provide any additional information relevant to your return.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-02",
    sort_order: 26,
    category: "05 / Documents & information collection",
    question: "Do I need to wait until I have everything?",
    summary:
      "No. Upload documents as you receive them and return as additional documents become available.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-05-03",
    sort_order: 27,
    category: "05 / Documents & information collection",
    question: "What if I am waiting for a W-2, 1099 or K-1?",
    summary:
      "Use the menu next to the requested document to indicate that it will be received later and select an expected date if known.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-04",
    sort_order: 28,
    category: "05 / Documents & information collection",
    question: "What if a requested document no longer applies?",
    summary: "Select No Longer Needed from the menu next to the requested document.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-05",
    sort_order: 29,
    category: "05 / Documents & information collection",
    question: "Can I upload multiple documents at once?",
    summary: "Yes. Use Upload Files to select and upload multiple documents.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-06",
    sort_order: 30,
    category: "05 / Documents & information collection",
    question: "Can I take pictures instead of scanning?",
    summary:
      "Yes. Use Take a Photo on your mobile device. Ensure all information is legible and all pages are included.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-07",
    sort_order: 31,
    category: "05 / Documents & information collection",
    question: "What if I upload the wrong document or a duplicate?",
    summary:
      "Contact our team so we can identify the incorrect or duplicate document and use the correct information.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-08",
    sort_order: 32,
    category: "05 / Documents & information collection",
    question: "How do I know if my documents uploaded successfully?",
    summary:
      "Review the Documents section to confirm your files appear under the appropriate engagement.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-09",
    sort_order: 33,
    category: "05 / Documents & information collection",
    question: "What if a document is not on the request list?",
    summary:
      "Use the available upload options to provide additional tax documents. Contact us if unsure where it belongs.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-10",
    sort_order: 34,
    category: "05 / Documents & information collection",
    question: "Where do I upload documents unrelated to my current return?",
    summary:
      "Use Document Management for documents outside your questionnaire or organizer, where appropriate.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-05-11",
    sort_order: 35,
    category: "05 / Documents & information collection",
    question: "How do I tell SMG I am finished?",
    summary:
      "After completing the questionnaire and uploading all currently available documents, select Info Collection Complete and follow the confirmation prompts.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-05-12",
    sort_order: 36,
    category: "05 / Documents & information collection",
    question: "Can I provide additional documents after completing information collection?",
    summary:
      "If you receive additional or corrected documents, notify our team promptly and follow our instructions for providing them.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 06 / Preparation & status updates (8)
  {
    id: "faq-06-01",
    sort_order: 37,
    category: "06 / Preparation & status updates",
    question: "What happens after I submit my information?",
    summary:
      "SMG receives your submission and can begin reviewing your information for preparation.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-06-02",
    sort_order: 38,
    category: "06 / Preparation & status updates",
    question: "Can I check the status of my return?",
    summary:
      "The Hub displays the current engagement stage and available actions you may need to complete.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-06-03",
    sort_order: 39,
    category: "06 / Preparation & status updates",
    question: "Why am I receiving reminders?",
    summary: "Reminders may be sent when a required action remains outstanding.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-06-04",
    sort_order: 40,
    category: "06 / Preparation & status updates",
    question: "Why is SMG requesting more documents after I submitted everything?",
    summary:
      "During preparation or review, our tax professionals may identify additional information needed to complete your return accurately.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-06-05",
    sort_order: 41,
    category: "06 / Preparation & status updates",
    question: "How do I respond to additional document requests?",
    summary:
      "Sign in, locate the newly requested item in Documents and upload the requested information.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-06-06",
    sort_order: 42,
    category: "06 / Preparation & status updates",
    question: "How long will preparation take?",
    summary:
      "Timing varies based on complexity, completeness of information and time of year.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-06-07",
    sort_order: 43,
    category: "06 / Preparation & status updates",
    question: "Does submitting documents guarantee filing by the deadline?",
    summary:
      "No. Timely filing depends on completeness of information, applicable deadlines and receipt of required authorizations.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-06-08",
    sort_order: 44,
    category: "06 / Preparation & status updates",
    question: "What if I need an extension?",
    summary:
      "Contact your SMG tax team to discuss your circumstances and any necessary extension arrangements.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 07 / Reviewing, signing & filing (9)
  {
    id: "faq-07-01",
    sort_order: 45,
    category: "07 / Reviewing, signing & filing",
    question: "How will I know when my return is ready?",
    summary:
      "SMG will provide instructions when your return is ready for review and signature.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-07-02",
    sort_order: 46,
    category: "07 / Reviewing, signing & filing",
    question: "How do I review and electronically sign my return?",
    summary:
      "For returns delivered through the Hub, sign in, review the return and follow prompts to sign the e-file authorization forms.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-07-03",
    sort_order: 47,
    category: "07 / Reviewing, signing & filing",
    question: "Why am I asked identity verification questions?",
    summary:
      "They help confirm the appropriate individual is signing. This is separate from Hub login verification.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-07-04",
    sort_order: 48,
    category: "07 / Reviewing, signing & filing",
    question: "What if I cannot pass identity verification?",
    summary:
      "Contact our team for assistance with an alternative approved signing method.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-07-05",
    sort_order: 49,
    category: "07 / Reviewing, signing & filing",
    question: "Does my spouse also need to sign?",
    summary:
      "Both spouses generally must authorize electronic filing of a joint individual return. Follow SMG's signing instructions.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-07-06",
    sort_order: 50,
    category: "07 / Reviewing, signing & filing",
    question: "What if I have questions before signing?",
    summary:
      "Contact your SMG tax professional before submitting your authorization.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-07-07",
    sort_order: 51,
    category: "07 / Reviewing, signing & filing",
    question: "Does signing mean my return has been filed?",
    summary:
      "No. Signing authorizes SMG to file. Filing and acceptance are separate steps.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-07-08",
    sort_order: 52,
    category: "07 / Reviewing, signing & filing",
    question: "How do I download my completed return?",
    summary:
      "For returns delivered through the Hub, access the available return and download a copy for your records.",
    video_url: "",
    duration_label: "",
    is_quick_answer: true,
    enabled: true,
  },
  {
    id: "faq-07-09",
    sort_order: 53,
    category: "07 / Reviewing, signing & filing",
    question: "What if I receive another document after filing?",
    summary:
      "Contact your SMG tax professional promptly to determine whether further action is necessary.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 08 / Tax payments, estimates & billing (4)
  {
    id: "faq-08-01",
    sort_order: 54,
    category: "08 / Tax payments, estimates & billing",
    question: "Where can I find estimated tax payment information?",
    summary:
      "Check the Estimated Tax Payments section for available information and refer to your tax professional's instructions.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-08-02",
    sort_order: 55,
    category: "08 / Tax payments, estimates & billing",
    question: "Does signing automatically pay my taxes?",
    summary:
      "No. Signing alone does not initiate a payment. Review your payment instructions to determine whether a payment is scheduled or requires action.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-08-03",
    sort_order: 56,
    category: "08 / Tax payments, estimates & billing",
    question: "How do I pay federal and state taxes?",
    summary:
      "Follow the payment instructions provided with your return or contact your tax professional.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-08-04",
    sort_order: 57,
    category: "08 / Tax payments, estimates & billing",
    question: "Can I pay my SMG invoice through the Hub?",
    summary: "Please follow the payment instructions on your SMG invoice.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },

  // 09 / Historical documents & other services (6)
  {
    id: "faq-09-01",
    sort_order: 58,
    category: "09 / Historical documents & other services",
    question: "Is the Hub replacing the previous client portal?",
    summary:
      "The SMG Client Hub is our platform for managing tax engagements, collecting information and facilitating available signatures and return delivery.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-09-02",
    sort_order: 59,
    category: "09 / Historical documents & other services",
    question: "Can I access prior-year tax returns?",
    summary:
      "Contact our team if a prior-year return is not available in your Hub.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-09-03",
    sort_order: 60,
    category: "09 / Historical documents & other services",
    question: "What is the difference between ShareFile and the Client Hub?",
    summary:
      "SMG will provide instructions on which secure platform to use based on the services provided.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-09-04",
    sort_order: 61,
    category: "09 / Historical documents & other services",
    question: "Can I access the Hub throughout the year?",
    summary:
      "Contact our team if you need assistance accessing documents or providing information outside your annual engagement.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-09-05",
    sort_order: 62,
    category: "09 / Historical documents & other services",
    question: "Can I upload an IRS or state tax notice?",
    summary:
      "Contact your SMG tax team promptly and follow the instructions for securely submitting your notice.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
  {
    id: "faq-09-06",
    sort_order: 63,
    category: "09 / Historical documents & other services",
    question: "Should I keep my own copies of tax returns?",
    summary:
      "Yes. Download and securely retain completed returns and important supporting documents.",
    video_url: "",
    duration_label: "",
    is_quick_answer: false,
    enabled: true,
  },
];

export const DEFAULT_CLIENT_HUB_VIDEOS: ClientHubVideoItem[] = [
  {
    id: "vid-01",
    sort_order: 1,
    title: "01. Welcome to the SMG Client Hub",
    status: "Planned",
    coverage: "Purpose and where to access",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-02",
    sort_order: 2,
    title: "02. Signing into your Client Hub",
    status: "Planned",
    coverage: "Invitation and email verification",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-03",
    sort_order: 3,
    title: "03. Navigating your Client Hub",
    status: "Planned",
    coverage: "Dashboard and navigation",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-04",
    sort_order: 4,
    title: "04. Reviewing & signing your engagement letter",
    status: "Add",
    coverage: "Review, adopt signature, submit",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-05",
    sort_order: 5,
    title: "05. Completing your client questionnaire",
    status: "Planned",
    coverage: "Review, update and confirm sections",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-06",
    sort_order: 6,
    title: "06. Uploading your tax documents",
    status: "Planned",
    coverage: "Single, bulk and mobile uploads",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-07",
    sort_order: 7,
    title: "07. Managing missing or outstanding documents",
    status: "Add",
    coverage: "Expected later and No Longer Needed",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-08",
    sort_order: 8,
    title: "08. Completing information collection",
    status: "Split",
    coverage: "Notify SMG using Info Collection Complete",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-09",
    sort_order: 9,
    title: "09. Responding to additional document requests",
    status: "Planned",
    coverage: "Locate and upload requested items",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-10",
    sort_order: 10,
    title: "10. Understanding your tax return status",
    status: "Add",
    coverage: "Stages and client actions",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-11",
    sort_order: 11,
    title: "11. Reviewing & electronically signing your return",
    status: "Add",
    coverage: "Review, identity verification, authorization",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-12",
    sort_order: 12,
    title: "12. Downloading your completed tax return",
    status: "Add",
    coverage: "Download and View Return Summary",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-13",
    sort_order: 13,
    title: "13. Managing multiple businesses & engagements",
    status: "Add",
    coverage: "Switch between linked engagements",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-14",
    sort_order: 14,
    title: "14. Using Document Management",
    status: "Add",
    coverage: "Documents outside the annual organizer",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-15",
    sort_order: 15,
    title: "15. Managing reminder preferences",
    status: "Add",
    coverage: "Available reminder settings",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
  {
    id: "vid-16",
    sort_order: 16,
    title: "16. Accessing estimated tax payment information",
    status: "Add",
    coverage: "Locate available information",
    video_url: "",
    duration_label: "1–3 min",
    enabled: true,
  },
];
