import type { JobCardDetails } from "@/types/json-juice/command-center.types";

const JUICE_NODE_API_BASE = "https://api.juicenode.io/v1";

const endpoints = {
  jobs: `${JUICE_NODE_API_BASE}/jobs`,
  applications: `${JUICE_NODE_API_BASE}/applications`,
  talents: `${JUICE_NODE_API_BASE}/talents`,
  matches: `${JUICE_NODE_API_BASE}/matches`,
  companies: `${JUICE_NODE_API_BASE}/companies`,
};

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`Juice Node API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

/**
 * Fetch jobs with optional filters.
 * @param filters Object with optional keys: skills, level, type, remote, salaryRange, page, limit
 * @returns Paginated job listings
 */
export async function getJobs(filters?: {
  skills?: string[];
  level?: string;
  type?: string;
  remote?: boolean;
  salaryRange?: [number, number];
  page?: number;
  limit?: number;
}): Promise<{ jobs: JobCardDetails[]; total: number; page: number; limit: number }> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.skills && filters.skills.length) {
      params.append("skills", filters.skills.join(","));
    }
    if (filters.level) {
      params.append("level", filters.level);
    }
    if (filters.type) {
      params.append("type", filters.type);
    }
    if (typeof filters.remote === "boolean") {
      params.append("remote", filters.remote ? "true" : "false");
    }
    if (filters.salaryRange) {
      params.append("salary_min", filters.salaryRange[0].toString());
      params.append("salary_max", filters.salaryRange[1].toString());
    }
    if (filters.page !== undefined) {
      params.append("page", filters.page.toString());
    }
    if (filters.limit !== undefined) {
      params.append("limit", filters.limit.toString());
    }
  }
  const url = `${endpoints.jobs}?${params.toString()}`;
  return fetchJson(url);
}

/**
 * Create a talent profile.
 * @param profileData Object containing GitHub, portfolio, resume links and wallet credentials
 * @returns Created talent profile ID or confirmation
 */
export async function createTalentProfile(profileData: {
  githubUrl?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  walletAddress?: string;
  [key: string]: any;
}): Promise<{ id: string }> {
  return fetchJson(endpoints.talents, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profileData),
  });
}

/**
 * Submit an application to a job.
 * @param jobId Job ID to apply for
 * @param applicationData Application details
 * @returns Application ID or confirmation
 */
export async function submitApplication(
  jobId: string,
  applicationData: { [key: string]: any }
): Promise<{ applicationId: string }> {
  return fetchJson(`${endpoints.applications}/${jobId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(applicationData),
  });
}

/**
 * Get AI-powered talent matches.
 * @param talentId Talent profile ID
 * @returns Match scores and reasons
 */
export async function getTalentMatches(
  talentId: string
): Promise<
  {
    matchScore: number;
    reason: string;
    jobId: string;
    jobTitle: string;
  }[]
> {
  return fetchJson(`${endpoints.matches}/${talentId}`);
}

/**
 * Get all applications for a talent.
 * @param talentId Talent profile ID
 * @returns List of applications with status
 */
export async function getApplications(
  talentId: string
): Promise<
  {
    applicationId: string;
    jobId: string;
    status: string;
    appliedAt: string;
  }[]
> {
  return fetchJson(`${endpoints.applications}/${talentId}`);
}
