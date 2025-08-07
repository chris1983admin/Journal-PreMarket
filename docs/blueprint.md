# **App Name**: Trading Accounts Manager

## Core Features:

- Authentication: Authentication system for users, where accounts are manually created/approved by an administrator. Common users log in using email and password.
- Trading Account Management: Create, read, update and delete trading accounts. Each trading account must have fields for: name, type, initial capital, status, phase 1 target, phase 2 target, daily risk, total risk, current balance, status history, creation date.
- Phase Progression: Implement phase progression logic for 'Challenge' accounts. Users can mark Phase 1 or Phase 2 as completed, which triggers a balance reset and updates the account status and history.
- Sidebar Account List: Display all user accounts in the sidebar.
- Dynamic Account Creation Form: Implement a "New Account" form.  Form fields adjust based on the selected account type ('Challenge', 'Real', 'Demo').

## Style Guidelines:

- Primary color: Indigo (#4B0082), conveying sophistication and financial focus.
- Background color: Very light gray (#F0F0F0), almost white, providing a clean and professional backdrop.
- Accent color: Teal (#008080), contrasting with indigo to highlight important actions and information.
- Body and headline font: 'Inter' (sans-serif) for a clean, modern, neutral look, suitable for both headlines and body text.
- Use simple, geometric icons for account types and actions.
- Sidebar on the left for account navigation and management. Main content area to display account details and forms.