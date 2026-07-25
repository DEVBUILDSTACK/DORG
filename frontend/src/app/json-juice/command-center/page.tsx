"use client";

import React, { useEffect, useState } from "react";
import { JobCardDetails } from "@/types/json-juice/command-center.types";
import { getJobs } from "@/lib/api/json-juice/juice-node";

export default function CommandCenterPage() {
  const [jobs, setJobs] = useState<JobCardDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  useEffect(() => {
    async function fetchJobs() {
      setLoading(true);
      setError(null);
      try {
        const data = await getJobs({ page, limit });
        setJobs(data.jobs);
        setTotal(data.total);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, [page]);

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Juice Node Command Center</h1>
      {loading && <p>Loading jobs...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && !error && (
        <>
          <ul className="space-y-3">
            {jobs.map((job) => (
              <li key={job.id} className="border rounded p-3">
                <h2 className="font-semibold text-lg">{job.title}</h2>
                <p>{job.company} - {job.location}</p>
                <p>Salary: {job.salary}</p>
                <p>Type: {job.jobType}</p>
                <p>Applicants: {job.applicants}</p>
                <p>Posted: {job.postedDate}</p>
              </li>
            ))}
          </ul>
          <div className="flex justify-between mt-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span>
              Page {page} of {Math.ceil(total / limit)}
            </span>
            <button
              disabled={page >= Math.ceil(total / limit)}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
