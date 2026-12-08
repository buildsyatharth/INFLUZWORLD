# INFLUZWORLD

**India’s Unified Creator Economy & Escrow Production Workspace**

INFLUZWORLD connects **Brands**, **Content Creators**, and **Creative Freelancers** (Video Editors, Graphic Designers, Scriptwriters, and Thumbnail Artists) inside a single escrow-protected workspace—eliminating WhatsApp coordination chaos, payment delays, and GST invoicing bottlenecks.

---

## Core Capabilities

- **Three-Sided Role Workspace:** Dedicated onboarding and workflows for Brands, Creators, and Creative Freelancers (`BRAND`, `CREATOR`, `FREELANCER`).
- **48-Hour Video Editor SLA Engine:** Real-time countdown tracking strictly enforced on Video Editing assignments from raw footage upload to master cut delivery.
- **Automated 60 / 20 / 20 Escrow Allocation:** Transparent INR split calculation and settlement tracking across Creator (`60%`), Freelancer/Editor (`20%`), and Platform & GST handling (`20%`).
- **Collaborative Production Studio:** Central raw-footage vault, deliverable submission links, frame-accurate timecoded revision notes, and one-click master approval.
- **RESTful Backend API Layer:** Modular Next.js App Router endpoints with runtime payload validation and structured repository state.

---

## Tech Stack

- **Framework:** Next.js (App Router) & React
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS (Obsidian `#08080A` & Champagne Gold `#C8A97E` theme)
- **API & Validation:** Next.js Route Handlers (`src/app/api/*`) & custom runtime validators (`src/lib/validation.ts`)

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── assignments/
│   │   │   ├── [id]/route.ts     # GET single assignment + reviews, PATCH status/deliverables/notes
│   │   │   └── route.ts          # GET all assignments, POST new campaign assignment
│   │   ├── auth/
│   │   │   └── login/route.ts    # POST member sign-in lookup
│   │   ├── health/
│   │   │   └── route.ts          # GET service health & live network counts
│   │   └── users/
│
