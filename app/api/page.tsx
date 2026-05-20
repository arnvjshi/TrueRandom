"use client";

import Link from "next/link";

export default function ApiDocs() {
  return (
    <section className="max-w-3xl mx-auto py-12">
      <h1 className="text-3xl font-bold mb-6">EntropyX API Documentation</h1>
      <p className="mb-4">Our public API provides high‑quality random numbers sourced from the ANU Quantum Random Number Generator.</p>
      <h2 className="text-2xl font-semibold mt-6 mb-2">Endpoint</h2>
      <pre className="bg-gray-800 text-white p-4 rounded-md">
        GET /api/truerandom
      </pre>
      <p className="mt-4 mb-4">The endpoint returns JSON in the following shape:</p>
      <pre className="bg-gray-800 text-white p-4 rounded-md">
        {`{
  "random": [ <uint16>, <uint16>, <uint16>, ... ]
}`}
      </pre>
      <p className="mt-4">Example usage with <code>fetch</code>:</p>
      <pre className="bg-gray-800 text-white p-4 rounded-md">
        {`fetch('/api/truerandom')
  .then(res => res.json())
  .then(data => console.log(data.random));`}
      </pre>
      <p className="mt-4">You can also call the API directly from client code or any HTTP client (curl, Postman, etc.).</p>
      <div className="mt-6">
        <Link href="/" className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">
          Back to Home
        </Link>
      </div>
    </section>
  );
}
