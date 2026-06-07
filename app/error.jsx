"use client";

import Link from "next/link";

export default function Error({ error, reset }) {
  return (
    <main className="statusPage">
      <h1>Something went wrong</h1>
      <p>{error.message || "An unexpected error occurred while loading this page."}</p>
      <div className="statusActions">
        <button className="primaryAction" type="button" onClick={reset}>Try again</button>
        <Link className="secondaryAction" href="/">Go home</Link>
      </div>
    </main>
  );
}
