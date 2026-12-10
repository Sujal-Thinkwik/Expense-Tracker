"use client";

import { Tour } from "@mantine/core";

type AppWalkthroughProps = {
  active: boolean;
  isMobile: boolean;
  onClose: () => void;
};

const AppWalkthrough = ({
  active,
  isMobile,
  onClose,
}: AppWalkthroughProps) => {
  return (
    <Tour
      active={active}
      onClose={onClose}
      withOverlayInteraction={false}
      closeOnEscape
      closeOnOverlayClick={false}
      maxWidth={380}
      spotlightPadding={10}
      labels={{
        skip: "Skip tour",
        back: "Back",
        next: "Next",
        close: "Finish",
        stepCounter: (current, total) => `${current} of ${total}`,
      }}
    >
      <Tour.Step title="Welcome to Expense Tracker">
        This walkthrough introduces the main controls in your finance workspace. You can restart it any time from the help button in the header.
      </Tour.Step>

      {!isMobile && (
        <Tour.Step target="[data-tour='nav-dashboard']" title="Dashboard overview" position="right">
          Start here for your account-wide totals, monthly income and expense trends, category breakdown, and recent expenses.
        </Tour.Step>
      )}

      {!isMobile && (
        <Tour.Step target="[data-tour='nav-transaction-history']" title="Transactions" position="right">
          Add income or expenses, then use transaction history to search, filter, inspect, edit, or remove entries.
        </Tour.Step>
      )}

      {!isMobile && (
        <Tour.Step target="[data-tour='nav-budgets']" title="Budgets" position="right">
          Set spending limits for each category and track progress throughout the month.
        </Tour.Step>
      )}

      {!isMobile && (
        <Tour.Step target="[data-tour='nav-category']" title="Categories" position="right">
          Keep reports consistent by creating and maintaining the categories used by your transactions and budgets.
        </Tour.Step>
      )}

      {!isMobile && (
        <Tour.Step target="[data-tour='nav-settings']" title="Account and security" position="right">
          Update your profile and password from Settings. This version manages one signed-in account and does not provide user roles or team administration.
        </Tour.Step>
      )}

      {!isMobile && (
        <Tour.Step target='[data-tour="menu-search"]' title="Quick navigation" position="bottom">
          Search by page name to move quickly between dashboard, transactions, budgets, categories, and settings.
        </Tour.Step>
      )}

      <Tour.Step target='[data-tour="user-menu"]' title="Profile" position="bottom-end">
        Open this menu for your profile, password changes, and sign-out controls.
      </Tour.Step>

      <Tour.Step target='[data-tour="tour-button"]' title="Replay this walkthrough" position="bottom-end">
        Want a refresher later? Click this button any time to start the walkthrough again.
      </Tour.Step>

      {/* No target: shown in the middle of the screen, like the welcome step. */}
      <Tour.Step title="Now you are all set!">
        You&apos;ve seen everything you need to get started. Add your first income or expense from
        Transaction History, set a budget, and watch your dashboard come to life.
      </Tour.Step>
    </Tour>
  );
};

export default AppWalkthrough;
