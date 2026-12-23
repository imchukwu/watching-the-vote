# Election Watch Hub

Prompt: Develop the Official Website for Yiaga Africa's Watching The Vote Initiative

Overview

Design and develop a modern, responsive, accessible, and highly professional website for Yiaga Africa's Watching The Vote (WTV) initiative.

The website should reflect transparency, election integrity, civic participation, democracy, data-driven election observation, and public trust.

The design should feel similar to international organizations such as:

 National Democratic Institute (NDI)

 International Foundation for Electoral Systems (IFES)

 Carter Center Election Observation

 European Union Election Observation Missions

 African Union Election Observation Missions

The visual style should be clean, minimal, modern, and trustworthy.

Primary colors should use Yiaga Africa branding:

 Blue

 White

 Dark Gray

 Light Gray

Accent colors:

 Green (positive)

 Orange (warning)

 Red (critical alerts)

Technology Stack

Frontend

 React

 Vite

 TypeScript

 TailwindCSS

 Framer Motion

 React Router

 React Icons

 TanStack Query

Charts

 Recharts

 ApexCharts

Maps

 Leaflet

 React Leaflet

CMS Ready

 Headless CMS compatible

 Strapi or Directus support

SEO

 Complete SEO optimization

 OpenGraph

 Twitter cards

 Structured Data

 Sitemap

 Robots.txt

Performance

 Lazy Loading

 Image Optimization

 Code Splitting

 Lighthouse Score above 95

Accessibility

 WCAG AA compliant

Website Structure

Home

Hero Section

Large headline

Protecting Electoral Integrity Through Independent Election Observation

Supporting text describing Watching The Vote.

Buttons

 Learn More

 Latest Reports

 Election Dashboard

Background should include subtle election imagery, maps, observers, polling units, and citizens voting.

Mission Section

Explain:

 What WTV is

 Why election observation matters

 Impact across Nigeria

Key Statistics

Animated counters

Examples

 Elections Observed

 Accredited Observers

 States Covered

 Polling Units

 Reports Published

 Citizens Reached

Core Pillars

Cards with icons

 Election Observation

 Process and Results Verification for Transparency (PRVT)

 Technology & Innovation

 Civic Engagement

 Data Analysis

 Election Integrity

Latest News

Dynamic news cards

Image

Date

Category

Summary

Read More

Featured Reports

PDF previews

Download buttons

Interactive Nigeria Map

Hover each state

Display

 Election activities

 Observer deployment

 Reports available

 Election status

Partners

Scrolling logos

Testimonials

Election observers

Partners

Citizens

Researchers

Newsletter

Email subscription

Footer

Quick Links

Contact

Social Media

Privacy Policy

Terms

About

History

Background

Mission

Vision

Core Values

Objectives

Achievements

Timeline

Leadership

Frequently Asked Questions

Watching The Vote

Dedicated section explaining the methodology.

Include:

Election Observation

Observer Recruitment

Observer Training

Technology

Incident Reporting

Data Collection

Process and Results Verification for Transparency

Quality Assurance

Election Day Operations

Post Election Analysis

Lessons Learned

Use diagrams and infographics.

Elections

Archive all elections.

Examples

2023 General Election

2024 Edo

2024 Ondo

2026 Elections

Each election should have

Overview

Observer Deployment

Situation Room

Reports

Press Statements

Data Dashboard

Downloads

Gallery

Videos

Timeline

Election Dashboard

Interactive dashboard.

Cards

Observer Deployment

Incidents Reported

Reports Verified

Observer Check-ins

Polling Unit Coverage

Election Status

Maps

Charts

Timeline

Filters

State

Election

Date

Category

Interactive charts.

Reports Library

Advanced search

Filter

Election

Year

State

Type

Author

Keyword

Every report

Preview

Download

Citation

Metadata

News

Modern blog.

Categories

Election Updates

Press Releases

Observer Stories

Research

Democracy

Technology

Search

Tags

Pagination

Publications

Books

Research Papers

Reports

Policy Briefs

Infographics

Manuals

Guidelines

Media Center

Photos

Videos

Press Kit

Brand Assets

Media Contacts

Observer Portal

Public landing page.

Features

Observer Registration

Training Resources

Guidelines

Frequently Asked Questions

Downloads

Login button

Data & Research

Election Data

Open Data

Methodology

Research Publications

Dashboards

Visualizations

Datasets

Interactive charts.

Resources

Downloads

Forms

Templates

Training Manuals

Election Checklists

Observer Handbook

Events

Upcoming Events

Past Events

Webinars

Conferences

Election Briefings

Calendar View

Partners

Government

Development Partners

Civil Society

Donors

Academic Institutions

Technology Partners

Contact

Interactive form

Office locations

Google Map

Email

Phone

Social media

Search

Global search

Search everything

Reports

News

Pages

Downloads

UI Components

Sticky Navigation

Mega Menu

Breadcrumbs

Animated Cards

Hero Carousel

Statistics

Accordions

Tabs

Timelines

Modals

Data Tables

Maps

Charts

Pagination

Filters

Search

Dark Mode

Light Mode

Loading Skeletons

Toast Notifications

Admin CMS Ready

Content should be driven through APIs.

Entities

 News

 Reports

 Publications

 Elections

 Events

 Partners

 Gallery

 Videos

 Downloads

 Team

 FAQs

Animation

Framer Motion

Smooth page transitions

Fade

Slide

Scale

Parallax

Scroll reveal

Counter animations

Hover interactions

Typography

Professional typography.

Suggested fonts

Headings

 Merriweather

Body

 Inter

Icons

Use React Icons.

Categories

Election

Reports

Maps

Security

Data

Research

Technology

People

Downloads

Images

Use high-quality images showing:

 Election observers

 Polling units

 Nigerian elections

 Citizens voting

 Observer training

 Situation rooms

 Election technology

 Democracy

 Data visualization

 Community engagement

Footer

Include

Mission Statement

Quick Links

Reports

Newsletter

Contact

Social Icons

Privacy Policy

Terms of Use

Copyright

Extra Features

 Multi-language support (future-ready)

 Progressive Web App (PWA)

 Offline support for selected resources

 RSS feed for news and publications

 Social sharing

 Print-friendly report pages

 PDF report viewer

 Advanced filtering across all content

 Accessibility controls (font size, contrast)

 Cookie consent banner

 Analytics integration (Google Analytics or Matomo)

 Secure contact forms with spam protection

Expected Deliverables

Generate a complete production-ready project including:

 React + Vite + TypeScript architecture.

 Clean, scalable folder structure following feature-based organization.

 Fully responsive layouts for mobile, tablet, and desktop.

 Reusable UI component library.

 Mock API integration with realistic sample data.

 SEO-ready pages and metadata.

 Accessible, WCAG AA-compliant components.

 Interactive maps, charts, and dashboards.

 Smooth animations using Framer Motion.

 Well-documented code with clear setup instructions and deployment guidance.

The final result should look and feel like the digital platform of a leading international election observation organization, emphasizing professionalism, transparency, credibility, and trust while showcasing Yiaga Africa's leadership in election observation and democratic governance across Nigeria.


NOTE: Images space should be kept but no images should be created. focus more on design flow and structure

## Project Architecture

The project is structured with a clean separation of concerns into distinct root directories:

```
watching-the-vote/
├── frontend/             # TanStack Start / React UI & Public Platform
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/    # Elections Team Content Management System
│   │   │   ├── site/     # Public portal layouts & sections
│   │   │   └── ui/       # Component primitives
│   │   ├── routes/
│   │   │   ├── admin.tsx # /admin route for elections team
│   │   │   └── ...       # Public routes (elections, reports, news, etc.)
│   │   └── lib/api.ts    # REST API client with offline fallback
│   ├── package.json
│   └── vite.config.ts
├── backend/              # Node.js REST API Server & File Storage
│   ├── src/server.js     # REST API with CORS, file upload, & CRUD endpoints
│   ├── data/store.json   # Persistent JSON datastore
│   ├── uploads/          # Static file storage for PDFs, docs, & images
│   └── package.json
└── package.json          # Root workspace orchestrator
```

## Running the Project

### 1. Start Both Frontend & Backend
From the root directory:
```sh
# Start frontend
npm run dev

# Start backend in a separate terminal
npm run dev:backend
```

### 2. Available Root Scripts
- `npm run dev`: Starts the frontend development server
- `npm run dev:backend`: Starts the backend API server with `--watch`
- `npm run build`: Compiles the frontend for production
- `npm run preview`: Previews the production build
- `npm run start:backend`: Runs the backend in production mode

## Elections Admin Portal (`/admin`)

The elections team can access the dedicated Admin Portal at `/admin` (or via the **Elections Admin** link in the navigation header):
- **Elections Management**: Add, update, and manage upcoming, planning, and completed election cycles.
- **Reports & Publications Uploader**: Upload final observation statements, preliminary reports, and research PDFs.
- **Press Releases & Statements**: Publish real-time media advisories, press releases, and post-election analyses.
- **Incident Logger**: Track real-time situation room incidents (BVAS failures, logistics delays, voter intimidation).
- **Direct File Uploader**: Upload PDFs, spreadsheets, and media assets with copyable direct download links.
