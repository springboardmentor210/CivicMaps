import { apiRequest } from "./apiClient";

export async function getIssueSummary(token, signal) {
  const payload = await apiRequest("/api/issues", { token, signal });
  const issues = Array.isArray(payload) ? payload : payload?.issues;
  if (!Array.isArray(issues)) {
    throw new Error("The issue API must return an array or an object with an issues array.");
  }

  return issues.reduce((counts, issue) => {
    const status = String(issue.status || "").toLowerCase().replace(/[ _-]+/g, " ").trim();
    counts.total += 1;
    if (status === "in progress") counts.inProgress += 1;
    if (status === "resolved") counts.resolved += 1;
    return counts;
  }, { total: 0, inProgress: 0, resolved: 0 });
}
