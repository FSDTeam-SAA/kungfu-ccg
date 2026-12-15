import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useForm, useWatch } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { AddressField } from "@/features/booking/components/fields/AddressField";
import * as places from "@/features/booking/lib/places";
import { checkUsAddress } from "@/features/booking/address";

jest.mock("@/features/booking/lib/places", () => ({
  ...jest.requireActual("@/features/booking/lib/places"),
  placesEnabled: jest.fn(),
  preloadPlaces: jest.fn(),
  createSession: jest.fn(async () => "session-token"),
  suggest: jest.fn(),
  resolveSuggestion: jest.fn(),
}));
const mocked = jest.mocked(places);

const comp = (types: string[], longText: string, shortText = longText) => ({
  types,
  longText,
  shortText,
});

test("address autocomplete is switched off by default", () => {
  const real = jest.requireActual("@/features/booking/lib/places");
  expect(real.placesEnabled()).toBe(false);
});

describe("composeUsAddress", () => {
  const full = [
    comp(["street_number"], "1234"),
    comp(["route"], "Market Street", "Market St"),
    comp(["locality", "political"], "San Francisco"),
    comp(["administrative_area_level_1"], "California", "CA"),
    comp(["postal_code"], "94103"),
  ];

  test("builds 'street, city, state zip' that passes the US address check", () => {
    const address = places.composeUsAddress(full);
    expect(address).toBe("1234 Market Street, San Francisco, CA 94103");
    expect(checkUsAddress(address as string).ok).toBe(true);
  });

  test("adds the unit and the ZIP+4", () => {
    expect(
      places.composeUsAddress([
        ...full,
        comp(["subpremise"], "5B"),
        comp(["postal_code_suffix"], "1234"),
      ]),
    ).toBe("1234 Market Street #5B, San Francisco, CA 94103-1234");
  });

  test("returns null unless it is a full street address", () => {
    // A city picked from the list has no street number or route.
    expect(
      places.composeUsAddress(
        full.filter((c) => !c.types.includes("street_number")),
      ),
    ).toBeNull();
    expect(places.composeUsAddress([])).toBeNull();
  });
});

function Harness() {
  const form = useForm({ defaultValues: { addr: "" } });
  return (
    <Form {...form}>
      <form>
        <AddressField
          control={form.control}
          name="addr"
          label="Pickup address"
        />
        <output data-testid="value">
          {useWatch({ control: form.control, name: "addr" })}
        </output>
      </form>
    </Form>
  );
}

const suggestion = (text: string) =>
  ({ text, prediction: {} }) as unknown as places.AddressSuggestion;

describe("AddressField", () => {
  beforeEach(() => {
    mocked.placesEnabled.mockReturnValue(true);
    mocked.suggest.mockResolvedValue([
      suggestion("1234 Market St, San Francisco, CA, USA"),
      suggestion("1234 Market St, Oakland, CA, USA"),
    ]);
    mocked.resolveSuggestion.mockImplementation(async (s) =>
      s.text.includes("Oakland")
        ? "1234 Market St, Oakland, CA 94607"
        : "1234 Market St, San Francisco, CA 94103",
    );
  });
  afterEach(() => jest.clearAllMocks());

  const type = (value: string) =>
    fireEvent.change(screen.getByRole("combobox"), { target: { value } });

  test("shows US suggestions as the customer types and fills the full address on click", async () => {
    render(<Harness />);
    type("1234 Mark");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(2);
    expect(screen.getByText("Powered by Google")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    fireEvent.mouseDown(options[0]);
    await waitFor(() =>
      expect(screen.getByTestId("value")).toHaveTextContent(
        "1234 Market St, San Francisco, CA 94103",
      ),
    );
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  test("arrow keys and Enter pick a suggestion; Escape closes the list", async () => {
    render(<Harness />);
    type("1234 Mark");
    await screen.findAllByRole("option");
    const input = screen.getByRole("combobox");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() =>
      expect(screen.getByTestId("value")).toHaveTextContent(
        "Oakland, CA 94607",
      ),
    );

    type("1234 Mark");
    await screen.findAllByRole("option");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  test("does not search for very short input", async () => {
    render(<Harness />);
    type("12");
    await new Promise((r) => setTimeout(r, 400));
    expect(mocked.suggest).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  test("if Google fails, it quietly stays a normal text input", async () => {
    mocked.suggest.mockRejectedValue(new Error("offline"));
    render(<Harness />);
    type("1234 Market St, San Francisco, CA 94103");
    await waitFor(() => expect(mocked.suggest).toHaveBeenCalled());
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("value")).toHaveTextContent("1234 Market St");
  });

  test("with no API key it is a plain text input", () => {
    mocked.placesEnabled.mockReturnValue(false);
    render(<Harness />);
    expect(screen.queryByRole("combobox")).toBeNull();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "1 Main St" },
    });
    expect(mocked.suggest).not.toHaveBeenCalled();
  });
});
