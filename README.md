# 🏢 Aarushree Group – Real Estate Platform

A modern, responsive full-stack real estate web application developed for **Aarushree Group**. The platform helps customers explore property listings, discover locations, submit enquiries, manage property visits, and interact with a centralized property management system.

The application includes a public-facing website, customer dashboard, and administrative panel with property and enquiry management capabilities.

## 🚀 Project Overview

Aarushree Group is a real estate platform designed to simplify property discovery and customer interactions.

The platform brings together property browsing, location-based discovery, customer account management, and administrative operations in one application.

## ✨ Key Features

### 🌐 Public Website

- Responsive homepage with featured properties.
- Property browsing for buying and renting.
- Commercial property listings.
- Investment property section.
- Property search and location filters.
- Individual property detail pages.
- Property image galleries.
- About, Contact, Privacy Policy and Terms pages.
- Contact and property enquiry forms.

### 👤 Customer Dashboard

- Customer authentication.
- Personalized customer dashboard.
- View submitted property enquiries.
- Request and manage property visits.
- Save and manage favourite properties.
- Update profile information.

### ⚙️ Admin Dashboard

- Secure administrative access.
- Create and manage property listings.
- Upload and manage property images.
- View and manage customer enquiries.
- Manage property visit requests.
- Manage customer information.
- Manage testimonials and website settings.
- View dashboard statistics.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack web framework |
| React 19 | Component-based user interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| Firebase Authentication | User authentication |
| Firebase Admin SDK | Server-side administration |
| Cloud Firestore | Database management |
| Firebase Storage | Property image storage |
| Zod | Data validation |
| SWR | Data fetching and caching |
| Vercel Analytics | Website analytics |

## 🏗️ Project Architecture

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
│   └── ui/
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

## 💻 Getting Started

### Prerequisites

Install the following tools:

- Node.js
- pnpm
- Git
- Firebase project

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

Create a `.env.local` file in the root directory.

Add the Firebase client configuration and Firebase Admin credentials required by the application.

Refer to `lib/firebase-client.ts` and `lib/firebase-admin.ts` for the exact environment variable names.

**Security:** Never commit `.env.local`, service account credentials, private keys, or other sensitive information to GitHub.

### 5. Start the Development Server

```bash
pnpm dev
```

Open the application at:

http://localhost:3000

## 📜 Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Build the application |
| `pnpm start` | Start production server |

## 🔥 Firebase Integration

Firebase provides the backend services used by the application:

- Authentication for customer accounts.
- Cloud Firestore for application data.
- Firebase Storage for property images.
- Firebase Admin SDK for server-side operations.
- Session management and authentication support.

Firebase configuration and security rules must be set up before deployment.

## 📍 Location Coverage

The platform showcases real estate opportunities across:

- Virar
- Nalasopara
- Vasai
- Mumbai

## 🎯 Development Objectives

- Build a complete real estate web application.
- Create responsive and user-friendly interfaces.
- Implement customer authentication and dashboards.
- Develop property and enquiry management workflows.
- Integrate frontend and backend services.
- Organize property information through a structured database.

## 📚 Key Learning Outcomes

Through this project, I gained practical experience with:

- Full-stack web development.
- Next.js and React application architecture.
- TypeScript and component-based development.
- Firebase authentication and database integration.
- API and server-side development.
- Responsive UI development.
- Data validation and application workflows.
- Deployment and version control using GitHub.

## 🚧 Project Status

**Under Development**

The application is being continuously improved with a focus on responsive design, authentication, property management, and customer experience.

## 🌍 Live Website

[Visit Aarushree Group](https://aarushree-group-website-blueprint.vercel.app/)

## 👩‍💻 Developer

**Shainaz Khan**

GitHub: [haya2090](https://github.com/haya2090)

LinkedIn: [Shainaz Khan](https://linkedin.com/in/shainaz-khan-29a820323)

---

⭐ If you find this project interesting, consider giving the repository a star.

**Aarushree Group – Real Estate | Property Buying | Renting | Commercial Spaces | Investment**
