// This is a MOCKED service. In a real application, you would import and use @google/genai here.
// The API key would be handled on a backend server, not exposed in the frontend.

const COMPANY_POLICY = `
AQUINT INFRATEL INDIA PVT LTD - Employee Handbook Summary

1.  **Working Hours:**
    *   Standard working hours are 9:30 AM to 6:30 PM, Monday to Friday.
    *   A one-hour lunch break is included.
    *   Flexible timing may be available upon manager approval for specific roles.

2.  **Leave Policy:**
    *   **Annual Leave:** Employees are entitled to 18 days of paid annual leave per year, accrued monthly.
    *   **Sick Leave:** 12 days of paid sick leave are provided annually. A medical certificate is required for absences longer than 2 consecutive days.
    *   **Public Holidays:** The company observes all national and regional public holidays as declared.
    *   **Leave Application:** All leave must be applied for through the internal HR portal at least one week in advance, except in cases of emergency.

3.  **Dress Code:**
    *   The dress code is business casual.
    *   On Fridays, smart casual attire is permitted.
    *   Formal business attire is required when meeting with government or high-profile corporate clients.

4.  **Code of Conduct:**
    *   All employees are expected to maintain the highest standards of professionalism, integrity, and ethics.
    *   Harassment and discrimination of any kind are strictly prohibited and will result in disciplinary action.
    *   Confidential company and client information must be protected at all times.
`;

export const generateText = async (prompt: string, mode: 'writing' | 'hr' = 'writing'): Promise<string> => {
  console.log(`Mocking Gemini API call (mode: ${mode}) with prompt:`, prompt);

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  if (mode === 'hr') {
    const hrPrompt = `
      You are an HR assistant for AQUINT INFRATEL INDIA PVT LTD.
      Your knowledge is strictly limited to the following company policy document.
      Do not answer any questions outside of this policy. If a question is outside the policy, state that you do not have information on that topic.
      Be helpful and concise.

      Policy Document:
      ${COMPANY_POLICY}

      ---
      Employee Question: "${prompt}"
    `;
    console.log("Constructed HR Prompt:", hrPrompt);
    if (prompt.toLowerCase().includes("leave") || prompt.toLowerCase().includes("sick")) {
        return "According to the company policy, you are entitled to 12 days of paid sick leave annually. For absences longer than two consecutive days, a medical certificate is required. You also get 18 days of paid annual leave per year.";
    }
    if (prompt.toLowerCase().includes("dress code") || prompt.toLowerCase().includes("wear")) {
        return "Our standard dress code is business casual. On Fridays, smart casual is acceptable. However, please wear formal business attire when meeting clients.";
    }
    if (prompt.toLowerCase().includes("working hours")) {
        return "Standard working hours are from 9:30 AM to 6:30 PM, Monday to Friday, which includes a one-hour lunch break.";
    }
    return "I can only answer questions based on the company policy document. Please ask about topics like leave, dress code, or working hours.";
  }


  // Writing Assistant Logic
  const lowerCasePrompt = prompt.toLowerCase();
  
  if (lowerCasePrompt.includes("analyze the following project data")) {
    return JSON.stringify({
      "overallRisk": "Medium",
      "riskReasoning": "The 'UI Design & Development' milestone has a high value but is only 14% complete, posing a significant timeline and financial risk.",
      "keyMilestones": [
        { "name": "UI Design & Development", "progress": 14, "value": 32000, "risk": "High" },
        { "name": "Discovery & Wireframing", "progress": 79, "value": 7000, "risk": "Low" }
      ],
      "recommendation": "Consider allocating more resources to the 'Develop Design System' task to accelerate its completion."
    });
  }

  if (lowerCasePrompt.includes("summarize") && lowerCasePrompt.includes("tasks")) {
    return `Of course! Here is a summary of your high-priority tasks:

*   **Develop User Authentication Flow:** This is an urgent task assigned to James Rodriguez, due in 2 days. It involves implementing the full sign-up and sign-in process.
*   **Design Marketing Landing Page:** A high-priority task for Olivia Chen, due in 5 days.
*   **Fix Login Page CSS Bug:** This high-priority task assigned to James Rodriguez is currently overdue.
    
It seems the most critical item is the overdue CSS bug.`;
  }

  if (lowerCasePrompt.includes("draft") && lowerCasePrompt.includes("email")) {
     return `Subject: Update on Project [Project Name]

Dear [Client Name],

I hope this email finds you well.

This is a quick update regarding the [Project Name] project. We have successfully completed the [Last Milestone] phase and are now transitioning to the [Next Milestone] stage. Our team is on track, and we anticipate delivering the next set of deliverables by [Date].

We value your partnership and will continue to keep you informed of our progress. Please feel free to reach out if you have any questions.

Best regards,

[Your Name]
AQUINT INFRATEL INDIA PVT LTD`;
  }

  if (lowerCasePrompt.includes("create a task")) {
    return `Task created: "Draft Q4 budget proposal" has been assigned to Emily Carter with a due date of next Friday and a high priority. Is there anything else?`;
  }
  
  if (lowerCasePrompt.includes("write a report") || lowerCasePrompt.includes("generate a report")) {
    return `Here is a draft for the report you requested:

**[Report Title] - [Date]**

**1. Executive Summary**
This section provides a high-level overview of the report's findings, conclusions, and recommendations.

**2. Introduction**
A brief background on the subject of the report and its objectives.

**3. Analysis & Findings**
-   **Data Point A:** [Detailed analysis]
-   **Data Point B:** [Detailed analysis]
-   **Key Observation:** [Insight derived from data]

**4. Conclusion**
A summary of the key takeaways from the analysis.

**5. Recommendations**
-   Actionable step 1.
-   Actionable step 2.

This is a template. Please provide more specific details so I can tailor the content for you.`;
  }
  
  // Generic fallback for writing assistant
  return `Of course! As a writing assistant, I can help you with that. Here is a draft based on your request:

"${prompt}"

[In a real application, I would generate unique content here based on your prompt. For now, this mock response demonstrates that I've received your request for content generation.]

Let me know if you would like any revisions!`;
};

// In a real implementation with streaming:
export async function* generateTextStream(prompt: string, mode: 'writing' | 'hr' = 'writing'): AsyncGenerator<string> {
    const fullResponse = await generateText(prompt, mode);
    const words = fullResponse.split(/(\s+)/); // Split on spaces but keep them to preserve formatting
    for (const word of words) {
        yield word;
        await new Promise(resolve => setTimeout(resolve, 30)); // Simulate streaming delay
    }
}