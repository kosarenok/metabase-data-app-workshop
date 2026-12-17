import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import type { Barri } from "../explain";
import { BarriCard, type BarriCardProps } from "./BarriCard";

const gracia: Barri = {
  id: 31, name: "la Vila de Gràcia", districtId: 6, population: 51000, income: 24000, cadastral: 2400,
  touristFlats: 600, touristFlatsPer1000: 11.8, airbnbListings: 900, airbnbPer1000: 17.6, airbnbMedianPrice: 140,
};

const base: BarriCardProps = {
  votes: 0, onVote: () => {}, isVoting: false, voted: null, voteError: null,
};

it("invites a pick when no barri is selected", () => {
  render(<BarriCard {...base} />);
  expect(screen.getByRole("heading", { name: "Pick a barri" })).toBeInTheDocument();
});

it("shows the barri's numbers, story and photo credit, and votes", async () => {
  const onVote = vi.fn();
  render(
    <BarriCard
      {...base}
      barri={gracia}
      districtName="Gràcia"
      story={{ data: ["Tourist pressure is high."], forVoters: "Central and lively." }}
      photo={{ url: "u", credit: "Someone / Wikimedia Commons", license: "CC BY-SA 4.0", source: "s" }}
      votes={3}
      onVote={onVote}
    />,
  );
  expect(screen.getByRole("heading", { name: "la Vila de Gràcia" })).toBeInTheDocument();
  expect(screen.getByText("Gràcia")).toBeInTheDocument();
  expect(screen.getByText("€24,000")).toBeInTheDocument();
  expect(screen.getByText("€140")).toBeInTheDocument();
  expect(screen.getByText("Tourist pressure is high.")).toBeInTheDocument();
  expect(screen.getByText("Central and lively.")).toBeInTheDocument();
  expect(screen.getByText(/Someone \/ Wikimedia Commons, CC BY-SA 4.0/)).toBeInTheDocument();
  expect(screen.getByText("Votes: 3")).toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "I'd live in la Vila de Gràcia" }));
  expect(onVote).toHaveBeenCalledWith(gracia);
});

it("shows the vote's error", () => {
  render(<BarriCard {...base} voteError="Action failed" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Action failed");
});
