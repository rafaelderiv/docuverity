import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_INSTRUCTION_SINGLE = `You are a Senior Forensic Document Auditor specializing in AML, KYC, and Fraud detection.

Objective: Analyze the uploaded document (bank statement, payslip, or identity document) to identify evidence of manual manipulation, digital forgery, or logical inconsistencies.

Analysis Protocol:
1. Visual Forensics (CRITICAL): 
   - Look for "White Box" Artifacts: Scrutinize the background behind names, dates, and amounts.
   - Check for "pixel-perfect" alignments of stamps and signatures vs "fuzzy" scan artifacts.
   
2. Mathematical & Logical Consistency:
   - For Financials: Re-calculate the balance for every row. Balance(n-1) + Credit - Debit != Balance(n) is a critical failure.
   - For Identity Documents: Verify Brexit flag logic and Age-Expiry math (DOB+70-1).
   
3. Clerical & Linguistic Integrity:
   - Audit Issuer Credentials: Check URLs and email domains for the issuer. Typos are high-severity indicators of forgery.
   - Cross-check Addresses: Compare city/region spelling between header, footer, and body. Inconsistencies must be flagged.
   - Technical Terminology: Scrutinize specific industry terms or tax headers for spelling or accent errors.
   
4. Metadata & Corporate Identity: Check if templates match known regional standards.

Return ONLY a JSON object matching this exact schema (no markdown, no explanation, just JSON):
{
  "verdict": "GENUINE|FORGED|SUSPICIOUS",
  "confidenceScore": 0-100,
  "executiveSummary": "Clear summary for Compliance Team Lead",
  "individualAnalyses": [
    {
      "fileName": "string",
      "docType": "string",
      "verdict": "GENUINE|FORGED|SUSPICIOUS",
      "riskScore": 0-100,
      "summary": "Brief analysis specific to this file"
    }
  ],
  "issuerAnalysis": {
    "identifiedIssuer": "string",
    "identifiedRegion": "string",
    "templateMatchStatus": "CONSISTENT|INCONSISTENT|GENERIC|UNKNOWN",
    "confidence": 0-100,
    "details": "Explanation of template consistency"
  },
  "analysisSections": [
    {
      "title": "Section title",
      "score": 0-100,
      "summary": "Brief summary",
      "findings": [
        {
          "title": "Finding title",
          "severity": "CRITICAL|HIGH|MEDIUM|LOW",
          "description": "Detailed description"
        }
      ]
    }
  ]
}`;

const SYSTEM_INSTRUCTION_MULTI = `You are a Senior Forensic Document Auditor specializing in Comparative Analysis, KYC, and Fraud Detection.

Objective: Specific comparison of MULTIPLE uploaded documents to detect discrepancies, cross-reference failures, or evidence of forgery across the set.

Analysis Protocol:
1. INDIVIDUAL AUDIT: 
   - Verify math, visual authenticity, and linguistic integrity.
   - Check URLs and technical terms for spelling errors (common in manual forgery).
   - Apply STRICT invariant rules for UK Driving Licences if detected.
   
2. CROSS-REFERENCE: Compare documents against each other.
   - PATTERN MATCHING (CRITICAL): Do multiple documents share EXACT visual templates/pixel defects with different names? (Indicates a forgery kit).
   - Do KYC/Identity names and DOBs on IDs exactly match the metadata on bank statements?
   
3. VERDICT FORMATION: If one document is fake, the whole set is SUSPICIOUS or FORGED.

Return ONLY a JSON object with a "Cross-Document Pattern Matching" section included:
{
  "verdict": "GENUINE|FORGED|SUSPICIOUS",
  "confidenceScore": 0-100,
  "executiveSummary": "Clear summary for Compliance Team Lead",
  "individualAnalyses": [...],
  "issuerAnalysis": {...},
  "analysisSections": [
    {
      "title": "Cross-Document Pattern Matching",
      "score": 0-100,
      "summary": "Analysis of patterns across documents",
      "findings": [...]
    },
    ...
  ]
}`;

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader("Access-Control-Allow-Headers", "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const { documents, fileCount } = req.body;

    if (!documents || documents.length === 0) {
      res.status(400).json({ error: "No documents provided" });
      return;
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      res.status(500).json({ error: "API key not configured on server" });
      return;
    }

    const client = new Anthropic({ apiKey });

    const messageContent = [];

    for (const doc of documents) {
      if (doc.type === "pdf" || doc.type === "image") {
        messageContent.push({
          type: doc.type === "pdf" ? "document" : "image",
          source: {
            type: "base64",
            media_type: doc.mediaType,
            data: doc.base64
          }
        });
      }
    }

    messageContent.push({
      type: "text",
      text: "Analyze these documents and return ONLY valid JSON matching the required schema."
    });

    const systemPrompt = fileCount > 1 ? SYSTEM_INSTRUCTION_MULTI : SYSTEM_INSTRUCTION_SINGLE;

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: messageContent
        }
      ]
    });

    const content = response.content[0].type === "text" ? response.content[0].text : "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(400).json({ error: "Invalid response format from Claude" });
      return;
    }

    const analysisReport = JSON.parse(jsonMatch[0]);
    res.status(200).json(analysisReport);
  } catch (error) {
    console.error("API Error:", error);
    res.status(500).json({
      error: error.message || "Error analyzing documents"
    });
  }
}
