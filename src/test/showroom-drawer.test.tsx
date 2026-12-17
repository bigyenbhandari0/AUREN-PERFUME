import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Bag } from "@/routes/index";
import { useCart } from "@/lib/cart";

function TestShowroom() {
  const cart = useCart();
  return <>
    <button onClick={() => cart.add("ember-veil", "50")}>Choose Ember Veil</button>
    <Bag open onClose={() => {}} cart={cart} />
  </>;
}

describe("showroom enquiry drawer", () => {
  beforeEach(() => localStorage.clear());

  it("never presents a fake checkout and clearly labels contactless preview", async () => {
    render(<TestShowroom />);
    fireEvent.click(screen.getByRole("button", { name: "Choose Ember Veil" }));
    const drawer = screen.getByRole("dialog", { name: "Fragrance selection" });
    await waitFor(() => expect(within(drawer).getAllByText("NPR 3,900")[0]).toBeInTheDocument());
    expect(within(drawer).getByText(/showroom preview/i)).toBeInTheDocument();
    expect(within(drawer).getByRole("button", { name: "Copy enquiry" })).toBeInTheDocument();
    expect(within(drawer).queryByRole("button", { name: /checkout/i })).not.toBeInTheDocument();
    expect(within(drawer).queryByRole("link", { name: /WhatsApp|email/i })).not.toBeInTheDocument();
  });

  it("updates visible subtotals as selections change", async () => {
    render(<TestShowroom />);
    fireEvent.click(screen.getByRole("button", { name: "Choose Ember Veil" }));
    const drawer = screen.getByRole("dialog", { name: "Fragrance selection" });
    await waitFor(() => expect(within(drawer).getAllByText("NPR 3,900")[0]).toBeInTheDocument());
    fireEvent.click(within(drawer).getByRole("button", { name: "Increase Ember Veil quantity" }));
    expect(within(drawer).getAllByText("NPR 7,800")[0]).toBeInTheDocument();
    fireEvent.click(within(drawer).getByRole("button", { name: "Remove" }));
    expect(within(drawer).getByText("Your selection is empty.")).toBeInTheDocument();
  });
});
