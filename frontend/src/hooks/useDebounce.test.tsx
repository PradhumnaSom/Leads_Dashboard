import { act, render, screen } from "@testing-library/react";
import { useDebounce } from "./useDebounce";

interface ProbeProps {
  value: string;
}

const Probe = ({ value }: ProbeProps): JSX.Element => {
  const debounced = useDebounce(value, 300);
  return <p>{debounced}</p>;
};

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns debounced value after delay", () => {
    const { rerender } = render(<Probe value="first" />);
    expect(screen.getByText("first")).toBeInTheDocument();

    rerender(<Probe value="second" />);
    expect(screen.getByText("first")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByText("second")).toBeInTheDocument();
  });
});
