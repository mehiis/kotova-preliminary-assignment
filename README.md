# Kotova.fi preliminary assignment 2026

<b>LIVE DEMO: [https://kotova-pa2026.vercel.app/](https://kotova-pa2026.vercel.app/)</b>

This project was developed as part of the second-round recruitment process for the "Software Developer Trainee – automaatiot ja integraatiot" -position at Kotova Oy.

## Goal

The goal was to build a browser-based mini-demo that could be tested interactively and would help a cleaning company with shift scheduling or day-to-day operations management.

I was responsible for choosing the problem to solve, defining the scope, and managing the time allocated to the project.

The implementation was required to include at least one functional workflow and appropriate handling of a related exceptional situation.

## Demo's Content

I spent approximately 8 hours of active work on this demo. It features an UI inspired by Kotova.fi with working views for login, homepage, My Page, and admin management. All shift and request data is persisted locally in JSON format in the browsers `localStorage`, so the full workflow can be tested end-to-end without a backend. An initial idea was to set up a local database, but I prioritized completing the core workflow within the time available.

### Functionalities

- **Login & Auth Context:** Simple user/role switching backed by a React Context and basic auth handling, including a protected `/admin` route so non-manager users cannot access admin tools.
- **Homepage:** Dynamic list of available shifts that workers can reserve. Reservations require manager approval to become active.
  - **Overlap validation:** Blocks a user from booking a shift that overlaps with an already existing shift on their schedule.
  - **City filtering:** Filter shifts by city using the cities where Kotova Oy operates.
- **My Page:** Shows the user's own shifts and allows requesting to free a shift (shift release / swap flow).
- **Admin Page:**
  - Create new shifts using a form.
  - Approve shift reservations, delete shifts, and approve shift swaps/releases.
  - Filter unassigned shifts starting within 48 hours so urgent gaps can be handled quickly.
  - Inspect details for both assigned and unassigned shifts, including assigned worker contact info (such as email and phone number) when follow-up is needed.
  - Responsive UI, works with desktop and mobile

## Possible Expansions

The project is pretty bare-bones while having core workflows and practical ideas out there, and building it taught me a few useful patterns—such as using `localStorage` for lightweight demo state persistence. It was also a great experience trying to code something from scratch with limited time. Ideas for taking the application further include:

- **Shift-specific skill requirements:** Require employees to have specific qualifications or experience before reserving specialized shifts, such as move-out cleaning or allergy-friendly cleaning, to ensure quality service for clients with specific needs.
- **Shift-specific task checklists:** Attach a checklist to each shift that employees can use as a practical guide on-site, checking off completed tasks before submitting the shift as done.

## Testing

- **End-to-end tests with Playwright & GitHub Actions CI:** Automated browser tests running in CI covering:
  1. Basic navigation across views.
  2. Reserving a shift as an employee and approving it as a manager.
  3. Requesting/releasing a shift so another employee can pick it up (shift swap/release flow).
- **Lighthouse audits:** Scored around ~100% across Performance, Best Practices, and Accessibility.
