import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LeadMagnet } from "./lead-magnet";

// Mock the server action
vi.mock("@/app/actions/marketing", () => ({
  captureLeadEmail: vi.fn().mockResolvedValue({ success: true }),
}));

describe("LeadMagnet", () => {
  it("renders the form with email input and submit button", () => {
    render(<LeadMagnet />);
    expect(screen.getByPlaceholderText("your@email.com")).toBeInTheDocument();
    expect(screen.getByText("Send Me the Guide")).toBeInTheDocument();
  });

  it("renders the headline copy", () => {
    render(<LeadMagnet />);
    expect(screen.getByText("Not ready to subscribe yet?")).toBeInTheDocument();
  });

  it("shows the unsubscribe message", () => {
    render(<LeadMagnet />);
    expect(
      screen.getByText("Free. No credit card. Unsubscribe anytime.")
    ).toBeInTheDocument();
  });
});
