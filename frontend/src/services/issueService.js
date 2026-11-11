const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function getIssueSummary(signal) {
  const baseUrl = API_BASE_URL.replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/api/issues`, { signal });

  if (!response.ok) {
    throw new Error(`Issue request failed (${response.status}).`);
  }

  const payload = await response.json();
  const issues = Array.isArray(payload) ? payload : payload.issues;

  if (!Array.isArray(issues)) {
    throw new Error("The issue service returned an unsupported response.");
  }

  return issues.reduce((summary, issue) => {
    const status = String(issue.status || "").toLowerCase().replace(/[ _-]+/g, " ").trim();
    summary.total += 1;
    if (status === "in progress") summary.inProgress += 1;
    if (status === "resolved") summary.resolved += 1;
    return summary;
  }, { total: 0, inProgress: 0, resolved: 0 });
}
