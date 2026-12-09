import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { PaymentCard } from "@/components/fintech/payment-card";

it("keeps the simulated card details out of the closed face", () => {
  const { rerender } = render(<PaymentCard lastFour="4417" frozen={false} flipped={false} />);
  expect(screen.queryByText("9099 4161 2656 4417")).toBeNull();
  expect(screen.queryByText(/CVC 648/)).toBeNull();
  rerender(<PaymentCard lastFour="4417" frozen={false} flipped />);
  expect(screen.queryByText("9099 4161 2656 4417")).toBeInTheDocument();
  rerender(<PaymentCard lastFour="4417" frozen={false} flipped={false} />);
  expect(screen.queryByText(/CVC 648/)).toBeNull();
});
