import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site-schema";
import WhatWeDoClient from "./what-we-do-client";

const TITLE = "What We Do — How StickModel Turns Drawings into 3D Models";
const DESCRIPTION =
  "See how StickModel turns your 2D structural drawings into an accurate, Tekla-ready 3D stick model in 24 hours: grids, levels, columns, beams, bracing and QA.";
const PAGE_URL = `${SITE_URL}/what-we-do`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PAGE_URL, type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function WhatWeDoPage() {
  return <WhatWeDoClient />;
}
