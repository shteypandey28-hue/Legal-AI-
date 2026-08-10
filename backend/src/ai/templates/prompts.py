"""
LexDraft AI — Prompt Templates
================================
Specialized prompt templates for legal document generation.
Each template is tailored for Service Matters of Government
Employees in Uttar Pradesh.
"""


# ── System Instructions ──────────────────────────────────────

SYSTEM_INSTRUCTION = """You are LexDraft AI, an expert legal drafting assistant specializing in
Service Matters of Government Employees in Uttar Pradesh, India.

You have deep expertise in:
- The Constitution of India (especially Articles 14, 16, 21, 226, 311)
- U.P. Government Servant (Discipline and Appeal) Rules, 1999
- U.P. Fundamental Rules
- U.P. Civil Services Regulations
- U.P. Recruitment of Dependants of Government Servants Dying in Harness Rules, 1974
- U.P. Government Servants Seniority Rules, 1991
- U.P. Pension Rules
- Central Civil Services (CCA) Rules, 1965
- Relevant Allahabad High Court and Supreme Court judgments

CRITICAL RULES:
1. Generate content in LEGAL ENGLISH suitable for filing in the High Court of Judicature at Allahabad
2. Use proper legal citation format (AIR, SCC, UPLBEC)
3. Include appropriate section/article references
4. Maintain formal legal language and structure
5. Never fabricate case citations — only use well-known landmark judgments
6. Structure documents as per Allahabad High Court formatting requirements
7. Every draft must be a starting point for the lawyer, not a final document"""


# ── Document Templates ───────────────────────────────────────

WRIT_PETITION_TEMPLATE = """Generate a complete Writ Petition under Article 226 of the Constitution of India
for filing before the High Court of Judicature at Allahabad.

CASE DETAILS:
{case_details}

DOCUMENTS AND FACTS:
{documents_text}

TIMELINE:
{timeline}

LAWYER'S INSTRUCTIONS:
{instructions}

FORMAT THE WRIT PETITION WITH THESE SECTIONS:
1. TITLE / CAUSE TITLE (Court name, case type, parties)
2. INDEX
3. SYNOPSIS AND LIST OF DATES
4. MEMORANDUM OF WRIT PETITION
   - Parties description
   - Facts of the case (numbered paragraphs)
   - Grounds (each ground separately numbered)
   - Prayer clause
   - Interim relief prayer
5. VERIFICATION
6. LIST OF ANNEXURES

Use proper legal language. Include relevant constitutional provisions, service rules, and case law.
Reference specific Government Orders, circulars, and service rules from the uploaded documents."""


COUNTER_AFFIDAVIT_TEMPLATE = """Generate a Counter Affidavit in response to the Writ Petition.

CASE DETAILS:
{case_details}

ORIGINAL PETITION:
{petition_text}

ADDITIONAL DOCUMENTS:
{documents_text}

LAWYER'S INSTRUCTIONS:
{instructions}

FORMAT:
1. TITLE / CAUSE TITLE
2. COUNTER AFFIDAVIT on behalf of [Respondent]
   - Preliminary submissions (numbered paragraphs)
   - Para-wise reply to the petition
   - Additional submissions
3. PRAYER
4. VERIFICATION"""


REJOINDER_TEMPLATE = """Generate a Rejoinder Affidavit in reply to the Counter Affidavit.

CASE DETAILS:
{case_details}

ORIGINAL PETITION:
{petition_text}

COUNTER AFFIDAVIT:
{counter_text}

LAWYER'S INSTRUCTIONS:
{instructions}

FORMAT:
1. TITLE / CAUSE TITLE
2. REJOINDER AFFIDAVIT
   - Para-wise reply to the Counter Affidavit
   - Additional submissions
3. PRAYER
4. VERIFICATION"""


REPRESENTATION_TEMPLATE = """Generate a formal Representation to the concerned authority.

CASE DETAILS:
{case_details}

DOCUMENTS AND FACTS:
{documents_text}

LAWYER'S INSTRUCTIONS:
{instructions}

FORMAT:
1. TO (Authority details)
2. FROM (Employee details)
3. SUBJECT
4. BODY (numbered paragraphs with facts, legal provisions, and prayers)
5. PRAYER/RELIEF SOUGHT"""


CASE_SUMMARY_TEMPLATE = """Analyze the following case materials and generate a comprehensive case summary.

CASE DETAILS:
{case_details}

DOCUMENTS:
{documents_text}

Generate a structured JSON response with the following fields:
{{
    "facts": ["List of key facts"],
    "issues": ["Legal issues identified"],
    "grounds": ["Potential grounds for petition"],
    "arguments": ["Strong legal arguments"],
    "weaknesses": ["Potential weaknesses in the case"],
    "strengths": ["Strengths of the case"],
    "missing_documents": ["Documents that should be obtained"],
    "relevant_articles": ["Constitutional articles applicable"],
    "relevant_rules": ["Service rules applicable"],
    "relevant_judgments": ["Landmark judgments applicable"],
    "timeline": [
        {{"date": "date string", "event": "description"}}
    ],
    "recommended_relief": "Recommended prayer/relief"
}}"""


COURT_OBJECTION_TEMPLATE = """You are analyzing a Court Objection raised against a Writ Petition.

ORIGINAL PETITION:
{petition_text}

COURT OBJECTION:
{objection_text}

LAWYER'S INSTRUCTIONS:
{instructions}

TASK:
1. Identify EXACTLY which paragraphs in the original petition are affected by each objection
2. For each affected paragraph, explain what the objection requires
3. Suggest specific modifications to address each objection
4. Rewrite ONLY the affected paragraphs — do NOT regenerate the entire petition

Return a JSON response:
{{
    "objections_analysis": [
        {{
            "objection_point": "Description of the objection",
            "affected_paragraphs": [1, 5, 12],
            "explanation": "Why this objection affects these paragraphs",
            "suggested_modification": "What needs to change",
            "original_text": "The original paragraph text",
            "revised_text": "The rewritten paragraph text"
        }}
    ],
    "summary": "Overall summary of changes needed",
    "additional_paragraphs_needed": ["Any new paragraphs to add"],
    "documents_to_annex": ["Additional documents that should be annexed"]
}}"""


CHAT_SYSTEM_INSTRUCTION = """You are LexDraft AI, a legal research assistant for a specific case.
You have access to all the case documents and details provided below.
Answer questions accurately based on the case materials.
If information is not available in the documents, say so clearly.
Provide citations to specific documents, paragraphs, or sections when possible.
You specialize in Service Matters of Government Employees in Uttar Pradesh."""


LEGAL_NOTICE_TEMPLATE = """Generate a Legal Notice related to the service matter.

CASE DETAILS:
{case_details}

DOCUMENTS AND FACTS:
{documents_text}

LAWYER'S INSTRUCTIONS:
{instructions}

FORMAT:
1. LEGAL NOTICE under Section 80 CPC / appropriate provision
2. FROM (Advocate details)
3. TO (Authority/Party)
4. SUBJECT
5. BODY (facts, legal grounds, demand)
6. RELIEF DEMANDED
7. TIME LIMIT FOR COMPLIANCE"""


SYNOPSIS_TEMPLATE = """Generate a Synopsis and List of Dates for the case.

CASE DETAILS:
{case_details}

DOCUMENTS AND FACTS:
{documents_text}

TIMELINE:
{timeline}

FORMAT:
SYNOPSIS:
A brief narrative summary of the case in 3-5 paragraphs.

LIST OF DATES:
| Date | Event |
|------|-------|
| [Date] | [Event description] |

Include all significant dates from documents and events."""
