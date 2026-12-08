# Aarushree Group — Real Estate Website

A modern, responsive real estate website built for **Aarushree Group**, designed to help customers explore properties, discover locations, enquire about listings, and manage their property visits.

The platform includes a public-facing website, customer dashboard, and an admin panel for managing property listings and customer enquiries.

## Features

### Public Website
- Homepage with company information and featured properties
- Browse properties for buying and renting
- Commercial property listings
- Investment property section
- Property search and location filters
- Individual property detail pages
- Property image gallery
- About, Contact, Privacy Policy and Terms pages
- Contact and property enquiry forms

### Customer Features
- Phone number authentication using Firebase
- Customer dashboard
- View submitted enquiries
- Request and manage property visits
- Save and manage favourite properties
- Update profile information

### Admin Panel
- Secure admin access
- Manage property listings
- Upload property images
- View and manage customer enquiries
- Manage property visit requests
- Manage customer information
- Manage testimonials and website settings
- View dashboard statistics

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack web framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive layouts |
| Firebase Authentication | User authentication |
| Firebase Admin SDK | Server-side authentication and administration |
| Cloud Firestore | Database |
| Firebase Storage | Property image storage |
| Zod | Data validation |
| SWR | Data fetching and caching |
| Vercel Analytics | Website analytics |

## Project Structure

```text
aarushree-group-website-blueprint/
│
├── app/
│   ├── about/
│   ├── admin/
│   ├── api/
│   ├── buy/
│   ├── commercial/
│   ├── contact/
│   ├── dashboard/
│   ├── gallery/
│   ├── investment/
│   ├── locations/
│   ├── login/
│   ├── properties/
│   ├── rent/
│   ├── signup/
│   ├── privacy/
│   ├── terms/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   └── ...
│
├── lib/
│   ├── firebase-admin.ts
│   ├── firebase-client.ts
│   ├── firestore.ts
│   ├── properties.ts
│   ├── property-schema.ts
│   ├── session.ts
│   └── ...
│
├── public/
├── data/
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── next.config.ts
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- pnpm
- Git
- A Firebase project

### 1. Clone the Repository

```bash
git clone https://github.com/haya2090/aarushree-group-website-blueprint.git
```

### 2. Navigate to the Project

```bash
cd aarushree-group-website-blueprint
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the Firebase client configuration and Firebase Admin credentials required by the application.

Check `lib/firebase-client.ts` and `lib/firebase-admin.ts` for the exact environment variable names.

**Important:** Never commit `.env.local`, Firebase service account credentials, private keys, or other secrets to GitHub.

### 5. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Create production build |
| `pnpm start` | Start production server |

## Firebase Services

This project uses Firebase for:

- Authentication
- Cloud Firestore database
- Cloud Storage
- Server-side user session management

Firebase configuration and security rules must be properly configured before deployment.

## Location Coverage

The website is designed to showcase real estate opportunities across:

- Virar
- Nalasopara
- Vasai
- Mumbai

## Project Status

**Status:** Under Development

The project is being developed and improved with a focus on responsive design, secure authentication, property management, and customer experience.

---

**Aarushree Group**  
Real Estate | Property Buying | Renting | Commercial Spaces | Investment
